"""
SkillBridge AI - User Profile Endpoints

Authenticated retrieval and update of the current user's profile.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends

from app.database.mongodb import get_database
from app.dependencies.authentication import CurrentUser, get_current_user
from app.schemas.common import APIResponse
from app.schemas.profile import ProfileResponse, ProfileUpdateRequest
from app.services.profile_service import ProfileService

router = APIRouter(prefix="/profiles", tags=["Profiles"])


@router.get(
    "/me",
    response_model=APIResponse[ProfileResponse],
    summary="Retrieve authenticated user's profile",
)
def get_my_profile(current_user: CurrentUser = Depends(get_current_user)) -> dict:
    service = ProfileService(get_database())
    profile = service.get_my_profile(current_user["_id"])
    return {"success": True, "message": "Profile retrieved.", "data": profile}


@router.put(
    "/me",
    response_model=APIResponse[ProfileResponse],
    summary="Create or update authenticated user's profile",
)
def upsert_my_profile(
    payload: ProfileUpdateRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = ProfileService(get_database())
    updates = payload.model_dump(exclude_none=True)
    profile = service.upsert_my_profile(current_user["_id"], updates)
    return {"success": True, "message": "Profile saved.", "data": profile}
