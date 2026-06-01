# Inventory & Order Management System

A full-stack inventory and order management system built with FastAPI, React, and PostgreSQL.

## Live URLs
- **Frontend:** https://inventory-management-system-nine-pearl.vercel.app
- **Backend API:** https://inventory-backend-2dss.onrender.com
- **API Docs (Swagger):** https://inventory-backend-2dss.onrender.com/docs
- **Docker Hub:** https://hub.docker.com/r/bansalritik31/inventory-backend

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TanStack Query, Tailwind CSS |
| Backend | Python 3.11, FastAPI, SQLAlchemy |
| Database | PostgreSQL 15 |
| Containerization | Docker, Docker Compose |
| Frontend Deploy | Vercel |
| Backend Deploy | Render |

---

## Features

- **Product Management** — CRUD with unique SKU enforcement and stock tracking
- **Customer Management** — CRUD with unique email enforcement
- **Order Management** — Multi-product orders with automatic stock deduction
- **Dashboard** — Summary stats and low-stock alerts
- **Business Rules** — Orders rejected when stock is insufficient, totals auto-calculated

---

## Local Development (Docker)

**Prerequisites:** Docker Desktop

```bash
git clone <repo-url>
cd inventory-order-system

# Copy env file
cp .env.example .env
# Edit .env with your values if needed

# Start all services
docker compose up --build
```

- Frontend → http://localhost:3000
- Backend API → http://localhost:8000
- API Docs → http://localhost:8000/docs

---

## Local Development (Without Docker)

**Prerequisites:** Python 3.11+, Node 20+, PostgreSQL

```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
# Set DATABASE_URL in .env pointing to your local postgres
uvicorn app.main:app --reload

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in:

| Variable | Description |
|----------|-------------|
| `POSTGRES_USER` | PostgreSQL username |
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `POSTGRES_DB` | Database name |
| `DATABASE_URL` | Full PostgreSQL connection string |
| `ALLOWED_ORIGINS` | CORS allowed origins (comma-separated) |
| `VITE_API_URL` | Backend URL used by frontend build |

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /products | List all products |
| POST | /products | Create product |
| PUT | /products/{id} | Update product |
| DELETE | /products/{id} | Delete product |
| GET | /customers | List all customers |
| POST | /customers | Create customer |
| DELETE | /customers/{id} | Delete customer |
| GET | /orders | List all orders |
| POST | /orders | Create order (validates stock) |
| DELETE | /orders/{id} | Cancel order |
| GET | /dashboard | Summary stats |
| GET | /health | Health check |

Full interactive docs available at `/docs` on the running backend.
