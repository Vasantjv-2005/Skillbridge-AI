"""
SkillBridge AI - Reference Skill Taxonomy Seeder

Idempotently seeds curated canonical skills into the `skills` collection.
Preserves normalized lookup keys, explicit aliases, category classification,
and source provenance without fabricating external dataset identifiers.

Usage:
    python -m scripts.seed_skills
"""

from __future__ import annotations

import json
import sys
from typing import Any, Final

from pymongo.database import Database

from app.core.constants import SkillCategory
from app.core.logging import configure_logging
from app.database.collections import CollectionName, get_collection
from app.database.mongodb import close_mongo_connection, connect_to_mongo
from app.utils.datetime_utils import utc_now
from app.utils.validators import normalize_key, normalize_whitespace

SEED_SOURCE: Final[str] = "skillbridge_curated_v1"

SEED_SKILLS: Final[tuple[dict[str, Any], ...]] = (
    # Programming Languages
    {"name": "Python", "category": SkillCategory.TECHNICAL, "subcategory": "programming_language", "aliases": ["python3", "python 3"], "description": "General-purpose programming language widely used in backend development, automation, data analysis, and machine learning."},
    {"name": "JavaScript", "category": SkillCategory.TECHNICAL, "subcategory": "programming_language", "aliases": ["js", "ecmascript"], "description": "High-level programming language for web applications and server-side runtimes."},
    {"name": "TypeScript", "category": SkillCategory.TECHNICAL, "subcategory": "programming_language", "aliases": ["ts"], "description": "Statically typed superset of JavaScript for scalable application development."},
    {"name": "SQL", "category": SkillCategory.TECHNICAL, "subcategory": "query_language", "aliases": ["structured query language"], "description": "Declarative language for querying and managing relational databases."},
    {"name": "Go", "category": SkillCategory.TECHNICAL, "subcategory": "programming_language", "aliases": ["golang", "go lang"], "description": "Compiled systems and backend programming language designed for concurrency."},
    {"name": "Java", "category": SkillCategory.TECHNICAL, "subcategory": "programming_language", "aliases": ["java se", "java ee"], "description": "Object-oriented programming language used in enterprise backend services."},
    {"name": "C++", "category": SkillCategory.TECHNICAL, "subcategory": "programming_language", "aliases": ["cpp"], "description": "Systems programming language used in performance-critical applications."},
    {"name": "Bash", "category": SkillCategory.TECHNICAL, "subcategory": "scripting", "aliases": ["shell scripting", "shell"], "description": "Unix command shell and scripting language for automation and operations."},
    # Backend & Web Frameworks
    {"name": "FastAPI", "category": SkillCategory.TECHNICAL, "subcategory": "web_framework", "aliases": ["fast api"], "description": "Modern Python web framework for building validated REST APIs."},
    {"name": "Django", "category": SkillCategory.TECHNICAL, "subcategory": "web_framework", "aliases": [], "description": "Full-featured Python web framework following MVC/MVT patterns."},
    {"name": "Flask", "category": SkillCategory.TECHNICAL, "subcategory": "web_framework", "aliases": [], "description": "Lightweight Python WSGI web application framework."},
    {"name": "Node.js", "category": SkillCategory.TECHNICAL, "subcategory": "runtime", "aliases": ["nodejs", "node js"], "description": "JavaScript runtime environment for server-side networking applications."},
    {"name": "React", "category": SkillCategory.TECHNICAL, "subcategory": "frontend_framework", "aliases": ["reactjs", "react.js"], "description": "Component-based JavaScript library for building user interfaces."},
    {"name": "HTML", "category": SkillCategory.TECHNICAL, "subcategory": "web_markup", "aliases": ["html5"], "description": "Standard markup language for structuring web documents."},
    {"name": "CSS", "category": SkillCategory.TECHNICAL, "subcategory": "web_styling", "aliases": ["css3"], "description": "Stylesheet language used for describing web page presentation."},
    {"name": "REST APIs", "category": SkillCategory.TECHNICAL, "subcategory": "api_design", "aliases": ["rest api", "restful api", "restful apis"], "description": "Design and implementation of HTTP-based stateless resource APIs."},
    {"name": "GraphQL", "category": SkillCategory.TECHNICAL, "subcategory": "api_design", "aliases": [], "description": "Typed query language and runtime for flexible client-server APIs."},
    {"name": "Authentication & Authorization", "category": SkillCategory.TECHNICAL, "subcategory": "security", "aliases": ["oauth2", "jwt", "rbac"], "description": "Securing APIs and applications with identity verification and access control."},
    {"name": "Microservices", "category": SkillCategory.TECHNICAL, "subcategory": "architecture", "aliases": ["microservice architecture"], "description": "Architectural style structuring systems as loosely coupled services."},
    {"name": "System Design", "category": SkillCategory.TECHNICAL, "subcategory": "architecture", "aliases": ["systems design"], "description": "Designing scalable, reliable, and maintainable software architectures."},
    {"name": "Pytest", "category": SkillCategory.TECHNICAL, "subcategory": "testing", "aliases": ["automated testing", "unit testing"], "description": "Testing framework and practice for verifying software correctness."},
    # Databases & Data Engineering
    {"name": "PostgreSQL", "category": SkillCategory.TECHNICAL, "subcategory": "database", "aliases": ["postgres", "psql"], "description": "Open-source object-relational database system."},
    {"name": "MongoDB", "category": SkillCategory.TECHNICAL, "subcategory": "database", "aliases": ["mongo", "mongo db"], "description": "Document-oriented NoSQL database supporting flexible schemas and indexing."},
    {"name": "Redis", "category": SkillCategory.TECHNICAL, "subcategory": "database", "aliases": [], "description": "In-memory key-value data store used for caching and messaging."},
    {"name": "ETL Pipelines", "category": SkillCategory.TECHNICAL, "subcategory": "data_engineering", "aliases": ["etl", "extract transform load"], "description": "Automated extraction, transformation, and loading of data across systems."},
    {"name": "Apache Spark", "category": SkillCategory.TECHNICAL, "subcategory": "data_engineering", "aliases": ["spark", "pyspark"], "description": "Distributed computing framework for large-scale data processing."},
    {"name": "Data Warehousing", "category": SkillCategory.TECHNICAL, "subcategory": "data_engineering", "aliases": ["data warehouse", "olap"], "description": "Design and operation of analytical data storage systems."},
    {"name": "Data Modeling", "category": SkillCategory.TECHNICAL, "subcategory": "data_engineering", "aliases": ["database design", "schema design"], "description": "Structuring relational or document schemas for accuracy and query performance."},
    # Data Science & AI/ML
    {"name": "NumPy", "category": SkillCategory.TECHNICAL, "subcategory": "data_science", "aliases": [], "description": "Numerical computing library for multidimensional arrays in Python."},
    {"name": "Pandas", "category": SkillCategory.TECHNICAL, "subcategory": "data_science", "aliases": [], "description": "Tabular data manipulation and analysis library for Python."},
    {"name": "Scikit-learn", "category": SkillCategory.TECHNICAL, "subcategory": "machine_learning", "aliases": ["sklearn", "scikit learn"], "description": "Classical machine learning library for classification, regression, and clustering."},
    {"name": "PyTorch", "category": SkillCategory.TECHNICAL, "subcategory": "deep_learning", "aliases": ["torch"], "description": "Deep learning framework for building and training neural networks."},
    {"name": "TensorFlow", "category": SkillCategory.TECHNICAL, "subcategory": "deep_learning", "aliases": ["tf"], "description": "Open-source machine learning and deep learning platform."},
    {"name": "Machine Learning", "category": SkillCategory.TECHNICAL, "subcategory": "machine_learning", "aliases": ["ml"], "description": "Supervised and unsupervised statistical learning methods for predictive modeling."},
    {"name": "Deep Learning", "category": SkillCategory.TECHNICAL, "subcategory": "deep_learning", "aliases": ["dl"], "description": "Neural-network-based representation learning for vision, speech, and text."},
    {"name": "Natural Language Processing", "category": SkillCategory.TECHNICAL, "subcategory": "nlp", "aliases": ["nlp"], "description": "Computational techniques for analyzing, extracting, and modeling human language."},
    {"name": "Statistical Modeling", "category": SkillCategory.TECHNICAL, "subcategory": "statistics", "aliases": ["statistics", "applied statistics"], "description": "Probability, hypothesis testing, regression, and inference for data-driven decisions."},
    {"name": "Feature Engineering", "category": SkillCategory.TECHNICAL, "subcategory": "machine_learning", "aliases": [], "description": "Transforming raw data into informative model inputs."},
    {"name": "MLOps", "category": SkillCategory.TECHNICAL, "subcategory": "ml_engineering", "aliases": ["model deployment", "ml ops"], "description": "Deploying, monitoring, versioning, and maintaining machine learning models in production."},
    {"name": "NetworkX", "category": SkillCategory.TECHNICAL, "subcategory": "graph_analytics", "aliases": [], "description": "Python library for creation, analysis, and traversal of complex networks."},
    # Cloud, DevOps & Security
    {"name": "Linux", "category": SkillCategory.TOOL, "subcategory": "operating_system", "aliases": ["gnu/linux"], "description": "Unix-like operating system used for servers, containers, and cloud workloads."},
    {"name": "Git", "category": SkillCategory.TOOL, "subcategory": "version_control", "aliases": ["version control"], "description": "Distributed version control system for collaborative software development."},
    {"name": "Docker", "category": SkillCategory.TOOL, "subcategory": "containerization", "aliases": [], "description": "Container platform for packaging and running applications consistently."},
    {"name": "Kubernetes", "category": SkillCategory.TOOL, "subcategory": "orchestration", "aliases": ["k8s"], "description": "Container orchestration system for scaling and managing distributed workloads."},
    {"name": "Terraform", "category": SkillCategory.TOOL, "subcategory": "iac", "aliases": ["infrastructure as code", "iac"], "description": "Declarative infrastructure-as-code tool for provisioning cloud resources."},
    {"name": "CI/CD", "category": SkillCategory.TECHNICAL, "subcategory": "devops", "aliases": ["cicd", "continuous integration"], "description": "Automated build, test, and deployment pipelines."},
    {"name": "AWS", "category": SkillCategory.TOOL, "subcategory": "cloud_platform", "aliases": ["amazon web services"], "description": "Amazon Web Services cloud infrastructure and managed services platform."},
    {"name": "Google Cloud", "category": SkillCategory.TOOL, "subcategory": "cloud_platform", "aliases": ["gcp", "google cloud platform"], "description": "Google Cloud infrastructure, data, and AI platform."},
    {"name": "Microsoft Azure", "category": SkillCategory.TOOL, "subcategory": "cloud_platform", "aliases": ["azure"], "description": "Microsoft cloud computing services platform."},
    {"name": "Monitoring & Observability", "category": SkillCategory.TOOL, "subcategory": "devops", "aliases": ["observability", "prometheus", "grafana"], "description": "Logging, metrics, tracing, and alerting for production services."},
    {"name": "Application Security", "category": SkillCategory.DOMAIN, "subcategory": "security", "aliases": ["appsec", "owasp"], "description": "Identifying and mitigating software vulnerabilities across the SDLC."},
    # Analytics & Business Intelligence
    {"name": "Data Analysis", "category": SkillCategory.DOMAIN, "subcategory": "analytics", "aliases": ["data analytics"], "description": "Inspecting, cleaning, transforming, and interpreting datasets to answer business questions."},
    {"name": "Data Visualization", "category": SkillCategory.DOMAIN, "subcategory": "analytics", "aliases": ["data viz"], "description": "Communicating quantitative insights effectively through charts and dashboards."},
    {"name": "Tableau", "category": SkillCategory.TOOL, "subcategory": "bi_tool", "aliases": [], "description": "Interactive business intelligence and visual analytics tool."},
    {"name": "Power BI", "category": SkillCategory.TOOL, "subcategory": "bi_tool", "aliases": ["powerbi"], "description": "Microsoft business analytics and dashboard reporting platform."},
    {"name": "Microsoft Excel", "category": SkillCategory.TOOL, "subcategory": "spreadsheet", "aliases": ["excel", "ms excel"], "description": "Spreadsheet analysis using formulas, pivot tables, and lookups."},
    # Domain & Soft Skills
    {"name": "Problem Solving", "category": SkillCategory.SOFT, "subcategory": "cognitive", "aliases": ["problem-solving"], "description": "Structured decomposition and resolution of ambiguous technical or business problems."},
    {"name": "Communication", "category": SkillCategory.SOFT, "subcategory": "interpersonal", "aliases": ["written communication", "verbal communication"], "description": "Clearly conveying technical and non-technical concepts to stakeholders."},
    {"name": "Collaboration", "category": SkillCategory.SOFT, "subcategory": "interpersonal", "aliases": ["teamwork", "cross-functional collaboration"], "description": "Working effectively across engineering, product, and business teams."},
    {"name": "Agile", "category": SkillCategory.DOMAIN, "subcategory": "delivery", "aliases": ["agile methodology", "scrum"], "description": "Iterative software delivery and cross-functional planning practices."},
    {"name": "Project Management", "category": SkillCategory.DOMAIN, "subcategory": "delivery", "aliases": [], "description": "Planning, tracking, and coordinating deliverables, risks, and timelines."},
    {"name": "Stakeholder Management", "category": SkillCategory.SOFT, "subcategory": "interpersonal", "aliases": ["stakeholder communication"], "description": "Aligning technical work with business goals and stakeholder expectations."},
)


def _normalize_aliases(aliases: list[str], canonical_key: str) -> list[str]:
    seen = {canonical_key}
    result: list[str] = []
    for raw in aliases:
        key = normalize_key(raw)
        if key and key not in seen:
            seen.add(key)
            result.append(key)
    return result


def seed_skills(
    database: Database,
    *,
    items: tuple[dict[str, Any], ...] | list[dict[str, Any]] = SEED_SKILLS,
) -> dict[str, Any]:
    """Idempotently upsert canonical skills and return execution counts."""
    collection = get_collection(database, CollectionName.SKILLS)
    created = 0
    updated = 0
    skipped = 0

    for item in items:
        raw_name = item.get("name")
        if not isinstance(raw_name, str) or not raw_name.strip():
            raise ValueError("Each seed skill must have a non-empty 'name'.")

        clean_name = normalize_whitespace(raw_name)
        normalized_name = normalize_key(clean_name)
        if not normalized_name:
            raise ValueError(f"Skill name cannot normalize to empty key: {raw_name!r}")

        category_val = item.get("category", SkillCategory.OTHER)
        category_str = (
            category_val.value if isinstance(category_val, SkillCategory) else str(category_val)
        )
        aliases = _normalize_aliases(list(item.get("aliases", [])), normalized_name)
        now = utc_now()

        payload: dict[str, Any] = {
            "name": clean_name,
            "normalized_name": normalized_name,
            "category": category_str,
            "aliases": aliases,
            "source": str(item.get("source", SEED_SOURCE)),
            "is_active": bool(item.get("is_active", True)),
            "updated_at": now,
        }
        if item.get("subcategory"):
            payload["subcategory"] = str(item["subcategory"])
        if item.get("description"):
            payload["description"] = str(item["description"])

        existing = collection.find_one({"normalized_name": normalized_name})
        if existing is None:
            payload["created_at"] = now
            collection.insert_one(payload)
            created += 1
        else:
            changed = (
                existing.get("name") != payload["name"]
                or existing.get("category") != payload["category"]
                or existing.get("description") != payload.get("description")
                or existing.get("subcategory") != payload.get("subcategory")
                or sorted(existing.get("aliases", [])) != sorted(payload["aliases"])
                or existing.get("source") != payload["source"]
                or existing.get("is_active") != payload["is_active"]
            )
            if changed:
                collection.update_one(
                    {"_id": existing["_id"]},
                    {"$set": payload},
                )
                updated += 1
            else:
                skipped += 1

    return {
        "collection": CollectionName.SKILLS.value,
        "source": SEED_SOURCE,
        "total_processed": len(items),
        "created": created,
        "updated": updated,
        "unchanged": skipped,
    }


def main() -> int:
    configure_logging()
    try:
        db = connect_to_mongo()
        summary = seed_skills(db)
        print(json.dumps(summary, indent=2))
        return 0
    except Exception as exc:  # noqa: BLE001
        print(f"Skill seeding failed: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 1
    finally:
        close_mongo_connection()


if __name__ == "__main__":
    raise SystemExit(main())
