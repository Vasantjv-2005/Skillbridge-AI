"""
SkillBridge AI - Resume Processing Schemas

Schemas for resume upload metadata, extracted candidate skills,
education/experience extraction outputs, and processing status.
Raw resume binaries and unnecessary PII are excluded from responses.
"""

from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import Field

from app.core.constants import SkillCategory
from app.schemas.common import ResponseModel, UnitScore

ResumeStatus = Literal["pending", "in_progress", "completed", "failed"]


class ExtractedSkillItem(ResponseModel):
    """Normalized candidate skill extracted from a resume."""

    raw_text: str
    normalized_name: str
    canonical_name: str | None = None
    skill_id: str | None = None
    category: SkillCategory = SkillCategory.OTHER
    confidence: UnitScore = 0.0
    matched_method: str = "dictionary"
    persisted: bool = False


class ExtractedEducationItem(ResponseModel):
    """Structured education entry extracted from resume text."""

    degree: str | None = None
    field_of_study: str | None = None
    institution: str | None = None
    year: str | None = None
    raw_line: str


class ExtractedExperienceItem(ResponseModel):
    """Structured experience entry extracted from resume text."""

    title: str | None = None
    company: str | None = None
    duration: str | None = None
    raw_line: str


class ResumeProcessingSummary(ResponseModel):
    """Compact summary of an uploaded and processed resume."""

    resume_id: str
    filename: str
    extension: str
    content_type: str | None = None
    file_size_bytes: int = Field(ge=0)
    sha256: str
    status: ResumeStatus
    page_count: int | None = Field(default=None, ge=0)
    character_count: int = Field(default=0, ge=0)
    extracted_skill_count: int = Field(default=0, ge=0)
    persisted_skill_count: int = Field(default=0, ge=0)
    education_count: int = Field(default=0, ge=0)
    experience_count: int = Field(default=0, ge=0)
    error_message: str | None = None
    uploaded_at: datetime | None = None
    processed_at: datetime | None = None


class ResumeProcessingDetail(ResumeProcessingSummary):
    """Detailed resume processing result without storing raw sensitive content."""

    extracted_skills: list[ExtractedSkillItem] = Field(default_factory=list)
    education: list[ExtractedEducationItem] = Field(default_factory=list)
    experience: list[ExtractedExperienceItem] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)
