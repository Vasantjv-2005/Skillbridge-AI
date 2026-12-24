"""
SkillBridge AI - Skill Intelligence Schemas

Schemas for canonical skills, user skills, skill relationships,
normalization requests, and transferable-skill analysis results.
"""

from __future__ import annotations

from pydantic import Field, field_validator

from app.core.constants import (
    SkillCategory,
    SkillProficiency,
    SkillRelationshipType,
    SkillSource,
)
from app.schemas.common import (
    ObjectIdStr,
    ResponseModel,
    StrictRequestModel,
    TimestampMixin,
    UnitScore,
)
from app.utils.validators import normalize_key, normalize_whitespace


class SkillCreateRequest(StrictRequestModel):
    """Payload to create a canonical skill in the taxonomy."""

    name: str = Field(min_length=1, max_length=150)
    category: SkillCategory = SkillCategory.TECHNICAL
    subcategory: str | None = Field(default=None, max_length=100)
    description: str | None = Field(default=None, max_length=2000)
    aliases: list[str] = Field(default_factory=list, max_length=50)
    source: str | None = Field(default="manual", max_length=100)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        return normalize_whitespace(value)

    @field_validator("aliases")
    @classmethod
    def clean_aliases(cls, values: list[str]) -> list[str]:
        cleaned: list[str] = []
        seen: set[str] = set()
        for alias in values:
            key = normalize_key(alias)
            if key and key not in seen:
                seen.add(key)
                cleaned.append(normalize_whitespace(alias))
        return cleaned


class SkillUpdateRequest(StrictRequestModel):
    """Payload to update an existing canonical skill."""

    name: str | None = Field(default=None, min_length=1, max_length=150)
    category: SkillCategory | None = None
    subcategory: str | None = Field(default=None, max_length=100)
    description: str | None = Field(default=None, max_length=2000)
    aliases: list[str] | None = Field(default=None, max_length=50)
    is_active: bool | None = None


class SkillResponse(ResponseModel, TimestampMixin):
    """Canonical skill representation."""

    id: ObjectIdStr
    name: str
    normalized_name: str
    category: SkillCategory = SkillCategory.OTHER
    subcategory: str | None = None
    description: str | None = None
    aliases: list[str] = Field(default_factory=list)
    source: str | None = None
    is_active: bool = True


class UserSkillUpsertRequest(StrictRequestModel):
    """Add or update a skill on the authenticated user's profile."""

    skill_id: ObjectIdStr | None = None
    skill_name: str | None = Field(default=None, min_length=1, max_length=150)
    proficiency: SkillProficiency = SkillProficiency.INTERMEDIATE
    years_of_experience: float = Field(default=0.0, ge=0.0, le=60.0)
    source: SkillSource = SkillSource.MANUAL
    confidence: UnitScore = 1.0


class UserSkillUpdateRequest(StrictRequestModel):
    """Update proficiency or experience for an existing user skill."""

    proficiency: SkillProficiency | None = None
    years_of_experience: float | None = Field(default=None, ge=0.0, le=60.0)
    is_verified: bool | None = None


class UserSkillResponse(ResponseModel, TimestampMixin):
    """User skill profile entry."""

    id: ObjectIdStr
    user_id: ObjectIdStr
    skill_id: ObjectIdStr
    skill_name: str | None = None
    normalized_name: str | None = None
    category: SkillCategory | None = None
    proficiency: SkillProficiency
    years_of_experience: float = Field(default=0.0, ge=0.0)
    confidence: UnitScore = 1.0
    is_verified: bool = False
    source: SkillSource = SkillSource.MANUAL


class SkillRelationshipCreateRequest(StrictRequestModel):
    """Create a validated directional or symmetric relationship between two skills."""

    source_skill_id: ObjectIdStr
    target_skill_id: ObjectIdStr
    relationship_type: SkillRelationshipType
    strength: UnitScore = 0.5
    bidirectional: bool = False
    rationale: str | None = Field(default=None, max_length=1000)
    source: str | None = Field(default="manual", max_length=100)


class SkillRelationshipResponse(ResponseModel, TimestampMixin):
    """Skill relationship record."""

    id: ObjectIdStr
    source_skill_id: ObjectIdStr
    target_skill_id: ObjectIdStr
    source_skill_name: str | None = None
    target_skill_name: str | None = None
    relationship_type: SkillRelationshipType
    strength: UnitScore
    bidirectional: bool = False
    rationale: str | None = None
    source: str | None = None


class SkillNormalizationRequest(StrictRequestModel):
    """Request to normalize and classify a batch of raw skill strings."""

    skills: list[str] = Field(min_length=1, max_length=200)


class NormalizedSkillResult(ResponseModel):
    """Deterministic normalization and classification result for one skill."""

    raw_input: str
    normalized_name: str
    canonical_name: str
    category: SkillCategory
    classification_method: str
    confidence: UnitScore
    matched_alias: bool = False


class TransferableSkillItem(ResponseModel):
    """A skill that transfers from a user's current skillset to a target skill."""

    source_skill_id: str
    source_skill_name: str
    target_skill_id: str
    target_skill_name: str
    relationship_type: SkillRelationshipType
    strength: UnitScore
    rationale: str | None = None
