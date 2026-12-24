"""
SkillBridge AI - Resume Parser

Safely extracts plain text from validated PDF and DOCX resume bytes.
Never executes uploaded content and fails cleanly on malformed or
encrypted files.
"""

from __future__ import annotations

from dataclasses import dataclass
from io import BytesIO

from docx import Document
from pypdf import PdfReader
from pypdf.errors import PdfReadError

from app.core.constants import RESUME_MAX_PAGES
from app.core.exceptions import (
    ResumeProcessingException,
    UnsupportedFileTypeException,
)


@dataclass(frozen=True, slots=True)
class ParsedResumeDocument:
    """Raw text extraction output from a supported resume format."""

    raw_text: str
    page_count: int | None
    extension: str
    warnings: list[str]


def _extract_pdf_text(content: bytes, *, max_pages: int = RESUME_MAX_PAGES) -> ParsedResumeDocument:
    """Extract text from PDF bytes using pypdf."""
    warnings: list[str] = []
    try:
        reader = PdfReader(BytesIO(content))
        if reader.is_encrypted:
            raise ResumeProcessingException(
                "Encrypted or password-protected PDF resumes are not supported."
            )

        total_pages = len(reader.pages)
        if total_pages == 0:
            raise ResumeProcessingException("PDF document contains no pages.")

        pages_to_read = min(total_pages, max_pages)
        if total_pages > max_pages:
            warnings.append(
                f"Resume exceeded {max_pages} pages; only the first {max_pages} pages were parsed."
            )

        chunks: list[str] = []
        for idx in range(pages_to_read):
            page_text = reader.pages[idx].extract_text() or ""
            if page_text.strip():
                chunks.append(page_text)

        raw_text = "\n\n".join(chunks).strip()
        if not raw_text:
            warnings.append(
                "No extractable text found in PDF. Scanned/image-only PDFs require OCR (not yet enabled)."
            )

        return ParsedResumeDocument(
            raw_text=raw_text,
            page_count=total_pages,
            extension=".pdf",
            warnings=warnings,
        )
    except ResumeProcessingException:
        raise
    except (PdfReadError, Exception) as exc:
        raise ResumeProcessingException(
            "The uploaded PDF file could not be parsed."
        ) from exc


def _extract_docx_text(content: bytes) -> ParsedResumeDocument:
    """Extract paragraph and table text from DOCX bytes using python-docx."""
    warnings: list[str] = []
    try:
        document = Document(BytesIO(content))
        parts: list[str] = []

        for paragraph in document.paragraphs:
            text = paragraph.text.strip()
            if text:
                parts.append(text)

        for table in document.tables:
            for row in table.rows:
                cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if cells:
                    parts.append(" | ".join(cells))

        raw_text = "\n".join(parts).strip()
        if not raw_text:
            warnings.append("DOCX document contained no extractable text.")

        return ParsedResumeDocument(
            raw_text=raw_text,
            page_count=None,
            extension=".docx",
            warnings=warnings,
        )
    except Exception as exc:
        raise ResumeProcessingException(
            "The uploaded DOCX file could not be parsed."
        ) from exc


def parse_resume_bytes(
    content: bytes,
    extension: str,
    *,
    max_pages: int = RESUME_MAX_PAGES,
) -> ParsedResumeDocument:
    """Dispatch extraction based on validated file extension."""
    ext = extension.strip().lower()
    if ext == ".pdf":
        return _extract_pdf_text(content, max_pages=max_pages)
    if ext == ".docx":
        return _extract_docx_text(content)
    raise UnsupportedFileTypeException(
        f"Unsupported resume format for text extraction: {ext}"
    )
