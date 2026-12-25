"""
SkillBridge AI - Reference Career Catalogue Seeder

Idempotently seeds structured career profiles and weighted `career_skills`
requirements into MongoDB. Deliberately omits `demand_level` because no
live labor-market demand dataset is bundled (no fabricated demand statistics).

Usage:
    python -m scripts.seed_careers
"""

from __future__ import annotations

import json
import sys
from typing import Any, Final

from pymongo.database import Database

from app.core.constants import SkillProficiency, SkillRequirementType
from app.core.logging import configure_logging
from app.database.collections import CollectionName, get_collection
from app.database.mongodb import close_mongo_connection, connect_to_mongo
from app.utils.datetime_utils import utc_now
from app.utils.validators import normalize_key, normalize_whitespace

SEED_SOURCE: Final[str] = "skillbridge_curated_v1"
SEED_VERSION: Final[str] = "1.0.0"

# Each requirement tuple: (skill_name, importance, minimum_proficiency, weight)
SEED_CAREERS: Final[tuple[dict[str, Any], ...]] = (
    {
        "title": "Python Developer",
        "industry": "Software Engineering",
        "seniority_level": "entry_to_mid",
        "typical_experience_years": 1.0,
        "alternative_titles": ["Junior Python Engineer", "Python Software Engineer"],
        "description": "Builds maintainable applications, automation scripts, data utilities, and web services using Python.",
        "requirements": [
            ("Python", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 4.0),
            ("Git", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("Pytest", SkillRequirementType.MANDATORY, SkillProficiency.BEGINNER, 2.0),
            ("SQL", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("REST APIs", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Linux", SkillRequirementType.PREFERRED, SkillProficiency.BEGINNER, 1.5),
            ("Docker", SkillRequirementType.OPTIONAL, SkillProficiency.BEGINNER, 1.0),
            ("Problem Solving", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 1.5),
        ],
    },
    {
        "title": "Backend Developer",
        "industry": "Software Engineering",
        "seniority_level": "mid",
        "typical_experience_years": 2.5,
        "alternative_titles": ["Backend Software Engineer", "API Developer"],
        "description": "Designs, builds, secures, and operates server-side APIs, databases, and distributed backend systems.",
        "requirements": [
            ("Python", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.5),
            ("FastAPI", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 3.0),
            ("REST APIs", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.0),
            ("SQL", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("MongoDB", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("PostgreSQL", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Authentication & Authorization", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("Docker", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Git", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.0),
            ("Pytest", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 1.5),
            ("Redis", SkillRequirementType.OPTIONAL, SkillProficiency.BEGINNER, 1.0),
            ("System Design", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
        ],
    },
    {
        "title": "Frontend Developer",
        "industry": "Software Engineering",
        "seniority_level": "entry_to_mid",
        "typical_experience_years": 1.5,
        "alternative_titles": ["UI Developer", "Web Developer"],
        "description": "Builds accessible, responsive, and interactive web interfaces consumed by end users.",
        "requirements": [
            ("JavaScript", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.5),
            ("TypeScript", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.5),
            ("React", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 3.5),
            ("HTML", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 2.5),
            ("CSS", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("REST APIs", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Git", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 1.5),
            ("Collaboration", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 1.5),
        ],
    },
    {
        "title": "Full Stack Developer",
        "industry": "Software Engineering",
        "seniority_level": "mid",
        "typical_experience_years": 3.0,
        "alternative_titles": ["Full Stack Engineer", "Web Application Engineer"],
        "description": "Develops end-to-end web applications spanning frontend interfaces, APIs, databases, and deployment workflows.",
        "requirements": [
            ("Python", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("JavaScript", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.0),
            ("TypeScript", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("React", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("HTML", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 1.5),
            ("CSS", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 1.5),
            ("REST APIs", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("SQL", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.0),
            ("Docker", SkillRequirementType.PREFERRED, SkillProficiency.BEGINNER, 1.5),
            ("Git", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 1.5),
            ("Authentication & Authorization", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 1.5),
        ],
    },
    {
        "title": "Cloud Engineer",
        "industry": "Cloud & Infrastructure",
        "seniority_level": "mid_to_senior",
        "typical_experience_years": 3.0,
        "alternative_titles": ["Cloud Infrastructure Engineer", "Platform Engineer"],
        "description": "Architects, provisions, automates, and secures scalable cloud infrastructure and container platforms.",
        "requirements": [
            ("Linux", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.5),
            ("Docker", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.0),
            ("Kubernetes", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 3.0),
            ("Terraform", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("CI/CD", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("AWS", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 3.0),
            ("Bash", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Python", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Monitoring & Observability", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Application Security", SkillRequirementType.OPTIONAL, SkillProficiency.INTERMEDIATE, 1.5),
        ],
    },
    {
        "title": "DevOps Engineer",
        "industry": "Cloud & Infrastructure",
        "seniority_level": "mid",
        "typical_experience_years": 2.5,
        "alternative_titles": ["Site Reliability Engineer", "Build and Release Engineer"],
        "description": "Automates software delivery pipelines, containerization, observability, and deployment reliability.",
        "requirements": [
            ("Linux", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.0),
            ("Docker", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.0),
            ("CI/CD", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.5),
            ("Git", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.0),
            ("Kubernetes", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.5),
            ("Terraform", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Bash", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("Python", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 1.5),
            ("Monitoring & Observability", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("AWS", SkillRequirementType.PREFERRED, SkillProficiency.BEGINNER, 1.5),
        ],
    },
    {
        "title": "Data Analyst",
        "industry": "Data & Analytics",
        "seniority_level": "entry_to_mid",
        "typical_experience_years": 1.0,
        "alternative_titles": ["Business Data Analyst", "Reporting Analyst"],
        "description": "Extracts, cleans, analyzes, and visualizes structured datasets to inform business decisions.",
        "requirements": [
            ("SQL", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 3.5),
            ("Data Analysis", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 3.5),
            ("Data Visualization", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("Microsoft Excel", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("Python", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.5),
            ("Pandas", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Statistical Modeling", SkillRequirementType.PREFERRED, SkillProficiency.BEGINNER, 2.0),
            ("Tableau", SkillRequirementType.OPTIONAL, SkillProficiency.BEGINNER, 1.5),
            ("Power BI", SkillRequirementType.OPTIONAL, SkillProficiency.BEGINNER, 1.5),
            ("Communication", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
        ],
    },
    {
        "title": "Data Engineer",
        "industry": "Data & Analytics",
        "seniority_level": "mid",
        "typical_experience_years": 2.5,
        "alternative_titles": ["ETL Developer", "Data Platform Engineer"],
        "description": "Builds reliable batch and streaming data pipelines, analytical data models, and scalable warehouses.",
        "requirements": [
            ("Python", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.5),
            ("SQL", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.5),
            ("ETL Pipelines", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 3.5),
            ("Data Modeling", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("Data Warehousing", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("PostgreSQL", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Apache Spark", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.5),
            ("Docker", SkillRequirementType.PREFERRED, SkillProficiency.BEGINNER, 1.5),
            ("AWS", SkillRequirementType.OPTIONAL, SkillProficiency.BEGINNER, 1.5),
            ("Git", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 1.5),
        ],
    },
    {
        "title": "Data Scientist",
        "industry": "Data & AI",
        "seniority_level": "mid_to_senior",
        "typical_experience_years": 3.0,
        "alternative_titles": ["Applied Scientist", "Predictive Modeling Specialist"],
        "description": "Applies statistical inference, feature engineering, and machine learning to solve analytical and predictive problems.",
        "requirements": [
            ("Python", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.5),
            ("SQL", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("Statistical Modeling", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.5),
            ("Machine Learning", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.5),
            ("Pandas", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 2.5),
            ("NumPy", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.0),
            ("Scikit-learn", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("Feature Engineering", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Data Visualization", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 1.5),
            ("Natural Language Processing", SkillRequirementType.OPTIONAL, SkillProficiency.BEGINNER, 1.5),
            ("Communication", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 1.5),
        ],
    },
    {
        "title": "ML Engineer",
        "industry": "Data & AI",
        "seniority_level": "mid_to_senior",
        "typical_experience_years": 3.5,
        "alternative_titles": ["Machine Learning Engineer", "AI Systems Engineer"],
        "description": "Productionizes, optimizes, deploys, and monitors machine learning and deep learning models at scale.",
        "requirements": [
            ("Python", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.5),
            ("Machine Learning", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.5),
            ("MLOps", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 3.0),
            ("Scikit-learn", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("PyTorch", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.5),
            ("Deep Learning", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.5),
            ("Docker", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("REST APIs", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("FastAPI", SkillRequirementType.OPTIONAL, SkillProficiency.INTERMEDIATE, 1.5),
            ("NumPy", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.0),
            ("CI/CD", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 1.5),
        ],
    },
    {
        "title": "NLP Engineer",
        "industry": "Data & AI",
        "seniority_level": "mid_to_senior",
        "typical_experience_years": 3.0,
        "alternative_titles": ["Natural Language Processing Engineer", "Language AI Engineer"],
        "description": "Builds text extraction, classification, semantic search, and language-understanding pipelines.",
        "requirements": [
            ("Python", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.5),
            ("Natural Language Processing", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 4.0),
            ("Machine Learning", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 3.0),
            ("Deep Learning", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.5),
            ("PyTorch", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.5),
            ("NumPy", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.0),
            ("Pandas", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 1.5),
            ("REST APIs", SkillRequirementType.OPTIONAL, SkillProficiency.INTERMEDIATE, 1.5),
            ("Docker", SkillRequirementType.OPTIONAL, SkillProficiency.BEGINNER, 1.0),
        ],
    },
    {
        "title": "Security Engineer",
        "industry": "Cybersecurity",
        "seniority_level": "mid_to_senior",
        "typical_experience_years": 3.0,
        "alternative_titles": ["Application Security Engineer", "AppSec Engineer"],
        "description": "Hardens applications, APIs, cloud deployments, and identity flows against security threats.",
        "requirements": [
            ("Application Security", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 4.0),
            ("Authentication & Authorization", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.0),
            ("Linux", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("Python", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("REST APIs", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Docker", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 1.5),
            ("CI/CD", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("AWS", SkillRequirementType.OPTIONAL, SkillProficiency.INTERMEDIATE, 1.5),
        ],
    },
    {
        "title": "Technical Project Manager",
        "industry": "Product & Delivery",
        "seniority_level": "mid_to_senior",
        "typical_experience_years": 4.0,
        "alternative_titles": ["IT Project Manager", "Delivery Manager"],
        "description": "Coordinates cross-functional engineering teams, project schedules, delivery risks, and stakeholder alignment.",
        "requirements": [
            ("Project Management", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 4.0),
            ("Agile", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.0),
            ("Stakeholder Management", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.0),
            ("Communication", SkillRequirementType.MANDATORY, SkillProficiency.ADVANCED, 3.0),
            ("Collaboration", SkillRequirementType.MANDATORY, SkillProficiency.INTERMEDIATE, 2.5),
            ("Problem Solving", SkillRequirementType.PREFERRED, SkillProficiency.INTERMEDIATE, 2.0),
            ("Data Analysis", SkillRequirementType.OPTIONAL, SkillProficiency.BEGINNER, 1.5),
            ("System Design", SkillRequirementType.OPTIONAL, SkillProficiency.BEGINNER, 1.0),
        ],
    },
)


def seed_careers(
    database: Database,
    *,
    items: tuple[dict[str, Any], ...] | list[dict[str, Any]] = SEED_CAREERS,
) -> dict[str, Any]:
    """
    Idempotently upsert career profiles and their weighted skill requirements.
    Requires canonical skills to exist first (via scripts.seed_skills).
    """
    careers_col = get_collection(database, CollectionName.CAREERS)
    skills_col = get_collection(database, CollectionName.SKILLS)
    career_skills_col = get_collection(database, CollectionName.CAREER_SKILLS)

    skill_docs = list(skills_col.find({}))
    skill_id_by_norm = {
        str(doc["normalized_name"]): doc["_id"] for doc in skill_docs
    }

    careers_created = 0
    careers_updated = 0
    careers_unchanged = 0
    links_created = 0
    links_updated = 0
    missing_skills: list[str] = []

    for item in items:
        raw_title = item.get("title")
        description = item.get("description")
        if not isinstance(raw_title, str) or not raw_title.strip():
            raise ValueError("Each seed career must have a non-empty 'title'.")
        if not isinstance(description, str) or not description.strip():
            raise ValueError(f"Career '{raw_title}' must have a non-empty 'description'.")

        clean_title = normalize_whitespace(raw_title)
        normalized_title = normalize_key(clean_title)
        now = utc_now()

        payload: dict[str, Any] = {
            "title": clean_title,
            "normalized_title": normalized_title,
            "description": description.strip(),
            "alternative_titles": list(
                dict.fromkeys(
                    normalize_whitespace(t)
                    for t in item.get("alternative_titles", [])
                    if normalize_whitespace(t)
                )
            ),
            "source": str(item.get("source", SEED_SOURCE)),
            "source_version": str(item.get("source_version", SEED_VERSION)),
            "is_active": bool(item.get("is_active", True)),
            "updated_at": now,
        }
        if item.get("industry"):
            payload["industry"] = str(item["industry"]).strip()
        if item.get("seniority_level"):
            payload["seniority_level"] = str(item["seniority_level"]).strip()
        if item.get("typical_experience_years") is not None:
            payload["typical_experience_years"] = float(item["typical_experience_years"])

        existing = careers_col.find_one({"normalized_title": normalized_title})
        if existing is None:
            payload["created_at"] = now
            insert_res = careers_col.insert_one(payload)
            career_id = insert_res.inserted_id
            careers_created += 1
        else:
            career_id = existing["_id"]
            changed = (
                existing.get("title") != payload["title"]
                or existing.get("description") != payload["description"]
                or existing.get("industry") != payload.get("industry")
                or existing.get("seniority_level") != payload.get("seniority_level")
                or existing.get("typical_experience_years") != payload.get("typical_experience_years")
                or existing.get("alternative_titles", []) != payload["alternative_titles"]
                or existing.get("is_active") != payload["is_active"]
                or existing.get("source") != payload["source"]
                or existing.get("source_version") != payload["source_version"]
            )
            if changed:
                careers_col.update_one({"_id": career_id}, {"$set": payload})
                careers_updated += 1
            else:
                careers_unchanged += 1

        for req in item.get("requirements", ()):
            skill_name, importance, min_prof, weight = req
            skill_key = normalize_key(skill_name)
            skill_id = skill_id_by_norm.get(skill_key)
            if skill_id is None:
                missing_skills.append(f"{clean_title}:{skill_name}")
                continue

            importance_str = (
                importance.value if isinstance(importance, SkillRequirementType) else str(importance)
            )
            prof_str = (
                min_prof.value if isinstance(min_prof, SkillProficiency) else str(min_prof)
            )
            weight_val = float(weight)
            if not 0.0 <= weight_val <= 10.0:
                raise ValueError(f"Weight for {clean_title}:{skill_name} must be in [0, 10].")

            existing_link = career_skills_col.find_one(
                {"career_id": career_id, "skill_id": skill_id}
            )
            link_fields = {
                "career_id": career_id,
                "skill_id": skill_id,
                "importance": importance_str,
                "minimum_proficiency": prof_str,
                "weight": weight_val,
                "updated_at": now,
            }
            if existing_link is None:
                link_fields["created_at"] = now
                career_skills_col.insert_one(link_fields)
                links_created += 1
            elif (
                existing_link.get("importance") != importance_str
                or existing_link.get("minimum_proficiency") != prof_str
                or float(existing_link.get("weight", -1)) != weight_val
            ):
                career_skills_col.update_one(
                    {"_id": existing_link["_id"]},
                    {"$set": link_fields},
                )
                links_updated += 1

    return {
        "collection": CollectionName.CAREERS.value,
        "source": SEED_SOURCE,
        "version": SEED_VERSION,
        "careers_created": careers_created,
        "careers_updated": careers_updated,
        "careers_unchanged": careers_unchanged,
        "career_skill_links_created": links_created,
        "career_skill_links_updated": links_updated,
        "missing_skills": missing_skills,
    }


def main() -> int:
    configure_logging()
    try:
        db = connect_to_mongo()
        summary = seed_careers(db)
        print(json.dumps(summary, indent=2))
        return 0
    except Exception as exc:  # noqa: BLE001
        print(f"Career seeding failed: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 1
    finally:
        close_mongo_connection()


if __name__ == "__main__":
    raise SystemExit(main())
