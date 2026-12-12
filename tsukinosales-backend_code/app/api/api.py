from fastapi import APIRouter, HTTPException
from fastapi.responses import RedirectResponse
from app.api.auth import router as auth_router
from app.api.users import router as users_router
from app.api.category import router as category_router
from app.api.product import router as product_router
from app.api.cart import router as cart_router
from app.api.order import router as order_router
from app.api.review import router as review_router
from app.api.report import router as report_router
from app.api.payment import router as payment_router
from app.core.config import settings
from app.services.upload import build_public_object_url

BRANDING_ASSETS = {
    "logo_banner.png": "branding/logo_banner.png",
    "tnt.png": "branding/tnt.png",
    "tsuki.png": "branding/tsuki.png",
}

api_router = APIRouter()

def _branding_url(filename: str) -> str:
    key = BRANDING_ASSETS[filename]
    if settings.AWS_ENDPOINT_URL_S3 and settings.AWS_BUCKET_NAME:
        return build_public_object_url(key)
    return f"{settings.BACKEND_URL.rstrip('/')}/uploads/{key}"

@api_router.get('/health')
async def health_check():
    return {"message":"API is working"}

@api_router.get('/branding')
async def get_branding_assets():
    return {
        "status": 200,
        "message": "Branding assets fetched",
        "data": {
            "logoBanner": _branding_url("logo_banner.png"),
            "tnt": _branding_url("tnt.png"),
            "tsuki": _branding_url("tsuki.png"),
        },
    }

@api_router.get('/branding/{filename}')
async def serve_branding_asset(filename: str):
    if filename not in BRANDING_ASSETS:
        raise HTTPException(status_code=404, detail="Branding asset not found")
    return RedirectResponse(url=_branding_url(filename), status_code=307)

api_router.include_router(auth_router)
api_router.include_router(users_router)
api_router.include_router(category_router)
api_router.include_router(product_router)
api_router.include_router(cart_router)
api_router.include_router(order_router)
api_router.include_router(review_router)
api_router.include_router(report_router)
api_router.include_router(payment_router)
