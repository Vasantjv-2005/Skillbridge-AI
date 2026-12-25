"""
SkillBridge AI - Career Recommendation Endpoints

Authenticated endpoints for generating, listing, and retrieving
weighted, explainable career recommendations.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from app.core.constants import UserRole
from app.database.mongodb import get_database
from app.dependencies.authentication import CurrentUser, get_current_user
from app.dependencies.pagination import PaginationParams, get_pagination_params
from app.schemas.common import APIResponse, PaginatedResponse
from app.schemas.recommendation import RecommendationRequest, RecommendationResponse
from app.services.recommendation_service import RecommendationService
from app.utils.response_utils import paginated_response

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


@router.post(
    "/generate",
    response_model=APIResponse[list[RecommendationResponse]],
    summary="Generate and save weighted career recommendations",
)
def generate_recommendations(
    payload: RecommendationRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = RecommendationService(get_database())
    items = service.generate_recommendations(
        user_id=current_user["_id"],
        limit=payload.limit,
        industry=payload.industry,
        min_match_score=payload.min_match_score,
    )
    return {
        "success": True,
        "message": "Career recommendations generated.",
        "data": items,
    }


@router.get(
    "",
    response_model=PaginatedResponse[RecommendationResponse],
    summary="List saved career recommendations for the authenticated user",
)
def list_my_recommendations(
    min_match_score: float | None = Query(default=None, ge=0.0, le=100.0),
    career_id: str | None = Query(default=None),
    pagination: PaginationParams = Depends(get_pagination_params),
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = RecommendationService(get_database())
    items, total = service.list_user_recommendations(
        user_id=current_user["_id"],
        min_match_score=min_match_score,
        career_id=career_id,
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return paginated_response(
        items,
        page=pagination.page,
        page_size=pagination.page_size,
        total_items=total,
        message="Career recommendations retrieved.",
    )


@router.get(
    "/{recommendation_id}",
    response_model=APIResponse[RecommendationResponse],
    summary="Retrieve a specific saved career recommendation",
)
def get_recommendation(
    recommendation_id: str,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = RecommendationService(get_database())
    is_admin = current_user.get("role") == UserRole.ADMIN.value
    item = service.get_recommendation_by_id(
        recommendation_id=recommendation_id,
        requester_id=current_user["_id"],
        is_admin=is_admin,
    )
    return {
        "success": True,
        "message": "Career recommendation retrieved.",
        "data": item,
    }
