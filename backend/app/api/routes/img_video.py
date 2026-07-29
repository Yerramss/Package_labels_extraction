from pathlib import Path
import shutil
import uuid

from fastapi import APIRouter, File, HTTPException, UploadFile


router = APIRouter(prefix="/img_video", tags=["img_video"])

UPLOAD_DIR = Path("uploads")
IMAGE_DIR = UPLOAD_DIR / "images"
VIDEO_DIR = UPLOAD_DIR / "videos"

IMAGE_DIR.mkdir(parents=True, exist_ok=True)
VIDEO_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
}

ALLOWED_VIDEO_TYPES = {
    "video/mp4",
    "video/webm",
    "video/quicktime",
}


@router.post("/upload")
async def upload_media(file: UploadFile = File(...)):
    content_type = file.content_type

    if content_type in ALLOWED_IMAGE_TYPES:
        folder = IMAGE_DIR
        media_type = "image"
    elif content_type in ALLOWED_VIDEO_TYPES:
        folder = VIDEO_DIR
        media_type = "video"
    else:
        raise HTTPException(
            status_code=400,
            detail="Only image and video files are allowed",
        )

    original_extension = Path(file.filename or "").suffix

    if not original_extension:
        raise HTTPException(
            status_code=400,
            detail="File must have an extension",
        )

    safe_filename = f"{uuid.uuid4()}{original_extension}"
    file_path = folder / safe_filename

    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    finally:
        file.file.close()

    file_url = f"/uploads/{media_type}s/{safe_filename}"

    return {
        "message": "File uploaded successfully",
        "media_type": media_type,
        "filename": safe_filename,
        "original_filename": file.filename,
        "content_type": content_type,
        "url": file_url,
    }