"""
SkillBridge AI - ObjectId and Identifier Utilities

Provides safe, consistent conversion between string IDs and
MongoDB BSON ObjectId values.
"""

from __future__ import annotations

from typing import Any

from bson import ObjectId

from app.core.exceptions import BusinessValidationException


def is_valid_object_id(value: Any) -> bool:
    """Return True if value is an ObjectId or valid 24-hex ObjectId string."""
    if isinstance(value, ObjectId):
        return True
    if isinstance(value, str):
        stripped = value.strip()
        return len(stripped) == 24 and ObjectId.is_valid(stripped)
    return False


def to_object_id(value: str | ObjectId, *, field_name: str = "id") -> ObjectId:
    """
    Convert a string or ObjectId to a BSON ObjectId.

    Raises:
        BusinessValidationException: When the identifier is invalid.
    """
    if isinstance(value, ObjectId):
        return value
    if isinstance(value, str):
        stripped = value.strip()
        if len(stripped) == 24 and ObjectId.is_valid(stripped):
            return ObjectId(stripped)
    raise BusinessValidationException(f"Invalid {field_name} identifier format.")


def to_object_id_list(
    values: list[str | ObjectId],
    *,
    field_name: str = "ids",
) -> list[ObjectId]:
    """Convert a list of identifiers to unique ObjectIds preserving order."""
    seen: set[ObjectId] = set()
    result: list[ObjectId] = []
    for item in values:
        oid = to_object_id(item, field_name=field_name)
        if oid not in seen:
            seen.add(oid)
            result.append(oid)
    return result


def serialize_id(value: Any) -> str | None:
    """Serialize an ObjectId or string identifier to a string."""
    if value is None:
        return None
    if isinstance(value, ObjectId):
        return str(value)
    return str(value)


def serialize_document_ids(doc: dict[str, Any] | None) -> dict[str, Any] | None:
    """
    Recursively convert ObjectId values in a MongoDB document to strings
    and map `_id` to `id` without mutating the original document.
    """
    if doc is None:
        return None

    def _convert(value: Any) -> Any:
        if isinstance(value, ObjectId):
            return str(value)
        if isinstance(value, list):
            return [_convert(item) for item in value]
        if isinstance(value, dict):
            return {k: _convert(v) for k, v in value.items()}
        return value

    converted: dict[str, Any] = {}
    for key, val in doc.items():
        if key == "_id":
            converted["id"] = str(val)
        else:
            converted[key] = _convert(val)
    return converted
