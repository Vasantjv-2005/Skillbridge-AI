"""
SkillBridge AI - Career Transition Simulator Endpoints

Authenticated endpoints for simulating, persisting, listing, retrieving,
and updating career transition plans built on the NetworkX graph.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query, status

from app.core.constants import CareerTransitionStatus, UserRole
from app.database.mongodb import get_database
from app.dependencies.authentication import CurrentUser, get_current_user
from app.dependencies.pagination import PaginationParams, get_pagination_params
from app.schemas.common import APIResponse, PaginatedResponse
from app.schemas.transition import (
    CareerTransitionCreateRequest,
    CareerTransitionResponse,
    CareerTransitionUpdateRequest,
)
from app.services.transition_service import TransitionService
from app.utils.response_utils import paginated_response

router = APIRouter(prefix="/transitions", tags=["Career Transitions"])


@router.post(
    "",
    response_model=APIResponse[CareerTransitionResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Simulate and persist a career transition plan",
)
def create_transition(
    payload: CareerTransitionCreateRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = TransitionService(get_database())
    result = service.simulate_and_save(
        user_id=current_user["_id"],
        source_career_id=payload.source_career_id,
        target_career_id=payload.target_career_id,
        max_hops=payload.max_hops,
        max_paths=payload.max_paths,
        min_edge_feasibility=payload.min_edge_feasibility,
    )
    return {
        "success": True,
        "message": "Career transition simulation completed.",
        "data": result,
    }


@router.get(
    "",
    response_model=PaginatedResponse[CareerTransitionResponse],
    summary="List authenticated user's career transition plans",
)
def list_my_transitions(
    transition_status: CareerTransitionStatus | None = Query(default=None, alias="status"),
    pagination: PaginationParams = Depends(get_pagination_params),
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = TransitionService(get_database())
    items, total = service.list_user_transitions(
        user_id=current_user["_id"],
        status=transition_status,
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return paginated_response(
        items,
        page=pagination.page,
        page_size=pagination.page_size,
        total_items=total,
        message="Career transitions retrieved.",
    )


@router.get(
    "/{transition_id}",
    response_model=APIResponse[CareerTransitionResponse],
    summary="Retrieve a specific career transition plan",
)
def get_transition(
    transition_id: str,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = TransitionService(get_database())
    is_admin = current_user.get("role") == UserRole.ADMIN.value
    result = service.get_transition_by_id(
        transition_id=transition_id,
        requester_id=current_user["_id"],
        is_admin=is_admin,
    )
    return {
        "success": True,
        "message": "Career transition retrieved.",
        "data": result,
    }


@router.patch(
    "/{transition_id}",
    response_model=APIResponse[CareerTransitionResponse],
    summary="Update transition status, progress, or effort estimate",
)
def update_transition(
    transition_id: str,
    payload: CareerTransitionUpdateRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = TransitionService(get_database())
    is_admin = current_user.get("role") == UserRole.ADMIN.value
    result = service.update_transition(
        transition_id=transition_id,
        requester_id=current_user["_id"],
        is_admin=is_admin,
        status=payload.status,
        progress_percentage=payload.progress_percentage,
        estimated_effort_hours=payload.estimated_effort_hours,
    )
    return {
        "success": True,
        "message": "Career transition updated.",
        "data": result,
    }
