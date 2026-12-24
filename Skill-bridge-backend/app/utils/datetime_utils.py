"""
SkillBridge AI - Date and Time Utilities

Provides timezone-aware UTC datetime helpers used consistently
across repositories, services, and API responses.
"""

from __future__ import annotations

from datetime import UTC, datetime


def utc_now() -> datetime:
    """Return the current timezone-aware UTC datetime."""
    return datetime.now(UTC)


def ensure_utc(value: datetime) -> datetime:
    """Normalize a datetime value to timezone-aware UTC."""
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def to_iso_utc(value: datetime | None) -> str | None:
    """Serialize a datetime to an ISO-8601 UTC string."""
    if value is None:
        return None
    return ensure_utc(value).isoformat()
