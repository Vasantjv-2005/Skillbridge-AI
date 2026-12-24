"""
SkillBridge AI - Deterministic Skill Classifier

Classifies skills into canonical SkillCategory values using curated
taxonomy lookups and transparent keyword rules. Returns classification
method and confidence so callers can distinguish curated hits from fallbacks.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Final

from app.core.constants import SkillCategory
from app.utils.validators import normalize_key

CURATED_SKILL_CATEGORIES: Final[dict[str, SkillCategory]] = {
    # Technical / programming / ML
    "python": SkillCategory.TECHNICAL,
    "javascript": SkillCategory.TECHNICAL,
    "typescript": SkillCategory.TECHNICAL,
    "java": SkillCategory.TECHNICAL,
    "c++": SkillCategory.TECHNICAL,
    "c#": SkillCategory.TECHNICAL,
    "go": SkillCategory.TECHNICAL,
    "sql": SkillCategory.TECHNICAL,
    "postgresql": SkillCategory.TECHNICAL,
    "mysql": SkillCategory.TECHNICAL,
    "mongodb": SkillCategory.TECHNICAL,
    "redis": SkillCategory.TECHNICAL,
    "fastapi": SkillCategory.TECHNICAL,
    "django": SkillCategory.TECHNICAL,
    "flask": SkillCategory.TECHNICAL,
    "node.js": SkillCategory.TECHNICAL,
    "react": SkillCategory.TECHNICAL,
    "vue.js": SkillCategory.TECHNICAL,
    "angular": SkillCategory.TECHNICAL,
    "html": SkillCategory.TECHNICAL,
    "css": SkillCategory.TECHNICAL,
    "rest apis": SkillCategory.TECHNICAL,
    "graphql": SkillCategory.TECHNICAL,
    "pandas": SkillCategory.TECHNICAL,
    "numpy": SkillCategory.TECHNICAL,
    "scikit-learn": SkillCategory.TECHNICAL,
    "pytorch": SkillCategory.TECHNICAL,
    "tensorflow": SkillCategory.TECHNICAL,
    "natural language processing": SkillCategory.TECHNICAL,
    "machine learning": SkillCategory.TECHNICAL,
    "deep learning": SkillCategory.TECHNICAL,
    "statistical modeling": SkillCategory.TECHNICAL,
    "feature engineering": SkillCategory.TECHNICAL,
    "etl pipelines": SkillCategory.TECHNICAL,
    "apache spark": SkillCategory.TECHNICAL,
    "networkx": SkillCategory.TECHNICAL,
    "pytest": SkillCategory.TECHNICAL,
    "system design": SkillCategory.TECHNICAL,
    "microservices": SkillCategory.TECHNICAL,
    "ci cd": SkillCategory.TECHNICAL,
    # Tools / cloud platforms
    "docker": SkillCategory.TOOL,
    "kubernetes": SkillCategory.TOOL,
    "terraform": SkillCategory.TOOL,
    "aws": SkillCategory.TOOL,
    "google cloud": SkillCategory.TOOL,
    "microsoft azure": SkillCategory.TOOL,
    "linux": SkillCategory.TOOL,
    "git": SkillCategory.TOOL,
    "tableau": SkillCategory.TOOL,
    "power bi": SkillCategory.TOOL,
    "microsoft excel": SkillCategory.TOOL,
    # Domain skills
    "data analysis": SkillCategory.DOMAIN,
    "data visualization": SkillCategory.DOMAIN,
    "project management": SkillCategory.DOMAIN,
    "agile": SkillCategory.DOMAIN,
    # Soft skills
    "communication": SkillCategory.SOFT,
    "problem solving": SkillCategory.SOFT,
    "leadership": SkillCategory.SOFT,
    "collaboration": SkillCategory.SOFT,
}

_SOFT_KEYWORDS = frozenset(
    {
        "communication",
        "leadership",
        "teamwork",
        "collaboration",
        "mentoring",
        "negotiation",
        "empathy",
        "presentation",
        "adaptability",
        "time management",
        "critical thinking",
        "problem solving",
    }
)

_TOOL_KEYWORDS = frozenset(
    {
        "docker",
        "kubernetes",
        "jira",
        "figma",
        "tableau",
        "excel",
        "postman",
        "jenkins",
        "github",
        "gitlab",
        "terraform",
        "ansible",
        "grafana",
        "prometheus",
    }
)

_LANGUAGE_KEYWORDS = frozenset(
    {
        "english",
        "spanish",
        "french",
        "german",
        "mandarin",
        "hindi",
        "arabic",
        "japanese",
        "portuguese",
    }
)

_DOMAIN_KEYWORDS = frozenset(
    {
        "finance",
        "accounting",
        "healthcare",
        "marketing",
        "analytics",
        "compliance",
        "security",
        "risk management",
        "supply chain",
        "product management",
        "project management",
    }
)


@dataclass(frozen=True, slots=True)
class SkillClassificationResult:
    """Explainable skill classification output."""

    category: SkillCategory
    method: str
    confidence: float


class SkillClassifier:
    """Classifies skills using curated mappings and explicit keyword rules."""

    def __init__(
        self,
        taxonomy_categories: dict[str, SkillCategory] | None = None,
    ) -> None:
        self._lookup: dict[str, SkillCategory] = dict(CURATED_SKILL_CATEGORIES)
        if taxonomy_categories:
            for key, category in taxonomy_categories.items():
                normalized = normalize_key(key)
                if normalized:
                    self._lookup[normalized] = category

    def classify(self, skill_name: str) -> SkillClassificationResult:
        """Classify a single skill name deterministically."""
        key = normalize_key(skill_name)
        if not key:
            return SkillClassificationResult(
                category=SkillCategory.OTHER,
                method="empty_fallback",
                confidence=0.0,
            )

        if key in self._lookup:
            return SkillClassificationResult(
                category=self._lookup[key],
                method="curated_taxonomy",
                confidence=0.95,
            )

        tokens = set(key.split())
        if key in _LANGUAGE_KEYWORDS:
            return SkillClassificationResult(
                category=SkillCategory.LANGUAGE,
                method="keyword_rule",
                confidence=0.85,
            )
        if any(phrase in key for phrase in _SOFT_KEYWORDS):
            return SkillClassificationResult(
                category=SkillCategory.SOFT,
                method="keyword_rule",
                confidence=0.75,
            )
        if tokens & _TOOL_KEYWORDS:
            return SkillClassificationResult(
                category=SkillCategory.TOOL,
                method="keyword_rule",
                confidence=0.75,
            )
        if any(phrase in key for phrase in _DOMAIN_KEYWORDS):
            return SkillClassificationResult(
                category=SkillCategory.DOMAIN,
                method="keyword_rule",
                confidence=0.70,
            )

        return SkillClassificationResult(
            category=SkillCategory.OTHER,
            method="default_fallback",
            confidence=0.30,
        )
