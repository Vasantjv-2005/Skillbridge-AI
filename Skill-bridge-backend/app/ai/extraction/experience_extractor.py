"""
SkillBridge AI - Experience Extractor

Rule-based extraction of professional experience entries from preprocessed
resume sections using role title and date-range heuristics.
"""

from __future__ import annotations

import re
from dataclasses import dataclass

from app.ai.preprocessing.resume_preprocessor import PreprocessedResume

_DATE_RANGE_RE = re.compile(
    r"\b("
    r"(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}"
    r"|\d{4}"
    r")\s*(?:-|to|–|—)\s*("
    r"present|current|now"
    r"|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}"
    r"|\d{4}"
    r")\b",
    re.IGNORECASE,
)

_ROLE_KEYWORDS_RE = re.compile(
    r"\b("
    r"engineer|developer|analyst|scientist|architect|manager|consultant|"
    r"administrator|designer|specialist|lead|intern|director|researcher|"
    r"programmer|technician"
    r")\b",
    re.IGNORECASE,
)


@dataclass(frozen=True, slots=True)
class ExtractedExperience:
    """Experience item extracted from resume lines."""

    title: str | None
    company: str | None
    duration: str | None
    raw_line: str


def extract_experience(preprocessed: PreprocessedResume) -> list[ExtractedExperience]:
    """Extract likely job-history entries from the experience section."""
    lines = preprocessed.sections.get("experience", [])
    if not lines:
        return []

    entries: list[ExtractedExperience] = []
    seen: set[str] = set()

    for line in lines:
        stripped = line.strip()
        if not stripped or len(stripped) > 220:
            continue

        date_match = _DATE_RANGE_RE.search(stripped)
        role_match = _ROLE_KEYWORDS_RE.search(stripped)
        if not (date_match or (role_match and (" at " in stripped.lower() or "|" in stripped))):
            continue

        key = stripped.lower()
        if key in seen:
            continue
        seen.add(key)

        duration = date_match.group(0).strip() if date_match else None
        remainder = _DATE_RANGE_RE.sub("", stripped).strip(" |,-–—")

        title: str | None = None
        company: str | None = None
        if " at " in remainder.lower():
            parts = re.split(r"\s+at\s+", remainder, maxsplit=1, flags=re.IGNORECASE)
            title = parts[0].strip(" |,-–—") or None
            company = parts[1].strip(" |,-–—") or None
        elif "|" in remainder:
            parts = [p.strip() for p in remainder.split("|") if p.strip()]
            title = parts[0] if parts else None
            company = parts[1] if len(parts) > 1 else None
        else:
            title = remainder or None

        entries.append(
            ExtractedExperience(
                title=title[:150] if title else None,
                company=company[:150] if company else None,
                duration=duration[:80] if duration else None,
                raw_line=stripped[:300],
            )
        )

    return entries[:25]
