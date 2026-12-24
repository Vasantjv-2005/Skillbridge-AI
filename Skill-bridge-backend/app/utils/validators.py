"""
SkillBridge AI - Shared Validation Helpers

Reusable validation and normalization functions shared by Pydantic
schemas, repositories, and services.
"""

from __future__ import annotations

import re
from urllib.parse import urlparse

_WHITESPACE_RE = re.compile(r"\s+")
_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
_NON_ALNUM_SEP_RE = re.compile(r"[^a-z0-9+#.\s-]+")


def normalize_whitespace(value: str) -> str:
    """Collapse consecutive whitespace and strip leading/trailing spaces."""
    return _WHITESPACE_RE.sub(" ", value).strip()


def normalize_email(email: str) -> str:
    """Validate and normalize an email address to lowercase."""
    cleaned = email.strip().lower()
    if not cleaned or len(cleaned) > 320 or not _EMAIL_RE.fullmatch(cleaned):
        raise ValueError("Invalid email address format.")
    return cleaned


def normalize_key(value: str) -> str:
    """
    Normalize a human-readable title or skill name into a deterministic
    lookup key while preserving meaningful technical tokens like C++, C#, .NET.
    """
    cleaned = normalize_whitespace(value).lower()
    cleaned = _NON_ALNUM_SEP_RE.sub(" ", cleaned)
    return _WHITESPACE_RE.sub(" ", cleaned).strip()


def validate_http_url(url: str) -> str:
    """Validate that a URL is well-formed and uses http or https."""
    cleaned = url.strip()
    if not cleaned or len(cleaned) > 2048:
        raise ValueError("URL must be between 1 and 2048 characters.")
    parsed = urlparse(cleaned)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("URL must be a valid http or https URL.")
    return cleaned


def validate_password_strength(password: str, *, min_length: int = 12) -> str:
    """
    Validate password complexity and bcrypt byte length limits.

    Requires length within [min_length, 72 bytes] plus at least one
    uppercase letter, lowercase letter, digit, and special character.
    """
    if not isinstance(password, str):
        raise ValueError("Password must be a string.")
    if len(password) < min_length:
        raise ValueError(f"Password must be at least {min_length} characters long.")
    if len(password.encode("utf-8")) > 72:
        raise ValueError("Password cannot exceed 72 UTF-8 bytes.")
    if not re.search(r"[a-z]", password):
        raise ValueError("Password must contain at least one lowercase letter.")
    if not re.search(r"[A-Z]", password):
        raise ValueError("Password must contain at least one uppercase letter.")
    if not re.search(r"\d", password):
        raise ValueError("Password must contain at least one digit.")
    if not re.search(r"[^a-zA-Z0-9]", password):
        raise ValueError("Password must contain at least one special character.")
    return password


def escape_regex_literal(value: str) -> str:
    """Escape user-supplied search strings before building MongoDB regex queries."""
    return re.escape(normalize_whitespace(value))
