"""
SkillBridge AI - Skill Extraction Service

Coordinates document parsing, preprocessing, skill extraction,
education extraction, and experience extraction for resumes.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from pymongo.database import Database

from app.ai.classification.skill_classifier import SkillClassifier
from app.ai.extraction.education_extractor import extract_education
from app.ai.extraction.experience_extractor import extract_experience
from app.ai.extraction.resume_parser import parse_resume_bytes
from app.ai.extraction.skill_extractor import ExtractedSkill, SkillExtractor
from app.ai.preprocessing.resume_preprocessor import preprocess_resume_text
from app.ai.preprocessing.skill_normalizer import SkillNormalizer
from app.core.constants import SkillCategory
from app.repositories.skill_repository import SkillRepository


@dataclass(slots=True)
class ResumeExtractionBundle:
    """Structured extraction results from a validated resume binary."""

    page_count: int | None
    character_count: int
    extracted_skills: list[ExtractedSkill] = field(default_factory=list)
    education: list[dict[str, Any]] = field(default_factory=list)
    experience: list[dict[str, Any]] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)


class SkillExtractionService:
    """Orchestrates deterministic resume parsing and entity extraction."""

    def __init__(self, database: Database | None = None) -> None:
        extra_aliases: dict[str, list[str]] = {}
        taxonomy_categories: dict[str, SkillCategory] = {}
        skill_id_map: dict[str, str] = {}

        if database is not None:
            repo = SkillRepository(database)
            for skill in repo.get_all_active():
                name = str(skill["name"])
                norm_name = str(skill["normalized_name"])
                skill_id_map[norm_name] = str(skill["_id"])
                extra_aliases[name] = [str(a) for a in skill.get("aliases", [])]
                cat_value = skill.get("category")
                if cat_value:
                    try:
                        taxonomy_categories[name] = SkillCategory(cat_value)
                    except ValueError:
                        pass

        self.normalizer = SkillNormalizer(extra_aliases=extra_aliases)
        self.classifier = SkillClassifier(taxonomy_categories=taxonomy_categories)
        self.extractor = SkillExtractor(
            normalizer=self.normalizer,
            classifier=self.classifier,
            skill_id_map=skill_id_map,
            taxonomy_categories=taxonomy_categories,
        )

    def extract_from_bytes(
        self,
        *,
        content: bytes,
        extension: str,
    ) -> ResumeExtractionBundle:
        """Parse resume bytes and extract normalized skills, education, and experience."""
        parsed = parse_resume_bytes(content, extension)
        preprocessed = preprocess_resume_text(parsed.raw_text)

        skills = self.extractor.extract(preprocessed)
        education_entries = extract_education(preprocessed)
        experience_entries = extract_experience(preprocessed)

        return ResumeExtractionBundle(
            page_count=parsed.page_count,
            character_count=len(preprocessed.cleaned_text),
            extracted_skills=skills,
            education=[
                {
                    "degree": item.degree,
                    "field_of_study": item.field_of_study,
                    "institution": item.institution,
                    "year": item.year,
                    "raw_line": item.raw_line,
                }
                for item in education_entries
            ],
            experience=[
                {
                    "title": item.title,
                    "company": item.company,
                    "duration": item.duration,
                    "raw_line": item.raw_line,
                }
                for item in experience_entries
            ],
            warnings=list(parsed.warnings),
        )
