"""
SkillBridge AI - Learning Resource & Roadmap Schemas

Schemas for validated learning resources and personalized learning roadmaps.
"""

from __future__ import annotations

from pydantic import Field

from app.core.constants import (
    LearningProgressStatus,
    LearningResourceType,
    SkillProficiency,
)
from app.schemas.common import (
    HttpUrlStr,
    ObjectIdStr,
    Percentage,
    ResponseModel,
    StrictRequestModel,
    TimestampMixin,
)


class LearningResourceCreateRequest(StrictRequestModel):
    """Payload to register a validated learning resource."""

    title: str = Field(min_length=2, max_length=300)
    description: str | None = Field(default=None, max_length=5000)
    provider: str | None = Field(default=None, max_length=200)
    url: HttpUrlStr
    resource_type: LearningResourceType = LearningResourceType.COURSE
    skill_ids: list[ObjectIdStr] = Field(default_factory=list, max_length=50)
    difficulty: SkillProficiency = SkillProficiency.BEGINNER
    is_verified: bool = False


class LearningResourceResponse(ResponseModel, TimestampMixin):
    """Learning resource response model."""

    id: ObjectIdStr
    title: str
    description: str | None = None
    provider: str | None = None
    url: str
    resource_type: LearningResourceType
    skill_ids: list[ObjectIdStr] = Field(default_factory=list)
    difficulty: SkillProficiency | None = None
    is_verified: bool = False


class RoadmapStepSchema(StrictRequestModel):
    """Single step within a learning roadmap."""

    step_order: int = Field(ge=1, le=200)
    title: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    skill_id: ObjectIdStr | None = None
    skill_name: str | None = None
    priority: str | None = None
    target_proficiency: SkillProficiency | None = None
    resource_ids: list[ObjectIdStr] = Field(default_factory=list, max_length=20)
    estimated_hours: float | None = Field(default=None, ge=0.0, le=5000.0)
    status: LearningProgressStatus = LearningProgressStatus.NOT_STARTED


class LearningRoadmapCreateRequest(StrictRequestModel):
    """Payload to generate a personalized learning roadmap for a target career."""

    target_career_id: ObjectIdStr
    title: str | None = Field(default=None, min_length=2, max_length=300)
    description: str | None = Field(default=None, max_length=5000)


class RoadmapProgressUpdateRequest(StrictRequestModel):
    """Payload to update overall roadmap status."""

    status: LearningProgressStatus


class RoadmapStepUpdateRequest(StrictRequestModel):
    """Payload to update completion status for a single roadmap step."""

    status: LearningProgressStatus


class LearningRoadmapResponse(ResponseModel, TimestampMixin):
    """Learning roadmap response model."""

    id: ObjectIdStr
    user_id: ObjectIdStr
    target_career_id: ObjectIdStr
    title: str
    description: str | None = None
    steps: list[dict] = Field(default_factory=list)
    status: LearningProgressStatus = LearningProgressStatus.NOT_STARTED
    progress_percentage: Percentage = 0.0
