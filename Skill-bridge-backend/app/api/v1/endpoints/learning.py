"""
SkillBridge AI - Learning Resources & Personalized Roadmaps Endpoints

Provides learning resource listing/filtering/registration, gap-matched
resource recommendations, roadmap generation, retrieval, and progress tracking.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query, status

from app.core.constants import (
    LearningProgressStatus,
    LearningResourceType,
    SkillProficiency,
    UserRole,
)
from app.database.mongodb import get_database
from app.dependencies.authentication import CurrentUser, get_current_user
from app.dependencies.authorization import require_admin
from app.dependencies.pagination import PaginationParams, get_pagination_params
from app.schemas.common import APIResponse, PaginatedResponse
from app.schemas.learning import (
    LearningResourceCreateRequest,
    LearningResourceResponse,
    LearningRoadmapCreateRequest,
    LearningRoadmapResponse,
    RoadmapProgressUpdateRequest,
    RoadmapStepUpdateRequest,
)
from app.services.learning_service import LearningService
from app.utils.response_utils import paginated_response

router = APIRouter(prefix="/learning", tags=["Learning"])


# ----------------------------------------------------------------------
# Learning Resources
# ----------------------------------------------------------------------

@router.get(
    "/resources",
    response_model=PaginatedResponse[LearningResourceResponse],
    summary="List and filter registered learning resources",
)
def list_resources(
    resource_type: LearningResourceType | None = Query(default=None),
    difficulty: SkillProficiency | None = Query(default=None),
    skill_id: str | None = Query(default=None),
    search: str | None = Query(default=None, max_length=150),
    pagination: PaginationParams = Depends(get_pagination_params),
) -> dict:
    service = LearningService(get_database())
    items, total = service.list_resources(
        resource_type=resource_type,
        difficulty=difficulty,
        skill_id=skill_id,
        search=search,
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return paginated_response(
        items,
        page=pagination.page,
        page_size=pagination.page_size,
        total_items=total,
        message="Learning resources retrieved.",
    )


@router.post(
    "/resources",
    response_model=APIResponse[LearningResourceResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Register a learning resource (admin only)",
)
def create_resource(
    payload: LearningResourceCreateRequest,
    admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = LearningService(get_database())
    resource = service.create_resource(
        title=payload.title,
        description=payload.description,
        provider=payload.provider,
        url=payload.url,
        resource_type=payload.resource_type,
        skill_ids=payload.skill_ids,
        difficulty=payload.difficulty,
        is_verified=payload.is_verified,
        actor_id=admin["_id"],
    )
    return {
        "success": True,
        "message": "Learning resource created.",
        "data": resource,
    }


@router.get(
    "/resources/recommendations",
    response_model=APIResponse[list[LearningResourceResponse]],
    summary="Recommend learning resources matched to missing/weak skills for a career",
)
def recommend_resources(
    career_id: str = Query(...),
    limit: int = Query(default=20, ge=1, le=50),
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = LearningService(get_database())
    items = service.recommend_resources_for_career(
        user_id=current_user["_id"],
        career_id=career_id,
        limit=limit,
    )
    return {
        "success": True,
        "message": "Recommended learning resources retrieved.",
        "data": items,
    }


# ----------------------------------------------------------------------
# Learning Roadmaps
# ----------------------------------------------------------------------

@router.post(
    "/roadmaps",
    response_model=APIResponse[LearningRoadmapResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Generate a personalized learning roadmap for a target career",
)
def generate_roadmap(
    payload: LearningRoadmapCreateRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = LearningService(get_database())
    roadmap = service.generate_roadmap(
        user_id=current_user["_id"],
        target_career_id=payload.target_career_id,
        title=payload.title,
        description=payload.description,
    )
    return {
        "success": True,
        "message": "Learning roadmap generated.",
        "data": roadmap,
    }


@router.get(
    "/roadmaps",
    response_model=PaginatedResponse[LearningRoadmapResponse],
    summary="List authenticated user's learning roadmaps",
)
def list_my_roadmaps(
    roadmap_status: LearningProgressStatus | None = Query(default=None, alias="status"),
    pagination: PaginationParams = Depends(get_pagination_params),
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = LearningService(get_database())
    items, total = service.list_user_roadmaps(
        user_id=current_user["_id"],
        status=roadmap_status,
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return paginated_response(
        items,
        page=pagination.page,
        page_size=pagination.page_size,
        total_items=total,
        message="Learning roadmaps retrieved.",
    )


@router.get(
    "/roadmaps/{roadmap_id}",
    response_model=APIResponse[LearningRoadmapResponse],
    summary="Retrieve a specific learning roadmap",
)
def get_roadmap(
    roadmap_id: str,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = LearningService(get_database())
    is_admin = current_user.get("role") == UserRole.ADMIN.value
    roadmap = service.get_roadmap_by_id(
        roadmap_id=roadmap_id,
        requester_id=current_user["_id"],
        is_admin=is_admin,
    )
    return {
        "success": True,
        "message": "Learning roadmap retrieved.",
        "data": roadmap,
    }


@router.patch(
    "/roadmaps/{roadmap_id}/progress",
    response_model=APIResponse[LearningRoadmapResponse],
    summary="Update overall learning roadmap status",
)
def update_roadmap_progress(
    roadmap_id: str,
    payload: RoadmapProgressUpdateRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = LearningService(get_database())
    is_admin = current_user.get("role") == UserRole.ADMIN.value
    roadmap = service.update_roadmap_status(
        roadmap_id=roadmap_id,
        requester_id=current_user["_id"],
        status=payload.status,
        is_admin=is_admin,
    )
    return {
        "success": True,
        "message": "Roadmap status updated.",
        "data": roadmap,
    }


@router.patch(
    "/roadmaps/{roadmap_id}/steps/{step_order}",
    response_model=APIResponse[LearningRoadmapResponse],
    summary="Update completion status for an individual roadmap step",
)
def update_roadmap_step(
    roadmap_id: str,
    step_order: int,
    payload: RoadmapStepUpdateRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = LearningService(get_database())
    is_admin = current_user.get("role") == UserRole.ADMIN.value
    roadmap = service.update_roadmap_step(
        roadmap_id=roadmap_id,
        step_order=step_order,
        status=payload.status,
        requester_id=current_user["_id"],
        is_admin=is_admin,
    )
    return {
        "success": True,
        "message": "Roadmap step updated.",
        "data": roadmap,
    }
