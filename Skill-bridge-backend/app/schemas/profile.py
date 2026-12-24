"""
SkillBridge AI - User Profile Schemas

Schemas for personal profile metadata, education records, and work experience.
"""

from __future__ import annotations

from pydantic import Field

from app.schemas.common import (
    ObjectIdStr,
    ResponseModel,
    StrictRequestModel,
    TimestampMixin,
)


class EducationEntry(StrictRequestModel):
    """Structured education entry."""

    institution: str | None = Field(default=None, max_length=200)
    degree: str | None = Field(default=None, max_length=150)
    field_of_study: str | None = Field(default=None, max_length=150)
    start_year: int | None = Field(default=None, ge=1950, le=2100)
    end_year: int | None = Field(default=None, ge=1950, le=2100)
    description: str | None = Field(default=None, max_length=1000)


class ExperienceEntry(StrictRequestModel):
    """Structured professional experience entry."""

    title: str | None = Field(default=None, max_length=200)
    company: str | None = Field(default=None, max_length=200)
    location: str | None = Field(default=None, max_length=200)
    start_date: str | None = Field(default=None, max_length=40)
    end_date: str | None = Field(default=None, max_length=40)
    is_current: bool = False
    description: str | None = Field(default=None, max_length=3000)


class ProfileUpdateRequest(StrictRequestModel):
    """Payload to create or update the authenticated user's profile."""

    full_name: str | None = Field(default=None, min_length=1, max_length=150)
    headline: str | None = Field(default=None, max_length=250)
    summary: str | None = Field(default=None, max_length=5000)
    location: str | None = Field(default=None, max_length=250)
    education: list[EducationEntry] | None = Field(default=None, max_length=25)
    experience: list[ExperienceEntry] | None = Field(default=None, max_length=50)


class ProfileResponse(ResponseModel, TimestampMixin):
    """Client-safe user profile representation."""

    id: ObjectIdStr | None = None
    user_id: ObjectIdStr
    full_name: str | None = None
    headline: str | None = None
    summary: str | None = None
    location: str | None = None
    education: list[dict] = Field(default_factory=list)
    experience: list[dict] = Field(default_factory=list)
    resume_count: int = Field(default=0, ge=0)
