"""
SkillBridge AI - Resume Processing Endpoints

Secure upload, extraction status retrieval, and deletion of resume
processing records. Raw file binaries are never stored or executed.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, File, Request, UploadFile, status

from app.core.config import settings
from app.core.exceptions import FileTooLargeException
from app.database.mongodb import get_database
from app.dependencies.authentication import CurrentUser, get_current_user
from app.schemas.common import APIResponse, MessageResponse
from app.schemas.resume import ResumeProcessingDetail, ResumeProcessingSummary
from app.services.resume_service import ResumeService

router = APIRouter(prefix="/resumes", tags=["Resumes"])


@router.post(
    "/upload",
    response_model=APIResponse[ResumeProcessingDetail],
    status_code=status.HTTP_201_CREATED,
    summary="Upload and process a PDF or DOCX resume",
)
def upload_resume(
    request: Request,
    file: UploadFile = File(...),
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    # Read at most max_size + 1 bytes to prevent unbounded memory consumption.
    max_bytes = settings.MAX_UPLOAD_SIZE_BYTES
    content = file.file.read(max_bytes + 1)
    if len(content) > max_bytes:
        raise FileTooLargeException(
            f"Uploaded file exceeds maximum allowed size of {max_bytes} bytes."
        )

    service = ResumeService(get_database())
    result = service.process_upload(
        user_id=current_user["_id"],
        filename=file.filename,
        content_type=file.content_type,
        content=content,
        ip_address=request.client.host if request.client else None,
    )
    return {
        "success": True,
        "message": "Resume processed successfully.",
        "data": result,
    }


@router.get(
    "",
    response_model=APIResponse[list[ResumeProcessingSummary]],
    summary="List authenticated user's processed resumes",
)
def list_resumes(current_user: CurrentUser = Depends(get_current_user)) -> dict:
    service = ResumeService(get_database())
    items = service.list_user_resumes(current_user["_id"])
    return {"success": True, "message": "Resumes retrieved.", "data": items}


@router.get(
    "/{resume_id}",
    response_model=APIResponse[ResumeProcessingDetail],
    summary="Retrieve processing details for a resume",
)
def get_resume(
    resume_id: str,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = ResumeService(get_database())
    item = service.get_user_resume(current_user["_id"], resume_id)
    return {"success": True, "message": "Resume retrieved.", "data": item}


@router.delete(
    "/{resume_id}",
    response_model=APIResponse[MessageResponse],
    summary="Delete a resume processing record",
)
def delete_resume(
    resume_id: str,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = ResumeService(get_database())
    service.delete_user_resume(current_user["_id"], resume_id)
    return {
        "success": True,
        "message": "Resume record deleted.",
        "data": {"message": "Resume record deleted."},
    }
