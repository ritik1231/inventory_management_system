# System Design — Inventory & Order Management System

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        User Browser                         │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS
┌──────────────────────────▼──────────────────────────────────┐
│              React Frontend (Vercel/Netlify)                 │
│   Dashboard | Products | Customers | Orders                  │
└──────────────────────────┬──────────────────────────────────┘
                           │ REST/JSON (HTTPS)
┌──────────────────────────▼──────────────────────────────────┐
│           FastAPI Backend (Render/Railway)                   │
│  /products  /customers  /orders  /dashboard                  │
│  SQLAlchemy ORM  |  Pydantic validation  |  Business rules   │
└──────────────────────────┬──────────────────────────────────┘
                           │ SQL (TCP 5432)
┌──────────────────────────▼──────────────────────────────────┐
│           PostgreSQL 15 (Render DB / Railway DB)             │
│   products | customers | orders | order_items                │
└─────────────────────────────────────────────────────────────┘
```

**Local development** uses Docker Compose to run all three tiers on one machine.

---

## 2. Database Schema

### 2.1 Entity-Relationship Diagram (text)

```
products (1) ─────────── (M) order_items (M) ─────────── (1) orders
                                                               │
customers (1) ──────────────────────────────────────────── (M) orders
```

### 2.2 Table Definitions

#### `products`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID / SERIAL | PK |
| name | VARCHAR(255) | NOT NULL |
| sku | VARCHAR(100) | NOT NULL, UNIQUE |
| price | NUMERIC(10,2) | NOT NULL, CHECK ≥ 0 |
| quantity_in_stock | INTEGER | NOT NULL, CHECK ≥ 0 |
| created_at | TIMESTAMP | DEFAULT now() |
| updated_at | TIMESTAMP | DEFAULT now() |

#### `customers`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID / SERIAL | PK |
| full_name | VARCHAR(255) | NOT NULL |
| email | VARCHAR(255) | NOT NULL, UNIQUE |
| phone | VARCHAR(50) | |
| created_at | TIMESTAMP | DEFAULT now() |
| updated_at | TIMESTAMP | DEFAULT now() |

#### `orders`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID / SERIAL | PK |
| customer_id | INTEGER | FK → customers.id |
| total_amount | NUMERIC(10,2) | NOT NULL |
| status | VARCHAR(50) | DEFAULT 'pending' |
| created_at | TIMESTAMP | DEFAULT now() |
| updated_at | TIMESTAMP | DEFAULT now() |

#### `order_items`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID / SERIAL | PK |
| order_id | INTEGER | FK → orders.id, CASCADE DELETE |
| product_id | INTEGER | FK → products.id |
| quantity | INTEGER | NOT NULL, CHECK > 0 |
| unit_price | NUMERIC(10,2) | NOT NULL |

---

## 3. API Design

### Base URL
- Local: `http://localhost:8000`
- Deployed: `https://<backend-domain>`

### 3.1 Products

| Method | Path | Description | Status Codes |
|--------|------|-------------|--------------|
| POST | /products | Create product | 201, 409 (dup SKU), 422 |
| GET | /products | List all products | 200 |
| GET | /products/{id} | Get by ID | 200, 404 |
| PUT | /products/{id} | Update product | 200, 404, 409, 422 |
| DELETE | /products/{id} | Delete product | 204, 404 |

**POST /products — Request body**
```json
{
  "name": "Widget A",
  "sku": "WGT-001",
  "price": 9.99,
  "quantity_in_stock": 100
}
```

### 3.2 Customers

| Method | Path | Description | Status Codes |
|--------|------|-------------|--------------|
| POST | /customers | Create customer | 201, 409 (dup email), 422 |
| GET | /customers | List all customers | 200 |
| GET | /customers/{id} | Get by ID | 200, 404 |
| DELETE | /customers/{id} | Delete customer | 204, 404 |

### 3.3 Orders

| Method | Path | Description | Status Codes |
|--------|------|-------------|--------------|
| POST | /orders | Create order | 201, 409 (insufficient stock), 422 |
| GET | /orders | List all orders | 200 |
| GET | /orders/{id} | Get order + items | 200, 404 |
| DELETE | /orders/{id} | Cancel/delete order | 204, 404 |

**POST /orders — Request body**
```json
{
  "customer_id": 1,
  "items": [
    { "product_id": 3, "quantity": 2 },
    { "product_id": 7, "quantity": 1 }
  ]
}
```

**POST /orders — Response (201)**
```json
{
  "id": 42,
  "customer_id": 1,
  "total_amount": 29.97,
  "status": "pending",
  "items": [
    { "product_id": 3, "quantity": 2, "unit_price": 9.99 },
    { "product_id": 7, "quantity": 1, "unit_price": 9.99 }
  ],
  "created_at": "2026-06-01T12:00:00Z"
}
```

### 3.4 Dashboard

| Method | Path | Description |
|--------|------|-------------|
| GET | /dashboard | Summary stats |

**GET /dashboard — Response**
```json
{
  "total_products": 25,
  "total_customers": 10,
  "total_orders": 47,
  "low_stock_products": [
    { "id": 3, "name": "Widget A", "sku": "WGT-001", "quantity_in_stock": 2 }
  ]
}
```

---

## 4. Business Rules (Enforcement Points)

| Rule | Enforced At |
|------|-------------|
| SKU must be unique | DB UNIQUE constraint + API 409 response |
| Customer email must be unique | DB UNIQUE constraint + API 409 response |
| Stock cannot go negative | DB CHECK(≥0) + pre-order validation in service layer |
| Insufficient stock → order rejected | Service layer checks each item before any DB write |
| Stock decremented atomically on order | DB transaction wraps INSERT order + UPDATE products |
| Total amount auto-calculated | Service layer sums `unit_price × quantity` per item |
| Quantity in stock cannot be negative | DB CHECK constraint + Pydantic validator (min=0) |

---

## 5. Component Architecture (Frontend)

```
src/
├── App.jsx                  # Router + layout
├── pages/
│   ├── Dashboard.jsx
│   ├── Products.jsx
│   ├── Customers.jsx
│   └── Orders.jsx
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   └── Sidebar.jsx
│   ├── products/
│   │   ├── ProductTable.jsx
│   │   └── ProductForm.jsx
│   ├── customers/
│   │   ├── CustomerTable.jsx
│   │   └── CustomerForm.jsx
│   ├── orders/
│   │   ├── OrderTable.jsx
│   │   ├── OrderForm.jsx
│   │   └── OrderDetail.jsx
│   └── shared/
│       ├── StatsCard.jsx
│       ├── ConfirmModal.jsx
│       └── LoadingSpinner.jsx
├── services/
│   ├── api.js               # axios instance with base URL + interceptors
│   ├── productService.js
│   ├── customerService.js
│   └── orderService.js
└── hooks/
    └── useToast.js
```

---

## 6. Docker Architecture

### docker-compose.yml Services

```
┌────────────┐    ┌────────────┐    ┌────────────────┐
│  frontend  │    │  backend   │    │       db       │
│  :3000     │───▶│  :8000     │───▶│  postgres:5432 │
│  nginx     │    │  uvicorn   │    │  pgdata volume │
└────────────┘    └────────────┘    └────────────────┘
```

### Environment Variables

| Variable | Used By | Example |
|----------|---------|---------|
| POSTGRES_USER | db, backend | `postgres` |
| POSTGRES_PASSWORD | db, backend | (from .env) |
| POSTGRES_DB | db, backend | `inventory_db` |
| DATABASE_URL | backend | `postgresql+asyncpg://...` |
| REACT_APP_API_URL | frontend (build arg) | `http://localhost:8000` |
| ALLOWED_ORIGINS | backend | `http://localhost:3000` |

### Image Strategy
- Backend: `python:3.11-slim` — single stage, ~200 MB
- Frontend: Multi-stage — `node:20-alpine` to build, `nginx:alpine` to serve, ~30 MB

---

## 7. Deployment Architecture

```
GitHub Repo
    │
    ├─── Docker Hub (backend image)
    │        └─── Render Web Service (pulls image, runs backend)
    │                    └─── Render PostgreSQL (free tier)
    │
    └─── Vercel (frontend, auto-deploys on push)
                └─── REACT_APP_API_URL → Render backend URL
```

### Deployment Flow
1. Push to `main` → Vercel auto-deploys frontend
2. `docker build + push` backend image to Docker Hub
3. Render pulls new image and redeploys

---

## 8. Security Considerations
- No credentials hardcoded anywhere; all from environment variables
- CORS restricted to known frontend origin
- Pydantic validates all incoming request bodies (prevents injection via malformed types)
- Database user has minimal required permissions
- `.env` is in `.gitignore`; `.env.example` documents required keys without values

---

## 9. Error Response Format

All API errors return a consistent JSON body:

```json
{
  "detail": "Human-readable error message",
  "code": "OPTIONAL_ERROR_CODE"
}
```

Standard HTTP status codes used:
- `200` OK, `201` Created, `204` No Content
- `400` Bad Request, `404` Not Found
- `409` Conflict (duplicate SKU/email, insufficient stock)
- `422` Unprocessable Entity (validation failure)
- `500` Internal Server Error
