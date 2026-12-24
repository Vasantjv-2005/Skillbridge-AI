"""
SkillBridge AI - Resume Skill Extractor

Extracts candidate skills deterministically from preprocessed resume text
using exact boundary-safe phrase matching against the curated taxonomy
and active canonical skills loaded from MongoDB.
"""

from __future__ import annotations

import re
from dataclasses import dataclass

from app.ai.classification.skill_classifier import SkillClassifier
from app.ai.preprocessing.resume_preprocessor import PreprocessedResume
from app.ai.preprocessing.skill_normalizer import SkillNormalizer
from app.core.constants import SkillCategory


@dataclass(frozen=True, slots=True)
class ExtractedSkill:
    """Candidate skill matched in resume text."""

    raw_text: str
    normalized_name: str
    canonical_name: str
    category: SkillCategory
    confidence: float
    matched_method: str
    skill_id: str | None = None


def _compile_phrase_pattern(phrase: str) -> re.Pattern[str]:
    """
    Compile a case-insensitive boundary-safe regex for a skill token.

    Handles punctuation tokens like C++, C#, .NET, Node.js accurately
    without false matches inside unrelated words (e.g. 'go' in 'going').
    """
    escaped = re.escape(phrase)
    return re.compile(rf"(?<![a-zA-Z0-9+#.]){escaped}(?![a-zA-Z0-9+#])", re.IGNORECASE)


class SkillExtractor:
    """Deterministic dictionary- and section-aware resume skill extractor."""

    def __init__(
        self,
        *,
        normalizer: SkillNormalizer | None = None,
        classifier: SkillClassifier | None = None,
        skill_id_map: dict[str, str] | None = None,
        taxonomy_categories: dict[str, SkillCategory] | None = None,
    ) -> None:
        self.normalizer = normalizer or SkillNormalizer()
        self.classifier = classifier or SkillClassifier(
            taxonomy_categories=taxonomy_categories
        )
        self.skill_id_map = skill_id_map or {}

        # Match longer multi-word aliases before shorter tokens.
        self._patterns: list[tuple[str, str, re.Pattern[str]]] = []
        alias_items = sorted(
            self.normalizer.alias_map.items(),
            key=lambda item: len(item[0]),
            reverse=True,
        )
        for alias_key, canonical in alias_items:
            if len(alias_key) < 2 and alias_key not in {"c", "r"}:
                continue
            self._patterns.append(
                (alias_key, canonical, _compile_phrase_pattern(alias_key))
            )

    def extract(self, preprocessed: PreprocessedResume) -> list[ExtractedSkill]:
        """Extract deduplicated, normalized candidate skills from a resume."""
        if not preprocessed.cleaned_text:
            return []

        skills_section_text = "\n".join(preprocessed.sections.get("skills", []))
        full_text = preprocessed.cleaned_text

        found: dict[str, ExtractedSkill] = {}

        for alias_key, canonical, pattern in self._patterns:
            in_skills_section = bool(
                skills_section_text and pattern.search(skills_section_text)
            )
            match = pattern.search(full_text)
            if not match:
                continue

            norm = self.normalizer.normalize(canonical)
            if not norm.normalized_name or norm.normalized_name in found:
                continue

            classification = self.classifier.classify(norm.canonical_name)
            confidence = 0.95 if in_skills_section else 0.80
            matched_method = (
                "skills_section_exact" if in_skills_section else "full_text_exact"
            )

            found[norm.normalized_name] = ExtractedSkill(
                raw_text=match.group(0).strip(),
                normalized_name=norm.normalized_name,
                canonical_name=norm.canonical_name,
                category=classification.category,
                confidence=confidence,
                matched_method=matched_method,
                skill_id=self.skill_id_map.get(norm.normalized_name),
            )

        return sorted(
            found.values(),
            key=lambda item: (-item.confidence, item.canonical_name.lower()),
        )
