# SkillBridge AI Backend

**Intelligent Skill-to-Career Discovery and Transition Platform** — FastAPI + MongoDB Atlas (PyMongo) backend.

## Phase 1 Implemented Scope

- **Core infrastructure**: Pydantic v2 validated settings (`app/core/config.py`), structured JSON logging with request-ID correlation, pure ASGI security/timing middleware, centralized exception hierarchy and global handlers, bcrypt password hashing, JWT access/refresh tokens with `token_version` session invalidation.
- **Database layer**: Canonical 13-collection registry (`app/database/collections.py`), aligned MongoDB JSON Schema validators (`app/database/validators.py`), idempotent index definitions (`app/database/indexes.py`), connection manager (`app/database/mongodb.py`), and repeatable initializer (`app/database/initialize.py`).
- **Authentication & RBAC**: Register, login, refresh, logout (invalidates prior tokens), password change, current-user & optional-auth dependencies, role-based access control (`user`, `admin`).
- **Resume processing pipeline**: Secure PDF/DOCX upload with extension, MIME, size, magic-byte, path-traversal, and zip-bomb checks; text extraction (`pypdf`, `python-docx`), section preprocessing, deterministic skill/education/experience extraction, alias normalization, deduplicated persistence into `user_skills`, and metadata persistence inside `user_profiles.resumes`.
- **Skill intelligence foundation**: Canonical skill taxonomy, deterministic normalization and curated alias resolution (no fabricated fuzzy equivalence), rule-based categorization, user skill profiles, typed skill relationships (`equivalent`, `related`, `prerequisite`, `complementary`, `transferable`), and transferable-skill lookup.
- **Career catalogue & NetworkX pathway graph**: Career CRUD, search/filtering, structured mandatory/preferred/optional skill requirements with minimum proficiency and weights, and directed NetworkX transition graph with documented feasibility scoring and ranked explainable multi-hop route finding.

## Quick Start

```powershell
cd Skill-bridge-backend
python -m venv venv
.\venv\Scripts\Activate.ps1
copy .env.example .env
# Edit .env with your MongoDB Atlas URI and a 32+ char JWT_SECRET_KEY
python -m scripts.initialize_database
uvicorn app.main:app --reload
```

API documentation (when `ENABLE_API_DOCS=true`): `http://127.0.0.1:8000/docs`

## Running Tests

```powershell
.\venv\Scripts\python.exe -m pytest -v
```

Tests use an isolated in-memory MongoDB double (`tests/conftest.py`) and do not require production credentials.

## Handover Report

See [docs/BACKEND_PHASE_1_HANDOVER_REPORT.md](docs/BACKEND_PHASE_1_HANDOVER_REPORT.md) for full architecture details, verification results, known limitations, and the Phase 2 roadmap.
