"""
SkillBridge AI - Career Transition Schemas

Schemas for simulating and tracking career transition plans built on the
NetworkX career pathway graph.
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
    """Payload to simulate and persist a career transition analysis."""

    source_career_id: ObjectIdStr
    target_career_id: ObjectIdStr
    max_hops: int = Field(default=4, ge=1, le=6)
    max_paths: int = Field(default=5, ge=1, le=20)
    min_edge_feasibility: Percentage = 25.0


class CareerTransitionUpdateRequest(StrictRequestModel):
    """Payload to update a transition plan status or progress."""

    status: CareerTransitionStatus | None = None
    progress_percentage: Percentage | None = None
    estimated_effort_hours: float | None = Field(default=None, ge=0.0, le=20000.0)


class CareerTransitionResponse(ResponseModel, TimestampMixin):
    """Career transition record including ranked graph routes and assumptions."""

    id: ObjectIdStr
    user_id: ObjectIdStr
    source_career_id: ObjectIdStr
    source_career_title: str | None = None
    target_career_id: ObjectIdStr
    target_career_title: str | None = None
    path_career_ids: list[ObjectIdStr] = Field(default_factory=list)
    path_career_titles: list[str] = Field(default_factory=list)
    required_skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    required_skill_names: list[str] = Field(default_factory=list)
    estimated_effort_hours: float | None = Field(default=None, ge=0.0)
    effort_assumptions: str | None = None
    feasibility_score: Percentage | None = None
    progress_percentage: Percentage = 0.0
    routes_found: int = Field(default=0, ge=0)
    routes: list[dict] = Field(default_factory=list)
    status: CareerTransitionStatus = CareerTransitionStatus.ANALYZED
