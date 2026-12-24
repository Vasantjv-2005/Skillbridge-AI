"""
SkillBridge AI - API Response Utilities

Builds standardized API response envelopes matching the schemas
in app.schemas.common.
"""

from __future__ import annotations

from typing import Any

from app.dependencies.pagination import build_pagination_metadata


def success_response(
    data: Any = None,
    *,
    message: str = "Success",
    request_id: str | None = None,
) -> dict[str, Any]:
    """Build a standard success response dictionary."""
    return {
        "success": True,
        "message": message,
        "data": data,
        "request_id": request_id,
    }


def paginated_response(
    items: list[Any],
    *,
    page: int,
    page_size: int,
    total_items: int,
    message: str = "Success",
    request_id: str | None = None,
) -> dict[str, Any]:
    """Build a standard paginated response dictionary."""
    pagination = build_pagination_metadata(
        page=page,
        page_size=page_size,
        total_items=total_items,
    )
    return {
        "success": True,
        "message": message,
        "data": items,
        "pagination": pagination,
        "request_id": request_id,
    }
