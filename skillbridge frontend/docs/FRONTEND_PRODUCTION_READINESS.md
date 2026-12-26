# SkillBridge AI — Frontend Production Readiness Report

**Status**: Phases 0–11 Frontend Implementation Complete (Pre-Backend Integration)  
**Project Root**: `L:\Skillbridge-AI\skillbridge frontend`  
**Brand Identity**: Preserved SkillBridge AI Blue (`#172554`, `#1E3A5F`, `#2563EB`, `#3B82F6`, `#DBEAFE`, `#EFF6FF`, `#0F766E`)

---

## 1. Project Architecture

SkillBridge AI's frontend is built on **Next.js 16.5.3 (App Router)**, **React 19.3.1**, **TypeScript 5.9.3**, **Tailwind CSS v4**, **shadcn/ui** (Radix primitives), **Lucide React**, **Recharts**, and **@xyflow/react** (React Flow v13).

### Directory Structure
- `app/` — Public landing (`/`), auth routes (`(auth)`), onboarding (`/onboarding`), and authenticated dashboard routes (`(dashboard)`), plus Next.js API auth proxy routes (`app/api/auth/*`).
- `components/` — Reusable UI primitives (`components/ui/`), layout shell (`components/layout/`), shared states (`components/shared/`), landing sections (`components/landing/`), dashboard command center (`components/dashboard/`), and career discovery views (`components/careers/`).
- `features/` — Domain-driven frontend feature modules:
  - `features/auth/` — Zod schemas & auth types.
  - `features/careers/` — Shared `DEMO_CAREERS` dataset and category/experience filters.
  - `features/skill-gap/` — Skill-match, priority classification, and transferable skill utilities.
  - `features/career-pathways/` — Pathway calculation utilities and `PathwayGraph` (`ReactFlowProvider` + `PathwayGraphInner`).
  - `features/career-simulator/` — Deterministic transition readiness, learning-hour, budget, scenario comparison, and `localStorage` persistence.
  - `features/learning-roadmap/` — Minimum additional skills analysis, 5-phase roadmap generator, weekly schedule packing, task progress tracking, and saved roadmaps persistence.
- `lib/` — HTTP client (`api-client.ts`), error normalization, resume file validation, motion presets, and validated `localStorage` helpers (`saved-careers-storage.ts`).
- `services/` — Service abstractions wired to `config/api.ts` and `services/api-endpoints.ts` for future backend connection.
- `constants/` — Centralized route definitions (`routes.ts`), sidebar navigation (`navigation.ts`), and auth cookie constants (`auth.ts`).

---

## 2. Route Inventory

### Public Routes
| Route | Purpose | Rendering |
| :--- | :--- | :--- |
| `/` | Marketing & product storytelling landing page | Static |
| `/login` | Sign-in page (with dev demo auth in `NODE_ENV=development`) | Static |
| `/register` | Registration page (with dev preview handling) | Static |
| `/forgot-password` | Password reset request UI | Static |

### Application Routes (Guarded by `proxy.ts` + `AuthGuard`)
| Route | Module | Notes |
| :--- | :--- | :--- |
| `/onboarding` | Onboarding flow | Multi-step profile setup |
| `/dashboard` | Main Dashboard | Central command center (Phase 11 redesign) |
| `/careers` | Career Discovery | Search, domain/experience filter, 3-role comparison, save, jump to simulator/roadmap |
| `/careers/[id]` | Career Details | Role overview, skill breakdown, related roles, action links |
| `/saved-careers` | Saved Careers | Bookmarked targets synced via `saved-careers-storage.ts` |
| `/skill-gap` | Skill Gap Analysis | Target career selector (`?targetCareerId=`), coverage, gaps, transferable skills |
| `/career-pathways` | Career Pathways | Interactive React Flow graph wrapped in `ReactFlowProvider` |
| `/career-simulator` | Career Transition Simulator | Phase 9 simulator (`?fromCareerId=&toCareerId=&targetCareerId=`) |
| `/simulator` | Legacy Redirect | Server-side redirect to `/career-simulator` |
| `/learning-roadmap` | Learning Roadmap | Phase 10 minimum skills, phases, weekly schedule, progress, saved plans |
| `/roadmap` | Legacy Redirect | Server-side redirect to `/learning-roadmap` |
| `/profile` | My Profile | Editable personal, education, career, and skill sections |
| `/resume` | Resume Management | PDF/DOCX validation, upload progress, status tracking |
| `/skills` | My Skills | Skill inventory, add/edit/remove via service layer |
| `/settings` | Settings | Placeholder shell for upcoming preference controls |

---

## 3. Module Completion Status

- **Phases 0–3** (Design System, Shell, Landing, Auth UI): Complete.
- **Phases 4–5** (Dashboard, Profile, Resume, Skills): Complete (Profile & Dashboard use demo/local state; Resume & Skills use service layer expecting backend APIs).
- **Phase 6** (Career Discovery & Saved Careers): Complete (frontend demo dataset + `localStorage` saved careers).
- **Phase 7** (Skill Gap Analysis): Complete (frontend deterministic calculations + `DEMO_CAREERS`).
- **Phase 8** (Career Pathways): Complete (`ReactFlowProvider` hierarchy fixed; interactive pan/zoom/fit/reset/node selection).
- **Phase 9** (Career Transition Simulator): Complete (`/career-simulator`).
- **Phase 10** (Minimum Additional Skills & Learning Roadmap): Complete (`/learning-roadmap`).
- **Phase 11** (UI/UX Transformation, Main Dashboard Redesign & Readiness Audit): Complete.

---

## 4. UI/UX & Dashboard Redesign

- **Sidebar & Topbar**: Redesigned to a clean white sidebar (`bg-card`) with SkillBridge Blue (`#2563EB`) active pill indicators, grouped into **Overview**, **Career Discovery**, **Career Planning**, **Learning**, and **My Workspace**. Topbar updated with translucent backdrop blur, clean preview notification popover, and account menu.
- **Main Dashboard (`/dashboard`)**: Rebuilt as a clear 6-tier command center:
  1. Welcome header with role status badge, profile completion %, and primary CTA.
  2. Career Readiness Overview featuring a custom SVG circular gauge, direct skill match bar, roadmap transition progress bar, and transparent formula explanation.
  3. Four aligned KPI cards (Skills Identified, Career Match, Skills to Improve, Learning Progress).
  4. Career Direction & Skill Development Overview (stacked coverage visual, strong skills, critical missing skills).
  5. Learning Roadmap Progress & focused **Your Next Steps** (capped at 3 contextual actions).
  6. Compact Demo Recent Activity feed.
- **Landing & Module Polish**: Fixed broken `/simulator` and `/roadmap` links in landing features/footer, repaired mobile timeline spacing in `LearningRoadmapPreview`, unified `MainContainer` semantics (eliminated nested `<main>` tags), and elevated Career Discovery, Saved Careers, Career Details (`/careers/[id]`), and Skill Gap Analysis cards.

---

## 5. Data Consistency

- **Single Career Source**: `DEMO_CAREERS` in `features/careers/demo-data.ts` is shared by Career Discovery, Saved Careers, Career Details, Skill Gap Analysis, Career Pathways, Career Transition Simulator, Learning Roadmap, and Dashboard.
- **Single Skill & Calculation Source**:
  - `getDemoUserSkills()`, `convertDemoSkillsToUserSkills()`, `convertCareerSkillsToRequirements()`, and `identifyTransferableSkills()` from `features/skill-gap/` are reused directly across Simulator, Roadmap, and Dashboard.
  - `evaluateSkillReadiness()` and `clampWeeklyHours()` from `features/career-simulator/` are reused by Learning Roadmap and Skill Gap Analysis.
  - Deduplication safeguards in `analyzeMinimumAdditionalSkills()` prevent double-counting required or transferable skills.

---

## 6. Storage Behaviour & Hydration Safety

All `localStorage` features use `React.useSyncExternalStore` with server snapshots and runtime type guards to prevent SSR hydration mismatches and safely recover from corrupted JSON:
- `saved_career_ids` (`lib/saved-careers-storage.ts`)
- `skillbridge_career_simulations_v1` (`features/career-simulator/storage-utils.ts`)
- `skillbridge_learning_roadmap_progress_v1` and `skillbridge_saved_roadmaps_v1` (`features/learning-roadmap/storage-utils.ts`)
- No passwords, access tokens, or sensitive PII are persisted in `localStorage`.

---

## 7. Authentication & Security Limitations

- **Development Demo Session**: When `NODE_ENV === "development"`, `AuthProvider` supports demo sign-in using `window.sessionStorage` and a `skillbridge_dev_demo_session` cookie. In production builds (`NODE_ENV === "production"`), demo auth is disabled and real backend auth endpoints (`/api/auth/*`) are required.
- **Demo Token Isolation**: `AuthProvider`, `api-client.ts` (including `fetch`, `sendWithUploadProgress`, refresh retries, and explicit header overrides), and `authService` (`getCurrentUser`, `logout`) explicitly strip or block `"demo-token"` from ever being attached as a Bearer `Authorization` header to backend requests.
- **Environment Variables**: Only `NEXT_PUBLIC_*` variables (`NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_APP_ENV`, `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_API_TIMEOUT_MS`, `NEXT_PUBLIC_ENABLE_DEV_LOGS`) are exposed to client code via `config/env.ts`.
- **Remaining Security Prerequisite**: Full end-to-end security verification (HTTP-only refresh cookies, CSRF protection, rate limiting, token rotation) requires backend integration and a backend security review.

---

## 8. Demo-Data Limitations

- Career profiles, required skill tiers, readiness percentages, learning-hour estimates, weekly study schedules, and preparation budgets are deterministic frontend illustrative models — **not** real AI predictions, verified labor-market salaries, or live course pricing.
- Profile completion (`52%`) and Recent Activity entries on the Dashboard are illustrative demo state until connected to user profile APIs.
- Notifications dropdown is an intentional preview placeholder.

---

## 9. Environment Requirements

- Node.js `>= 20` (verified on `v22.12.0`)
- `pnpm` package manager
- Optional `.env.local` for backend URL configuration:
  - `NEXT_PUBLIC_API_BASE_URL` (defaults to `http://localhost:8000/api/v1`)
  - `NEXT_PUBLIC_APP_URL` (defaults to `http://localhost:3000`)

---

## 10. Quality Checks & Browser Verification Status

- **TypeScript (`pnpm run typecheck`)**: **Passed** (0 errors).
- **ESLint (`pnpm run lint`)**: **Passed** (0 errors, 0 warnings).
- **Production Build (`pnpm run build`)**: **Passed** (26 App Router routes generated cleanly).
- **Automated Unit Tests (`tests/calculations.test.ts`)**: **Passed** (5/5 tests covering readiness math, simulator/scenario scaling, roadmap generation/schedule/progress, corrupted-storage recovery, and `apiClient` `demo-token` isolation).
- **Browser Verification**: Checked via `chrome_devtools` MCP during Phase 11 — see Final Report for exact live browser availability status. Phase 8 (`PathwayGraph`), Phase 9 (`/career-simulator`), Phase 10 (`/learning-roadmap`), and Phase 11 (`/dashboard` and module polish) require manual browser verification whenever Chrome remote debugging is unavailable.

---

## 11. Backend Integration Prerequisites (Next Phase)

1. Connect `services/careers.service.ts`, `services/skill-gap.service.ts`, `services/career-pathways.service.ts`, `services/simulator.service.ts`, and `services/roadmap.service.ts` to live FastAPI backend endpoints.
2. Replace `useDemoUser` and `getDemoUserSkills` with authenticated user profile and skills API responses.
3. Wire saved careers, saved simulations, roadmap progress, and saved roadmaps to database-backed endpoints with optimistic/offline fallback.
4. Implement real notification feed and profile completion calculation from backend user data.
5. Complete end-to-end Playwright/browser verification against the integrated frontend + backend stack.
