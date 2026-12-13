# Tsuki No Tsales (TᴖT)

An end-of-year online garage sale where negative feelings and personal roadblocks are turned into used objects you can browse, add to a cart, and buy. Built with a brutalist 90s/2000s HTML storefront backed by a full e-commerce API.





https://github.com/user-attachments/assets/570db0b7-7288-41b5-9d6c-84529d68ac49





## Stack

- **Backend:** FastAPI, SQLModel, async SQLAlchemy, Alembic, `asyncpg`, Argon2 (`pwdlib`), PyJWT, Stripe Checkout, `boto3`
- **Database & storage:** Neon Postgres + Neon Object Storage (`visuals` bucket)
- **Frontend:** Next.js 16, React 19, TypeScript

## Structure

- `tsukinosales-backend_code/`: REST API, auth, cart, orders, reviews, admin reports, Stripe checkout, and media uploads
- `tsukinosales-frontend_code/`: Storefront, cart, checkout flow, order history, and admin/delivery dashboards

## Run locally

### Backend (`http://localhost:8084`)

```powershell
cd tsukinosales-backend_code
python -m venv .venv
.\.venv\Scripts\pip.exe install aiosmtplib alembic asyncpg authlib boto3 email-validator fastapi greenlet httpx jinja2 "pwdlib[argon2]" pydantic-settings pyjwt python-multipart sqlmodel stripe uvicorn
copy .env.example .env
.\.venv\Scripts\alembic.exe upgrade head
.\.venv\Scripts\python.exe seed.py
.\.venv\Scripts\python.exe main.py
```

Fill in `DATABASE_URL` and `SECRETE_JWT_KEY` in `.env` before running migrations (and `STRIPE_SECRET_KEY` with a Stripe test key for checkout). Swagger docs live at `http://localhost:8084/docs`.

Running `seed.py` populates sample catalog items and local dev accounts (blocked when `ENVIRONMENT=production`). Change or remove seeded accounts before deploying.

### Frontend (`http://localhost:3000`)

```powershell
cd tsukinosales-frontend_code
copy .env.example .env.local
npm install
npm run dev
```

Set `NEXT_PUBLIC_BACKEND_URL` to your deployed API URL in production.
