"""
SkillBridge AI - Education Extractor

Rule-based extraction of education entries from preprocessed resume sections.
"""

from __future__ import annotations

import re
from dataclasses import dataclass

from app.ai.preprocessing.resume_preprocessor import PreprocessedResume

_DEGREE_RE = re.compile(
    r"\b("
    r"ph\.?d\.?|doctorate|master(?:'s)?|m\.?sc\.?|m\.?tech\.?|m\.?s\.?|mba|"
    r"bachelor(?:'s)?|b\.?sc\.?|b\.?tech\.?|b\.?e\.?|b\.?s\.?|associate(?:'s)?|"
    r"diploma|b\.?com|m\.?com|bca|mca"
    r")\b",
    re.IGNORECASE,
)

_FIELD_RE = re.compile(
    r"\b(?:in|of)\s+([A-Za-z][A-Za-z0-9 &/\-]{2,60}?)(?=\s*(?:,|at|-|\||\(|\d{4}|$))",
    re.IGNORECASE,
)

_INSTITUTION_RE = re.compile(
    r"\b([A-Za-z][A-Za-z0-9 .,'&\-]{2,80}?(?:university|college|institute|school|academy))\b",
    re.IGNORECASE,
)

_YEAR_RE = re.compile(r"\b(19[7-9]\d|20[0-3]\d)\b")


@dataclass(frozen=True, slots=True)
class ExtractedEducation:
    """Education item extracted from resume lines."""

    degree: str | None
    field_of_study: str | None
    institution: str | None
    year: str | None
    raw_line: str


def extract_education(preprocessed: PreprocessedResume) -> list[ExtractedEducation]:
    """Extract education records from the education section (or fallback lines)."""
    candidate_lines = preprocessed.sections.get("education", [])
    if not candidate_lines:
        candidate_lines = [
            line for line in preprocessed.lines if _DEGREE_RE.search(line)
        ]

    entries: list[ExtractedEducation] = []
    seen_lines: set[str] = set()

    for line in candidate_lines:
        stripped = line.strip()
        if not stripped or stripped.lower() in seen_lines:
            continue

        degree_match = _DEGREE_RE.search(stripped)
        institution_match = _INSTITUTION_RE.search(stripped)
        year_match = _YEAR_RE.search(stripped)
        field_match = _FIELD_RE.search(stripped) if degree_match else None

        if not (degree_match or institution_match):
            continue

        seen_lines.add(stripped.lower())
        entries.append(
            ExtractedEducation(
                degree=degree_match.group(1).strip() if degree_match else None,
                field_of_study=field_match.group(1).strip() if field_match else None,
                institution=(
                    institution_match.group(1).strip() if institution_match else None
                ),
                year=year_match.group(1) if year_match else None,
                raw_line=stripped[:300],
            )
        )

    return entries[:15]
