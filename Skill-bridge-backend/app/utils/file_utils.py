"""
SkillBridge AI - Safe File Utilities

Provides validation, magic-byte inspection, SHA-256 hashing, and
path-traversal-safe filename sanitization for uploaded resumes.
"""

from __future__ import annotations

import hashlib
import re
import uuid
import zipfile
from io import BytesIO
from pathlib import Path

from app.core.constants import (
    SUPPORTED_RESUME_EXTENSIONS,
    SUPPORTED_RESUME_MIME_TYPES,
)
from app.core.exceptions import (
    FileTooLargeException,
    UnsupportedFileTypeException,
)

PDF_MAGIC_PREFIX = b"%PDF-"
ZIP_MAGIC_PREFIXES = (b"PK\x03\x04", b"PK\x05\x06", b"PK\x07\x08")

_SAFE_FILENAME_RE = re.compile(r"[^a-zA-Z0-9._-]+")
_DOCX_MAX_UNCOMPRESSED_BYTES = 50 * 1024 * 1024  # Zip-bomb safeguard
_DOCX_MAX_ENTRIES = 500


def sanitize_filename(filename: str | None) -> str:
    """
    Produce a safe, basename-only filename free of path traversal tokens.
    """
    if not filename or not isinstance(filename, str):
        return f"resume_{uuid.uuid4().hex}"

    # Strip both POSIX and Windows directory components
    base_name = filename.replace("\\", "/").split("/")[-1].strip()
    base_name = base_name.replace("\x00", "")

    if not base_name or base_name in {".", ".."}:
        return f"resume_{uuid.uuid4().hex}"

    sanitized = _SAFE_FILENAME_RE.sub("_", base_name).strip("._")
    if not sanitized:
        return f"resume_{uuid.uuid4().hex}"

    # Preserve extension length within reasonable cap
    path = Path(sanitized)
    stem = path.stem[:80] or "resume"
    suffix = path.suffix.lower()[:10]
    return f"{stem}{suffix}"


def get_file_extension(filename: str) -> str:
    """Return the normalized lowercase file extension."""
    return Path(sanitize_filename(filename)).suffix.lower()


def compute_sha256(content: bytes) -> str:
    """Return the hexadecimal SHA-256 digest of file bytes."""
    return hashlib.sha256(content).hexdigest()


def _validate_pdf_signature(content: bytes) -> None:
    """Verify the PDF magic header is present."""
    if not content.startswith(PDF_MAGIC_PREFIX):
        raise UnsupportedFileTypeException(
            "File content does not match a valid PDF header."
        )


def _validate_docx_structure(content: bytes) -> None:
    """
    Verify the uploaded DOCX is a safe OOXML zip container.

    Protects against spoofed MIME/extensions and zip-bomb payloads.
    """
    if not any(content.startswith(prefix) for prefix in ZIP_MAGIC_PREFIXES):
        raise UnsupportedFileTypeException(
            "File content does not match a valid DOCX archive."
        )

    try:
        with zipfile.ZipFile(BytesIO(content)) as archive:
            entries = archive.infolist()
            if len(entries) > _DOCX_MAX_ENTRIES:
                raise UnsupportedFileTypeException(
                    "DOCX archive contains too many entries."
                )

            total_uncompressed = sum(info.file_size for info in entries)
            if total_uncompressed > _DOCX_MAX_UNCOMPRESSED_BYTES:
                raise FileTooLargeException(
                    "Uncompressed DOCX content exceeds the permitted safety limit."
                )

            names = {info.filename for info in entries}
            if "[Content_Types].xml" not in names or "word/document.xml" not in names:
                raise UnsupportedFileTypeException(
                    "Archive is missing required DOCX document entries."
                )

            for name in names:
                normalized = name.replace("\\", "/")
                if normalized.startswith("/") or ".." in normalized.split("/"):
                    raise UnsupportedFileTypeException(
                        "DOCX archive contains unsafe entry paths."
                    )
    except zipfile.BadZipFile as exc:
        raise UnsupportedFileTypeException(
            "Uploaded DOCX file is corrupted or not a valid archive."
        ) from exc


def validate_resume_upload(
    *,
    filename: str | None,
    content_type: str | None,
    content: bytes,
    max_size_bytes: int,
    allowed_extensions: list[str] | None = None,
) -> tuple[str, str]:
    """
    Validate an uploaded resume by filename, extension, MIME type, size,
    and binary file signature (magic bytes).

    Returns:
        Tuple of (sanitized_filename, normalized_extension).
    """
    if not content:
        raise UnsupportedFileTypeException("Uploaded file is empty.")

    if len(content) > max_size_bytes:
        raise FileTooLargeException(
            f"Uploaded file exceeds maximum allowed size of {max_size_bytes} bytes."
        )

    safe_name = sanitize_filename(filename)
    extension = Path(safe_name).suffix.lower()

    permitted_extensions = (
        frozenset(ext.lower() for ext in allowed_extensions)
        if allowed_extensions is not None
        else SUPPORTED_RESUME_EXTENSIONS
    )

    if extension not in permitted_extensions:
        raise UnsupportedFileTypeException(
            f"Unsupported resume file extension: {extension or 'none'}. "
            f"Allowed: {', '.join(sorted(permitted_extensions))}."
        )

    if content_type:
        normalized_mime = content_type.split(";")[0].strip().lower()
        # Allow application/octet-stream only if magic bytes pass below
        if (
            normalized_mime != "application/octet-stream"
            and normalized_mime not in SUPPORTED_RESUME_MIME_TYPES
        ):
            raise UnsupportedFileTypeException(
                f"Unsupported resume MIME type: {normalized_mime}."
            )

    if extension == ".pdf":
        _validate_pdf_signature(content)
    elif extension == ".docx":
        _validate_docx_structure(content)
    else:
        raise UnsupportedFileTypeException(
            f"Unsupported resume format: {extension}."
        )

    return safe_name, extension
