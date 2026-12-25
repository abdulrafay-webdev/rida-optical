import base64
from pathlib import Path
import httpx
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from app.api.deps import get_current_admin
from app.core.config import settings
from app.models.user import User

router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"}
MAX_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


@router.post("/upload", summary="Admin: Upload image directly to ImageKit CDN")
async def upload_image(
    file: UploadFile = File(...),
    folder: str = "/rida-optical",
    admin: User = Depends(get_current_admin),
):
    if not settings.IMAGEKIT_PRIVATE_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="ImageKit private key is not configured on the server.",
        )

    if file.content_type and file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type: {file.content_type}. Please choose a JPG, PNG, WebP, or GIF image.",
        )

    content = await file.read()
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )
    if len(content) > MAX_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image is too large. Maximum allowed size is 10 MB.",
        )

    safe_name = Path(file.filename or "image.jpg").name.replace(" ", "_")
    encoded_file = base64.b64encode(content).decode("utf-8")

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                "https://upload.imagekit.io/api/v1/files/upload",
                auth=(settings.IMAGEKIT_PRIVATE_KEY, ""),
                data={
                    "file": encoded_file,
                    "fileName": safe_name,
                    "folder": folder,
                    "useUniqueFileName": "true",
                },
            )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Failed to connect to ImageKit: {exc}",
        )

    if response.status_code not in (200, 201):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"ImageKit upload failed ({response.status_code}): {response.text}",
        )

    data = response.json()
    return {
        "success": True,
        "url": data.get("url"),
        "file_id": data.get("fileId"),
        "name": data.get("name"),
    }
