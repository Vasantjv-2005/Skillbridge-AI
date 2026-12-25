"""
SkillBridge AI - Reference Skill Relationships Seeder

Idempotently seeds validated, explainable relationships between canonical
skills. Never fabricates equivalences based on name similarity.

Usage:
    python -m scripts.seed_skill_relationships
"""

from __future__ import annotations

import json
import sys
from typing import Any, Final

from pymongo.database import Database

from app.core.constants import SkillRelationshipType
from app.core.logging import configure_logging
from app.database.collections import CollectionName, get_collection
from app.database.mongodb import close_mongo_connection, connect_to_mongo
from app.utils.datetime_utils import utc_now
from app.utils.validators import normalize_key

SEED_SOURCE: Final[str] = "skillbridge_curated_v1"

# Tuple: (source_skill, target_skill, relationship_type, strength, bidirectional, rationale)
SEED_RELATIONSHIPS: Final[tuple[tuple[str, str, SkillRelationshipType, float, bool, str], ...]] = (
    ("Python", "FastAPI", SkillRelationshipType.PREREQUISITE, 0.85, False, "FastAPI requires solid Python syntax, typing, and async fundamentals."),
    ("Python", "Django", SkillRelationshipType.PREREQUISITE, 0.85, False, "Django applications are written in Python."),
    ("Python", "Flask", SkillRelationshipType.PREREQUISITE, 0.85, False, "Flask services are built using Python."),
    ("Python", "Pandas", SkillRelationshipType.PREREQUISITE, 0.80, False, "Pandas is a Python library for tabular data analysis."),
    ("Python", "NumPy", SkillRelationshipType.PREREQUISITE, 0.80, False, "NumPy provides array computing within Python."),
    ("Python", "Pytest", SkillRelationshipType.PREREQUISITE, 0.75, False, "Pytest tests are authored in Python."),
    ("Python", "Scikit-learn", SkillRelationshipType.PREREQUISITE, 0.80, False, "Scikit-learn runs on Python and NumPy."),
    ("Flask", "FastAPI", SkillRelationshipType.TRANSFERABLE, 0.80, True, "Routing, middleware, and HTTP API patterns transfer directly between Flask and FastAPI."),
    ("Django", "FastAPI", SkillRelationshipType.TRANSFERABLE, 0.70, True, "Python web API architecture and ORM/validation concepts transfer across frameworks."),
    ("JavaScript", "TypeScript", SkillRelationshipType.PREREQUISITE, 0.90, False, "TypeScript is a typed superset of JavaScript."),
    ("JavaScript", "Node.js", SkillRelationshipType.TRANSFERABLE, 0.80, False, "Core JS language and async patterns carry directly into Node.js."),
    ("JavaScript", "React", SkillRelationshipType.PREREQUISITE, 0.85, False, "React components are written in JavaScript or TypeScript."),
    ("HTML", "CSS", SkillRelationshipType.COMPLEMENTARY, 0.80, True, "HTML structure and CSS styling are paired in web UIs."),
    ("SQL", "PostgreSQL", SkillRelationshipType.PREREQUISITE, 0.85, False, "PostgreSQL uses SQL as its primary query interface."),
    ("SQL", "Data Warehousing", SkillRelationshipType.TRANSFERABLE, 0.75, False, "Analytical SQL querying transfers directly to OLAP warehouses."),
    ("PostgreSQL", "Data Modeling", SkillRelationshipType.COMPLEMENTARY, 0.75, True, "Relational database work relies on normalized schema modeling."),
    ("MongoDB", "Data Modeling", SkillRelationshipType.COMPLEMENTARY, 0.70, True, "Document database efficiency requires embedding/referencing schema design."),
    ("SQL", "ETL Pipelines", SkillRelationshipType.TRANSFERABLE, 0.70, False, "Data transformations in SQL carry directly into ETL workflows."),
    ("Pandas", "Data Analysis", SkillRelationshipType.TRANSFERABLE, 0.85, False, "DataFrame manipulation directly supports exploratory data analysis."),
    ("Pandas", "Feature Engineering", SkillRelationshipType.TRANSFERABLE, 0.75, False, "Tabular cleaning and aggregation underpin feature creation."),
    ("NumPy", "PyTorch", SkillRelationshipType.TRANSFERABLE, 0.75, False, "Tensor operations in PyTorch mirror NumPy array semantics."),
    ("NumPy", "TensorFlow", SkillRelationshipType.TRANSFERABLE, 0.70, False, "Multidimensional array operations transfer into TensorFlow."),
    ("Statistical Modeling", "Machine Learning", SkillRelationshipType.PREREQUISITE, 0.80, False, "Probability, regression, and inference underpin supervised learning."),
    ("Machine Learning", "Deep Learning", SkillRelationshipType.PREREQUISITE, 0.80, False, "Generalization, optimization, and evaluation concepts precede neural networks."),
    ("Machine Learning", "Natural Language Processing", SkillRelationshipType.TRANSFERABLE, 0.75, False, "Classification and sequence modeling directly apply to NLP tasks."),
    ("Machine Learning", "MLOps", SkillRelationshipType.PREREQUISITE, 0.75, False, "Model lifecycle management requires understanding ML training and evaluation."),
    ("Scikit-learn", "Machine Learning", SkillRelationshipType.COMPLEMENTARY, 0.80, True, "Scikit-learn implements standard classical ML algorithms."),
    ("PyTorch", "Deep Learning", SkillRelationshipType.COMPLEMENTARY, 0.85, True, "PyTorch is a primary framework for deep neural networks."),
    ("PyTorch", "TensorFlow", SkillRelationshipType.TRANSFERABLE, 0.75, True, "Automatic differentiation and neural training loops transfer between frameworks."),
    ("Microsoft Excel", "Data Analysis", SkillRelationshipType.TRANSFERABLE, 0.65, False, "Aggregations, filtering, and pivot tables build foundational analysis skills."),
    ("Tableau", "Power BI", SkillRelationshipType.TRANSFERABLE, 0.80, True, "Dashboard design, visual encoding, and BI modeling transfer across tools."),
    ("Tableau", "Data Visualization", SkillRelationshipType.COMPLEMENTARY, 0.80, True, "BI dashboarding directly applies data visualization principles."),
    ("Power BI", "Data Visualization", SkillRelationshipType.COMPLEMENTARY, 0.80, True, "Interactive reports apply visual analytics principles."),
    ("Linux", "Docker", SkillRelationshipType.PREREQUISITE, 0.75, False, "Linux namespaces, shells, and file permissions support containerization."),
    ("Linux", "Bash", SkillRelationshipType.COMPLEMENTARY, 0.85, True, "Shell scripting is core to automating Linux systems."),
    ("Docker", "Kubernetes", SkillRelationshipType.PREREQUISITE, 0.85, False, "Kubernetes orchestrates container images built with Docker."),
    ("CI/CD", "Docker", SkillRelationshipType.COMPLEMENTARY, 0.70, True, "Automated delivery pipelines commonly build and deploy container images."),
    ("AWS", "Google Cloud", SkillRelationshipType.TRANSFERABLE, 0.75, True, "IAM, networking, compute, and managed storage concepts transfer across clouds."),
    ("AWS", "Microsoft Azure", SkillRelationshipType.TRANSFERABLE, 0.75, True, "Core cloud architecture concepts transfer between AWS and Azure."),
    ("Terraform", "AWS", SkillRelationshipType.COMPLEMENTARY, 0.75, True, "Terraform is widely used to declare and version AWS infrastructure."),
    ("REST APIs", "Microservices", SkillRelationshipType.TRANSFERABLE, 0.75, False, "HTTP API contracts form a primary boundary between microservices."),
    ("REST APIs", "GraphQL", SkillRelationshipType.TRANSFERABLE, 0.60, True, "API schema design, auth, and HTTP transport knowledge transfer across styles."),
    ("Authentication & Authorization", "Application Security", SkillRelationshipType.TRANSFERABLE, 0.80, False, "Identity, token safety, and RBAC are core pillars of AppSec."),
    ("Agile", "Project Management", SkillRelationshipType.COMPLEMENTARY, 0.80, True, "Iterative sprint planning complements broader project delivery."),
    ("Communication", "Stakeholder Management", SkillRelationshipType.TRANSFERABLE, 0.80, False, "Clear verbal and written reporting supports stakeholder alignment."),
    ("Apache Spark", "ETL Pipelines", SkillRelationshipType.COMPLEMENTARY, 0.80, True, "Spark executes large-scale distributed ETL jobs."),
    ("Data Modeling", "Data Warehousing", SkillRelationshipType.PREREQUISITE, 0.80, False, "Dimensional and schema modeling underpin analytical warehouses."),
)


def seed_skill_relationships(
    database: Database,
    *,
    items: tuple[tuple[str, str, SkillRelationshipType, float, bool, str], ...] = SEED_RELATIONSHIPS,
) -> dict[str, Any]:
    """Idempotently upsert validated skill relationships."""
    skills_col = get_collection(database, CollectionName.SKILLS)
    rel_col = get_collection(database, CollectionName.SKILL_RELATIONSHIPS)

    skill_id_by_norm = {
        str(doc["normalized_name"]): doc["_id"] for doc in skills_col.find({})
    }

    created = 0
    updated = 0
    unchanged = 0
    missing_pairs: list[str] = []

    for src_name, tgt_name, rel_type, strength, bidirectional, rationale in items:
        src_id = skill_id_by_norm.get(normalize_key(src_name))
        tgt_id = skill_id_by_norm.get(normalize_key(tgt_name))
        if src_id is None or tgt_id is None:
            missing_pairs.append(f"{src_name}->{tgt_name}")
            continue
        if src_id == tgt_id:
            continue

        rel_type_str = rel_type.value if isinstance(rel_type, SkillRelationshipType) else str(rel_type)
        strength_val = max(0.0, min(1.0, float(strength)))
        now = utc_now()

        existing = rel_col.find_one(
            {
                "source_skill_id": src_id,
                "target_skill_id": tgt_id,
                "relationship_type": rel_type_str,
            }
        )
        payload = {
            "source_skill_id": src_id,
            "target_skill_id": tgt_id,
            "relationship_type": rel_type_str,
            "strength": strength_val,
            "bidirectional": bool(bidirectional),
            "rationale": rationale,
            "source": SEED_SOURCE,
            "updated_at": now,
        }
        if existing is None:
            payload["created_at"] = now
            rel_col.insert_one(payload)
            created += 1
        else:
            changed = (
                float(existing.get("strength", -1)) != strength_val
                or bool(existing.get("bidirectional", False)) != bool(bidirectional)
                or existing.get("rationale") != rationale
                or existing.get("source") != SEED_SOURCE
            )
            if changed:
                rel_col.update_one({"_id": existing["_id"]}, {"$set": payload})
                updated += 1
            else:
                unchanged += 1

    return {
        "collection": CollectionName.SKILL_RELATIONSHIPS.value,
        "source": SEED_SOURCE,
        "created": created,
        "updated": updated,
        "unchanged": unchanged,
        "missing_pairs": missing_pairs,
    }


def main() -> int:
    configure_logging()
    try:
        db = connect_to_mongo()
        summary = seed_skill_relationships(db)
        print(json.dumps(summary, indent=2))
        return 0
    except Exception as exc:  # noqa: BLE001
        print(f"Relationship seeding failed: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 1
    finally:
        close_mongo_connection()


if __name__ == "__main__":
    raise SystemExit(main())
