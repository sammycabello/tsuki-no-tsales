# Tsuki No Tsales (TᴖT) - Backend

FastAPI backend for the Tsuki No Tsales garage sale storefront.

## Features

- JWT authentication with Argon2 password hashing (`pwdlib`) + Google OAuth support
- Role-based access (`ADMIN`, `DELIVERY`, `CUSTOMER`)
- Products, categories, cart, orders, reviews, and admin revenue reports
- Stripe Checkout integration (`/api/orders/checkout`, `/api/payments/confirm`, `/api/payments/cancel`)
- Neon Postgres (async SQLModel + Alembic migrations)
- Neon Object Storage (`visuals` S3-compatible bucket) for product images, avatars, and branding assets

## Quick start

```powershell
python -m venv .venv
.\.venv\Scripts\pip.exe install aiosmtplib alembic asyncpg authlib boto3 email-validator fastapi greenlet httpx jinja2 "pwdlib[argon2]" pydantic-settings pyjwt python-multipart sqlmodel stripe uvicorn
copy .env.example .env
.\.venv\Scripts\alembic.exe upgrade head
.\.venv\Scripts\python.exe seed.py
.\.venv\Scripts\python.exe main.py
```

API runs on `http://localhost:8084` (Swagger UI at `/docs`).
