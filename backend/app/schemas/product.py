from datetime import datetime
from pydantic import BaseModel, field_validator


class ProductBase(BaseModel):
    name: str
    sku: str
    price: float
    quantity_in_stock: int

    @field_validator("price")
    @classmethod
    def price_non_negative(cls, v: float) -> float:
        if v < 0:
            raise ValueError("price must be >= 0")
        return v

    @field_validator("quantity_in_stock")
    @classmethod
    def qty_non_negative(cls, v: int) -> int:
        if v < 0:
            raise ValueError("quantity_in_stock must be >= 0")
        return v


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: str | None = None
    sku: str | None = None
    price: float | None = None
    quantity_in_stock: int | None = None

    @field_validator("price")
    @classmethod
    def price_non_negative(cls, v: float | None) -> float | None:
        if v is not None and v < 0:
            raise ValueError("price must be >= 0")
        return v

    @field_validator("quantity_in_stock")
    @classmethod
    def qty_non_negative(cls, v: int | None) -> int | None:
        if v is not None and v < 0:
            raise ValueError("quantity_in_stock must be >= 0")
        return v


class ProductResponse(ProductBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
