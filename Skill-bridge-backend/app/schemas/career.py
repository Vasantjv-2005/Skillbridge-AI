"""
SkillBridge AI - Career Catalogue Schemas

Schemas for career profiles, metadata, and structured career skill requirements.
"""

from __future__ import annotations

from pydantic import Field, field_validator

from app.core.constants import (
    CareerDemandLevel,
    SkillProficiency,
    SkillRequirementType,
)
from app.schemas.common import (
    ObjectIdStr,
    ResponseModel,
    StrictRequestModel,
    TimestampMixin,
)
from app.utils.validators import normalize_whitespace


class CareerCreateRequest(StrictRequestModel):
    """Payload to create a career definition."""

    title: str = Field(min_length=2, max_length=200)
    description: str = Field(min_length=10, max_length=5000)
    industry: str | None = Field(default=None, max_length=150)
    seniority_level: str | None = Field(default=None, max_length=100)
    demand_level: CareerDemandLevel | None = None
    career_code: str | None = Field(default=None, max_length=100)
    alternative_titles: list[str] = Field(default_factory=list, max_length=30)
    typical_experience_years: float | None = Field(default=None, ge=0.0, le=50.0)
    source: str | None = Field(default="manual", max_length=100)
    source_version: str | None = Field(default=None, max_length=50)
    is_active: bool = True

    @field_validator("title")
    @classmethod
    def clean_title(cls, value: str) -> str:
        return normalize_whitespace(value)


class CareerUpdateRequest(StrictRequestModel):
    """Payload to update an existing career definition."""

    title: str | None = Field(default=None, min_length=2, max_length=200)
    description: str | None = Field(default=None, min_length=10, max_length=5000)
    industry: str | None = Field(default=None, max_length=150)
    seniority_level: str | None = Field(default=None, max_length=100)
    demand_level: CareerDemandLevel | None = None
    career_code: str | None = Field(default=None, max_length=100)
    alternative_titles: list[str] | None = Field(default=None, max_length=30)
    typical_experience_years: float | None = Field(default=None, ge=0.0, le=50.0)
    source: str | None = Field(default=None, max_length=100)
    source_version: str | None = Field(default=None, max_length=50)
    is_active: bool | None = None


class CareerSkillRequirementCreateRequest(StrictRequestModel):
    """Attach or update a structured skill requirement for a career."""

    skill_id: ObjectIdStr
    importance: SkillRequirementType = SkillRequirementType.MANDATORY
    minimum_proficiency: SkillProficiency = SkillProficiency.INTERMEDIATE
    weight: float = Field(default=1.0, ge=0.0, le=10.0)


class CareerSkillRequirementResponse(ResponseModel, TimestampMixin):
    """Structured skill requirement belonging to a career."""

    id: ObjectIdStr | None = None
    career_id: ObjectIdStr
    skill_id: ObjectIdStr
    skill_name: str | None = None
    normalized_name: str | None = None
    category: str | None = None
    importance: SkillRequirementType
    minimum_proficiency: SkillProficiency
    weight: float = Field(ge=0.0, le=10.0)


class CareerResponse(ResponseModel, TimestampMixin):
    """Career catalogue response payload."""

    id: ObjectIdStr
    title: str
    normalized_title: str
    description: str
    industry: str | None = None
    seniority_level: str | None = None
    demand_level: CareerDemandLevel | None = None
    career_code: str | None = None
    alternative_titles: list[str] = Field(default_factory=list)
    typical_experience_years: float | None = None
    source: str | None = None
    source_version: str | None = None
    is_active: bool = True


class CareerDetailResponse(CareerResponse):
    """Career catalogue entry including structured skill requirements."""

    skills: list[CareerSkillRequirementResponse] = Field(default_factory=list)
    mandatory_skill_count: int = Field(default=0, ge=0)
    preferred_skill_count: int = Field(default=0, ge=0)
    optional_skill_count: int = Field(default=0, ge=0)
