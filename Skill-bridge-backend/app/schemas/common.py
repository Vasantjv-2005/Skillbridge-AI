"""
SkillBridge AI - Common Pydantic Schemas

Reusable base models, annotated validators, response envelopes,
and pagination schemas shared across all API domains.
"""

from __future__ import annotations

from datetime import datetime
from typing import Annotated, Any, Generic, TypeVar

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    Field,
)

from app.utils.id_utils import is_valid_object_id
from app.utils.validators import validate_http_url

T = TypeVar("T")


def _validate_object_id_str(value: str) -> str:
    cleaned = value.strip()
    if not is_valid_object_id(cleaned):
        raise ValueError("Must be a valid 24-character MongoDB ObjectId.")
    return cleaned


ObjectIdStr = Annotated[str, AfterValidator(_validate_object_id_str)]
HttpUrlStr = Annotated[str, AfterValidator(validate_http_url)]
Percentage = Annotated[float, Field(ge=0.0, le=100.0)]
UnitScore = Annotated[float, Field(ge=0.0, le=1.0)]


class StrictRequestModel(BaseModel):
    """Base model for request bodies that forbids unexpected fields."""

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
        validate_assignment=True,
    )


class ResponseModel(BaseModel):
    """Base model for API response payloads."""

    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
    )


class TimestampMixin(BaseModel):
    """Standard UTC creation and update timestamps."""

    created_at: datetime | None = None
    updated_at: datetime | None = None


class PaginationMeta(ResponseModel):
    """Standard pagination metadata."""

    page: int = Field(ge=1)
    page_size: int = Field(ge=1, le=100)
    total_items: int = Field(ge=0)
    total_pages: int = Field(ge=0)
    has_previous: bool
    has_next: bool


class ErrorDetail(ResponseModel):
    """Structured error payload inside error responses."""

    code: str
    message: str
    details: Any = None


class ErrorResponse(ResponseModel):
    """Standard API error envelope."""

    success: bool = False
    error: ErrorDetail
    request_id: str | None = None


class APIResponse(ResponseModel, Generic[T]):
    """Standard API success envelope."""

    success: bool = True
    message: str = "Success"
    data: T
    request_id: str | None = None


class PaginatedResponse(ResponseModel, Generic[T]):
    """Standard API paginated list envelope."""

    success: bool = True
    message: str = "Success"
    data: list[T]
    pagination: PaginationMeta
    request_id: str | None = None


class MessageResponse(ResponseModel):
    """Simple confirmation message response."""

    message: str


class HealthStatusResponse(ResponseModel):
    """Health check payload returned by health endpoints."""

    status: str
    service: str
    version: str
    environment: str
    database: dict[str, Any] | None = None
