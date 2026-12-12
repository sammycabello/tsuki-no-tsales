from pathlib import Path
import secrets
import shutil

import boto3
from botocore.config import Config
from fastapi import UploadFile

from app.core.config import settings
from app.core.exceptions import ApiException

def _get_s3_credentials() -> tuple[str, str]:
    access_key = settings.AWS_ACCESS_KEY_ID or settings.AWS_ACCESS_KEY
    secret_key = settings.AWS_SECRET_ACCESS_KEY or settings.AWS_SECRET_KEY
    return access_key, secret_key

def _is_cloud_storage_ready() -> bool:
    access_key, secret_key = _get_s3_credentials()
    return bool(access_key and secret_key and settings.AWS_BUCKET_NAME)

def get_s3_client():
    access_key, secret_key = _get_s3_credentials()
    kwargs: dict = {
        "aws_access_key_id": access_key,
        "aws_secret_access_key": secret_key,
        "region_name": settings.AWS_REGION or "eu-central-1",
    }
    if settings.AWS_ENDPOINT_URL_S3:
        kwargs["endpoint_url"] = settings.AWS_ENDPOINT_URL_S3
        kwargs["config"] = Config(
            signature_version="s3v4",
            s3={"addressing_style": "path"},
        )
    return boto3.client("s3", **kwargs)

def build_public_object_url(object_key: str) -> str:
    clean_key = object_key.lstrip("/")
    if settings.AWS_ENDPOINT_URL_S3:
        base = settings.AWS_ENDPOINT_URL_S3.rstrip("/")
        return f"{base}/{settings.AWS_BUCKET_NAME}/{clean_key}"
    return f"https://{settings.AWS_BUCKET_NAME}.s3.amazonaws.com/{clean_key}"

async def upload_to_s3(file: UploadFile, folder: str | Path) -> str:
    try:
        folder_str = Path(folder).as_posix().strip("/")
        unique_name = f"{secrets.token_hex(4)}_{file.filename}"
        s3_file_name = f"{folder_str}/{unique_name}"

        s3_client = get_s3_client()
        s3_client.upload_fileobj(
            file.file,
            settings.AWS_BUCKET_NAME,
            s3_file_name,
            ExtraArgs={
                "ContentType": file.content_type or "application/octet-stream",
                "CacheControl": "public, max-age=31536000, immutable",
            },
        )

        return build_public_object_url(s3_file_name)

    except Exception as e:
        raise ApiException(f"Cloud storage upload failed: {str(e)}", 500)

async def upload_file(file: UploadFile, upload_dir: Path) -> str:
    upload_dir.mkdir(parents=True, exist_ok=True)

    unique_name = f"{secrets.token_hex(4)}_{file.filename}"
    file_path = upload_dir / unique_name

    with file_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return f"/{upload_dir.as_posix().strip('/')}/{unique_name}"

async def upload_image(file: UploadFile, folder: str) -> str:
    if _is_cloud_storage_ready() and (settings.USE_S3 or settings.AWS_ENDPOINT_URL_S3):
        return await upload_to_s3(file, folder)
    return await upload_file(file, Path("uploads") / folder)
