"""
SkillBridge AI - Deterministic Skill Normalizer

Handles canonical skill naming and explicit, curated alias mappings.

Design principle:
- Never claim two skills are equivalent solely because their names look similar.
- Alias resolution uses exact normalized key lookup against curated aliases
  and any canonical aliases registered in MongoDB.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Final

from app.utils.validators import normalize_key, normalize_whitespace

# Curated canonical name -> explicit exact aliases (all lowercased lookup keys).
# Only true synonyms/abbreviations belong here — never loosely related skills.
CURATED_SKILL_ALIASES: Final[dict[str, tuple[str, ...]]] = {
    "Python": ("python", "python3", "python 3"),
    "JavaScript": ("javascript", "js", "ecmascript"),
    "TypeScript": ("typescript", "ts"),
    "Java": ("java", "java se", "java ee"),
    "C++": ("c++", "cpp"),
    "C#": ("c#", "csharp", "c sharp"),
    "Go": ("golang", "go lang"),
    "SQL": ("sql", "structured query language"),
    "PostgreSQL": ("postgresql", "postgres", "psql"),
    "MySQL": ("mysql",),
    "MongoDB": ("mongodb", "mongo db", "mongo"),
    "Redis": ("redis",),
    "FastAPI": ("fastapi", "fast api"),
    "Django": ("django",),
    "Flask": ("flask",),
    "Node.js": ("node.js", "nodejs", "node js"),
    "React": ("react", "reactjs", "react.js"),
    "Vue.js": ("vue.js", "vuejs", "vue js"),
    "Angular": ("angular", "angularjs"),
    "HTML": ("html", "html5"),
    "CSS": ("css", "css3"),
    "REST APIs": ("rest api", "rest apis", "restful api", "restful apis"),
    "GraphQL": ("graphql",),
    "Docker": ("docker",),
    "Kubernetes": ("kubernetes", "k8s"),
    "Terraform": ("terraform", "iac terraform"),
    "AWS": ("aws", "amazon web services"),
    "Google Cloud": ("gcp", "google cloud", "google cloud platform"),
    "Microsoft Azure": ("azure", "microsoft azure"),
    "Linux": ("linux", "gnu/linux"),
    "Git": ("git",),
    "CI/CD": ("ci/cd", "cicd", "continuous integration"),
    "Pandas": ("pandas",),
    "NumPy": ("numpy",),
    "Scikit-learn": ("scikit-learn", "sklearn", "scikit learn"),
    "PyTorch": ("pytorch", "torch"),
    "TensorFlow": ("tensorflow", "tf"),
    "Natural Language Processing": ("nlp", "natural language processing"),
    "Machine Learning": ("machine learning", "ml"),
    "Deep Learning": ("deep learning", "dl"),
    "Data Analysis": ("data analysis", "data analytics"),
    "Data Visualization": ("data visualization", "data viz"),
    "Statistical Modeling": ("statistical modeling", "statistics", "applied statistics"),
    "Feature Engineering": ("feature engineering",),
    "ETL Pipelines": ("etl", "etl pipelines", "extract transform load"),
    "Apache Spark": ("spark", "apache spark", "pyspark"),
    "Tableau": ("tableau",),
    "Power BI": ("power bi", "powerbi"),
    "Microsoft Excel": ("excel", "ms excel", "microsoft excel"),
    "NetworkX": ("networkx",),
    "Pytest": ("pytest",),
    "System Design": ("system design", "systems design"),
    "Microservices": ("microservices", "microservice architecture"),
    "Communication": ("communication", "written communication", "verbal communication"),
    "Problem Solving": ("problem solving", "problem-solving"),
    "Project Management": ("project management",),
    "Agile": ("agile", "agile methodology", "scrum"),
    "Leadership": ("leadership", "team leadership"),
    "Collaboration": ("collaboration", "teamwork", "cross-functional collaboration"),
}


@dataclass(frozen=True, slots=True)
class NormalizationMatch:
    """Result of normalizing one raw skill string."""

    raw_input: str
    normalized_name: str
    canonical_name: str
    matched_alias: bool


class SkillNormalizer:
    """Deterministic skill name normalizer with extensible alias registry."""

    def __init__(
        self,
        extra_aliases: dict[str, list[str]] | None = None,
    ) -> None:
        self._alias_to_canonical: dict[str, str] = {}
        self._canonical_display: dict[str, str] = {}

        for canonical, aliases in CURATED_SKILL_ALIASES.items():
            canonical_key = normalize_key(canonical)
            self._canonical_display[canonical_key] = canonical
            self._alias_to_canonical[canonical_key] = canonical
            for alias in aliases:
                alias_key = normalize_key(alias)
                if alias_key:
                    self._alias_to_canonical[alias_key] = canonical

        if extra_aliases:
            for canonical, aliases in extra_aliases.items():
                canonical_clean = normalize_whitespace(canonical)
                canonical_key = normalize_key(canonical_clean)
                if not canonical_key:
                    continue
                self._canonical_display[canonical_key] = canonical_clean
                self._alias_to_canonical[canonical_key] = canonical_clean
                for alias in aliases:
                    alias_key = normalize_key(alias)
                    if alias_key:
                        self._alias_to_canonical[alias_key] = canonical_clean

    @property
    def alias_map(self) -> dict[str, str]:
        """Return a copy of the normalized alias -> canonical lookup map."""
        return dict(self._alias_to_canonical)

    def normalize(self, raw_skill: str) -> NormalizationMatch:
        """
        Normalize a raw skill name and resolve exact known aliases.

        Does NOT invent equivalences via edit-distance or substring similarity.
        """
        cleaned_raw = normalize_whitespace(raw_skill or "")
        key = normalize_key(cleaned_raw)
        if not key:
            return NormalizationMatch(
                raw_input=raw_skill,
                normalized_name="",
                canonical_name="",
                matched_alias=False,
            )

        canonical = self._alias_to_canonical.get(key)
        if canonical is not None:
            canonical_key = normalize_key(canonical)
            return NormalizationMatch(
                raw_input=cleaned_raw,
                normalized_name=canonical_key,
                canonical_name=canonical,
                matched_alias=(key != canonical_key),
            )

        # Unknown skill: preserve cleaned input deterministically
        return NormalizationMatch(
            raw_input=cleaned_raw,
            normalized_name=key,
            canonical_name=cleaned_raw,
            matched_alias=False,
        )

    def normalize_many(self, raw_skills: list[str]) -> list[NormalizationMatch]:
        """Normalize a batch of skills while deduplicating by normalized_name."""
        seen: set[str] = set()
        results: list[NormalizationMatch] = []
        for raw in raw_skills:
            match = self.normalize(raw)
            if match.normalized_name and match.normalized_name not in seen:
                seen.add(match.normalized_name)
                results.append(match)
        return results
