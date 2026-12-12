from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):

    # -- CORE SETTINGS --
    PROJECT_NAME: str = "Tsuki No Tsales"
    BACKEND_URL: str = "http://localhost:8084"
    FRONTEND_URL: str = "http://localhost:3000"

    # --- DATABASE --
    DATABASE_URL: str

    # JWT SECURITY VARIABLE
    SECRETE_JWT_KEY: str

    # SMTP EMAIL VARIABLES (optional for local testing)
    MAIL_USER: str = ""
    MAIL_PASS: str = ""
    MAIL_HOST: str = ""
    MAIL_PORT: int = 587
    MAIL_FROM: str = "Tsuki No Tsales (TnT) Support <noreply@tsukinotsales.local>"

    DELIVERY_PERSON_EMAIL: str = ""

    RESET_PASSWORD_URL: str = "http://localhost:3000/reset-password?code="

    # FILE STORAGE / NEON OBJECT STORAGE (S3-compatible)
    USE_S3: bool = True
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    AWS_ENDPOINT_URL_S3: str = ""
    AWS_ACCESS_KEY: str = ""
    AWS_SECRET_KEY: str = ""
    AWS_BUCKET_NAME: str = "visuals"
    AWS_REGION: str = "eu-central-1"

    # STRIPE
    STRIPE_SECRET_KEY: str = ""

    PAYMENT_CONFIRMATION_URL: str = "http://localhost:3000/payment/success"
    PAYMENT_CANCEL_URL: str = "http://localhost:3000/payment/cancel"

    # GOOGLE OAUTH CREDENTIAL
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GOOGLE_REDIRECT_URI: str = "http://localhost:8084/api/auth/google/callback"

    # -- LOAD CONFIGURATION --
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

settings = Settings()
