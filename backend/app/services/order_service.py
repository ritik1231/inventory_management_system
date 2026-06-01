from decimal import Decimal
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.product import Product
from app.models.customer import Customer
from app.schemas.order import OrderCreate


def get_all(db: Session) -> list[Order]:
    return db.query(Order).order_by(Order.id.desc()).all()


def get_by_id(db: Session, order_id: int) -> Order:
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail=f"Order {order_id} not found")
    return order


def create(db: Session, data: OrderCreate) -> Order:
    # Verify customer exists
    customer = db.query(Customer).filter(Customer.id == data.customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail=f"Customer {data.customer_id} not found")

    # Lock and validate all products in one pass before any mutation
    product_map: dict[int, Product] = {}
    for item in data.items:
        if item.product_id in product_map:
            continue
        product = (
            db.query(Product)
            .filter(Product.id == item.product_id)
            .with_for_update()
            .first()
        )
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
        product_map[item.product_id] = product

    # Aggregate quantities per product (handles duplicate product_ids in items list)
    aggregated: dict[int, int] = {}
    for item in data.items:
        aggregated[item.product_id] = aggregated.get(item.product_id, 0) + item.quantity

    # Check stock for each unique product
    for pid, qty_needed in aggregated.items():
        product = product_map[pid]
        if product.quantity_in_stock < qty_needed:
            raise HTTPException(
                status_code=409,
                detail=f"Insufficient stock for '{product.name}' (SKU: {product.sku}). "
                       f"Requested: {qty_needed}, Available: {product.quantity_in_stock}",
            )

    # Calculate total and build order items
    total = Decimal("0")
    order_items: list[OrderItem] = []
    for item in data.items:
        product = product_map[item.product_id]
        unit_price = Decimal(str(product.price))
        total += unit_price * item.quantity
        order_items.append(
            OrderItem(
                product_id=item.product_id,
                quantity=item.quantity,
                unit_price=float(unit_price),
            )
        )

    # Atomically create order and decrement stock
    order = Order(
        customer_id=data.customer_id,
        total_amount=float(total),
        status="pending",
        items=order_items,
    )
    db.add(order)

    for pid, qty_needed in aggregated.items():
        product_map[pid].quantity_in_stock -= qty_needed

    db.commit()
    db.refresh(order)
    return order


def delete(db: Session, order_id: int) -> None:
    order = get_by_id(db, order_id)
    db.delete(order)
    db.commit()
