"""
SkillBridge AI - Career Transition Schemas

Schemas for tracking career transition plans between roles.
"""

from __future__ import annotations

from pydantic import Field

from app.core.constants import CareerTransitionStatus
from app.schemas.common import (
    ObjectIdStr,
    Percentage,
    ResponseModel,
    StrictRequestModel,
    TimestampMixin,
)


class CareerTransitionCreateRequest(StrictRequestModel):
    """Payload to create a career transition plan."""

    source_career_id: ObjectIdStr
    target_career_id: ObjectIdStr
    path_career_ids: list[ObjectIdStr] = Field(default_factory=list, max_length=10)
    required_skill_ids: list[ObjectIdStr] = Field(default_factory=list, max_length=200)
    estimated_effort_hours: float | None = Field(default=None, ge=0.0, le=20000.0)
    feasibility_score: Percentage | None = None


class CareerTransitionUpdateRequest(StrictRequestModel):
    """Payload to update a transition plan status or effort estimate."""

    status: CareerTransitionStatus | None = None
    estimated_effort_hours: float | None = Field(default=None, ge=0.0, le=20000.0)


class CareerTransitionResponse(ResponseModel, TimestampMixin):
    """Career transition record."""

    id: ObjectIdStr
    user_id: ObjectIdStr
    source_career_id: ObjectIdStr
    target_career_id: ObjectIdStr
    path_career_ids: list[ObjectIdStr] = Field(default_factory=list)
    required_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    estimated_effort_hours: float | None = Field(default=None, ge=0.0)
    feasibility_score: Percentage | None = None
    status: CareerTransitionStatus = CareerTransitionStatus.DRAFT
