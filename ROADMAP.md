# Project Roadmap — Inventory & Order Management System

## Overview
Full-stack system with a FastAPI backend, React frontend, PostgreSQL database, Docker containerization, and deployment on free hosting platforms.

---

## Phase 1 — Project Scaffold & Setup (Day 1)

### 1.1 Repository Structure
```
inventory-order-system/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── routers/
│   │   └── services/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── hooks/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── package.json
├── docker-compose.yml
├── .env.example
├── ROADMAP.md
└── SYSTEM_DESIGN.md
```

### 1.2 Tasks
- [ ] Initialize Git repository
- [ ] Create directory structure
- [ ] Set up `.env.example` with all required variables
- [ ] Write `docker-compose.yml` skeleton

---

## Phase 2 — Backend Development (Day 1–2)

### 2.1 Database Layer
- [ ] Configure SQLAlchemy + asyncpg connection pool
- [ ] Define ORM models: `Product`, `Customer`, `Order`, `OrderItem`
- [ ] Write Alembic migrations (initial schema)

### 2.2 Pydantic Schemas
- [ ] `ProductCreate`, `ProductUpdate`, `ProductResponse`
- [ ] `CustomerCreate`, `CustomerResponse`
- [ ] `OrderCreate`, `OrderResponse`, `OrderItemCreate`

### 2.3 Routers & Business Logic
- [ ] **Products router** — CRUD + SKU uniqueness enforcement
- [ ] **Customers router** — CRUD + email uniqueness enforcement
- [ ] **Orders router**:
  - Validate stock availability before creating
  - Atomically decrement stock on order creation
  - Auto-calculate total amount from unit prices
  - Return 409 if stock insufficient
- [ ] **Dashboard endpoint** — summary counts + low-stock products

### 2.4 Middleware & Error Handling
- [ ] Global exception handler → structured JSON errors
- [ ] CORS middleware (allow frontend origin)
- [ ] Request validation via Pydantic (422 on bad input)

### 2.5 Testing Milestones
- [ ] Manual test all endpoints via Swagger UI (`/docs`)
- [ ] Verify business rules: duplicate SKU → 409, insufficient stock → 409

---

## Phase 3 — Frontend Development (Day 2–3)

### 3.1 Project Bootstrap
- [ ] `create-react-app` or Vite scaffold
- [ ] Install: `axios`, `react-router-dom`, `react-hook-form`, `react-toastify`
- [ ] Configure `REACT_APP_API_URL` from environment

### 3.2 Pages & Components
| Page | Components |
|------|-----------|
| Dashboard | StatsCard, LowStockTable |
| Products | ProductTable, ProductForm (add/edit), DeleteConfirmModal |
| Customers | CustomerTable, CustomerForm, DeleteConfirmModal |
| Orders | OrderTable, OrderForm (multi-product), OrderDetailModal |

### 3.3 API Service Layer
- [ ] `api/products.js` — wraps all product endpoints
- [ ] `api/customers.js` — wraps all customer endpoints
- [ ] `api/orders.js` — wraps all order endpoints

### 3.4 UX Requirements
- [ ] Responsive layout (CSS Grid / Flexbox or Tailwind)
- [ ] Toast notifications for success/error
- [ ] Form validation with meaningful error messages
- [ ] Loading states on async actions
- [ ] Mobile-friendly navigation

---

## Phase 4 — Docker & Compose (Day 3)

### 4.1 Backend Dockerfile
- [ ] Use `python:3.11-slim`
- [ ] Install deps from `requirements.txt`
- [ ] Run with `uvicorn` on port 8000
- [ ] No hardcoded credentials — all from env

### 4.2 Frontend Dockerfile
- [ ] Multi-stage: build with `node:20-alpine`, serve with `nginx:alpine`
- [ ] Inject `REACT_APP_API_URL` at build time via `ARG`

### 4.3 docker-compose.yml
- [ ] Services: `db` (postgres:15-alpine), `backend`, `frontend`
- [ ] Named volume `pgdata` for PostgreSQL persistence
- [ ] Health checks on `db` before backend starts
- [ ] `.env` file for all credentials

### 4.4 Verification
- [ ] `docker-compose up --build` starts all 3 services cleanly
- [ ] Frontend accessible at `localhost:3000`
- [ ] Backend accessible at `localhost:8000`

---

## Phase 5 — Deployment (Day 4)

### 5.1 Backend → Render (or Railway)
- [ ] Push Docker image to Docker Hub
- [ ] Create Render Web Service from Docker Hub image
- [ ] Set all env vars (DATABASE_URL, etc.) in Render dashboard
- [ ] Provision Render PostgreSQL (free tier) or use Railway DB
- [ ] Confirm `/health` and `/docs` are reachable publicly

### 5.2 Frontend → Vercel (or Netlify)
- [ ] Connect GitHub repo to Vercel
- [ ] Set `REACT_APP_API_URL` = deployed backend URL
- [ ] Trigger deploy, confirm live URL

### 5.3 End-to-End Smoke Test
- [ ] Create a product → verify in list
- [ ] Create a customer → verify in list
- [ ] Create an order → verify stock decremented
- [ ] Attempt order with 0 stock → verify 409 error shown in UI

---

## Phase 6 — Submission Checklist (Day 4)

- [ ] GitHub repo is public with full history
- [ ] `README.md` with setup instructions and live URLs
- [ ] Docker Hub image link (backend)
- [ ] Live frontend URL (Vercel/Netlify)
- [ ] Live backend API URL (Render/Railway)
- [ ] All environment variables documented in `.env.example`

---

## Timeline Summary

| Day | Focus |
|-----|-------|
| 1 | Scaffold + Backend models/schemas/routers |
| 2 | Business logic completion + Frontend bootstrap |
| 3 | Frontend UI + Docker setup |
| 4 | Deployment + smoke test + submission |
