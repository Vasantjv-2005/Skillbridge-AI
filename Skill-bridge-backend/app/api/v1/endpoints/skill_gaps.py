"""
SkillBridge AI - Skill Gap Analysis Endpoints

Authenticated endpoints for computing, listing, and retrieving
proficiency-aware skill gap analyses with strict user data isolation.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from app.core.constants import UserRole
from app.database.mongodb import get_database
from app.dependencies.authentication import CurrentUser, get_current_user
from app.dependencies.pagination import PaginationParams, get_pagination_params
from app.schemas.common import APIResponse, PaginatedResponse
from app.schemas.skill_gap import SkillGapRequest, SkillGapResponse
from app.services.skill_gap_service import SkillGapService
from app.utils.response_utils import paginated_response

router = APIRouter(prefix="/skill-gaps", tags=["Skill Gaps"])


@router.post(
    "/analyze",
    response_model=APIResponse[SkillGapResponse],
    summary="Analyze proficiency-aware skill gaps for a target career",
)
def analyze_skill_gaps(
    payload: SkillGapRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = SkillGapService(get_database())
    result = service.analyze_for_career(
        user_id=current_user["_id"],
        career_id=payload.career_id,
        persist=True,
    )
    return {
        "success": True,
        "message": "Skill gap analysis completed.",
        "data": result,
    }


@router.get(
    "",
    response_model=PaginatedResponse[SkillGapResponse],
    summary="List authenticated user's skill gap analyses",
)
def list_my_skill_gaps(
    career_id: str | None = Query(default=None),
    pagination: PaginationParams = Depends(get_pagination_params),
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = SkillGapService(get_database())
    items, total = service.list_user_analyses(
        user_id=current_user["_id"],
        career_id=career_id,
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return paginated_response(
        items,
        page=pagination.page,
        page_size=pagination.page_size,
        total_items=total,
        message="Skill gap analyses retrieved.",
    )


@router.get(
    "/{analysis_id}",
    response_model=APIResponse[SkillGapResponse],
    summary="Retrieve a specific skill gap analysis",
)
def get_skill_gap_analysis(
    analysis_id: str,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = SkillGapService(get_database())
    is_admin = current_user.get("role") == UserRole.ADMIN.value
    result = service.get_analysis_by_id(
        analysis_id=analysis_id,
        requester_id=current_user["_id"],
        is_admin=is_admin,
    )
    return {
        "success": True,
        "message": "Skill gap analysis retrieved.",
        "data": result,
    }
