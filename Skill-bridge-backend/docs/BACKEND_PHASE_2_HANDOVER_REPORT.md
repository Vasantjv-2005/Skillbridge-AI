# SkillBridge AI — Backend Phase 2 Handover Report

**Project**: SkillBridge AI — Intelligent Skill-to-Career Discovery and Transition Platform  
**Repository Root**: `d:\Skill-bridge\Skill-bridge-backend`  
**Python Version**: `3.12.10` (`Skill-bridge-backend\venv\Scripts\python.exe`)  
**Target Milestone**: Backend 50% → **80%**  
**Report Date**: 2026-12-25  

---

## 1. Executive Summary

Phase 2 implemented and verified all six requested modules (Modules A–F) on top of the existing Phase 1 FastAPI + MongoDB Atlas (PyMongo) + Pydantic v2 + NetworkX architecture, without recreating the project, altering the technology stack, breaking Phase 1 APIs, or fabricating AI outputs or demand statistics.

- **Verified live MongoDB Atlas seeding**: 62 canonical skills, 13 careers, 126 weighted `career_skills` links, and 47 validated `skill_relationships` inserted cleanly under strict `$jsonSchema` validation; re-run verified 100% idempotent (`0 created, 0 updated`).
- **Verified live NetworkX career graph over Atlas data**: `13` nodes, `96` directed edges, `connected: True`, `1` component.
- **Verified live ESCO REST API v1.2.1 read**: `GET https://ec.europa.eu/esco/api/search` returned `total: 534` (sample: `software developer`, `embedded systems software developer`).
- **O\*NET v2.0 integration boundary**: Verified official v2.0 spec (`https://api-v2.onetcenter.org`, `X-API-Key` header, JSON top-level `prev`/`next` pagination) and tested with `httpx.MockTransport`; live O\*NET calls require `ONET_API_KEY` (not configured in `.env`).
- **Full automated verification**: `compileall` exit `0`, critical `ruff` exit `0`, **`43 passed, 0 failed, 0 skipped, 1 warning in 9.81s`**, OpenAPI **`48 paths, 60 operations`**.

---

## 2. Actual Phase 2 Completion Percentage

**Estimated verified overall backend completion: 80%** (Phase 1: 50% verified + Phase 2: +30% verified functional requirements).

| Phase 2 Module | Weight | Verified Status |
|---|---|---|
| A. Reference data & seeding (`seed_skills`, `seed_careers`, `seed_skill_relationships`, `create_admin`) | 5% | Complete & verified live on Atlas (idempotent) |
| B. ESCO & O\*NET integrations (`esco_client`, `onet_client`, `data_source_manager`, import CLIs) | 5% | Complete; ESCO verified live, O\*NET verified via mock (API key absent) |
| C. Proficiency-aware skill gap analysis (repo, service, endpoints, tests) | 5% | Complete & verified via unit + API tests |
| D. Advanced career recommendation engine (`matching`, `embeddings` boundary, `recommendations`, repo, service, endpoints) | 6% | Complete & verified via unit + API tests (baseline deterministic matching; neural model not installed) |
| E. Career transition simulator (repo, service, endpoints, tests) | 4% | Complete & verified via unit + API tests |
| F. Learning resources & personalized roadmaps (repo, service, endpoints, tests) | 5% | Complete & verified via unit + API tests |
| **Total Phase 2 Delta** | **30%** | **Verified functional completion: 80% total backend** |

---

## 3. Files Created

- `tests/unit/test_external_integrations.py` (new test file covering ESCO/O\*NET pagination, timeouts, rate limits, malformed JSON, auth errors, and idempotent imports)

*(All other Phase 2 files replaced existing 0-byte scaffold files tracked by git and are listed in Section 4 below.)*

---

## 4. Files Modified (Replacing 0-Byte Scaffolds or Extending Phase 1 Safely)

### Configuration & Shared Constants
- `.env.example` (added optional `ESCO_*`, `ONET_*`, `EXTERNAL_API_TIMEOUT_SECONDS` keys with no secrets)
- `app/core/config.py` (added optional `ESCO_API_BASE_URL`, `ESCO_DEFAULT_VERSION`, `ONET_API_BASE_URL`, `ONET_API_KEY`, `EXTERNAL_API_TIMEOUT_SECONDS`)
- `app/core/constants.py` (added `CAREER_TRANSITION_UPDATED`, `LEARNING_RESOURCE_CREATED`, `LEARNING_ROADMAP_CREATED`, `DATA_IMPORTED` to `AuditAction`)

### Reference Data & Seeding Scripts
- `scripts/seed_skills.py`
- `scripts/seed_careers.py`
- `scripts/seed_skill_relationships.py`
- `scripts/create_admin.py`

### External Data Integrations
- `app/integrations/__init__.py`
- `app/integrations/external_data/__init__.py`
- `app/integrations/external_data/esco_client.py`
- `app/integrations/external_data/onet_client.py`
- `app/integrations/external_data/data_source_manager.py`
- `scripts/import_esco_data.py`
- `scripts/import_onet_data.py`

### AI Matching, Embeddings Boundary & Recommendations
- `app/ai/matching/__init__.py`
- `app/ai/matching/skill_matcher.py`
- `app/ai/matching/requirement_matcher.py`
- `app/ai/matching/career_matcher.py`
- `app/ai/embeddings/__init__.py`
- `app/ai/embeddings/embedding_service.py`
- `app/ai/embeddings/similarity_service.py`
- `app/ai/recommendations/__init__.py`
- `app/ai/recommendations/ranking_engine.py`
- `app/ai/recommendations/recommendation_explainer.py`

### Schemas, Repositories, Services, Endpoints & Router
- `app/schemas/skill_gap.py`, `app/schemas/recommendation.py`, `app/schemas/transition.py`, `app/schemas/learning.py` (backward-compatible additions)
- `app/repositories/skill_gap_repository.py`, `app/repositories/recommendation_repository.py`, `app/repositories/transition_repository.py`, `app/repositories/learning_repository.py`
- `app/services/skill_gap_service.py`, `app/services/recommendation_service.py`, `app/services/transition_service.py`, `app/services/learning_service.py`
- `app/api/v1/endpoints/skill_gaps.py`, `app/api/v1/endpoints/recommendations.py`, `app/api/v1/endpoints/transitions.py`, `app/api/v1/endpoints/learning.py`
- `app/api/v1/router.py`

### Tests
- `tests/conftest.py` (added `$gte`/`$lte` query operators to `InMemoryCollection`, patched new endpoints/repos/seeders)
- `tests/unit/test_skill_gaps.py`
- `tests/unit/test_skill_matching.py`
- `tests/unit/test_recommendations.py`
- `tests/unit/test_transition.py`
- `tests/api/test_skill_gaps.py`
- `tests/api/test_recommendations.py`
- `tests/api/test_transitions.py`
- `tests/api/test_learning.py`
- `tests/integration/test_repositories.py`

---

## 5. Files Intentionally Unchanged

- All Phase 1 core infrastructure, database connection/validator/index modules, auth/authorization/pagination dependencies, resume pipeline, skill normalizer/classifier, career catalogue, and NetworkX graph builder (`app/ai/graph/*`).
- `.env` (never modified or printed).
- `.gitignore`, `requirements.txt`, `create_collections.py` (legacy script preserved for traceability).
- Remaining Phase 3 (final 20%) scaffolds: `admin.py`, `analytics.py`, `industry_insights.py`, `industry_repository.py`, `analytics_service.py`, `industry_insights_service.py`, `app/workers/*`, `app/integrations/llm/*`, `app/ai/classification/career_classifier.py`, and remaining `docs/*.md`.

---

## 6. Reference Data and Seed Results (Live MongoDB Atlas)

Database: `skillbridge_ai` (strict `$jsonSchema` validation active on all 13 collections).

**Initial run**:
- `scripts.seed_skills`: `total_processed=62, created=62, updated=0, unchanged=0`
- `scripts.seed_careers`: `careers_created=13, careers_updated=0, careers_unchanged=0, career_skill_links_created=126, career_skill_links_updated=0, missing_skills=[]`
- `scripts.seed_skill_relationships`: `created=47, updated=0, unchanged=0, missing_pairs=[]`

**Second run (idempotency verification)**:
- `scripts.seed_skills`: `created=0, updated=0, unchanged=62`
- `scripts.seed_careers`: `careers_created=0, careers_updated=0, careers_unchanged=13, career_skill_links_created=0, career_skill_links_updated=0, missing_skills=[]`
- `scripts.seed_skill_relationships`: `created=0, updated=0, unchanged=47, missing_pairs=[]`

**Data integrity note**: `demand_level` is deliberately **omitted** on all seeded careers because no live labor-market demand dataset is loaded. `scripts/create_admin.py` reads `ADMIN_EMAIL`/`ADMIN_PASSWORD` from env or hidden prompt (`getpass`), enforces password complexity, hashes with bcrypt, never logs or prints passwords, and is verified idempotent by unit/integration tests.

---

## 7. ESCO / O\*NET Integration Status

| Source | Official Endpoint | Auth | License & Attribution | Geography | Version | Verification Status |
|---|---|---|---|---|---|---|
| **ESCO** | `https://ec.europa.eu/esco/api/search`, `/resource/occupation` | None required | European Commission reuse policy (CC BY 4.0 / attribution required) | European Union | `v1.2.1` | **Verified live** (`total: 534` for `"software developer"`) + mocked pagination/timeout/429/malformed JSON tests |
| **O\*NET** | `https://api-v2.onetcenter.org/online/search`, `/online/occupations/{code}/details` | `X-API-Key` header (`ONET_API_KEY`) | U.S. Dept. of Labor O\*NET (CC BY 4.0; attribution required) | United States | `v2.0` | **Mock-verified only** (`httpx.MockTransport`). Live API test requires setting `ONET_API_KEY`. |

Imports normalize records into SkillBridge's canonical format, preserve `source`, `source_version`, `external_id`, `geography`, and `license`, deduplicate by `normalized_name`/`normalized_title`, and emit `audit_logs` (`data_imported`).

---

## 8. Skill Gap Calculation Methodology

Implemented in `app/ai/matching/skill_matcher.py` and `app/ai/matching/requirement_matcher.py`:

- **Importance multipliers**: `mandatory = 1.5`, `preferred = 1.0`, `optional = 0.5`.
- **Effective weight**: `base_weight * importance_multiplier`.
- **Proficiency scale**: `beginner=1, intermediate=2, advanced=3, expert=4`.
- **Coverage per requirement**:
  1. **Exact match (`user_level >= req_level`)**: `coverage = 1.0` (`status = "matched"`).
  2. **Insufficient proficiency (`user_level < req_level`)**: `coverage = user_level / req_level` (`status = "insufficient_proficiency"`).
  3. **Validated transferable relationship**: `credit = relationship.strength * type_weight` capped at `0.85` for non-`equivalent` relationships, multiplied by `min(1.0, src_level / req_level)` (`status = "transferable"`). Indirect skills never receive 100% full equivalence.
  4. **Missing**: `coverage = 0.0` (`status = "missing"`).
- **Scores**:
  - `weighted_match_score = (sum(effective_weight * coverage) / sum(effective_weight)) * 100`
  - `gap_score = 100 - weighted_match_score`
  - `mandatory_coverage_score` computed over mandatory items only.
- **Priority ranking**: `CRITICAL` (missing mandatory) → `HIGH` (under-qualified mandatory, low-credit transferable mandatory, missing preferred) → `MEDIUM` (higher-credit transferable mandatory, weak/transferable preferred) → `LOW` (optional).
- **Persistence**: Upserted by `(user_id, career_id)` so repeated analyses do not create uncontrolled duplicate records.

---

## 9. Career Recommendation Methodology

Implemented in `app/ai/matching/career_matcher.py`, `app/ai/recommendations/ranking_engine.py`, `recommendation_explainer.py`, and `app/services/recommendation_service.py`:

- Uses deterministic weighted matching as the authoritative baseline (no LLM in the scoring path).
- **Composite score**: `match_score = 0.70 * weighted_match_score + 0.30 * mandatory_coverage_score`.
- Excludes inactive careers (`is_active == False`) and careers with no requirements.
- Deterministic tie-break order: highest `match_score`, highest `mandatory_coverage_score`, most exact matched skills, fewest missing skills, alphabetical title.
- Every recommendation includes a factual explanation listing matched skills, transferable credits, weak proficiency areas, and missing skills.
- `app/ai/embeddings/embedding_service.py` reports `neural_available = False` accurately (`sentence-transformers` is not installed) and provides an honest NumPy L2-normalized TF-IDF helper (`lexical_tfidf_numpy`).

---

## 10. Career Transition Simulator Methodology

Implemented in `app/services/transition_service.py` reusing `CareerGraphService` (NetworkX `DiGraph`):

- Validates both source and target career records exist and differ.
- Finds up to `max_paths` ranked multi-hop routes within `max_hops` and `min_edge_feasibility`.
- **Live Atlas graph sample**: `Python Developer → ML Engineer` returned 3 routes:
  1. `['Python Developer', 'ML Engineer']` (`44.37%`)
  2. `['Python Developer', 'Backend Developer', 'ML Engineer']` (`31.19%`)
  3. `['Python Developer', 'NLP Engineer', 'ML Engineer']` (`29.54%`)
- **Effort planning heuristic** (explicitly documented in `effort_assumptions`, NOT guaranteed durations or employment outcomes):
  - Missing skill base hours: `beginner=20h, intermediate=40h, advanced=70h, expert=100h`.
  - Under-qualified skill adds `base_hours * (req_level - cur_level) / req_level`.
- Tracks lifecycle statuses (`draft`, `analyzed`, `in_progress`, `completed`, `cancelled`) and `progress_percentage` (`[0, 100]`) aligned with `CareerTransitionStatus` and MongoDB validators.

---

## 11. Learning Resources and Roadmap Functionality

Implemented in `app/repositories/learning_repository.py`, `app/services/learning_service.py`, and `app/api/v1/endpoints/learning.py`:

- Stores structured resources with validated `http`/`https` URLs (unique index on `url`), provider metadata, difficulty, type, and skill links. Defaults `is_verified = False`; no fabricated external URLs are seeded.
- Matches registered resources directly against a user's missing/weak skills for a target career.
- Generates ordered roadmap steps directly from `SkillGapService` priority output, attaches matching registered resource IDs, and estimates planning hours proportionally to `gap_fraction`.
- Step completion updates recalculate `progress_percentage = (completed_steps / total_steps) * 100` and derive overall status (`not_started` / `in_progress` / `completed`). Invalid step orders return `422`.

---

## 12. All Implemented API Endpoints

Total OpenAPI schema: **`48 paths, 60 operations`**.

### Phase 1 Endpoints (Preserved Unchanged)
- Health: `GET /`, `GET /api/v1/health`, `GET /api/v1/health/database`
- Auth: `POST /api/v1/auth/{register,login,refresh,logout,change-password}`, `GET /api/v1/auth/me`
- Users: `GET /api/v1/users/me`, `GET /api/v1/users`, `GET /api/v1/users/{user_id}`, `PATCH /api/v1/users/{user_id}/{status,role}`
- Profiles: `GET/PUT /api/v1/profiles/me`
- Resumes: `POST /api/v1/resumes/upload`, `GET /api/v1/resumes`, `GET/DELETE /api/v1/resumes/{resume_id}`
- Skills: `GET/POST /api/v1/skills`, `POST /api/v1/skills/normalize`, `GET/POST /api/v1/skills/me`, `PATCH/DELETE /api/v1/skills/me/{skill_id}`, `GET /api/v1/skills/me/transferable`, `POST /api/v1/skills/relationships`, `DELETE /api/v1/skills/relationships/{relationship_id}`, `GET/PATCH /api/v1/skills/{skill_id}`, `GET /api/v1/skills/{skill_id}/relationships`
- Careers: `GET/POST /api/v1/careers`, `GET/PATCH /api/v1/careers/{career_id}`, `PUT /api/v1/careers/{career_id}/skills`, `DELETE /api/v1/careers/{career_id}/skills/{skill_id}`
- Career Graph: `GET /api/v1/career-graph/overview`, `POST /api/v1/career-graph/pathways`, `GET /api/v1/career-graph/{career_id}/transitions`

### New Phase 2 Endpoints (14 paths / 18 operations)
| Method | Path | Purpose | Auth |
|---|---|---|---|
| `POST` | `/api/v1/skill-gaps/analyze` | Compute & upsert proficiency-aware gap analysis | Bearer |
| `GET` | `/api/v1/skill-gaps` | List user's gap analyses (paginated, filterable) | Bearer |
| `GET` | `/api/v1/skill-gaps/{analysis_id}` | Get specific gap analysis (owner/admin) | Bearer |
| `POST` | `/api/v1/recommendations/generate` | Generate & persist ranked recommendations | Bearer |
| `GET` | `/api/v1/recommendations` | List user's recommendations (paginated, filterable) | Bearer |
| `GET` | `/api/v1/recommendations/{recommendation_id}` | Get specific recommendation (owner/admin) | Bearer |
| `POST` | `/api/v1/transitions` | Simulate & persist career transition plan | Bearer |
| `GET` | `/api/v1/transitions` | List user's transition plans (paginated, filterable) | Bearer |
| `GET` | `/api/v1/transitions/{transition_id}` | Get specific transition plan (owner/admin) | Bearer |
| `PATCH` | `/api/v1/transitions/{transition_id}` | Update transition status/progress/effort (owner/admin) | Bearer |
| `GET` | `/api/v1/learning/resources` | List/filter learning resources | Public |
| `POST` | `/api/v1/learning/resources` | Register validated learning resource | Admin |
| `GET` | `/api/v1/learning/resources/recommendations` | Match resources to missing/weak skills | Bearer |
| `POST` | `/api/v1/learning/roadmaps` | Generate ordered learning roadmap | Bearer |
| `GET` | `/api/v1/learning/roadmaps` | List user's learning roadmaps (paginated, filterable) | Bearer |
| `GET` | `/api/v1/learning/roadmaps/{roadmap_id}` | Get specific roadmap (owner/admin) | Bearer |
| `PATCH` | `/api/v1/learning/roadmaps/{roadmap_id}/progress` | Update overall roadmap status (owner/admin) | Bearer |
| `PATCH` | `/api/v1/learning/roadmaps/{roadmap_id}/steps/{step_order}` | Update step completion & recalculate progress | Bearer |

---

## 13. MongoDB Collections Used in Phase 2

- `skills` (62 seeded docs)
- `careers` (13 seeded docs)
- `career_skills` (126 seeded docs)
- `skill_relationships` (47 seeded docs)
- `user_skills` (read for gap/recommendation/transition calculations)
- `skill_gap_analyses` (upserted by user & career)
- `career_recommendations` (saved recommendation snapshots)
- `career_transitions` (saved transition simulations & progress)
- `learning_resources` (registered external resource records)
- `learning_roadmaps` (generated step-by-step roadmaps & progress)
- `users`, `user_profiles`, `audit_logs` (admin provisioning & audit events)

All **13 canonical collections** are now actively utilized by the backend.

---

## 14. Tests Executed and Actual Results

Actual commands executed on `2026-12-25`:

1. **Python compilation**: `python -m compileall -q app scripts tests` → `COMPILE_EXIT=0`
2. **Ruff critical checks**: `python -m ruff check --select E9,F63,F7,F82,F401,F841 app scripts tests` → `All checks passed!` (`RUFF_CRITICAL_EXIT=0`)
3. **Full Pytest suite**: `python -m pytest -v` → **`43 passed, 0 failed, 0 skipped, 1 warning in 9.81s`**
   - Note: Only warning is `StarletteDeprecationWarning` from `fastapi.testclient` suggesting `httpx2`.
   - Unit tests cover security, skill normalization/classification, resume extraction, career graph, ESCO/O\*NET integrations, skill gaps, skill matching & TF-IDF similarity, recommendations, and transition effort heuristics.
   - API tests cover health, auth, users/RBAC, profiles, resumes, skills, careers, career graph, skill gaps, recommendations, transitions, and learning resources/roadmaps.
   - Integration tests cover 13-collection validator/index consistency, seed idempotency, and secure admin creation.
4. **OpenAPI startup check**: `OPENAPI_PATHS=48`, `OPENAPI_OPS=60`
5. **Live Atlas seeding & idempotency**:
   - Run 1: `62 skills`, `13 careers`, `126 career_skill links`, `47 skill_relationships` created.
   - Run 2: `0 created, 0 updated` across all scripts.
6. **Live NetworkX graph check on Atlas**: `nodes=13, edges=96, connected=True, components=1`.
7. **Live ESCO REST API v1.2.1 smoke test**: `total=534`, sample titles returned successfully.

*(Initial test run had 2 failures caught immediately: ESCO `iter_search` stopped prematurely when a mocked page returned fewer items than `batch_limit` despite `offset < total`, and `test_recommendations.py` filtered out a valid `7.0%` match using `min_match_score=10.0`. Both were fixed and all 43 tests now pass.)*

---

## 15. Dependency Versions

Python `3.12.10` (`Skill-bridge-backend/venv`):
- Core web/API: `fastapi==0.168.4`, `uvicorn==0.58.0`, `starlette==1.11.2`, `pydantic==2.14.4`, `pydantic-settings==2.16.4`, `python-multipart==0.0.37`, `email-validator==2.4.0`, `httpx==0.29.0`
- Database: `pymongo==4.20.3`, `dnspython==2.9.2`
- Auth & Security: `bcrypt==5.1.0`, `PyJWT==2.15.1`
- AI / Graph / Docs: `networkx==3.7`, `numpy==2.5.5`, `python-docx==1.2.0`, `pypdf==7.4.2`
- Testing & Lint: `pytest==9.2.0`, `pytest-asyncio==1.5.0`, `pytest-cov==7.1.0`, `pytest-mock==3.17.0`, `ruff==0.17.8`

*(Not installed in `venv`: `scikit-learn`, `pandas`, `spacy`, `sentence-transformers`, `google-genai`.)*

---

## 16. Known Bugs and Limitations

1. **O\*NET live API unverified**: `ONET_API_KEY` is not set in `.env`; client is verified via `httpx.MockTransport` only.
2. **No neural embedding model installed**: `sentence-transformers` is absent; `EmbeddingService` honestly reports `neural_available = False` and exposes NumPy TF-IDF only.
3. **No pre-seeded learning resources**: `learning_resources` starts empty (`0` docs) because external URLs are deliberately not invented without provenance/availability checks.
4. **No live labor-market demand data**: `careers.demand_level` is omitted on seeded careers.
5. **Pre-existing `requirements.txt` bloat**: Still lists unused PostgreSQL/SQLAlchemy/Redis/Celery entries and omits `pypdf`/`python-docx`.
6. **No rate-limiting middleware** on auth, resume upload, or simulation endpoints yet.
7. **Isolated live MongoDB test DB CRUD tests**: Pytest API tests run against `InMemoryDatabase`; Atlas was directly verified for schema initialization, seeding, idempotency, and read-only graph computation.
8. **All Phase 2 routes use synchronous `def` handlers** consistently with PyMongo (zero async blocking DB calls).

---

## 17. Features Not Implemented (Deferred to Final 20% / Phase 3)

- `app/api/v1/endpoints/admin.py` (audit log listing, system management endpoints)
- `app/api/v1/endpoints/analytics.py` & `app/services/analytics_service.py`
- `app/api/v1/endpoints/industry_insights.py`, `app/services/industry_insights_service.py`, `app/repositories/industry_repository.py`
- `app/workers/resume_processing_worker.py` & `app/workers/data_import_worker.py`
- `app/integrations/llm/gemini_client.py` & `prompt_templates.py` (optional explanation enhancement)
- `app/ai/classification/career_classifier.py`
- Rate limiting, live test-DB CRUD suite, `requirements.txt` cleanup, Docker build verification, remaining `docs/*.md`.

---

## 18. Security and Data Privacy Assessment

- **User data isolation**: Every read/write on `skill_gap_analyses`, `career_recommendations`, `career_transitions`, and `learning_roadmaps` verifies ownership (`doc["user_id"] == current_user["_id"]`) unless the requester is `admin`. Tested explicitly with a second user returning HTTP `403`.
- **RBAC**: Creating canonical skills, relationships, careers, career-skill links, and learning resources requires `admin` role.
- **Input safety**: Strict Pydantic v2 schemas with `extra="forbid"`, ObjectId validation, HTTP/HTTPS URL validation (rejects `javascript:` URIs), bounded scores `[0, 100]`, escaped regex search terms.
- **Secret hygiene**: Zero credentials/tokens in code, logs, or reports; `Skill-bridge-backend/.env` confirmed ignored by `.gitignore:5:.env`. `create_admin.py` uses `getpass` or env vars and never prints or logs passwords.
- **Privacy**: Resume processing continues to avoid storing raw binary files or full resume text.

---

## 19. Exact Remaining 20% Implementation Roadmap (Phase 3)

1. **Industry Insights Module (4%)**: `app/repositories/industry_repository.py`, `app/services/industry_insights_service.py`, `app/api/v1/endpoints/industry_insights.py` — aggregate real seeded/imported MongoDB catalogue coverage with source/geography disclaimers.
2. **Platform Analytics Module (4%)**: `app/services/analytics_service.py`, `app/api/v1/endpoints/analytics.py` — real MongoDB counts/breakdowns across skills, careers, transitions, and roadmaps.
3. **Admin Operations & Audit Log API (4%)**: `app/api/v1/endpoints/admin.py` — admin-only paginated audit log viewer, system health, and data-source summary.
4. **MongoDB-Backed Background Workers (3%)**: `app/workers/resume_processing_worker.py`, `app/workers/data_import_worker.py` — queued/retryable execution without introducing Redis.
5. **Production Hardening, Cleanup & E2E Verification (5%)**: Rate limiting middleware, `requirements.txt` cleanup (pin `pypdf`/`python-docx`, drop unused SQL/Redis entries), `pyproject.toml` Ruff/Mypy config, optional `ONET_API_KEY` live verification, optional `scikit-learn`/`spaCy` enhancements, full `docs/*.md`, Docker build smoke test, and live test-DB E2E test run.

---

## 20. Recommended Git Commit Message

```text
feat(backend): complete Phase 2 (seeding, ESCO/O*NET clients, skill gaps, recommendations, transitions, learning roadmaps)
```

*Phase 2 complete at verified **80%** backend progress. Stopping here as requested pending Phase 3 approval.*
