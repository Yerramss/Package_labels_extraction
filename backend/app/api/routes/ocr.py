from fastapi import APIRouter, UploadFile, File, HTTPException,Form
import httpx
from app.core.config import settings

router = APIRouter(prefix="/glm_OCR", tags=["glm_OCR"])

# Backend is running inside Docker.
# GLM-OCR service is running on your Mac host.
# GLM_OCR_SERVICE_URL = "http://host.docker.internal:8003/ocr/json"


@router.post("/image-extract")
async def image_extract(file: UploadFile = File(...),prompt: str = Form("")):
    try:
        file_bytes = await file.read()

        files = {
            "file": (
                file.filename,
                file_bytes,
                file.content_type or "application/octet-stream"
            )
        }
        data = {
            "prompt": prompt
        }

        async with httpx.AsyncClient(timeout=300.0) as client:
            response = await client.post(settings.GLM_OCR_SERVICE_URL, files=files,data=data)

        response.raise_for_status()

        return response.json()

    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=502,
            detail=f"GLM-OCR service returned error: {e.response.status_code} - {e.response.text}"
        )

    except httpx.RequestError as e:
        raise HTTPException(
            status_code=502,
            detail=f"Could not connect to GLM-OCR service: {str(e)}"
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Unexpected backend error: {str(e)}"
        )