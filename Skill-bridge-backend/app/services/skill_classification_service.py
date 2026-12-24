"""
SkillBridge AI - Skill Classification Service

Orchestrates deterministic skill normalization and category classification
using curated taxonomy rules and any active skills stored in MongoDB.
"""

from __future__ import annotations

from typing import Any

from pymongo.database import Database

from app.ai.classification.skill_classifier import SkillClassifier
from app.ai.preprocessing.skill_normalizer import SkillNormalizer
from app.core.constants import SkillCategory
from app.repositories.skill_repository import SkillRepository


class SkillClassificationService:
    """Deterministic skill normalization and classification service."""

    def __init__(self, database: Database | None = None) -> None:
        extra_aliases: dict[str, list[str]] = {}
        taxonomy_categories: dict[str, SkillCategory] = {}

        if database is not None:
            repo = SkillRepository(database)
            for skill in repo.get_all_active():
                name = str(skill["name"])
                extra_aliases[name] = [str(a) for a in skill.get("aliases", [])]
                cat_value = skill.get("category")
                if cat_value:
                    try:
                        taxonomy_categories[name] = SkillCategory(cat_value)
                    except ValueError:
                        pass

        self.normalizer = SkillNormalizer(extra_aliases=extra_aliases)
        self.classifier = SkillClassifier(taxonomy_categories=taxonomy_categories)

    def normalize_and_classify(self, raw_skills: list[str]) -> list[dict[str, Any]]:
        """Normalize, deduplicate, and classify a batch of raw skill strings."""
        results: list[dict[str, Any]] = []
        for match in self.normalizer.normalize_many(raw_skills):
            classification = self.classifier.classify(match.canonical_name)
            results.append(
                {
                    "raw_input": match.raw_input,
                    "normalized_name": match.normalized_name,
                    "canonical_name": match.canonical_name,
                    "category": classification.category,
                    "classification_method": classification.method,
                    "confidence": classification.confidence,
                    "matched_alias": match.matched_alias,
                }
            )
        return results
