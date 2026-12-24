"""
SkillBridge AI - Text Cleaner

Provides safe, deterministic text cleaning for extracted resume content
while preserving technical tokens such as C++, C#, .NET, and Node.js.
"""

from __future__ import annotations

import re
import unicodedata

_CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_BULLETS_RE = re.compile(r"[•▪◦●■►▸‣⁃–—−]")
_MULTI_SPACE_RE = re.compile(r"[ \t]+")
_MULTI_NEWLINE_RE = re.compile(r"\n{3,}")


def clean_resume_text(raw_text: str) -> str:
    """
    Normalize raw document text into clean UTF-8 lines suitable for
    section segmentation and skill/education/experience extraction.
    """
    if not raw_text:
        return ""

    text = unicodedata.normalize("NFKC", raw_text)
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = _CONTROL_CHARS_RE.sub("", text)
    text = _BULLETS_RE.sub(" ", text)

    cleaned_lines: list[str] = []
    for line in text.split("\n"):
        normalized_line = _MULTI_SPACE_RE.sub(" ", line).strip()
        cleaned_lines.append(normalized_line)

    joined = "\n".join(cleaned_lines)
    joined = _MULTI_NEWLINE_RE.sub("\n\n", joined)
    return joined.strip()


def normalize_for_matching(text: str) -> str:
    """Lowercase and collapse whitespace while keeping technical punctuation."""
    cleaned = clean_resume_text(text).lower()
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned.strip()
