
"""
SkillBridge AI - Pagination Dependencies

Provides reusable pagination parameters and pagination metadata.

Features:
- Validated page and page-size parameters.
- Configurable maximum page size.
- Safe MongoDB skip calculations.
- Consistent pagination metadata.
"""

from __future__ import annotations

from dataclasses import dataclass
from math import ceil
from typing import Any

from fastapi import Query

DEFAULT_PAGE = 1
DEFAULT_PAGE_SIZE = 20
MAX_PAGE_SIZE = 100


@dataclass(frozen=True, slots=True)
class PaginationParams:
    """Validated pagination parameters."""

    page: int = DEFAULT_PAGE
    page_size: int = DEFAULT_PAGE_SIZE

    def __post_init__(self) -> None:
        if self.page < 1:
            raise ValueError("Page must be greater than or equal to 1.")

        if not 1 <= self.page_size <= MAX_PAGE_SIZE:
            raise ValueError(
                f"Page size must be between 1 and {MAX_PAGE_SIZE}."
            )

    @property
    def skip(self) -> int:
        """Calculate MongoDB skip value."""
        return (self.page - 1) * self.page_size

    @property
    def limit(self) -> int:
        """Return the MongoDB result limit."""
        return self.page_size


def get_pagination_params(
    page: int = Query(
        DEFAULT_PAGE,
        ge=1,
        description="Page number, starting from 1.",
    ),
    page_size: int = Query(
        DEFAULT_PAGE_SIZE,
        ge=1,
        le=MAX_PAGE_SIZE,
        description=f"Number of records per page (maximum {MAX_PAGE_SIZE}).",
    ),
) -> PaginationParams:
    """
    FastAPI dependency for validated pagination.

    Usage:
        @router.get("/careers")
        def list_careers(
            pagination: PaginationParams = Depends(get_pagination_params),
        ):
            ...
    """
    return PaginationParams(
        page=page,
        page_size=page_size,
    )


def build_pagination_metadata(
    *,
    page: int,
    page_size: int,
    total_items: int,
) -> dict[str, Any]:
    """
    Build standardized pagination response metadata.

    Args:
        page: Current page number.
        page_size: Number of items per page.
        total_items: Total number of matching records.

    Returns:
        Pagination metadata dictionary.
    """
    if page < 1:
        raise ValueError("Page must be greater than or equal to 1.")

    if not 1 <= page_size <= MAX_PAGE_SIZE:
        raise ValueError(
            f"Page size must be between 1 and {MAX_PAGE_SIZE}."
        )

    if total_items < 0:
        raise ValueError("Total items cannot be negative.")

    total_pages = ceil(total_items / page_size)

    return {
        "page": page,
        "page_size": page_size,
        "total_items": total_items,
        "total_pages": total_pages,
        "has_previous": page > 1 and total_pages > 0,
        "has_next": page < total_pages,
    }


__all__ = [
    "DEFAULT_PAGE",
    "DEFAULT_PAGE_SIZE",
    "MAX_PAGE_SIZE",
    "PaginationParams",
    "build_pagination_metadata",
    "get_pagination_params",
]
