from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
import stripe
from app.api.api import api_router
from app.core.exceptions import ApiException, api_exception_handler
from app.db.session import engine
from app.core.config import settings
from sqlmodel import text

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Attempting to connect to DB")

    async with engine.begin() as conn:
        await conn.execute(text("SELECT 1"))

    print("Successfully connected to DB")

    yield

app = FastAPI(title="Tsuki No Tsales (TnT) API", version="0.1.0", lifespan=lifespan)

Path("uploads").mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

allowed_origins = list(
    dict.fromkeys(
        [
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            settings.FRONTEND_URL.rstrip("/"),
        ]
    )
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_exception_handler(ApiException, api_exception_handler)

@app.exception_handler(stripe.StripeError)
async def stripe_exception_handler(_request: Request, exc: stripe.StripeError):
    return JSONResponse(
        status_code=400,
        content={
            "status": 400,
            "message": f"Payment provider Error: {str(exc)}",
        },
    )

@app.exception_handler(Exception)
async def general_exception_handler(_request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "status": 500,
            "message": "An unexpected eror occured",
            "details": str(exc),
        },
    )

app.include_router(api_router, prefix="/api")
