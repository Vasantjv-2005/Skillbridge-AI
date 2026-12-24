"""
SkillBridge AI - Resume Preprocessor

Cleans raw extracted text and segments common resume sections
(summary, skills, experience, education) using deterministic heading rules.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field

from app.ai.preprocessing.text_cleaner import clean_resume_text

_SECTION_HEADINGS: dict[str, tuple[str, ...]] = {
    "skills": (
        "skills",
        "technical skills",
        "core competencies",
        "technologies",
        "tech stack",
        "key skills",
        "skills & tools",
    ),
    "experience": (
        "experience",
        "work experience",
        "professional experience",
        "employment history",
        "career history",
        "internships",
    ),
    "education": (
        "education",
        "academic background",
        "qualifications",
        "academics",
    ),
    "projects": (
        "projects",
        "key projects",
        "selected projects",
    ),
    "certifications": (
        "certifications",
        "certificates",
        "licenses",
    ),
    "summary": (
        "summary",
        "professional summary",
        "objective",
        "profile",
        "about me",
    ),
}

_HEADING_LOOKUP: dict[str, str] = {
    alias: section
    for section, aliases in _SECTION_HEADINGS.items()
    for alias in aliases
}


@dataclass(slots=True)
class PreprocessedResume:
    """Cleaned resume text segmented into recognized sections."""

    cleaned_text: str
    lines: list[str]
    sections: dict[str, list[str]] = field(default_factory=dict)


def _match_heading(line: str) -> str | None:
    stripped = re.sub(r"[:\-–—_]+$", "", line).strip().lower()
    if len(stripped) > 40:
        return None
    return _HEADING_LOOKUP.get(stripped)


def preprocess_resume_text(raw_text: str) -> PreprocessedResume:
    """Clean and segment resume text into structured sections."""
    cleaned = clean_resume_text(raw_text)
    if not cleaned:
        return PreprocessedResume(cleaned_text="", lines=[], sections={})

    lines = [line for line in cleaned.split("\n") if line.strip()]
    sections: dict[str, list[str]] = {"general": []}
    current_section = "general"

    for line in lines:
        heading = _match_heading(line)
        if heading is not None:
            current_section = heading
            sections.setdefault(current_section, [])
            continue
        sections.setdefault(current_section, []).append(line)

    return PreprocessedResume(
        cleaned_text=cleaned,
        lines=lines,
        sections=sections,
    )
