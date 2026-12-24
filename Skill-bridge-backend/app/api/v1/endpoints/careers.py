"""
SkillBridge AI - Career Catalogue Endpoints

Search, filter, retrieve, and manage structured careers and skill requirements.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query, status

from app.core.constants import CareerDemandLevel
from app.database.mongodb import get_database
from app.dependencies.authentication import CurrentUser
from app.dependencies.authorization import require_admin
from app.dependencies.pagination import PaginationParams, get_pagination_params
from app.schemas.career import (
    CareerCreateRequest,
    CareerDetailResponse,
    CareerResponse,
    CareerSkillRequirementCreateRequest,
    CareerSkillRequirementResponse,
    CareerUpdateRequest,
)
from app.schemas.common import APIResponse, MessageResponse, PaginatedResponse
from app.services.career_service import CareerService
from app.utils.response_utils import paginated_response

router = APIRouter(prefix="/careers", tags=["Careers"])


@router.get(
    "",
    response_model=PaginatedResponse[CareerResponse],
    summary="Search and filter careers",
)
def list_careers(
    industry: str | None = Query(default=None, max_length=150),
    seniority_level: str | None = Query(default=None, max_length=100),
    demand_level: CareerDemandLevel | None = Query(default=None),
    search: str | None = Query(default=None, max_length=150),
    pagination: PaginationParams = Depends(get_pagination_params),
) -> dict:
    service = CareerService(get_database())
    items, total = service.list_careers(
        industry=industry,
        seniority_level=seniority_level,
        demand_level=demand_level.value if demand_level else None,
        search=search,
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return paginated_response(
        items,
        page=pagination.page,
        page_size=pagination.page_size,
        total_items=total,
        message="Careers retrieved.",
    )


@router.post(
    "",
    response_model=APIResponse[CareerResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a career profile (admin only)",
)
def create_career(
    payload: CareerCreateRequest,
    admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = CareerService(get_database())
    career = service.create_career(
        title=payload.title,
        description=payload.description,
        industry=payload.industry,
        seniority_level=payload.seniority_level,
        demand_level=payload.demand_level,
        career_code=payload.career_code,
        alternative_titles=payload.alternative_titles,
        typical_experience_years=payload.typical_experience_years,
        source=payload.source,
        source_version=payload.source_version,
        is_active=payload.is_active,
        actor_id=admin["_id"],
    )
    return {"success": True, "message": "Career created.", "data": career}


@router.get(
    "/{career_id}",
    response_model=APIResponse[CareerDetailResponse],
    summary="Retrieve career details with skill requirements",
)
def get_career(career_id: str) -> dict:
    service = CareerService(get_database())
    career = service.get_career_detail(career_id)
    return {"success": True, "message": "Career retrieved.", "data": career}


@router.patch(
    "/{career_id}",
    response_model=APIResponse[CareerResponse],
    summary="Update a career profile (admin only)",
)
def update_career(
    career_id: str,
    payload: CareerUpdateRequest,
    admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = CareerService(get_database())
    career = service.update_career(
        career_id=career_id,
        updates=payload.model_dump(exclude_none=True),
        actor_id=admin["_id"],
    )
    return {"success": True, "message": "Career updated.", "data": career}


@router.put(
    "/{career_id}/skills",
    response_model=APIResponse[CareerSkillRequirementResponse],
    summary="Attach or update a structured skill requirement for a career (admin only)",
)
def set_career_skill(
    career_id: str,
    payload: CareerSkillRequirementCreateRequest,
    _admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = CareerService(get_database())
    link = service.set_career_skill(
        career_id=career_id,
        skill_id=payload.skill_id,
        importance=payload.importance,
        minimum_proficiency=payload.minimum_proficiency,
        weight=payload.weight,
    )
    return {
        "success": True,
        "message": "Career skill requirement saved.",
        "data": link,
    }


@router.delete(
    "/{career_id}/skills/{skill_id}",
    response_model=APIResponse[MessageResponse],
    summary="Remove a skill requirement from a career (admin only)",
)
def remove_career_skill(
    career_id: str,
    skill_id: str,
    _admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = CareerService(get_database())
    service.remove_career_skill(career_id=career_id, skill_id=skill_id)
    return {
        "success": True,
        "message": "Career skill requirement removed.",
        "data": {"message": "Career skill requirement removed."},
    }
