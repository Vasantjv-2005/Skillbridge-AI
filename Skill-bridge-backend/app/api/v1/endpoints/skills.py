"""
SkillBridge AI - Skill Intelligence Endpoints

Manages canonical skill taxonomy, normalization/classification,
user skill profiles, skill relationships, and transferable skill lookup.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query, status

from app.core.constants import SkillCategory, SkillRelationshipType
from app.database.mongodb import get_database
from app.dependencies.authentication import CurrentUser, get_current_user
from app.dependencies.authorization import require_admin
from app.dependencies.pagination import PaginationParams, get_pagination_params
from app.schemas.common import APIResponse, MessageResponse, PaginatedResponse
from app.schemas.skill import (
    NormalizedSkillResult,
    SkillCreateRequest,
    SkillNormalizationRequest,
    SkillRelationshipCreateRequest,
    SkillRelationshipResponse,
    SkillResponse,
    SkillUpdateRequest,
    TransferableSkillItem,
    UserSkillResponse,
    UserSkillUpdateRequest,
    UserSkillUpsertRequest,
)
from app.services.skill_classification_service import SkillClassificationService
from app.services.skill_relationship_service import SkillRelationshipService
from app.services.skill_service import SkillService
from app.utils.response_utils import paginated_response

router = APIRouter(prefix="/skills", tags=["Skills"])


@router.get(
    "",
    response_model=PaginatedResponse[SkillResponse],
    summary="Search and list canonical skills",
)
def list_skills(
    category: SkillCategory | None = Query(default=None),
    search: str | None = Query(default=None, max_length=150),
    pagination: PaginationParams = Depends(get_pagination_params),
) -> dict:
    service = SkillService(get_database())
    items, total = service.list_skills(
        category=category.value if category else None,
        search=search,
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return paginated_response(
        items,
        page=pagination.page,
        page_size=pagination.page_size,
        total_items=total,
        message="Skills retrieved.",
    )


@router.post(
    "",
    response_model=APIResponse[SkillResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a canonical skill (admin only)",
)
def create_skill(
    payload: SkillCreateRequest,
    admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = SkillService(get_database())
    skill = service.create_skill(
        name=payload.name,
        category=payload.category,
        subcategory=payload.subcategory,
        description=payload.description,
        aliases=payload.aliases,
        source=payload.source,
        actor_id=admin["_id"],
    )
    return {"success": True, "message": "Skill created.", "data": skill}


@router.post(
    "/normalize",
    response_model=APIResponse[list[NormalizedSkillResult]],
    summary="Deterministically normalize and classify raw skill names",
)
def normalize_skills(
    payload: SkillNormalizationRequest,
    _user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = SkillClassificationService(get_database())
    results = service.normalize_and_classify(payload.skills)
    return {
        "success": True,
        "message": "Skills normalized and classified.",
        "data": results,
    }


@router.get(
    "/me",
    response_model=PaginatedResponse[UserSkillResponse],
    summary="List authenticated user's skill profile",
)
def list_my_skills(
    pagination: PaginationParams = Depends(get_pagination_params),
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = SkillService(get_database())
    items, total = service.list_user_skills(
        current_user["_id"],
        skip=pagination.skip,
        limit=pagination.limit,
    )
    return paginated_response(
        items,
        page=pagination.page,
        page_size=pagination.page_size,
        total_items=total,
        message="User skills retrieved.",
    )


@router.post(
    "/me",
    response_model=APIResponse[UserSkillResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Add or update a skill on authenticated user's profile",
)
def upsert_my_skill(
    payload: UserSkillUpsertRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = SkillService(get_database())
    item = service.upsert_user_skill(
        user_id=current_user["_id"],
        skill_id=payload.skill_id,
        skill_name=payload.skill_name,
        proficiency=payload.proficiency,
        years_of_experience=payload.years_of_experience,
        source=payload.source,
        confidence=payload.confidence,
    )
    return {"success": True, "message": "User skill saved.", "data": item}


@router.patch(
    "/me/{skill_id}",
    response_model=APIResponse[UserSkillResponse],
    summary="Update proficiency or experience for a user skill",
)
def update_my_skill(
    skill_id: str,
    payload: UserSkillUpdateRequest,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = SkillService(get_database())
    item = service.update_user_skill(
        user_id=current_user["_id"],
        skill_id=skill_id,
        proficiency=payload.proficiency,
        years_of_experience=payload.years_of_experience,
        is_verified=payload.is_verified,
    )
    return {"success": True, "message": "User skill updated.", "data": item}


@router.delete(
    "/me/{skill_id}",
    response_model=APIResponse[MessageResponse],
    summary="Remove a skill from authenticated user's profile",
)
def delete_my_skill(
    skill_id: str,
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = SkillService(get_database())
    service.delete_user_skill(user_id=current_user["_id"], skill_id=skill_id)
    return {
        "success": True,
        "message": "User skill removed.",
        "data": {"message": "User skill removed."},
    }


@router.get(
    "/me/transferable",
    response_model=APIResponse[list[TransferableSkillItem]],
    summary="List validated transferable skills reachable from user's skills",
)
def list_my_transferable_skills(
    current_user: CurrentUser = Depends(get_current_user),
) -> dict:
    service = SkillRelationshipService(get_database())
    items = service.find_transferable_skills_for_user(current_user["_id"])
    return {
        "success": True,
        "message": "Transferable skills analyzed.",
        "data": items,
    }


@router.post(
    "/relationships",
    response_model=APIResponse[SkillRelationshipResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a validated skill relationship (admin only)",
)
def create_skill_relationship(
    payload: SkillRelationshipCreateRequest,
    _admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = SkillRelationshipService(get_database())
    rel = service.create_relationship(
        source_skill_id=payload.source_skill_id,
        target_skill_id=payload.target_skill_id,
        relationship_type=payload.relationship_type,
        strength=payload.strength,
        bidirectional=payload.bidirectional,
        rationale=payload.rationale,
        source=payload.source,
    )
    return {
        "success": True,
        "message": "Skill relationship created.",
        "data": rel,
    }


@router.delete(
    "/relationships/{relationship_id}",
    response_model=APIResponse[MessageResponse],
    summary="Delete a skill relationship (admin only)",
)
def delete_skill_relationship(
    relationship_id: str,
    _admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = SkillRelationshipService(get_database())
    service.delete_relationship(relationship_id)
    return {
        "success": True,
        "message": "Skill relationship deleted.",
        "data": {"message": "Skill relationship deleted."},
    }


@router.get(
    "/{skill_id}",
    response_model=APIResponse[SkillResponse],
    summary="Retrieve a canonical skill by ID",
)
def get_skill(skill_id: str) -> dict:
    service = SkillService(get_database())
    skill = service.get_skill(skill_id)
    return {"success": True, "message": "Skill retrieved.", "data": skill}


@router.patch(
    "/{skill_id}",
    response_model=APIResponse[SkillResponse],
    summary="Update a canonical skill (admin only)",
)
def update_skill(
    skill_id: str,
    payload: SkillUpdateRequest,
    admin: CurrentUser = Depends(require_admin()),
) -> dict:
    service = SkillService(get_database())
    skill = service.update_skill(
        skill_id=skill_id,
        updates=payload.model_dump(exclude_none=True),
        actor_id=admin["_id"],
    )
    return {"success": True, "message": "Skill updated.", "data": skill}


@router.get(
    "/{skill_id}/relationships",
    response_model=APIResponse[list[SkillRelationshipResponse]],
    summary="List validated relationships for a canonical skill",
)
def list_skill_relationships(
    skill_id: str,
    relationship_type: SkillRelationshipType | None = Query(default=None),
) -> dict:
    service = SkillRelationshipService(get_database())
    items = service.list_for_skill(
        skill_id,
        relationship_type=relationship_type,
    )
    return {
        "success": True,
        "message": "Skill relationships retrieved.",
        "data": items,
    }
