# SkillBridge AI — Frontend Final Handover Documentation

**Project**: SkillBridge AI — Intelligent Skill-to-Career Discovery and Transition Platform  
**Scope**: Frontend-Only Implementation (Phases 0–12 Complete; Backend Integration Pending)  
**Frontend Directory**: `L:\Skillbridge-AI\skillbridge frontend`  
**Backend Directory (Read-Only)**: `L:\Skillbridge-AI\Skill-bridge-backend`

---

## 1. Project Overview
SkillBridge AI is a skill-to-career discovery and transition planning web application. The frontend delivers all core user workflows—landing, authentication UI, onboarding, dashboard command center, profile, resume & skill management, career discovery/details/saved careers, skill gap analysis, interactive React Flow career pathways, career transition simulator, and minimum additional skills & learning roadmap—backed by deterministic frontend calculations and illustrative demo data while awaiting backend integration.

---

## 2. Frontend Technology Stack
- **Framework**: Next.js `16.5.3` (App Router, Turbopack)
- **UI Library**: React `19.3.1`, TypeScript `5.9.3` (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Styling & Design System**: Tailwind CSS `v4`, `tw-animate-css`, shadcn/ui (Radix primitives), `framer-motion`
- **Icons & Visualization**: `lucide-react`, `recharts`, `@xyflow/react` (React Flow `13.1.0`)
- **Validation**: `zod`, `react-hook-form`, `@hookform/resolvers`
- **Package Manager**: `pnpm` (Node.js `>= 20`, verified on `v22.12.0`)

---

## 3. Completed Frontend Modules
1. **Landing Page** (`/`) — Hero, product preview, problem/how-it-works, 8 feature cards, interactive React Flow preview, skill-gap/simulator/roadmap previews, FAQ, footer.
2. **Authentication & Session UI** (`/login`, `/register`, `/forgot-password`) — Zod-validated forms, Next.js API auth proxy routes (`/api/auth/*`), `AuthGuard`, and development-only demo auth.
3. **Onboarding** (`/onboarding`) — Multi-step guided wizard with Zod step validation and completion handoff.
4. **Main Dashboard** (`/dashboard`) — 6-tier command center: welcome header, circular SVG readiness gauge, 4 KPI cards, career direction, skill development overview, live roadmap progress, focused Next Steps (max 3), and demo activity feed.
5. **User Profile** (`/profile`) — Personal, education, career, and skill sections with duplicate-skill guards and completion indicator.
6. **Resume Management** (`/resume`) — PDF/DOCX validation, upload progress UI, and honest error/empty states when backend API is offline.
7. **Skills Management** (`/skills`) — Search, category filters, add/edit/remove workflows wired to `skillsService`.
8. **Career Discovery, Details & Saved Careers** (`/careers`, `/careers/[id]`, `/saved-careers`) — Search, domain/experience filters, sorting, 3-role comparison, local save/unsave, and direct Simulator/Roadmap deep links.
9. **Skill Gap Analysis** (`/skill-gap`) — Target career selector (`?targetCareerId=`), weighted readiness progress, matching/upgrade/missing breakdowns, transferable skills, and demo skill additions.
10. **Career Pathways** (`/career-pathways`) — `ReactFlowProvider` -> `PathwayGraphInner` graph with custom career nodes, smoothstep edges, pan/zoom/fit/reset controls, and node detail cards.
11. **Career Transition Simulator** (`/career-simulator`) — Current/target selectors, editable demo proficiencies, weekly hours & optional budget inputs, readiness formula breakdown, Recharts charts, scenario comparisons, and local simulation saving.
12. **Minimum Additional Skills & Learning Roadmap** (`/learning-roadmap`) — Minimum additional skills (Critical/Important/Additional), deduplicated transferable skills, adaptive 5-phase generator (omits Phases 1–4 for already-qualified users), weekly schedule planner, local task tracking, project suggestions, and saved roadmaps.

---

## 4. Route Inventory
- **Public**: `/`, `/login`, `/register`, `/forgot-password`
- **Protected Application (`proxy.ts` + `AuthGuard`)**: `/onboarding`, `/dashboard`, `/profile`, `/resume`, `/skills`, `/careers`, `/careers/[id]`, `/saved-careers`, `/skill-gap`, `/career-pathways`, `/career-simulator`, `/learning-roadmap`, `/settings`, `/design-system`
- **Legacy Compatibility Redirects**: `/simulator` -> `/career-simulator`, `/roadmap` -> `/learning-roadmap`

---

## 5. Component and Feature Architecture
- **Design Tokens (`app/globals.css`)**: Dark Navy sidebar (`#172554` / `#1E3A5F`), Soft Blue main content background (`#EFF6FF`), White cards (`#FFFFFF`), Primary Blue (`#2563EB`), Secondary Blue (`#3B82F6`), Light Blue (`#DBEAFE`), Teal Accent (`#0F766E`), Primary Text (`#0F172A`), Secondary Text (`#475569`), Border (`#E2E8F0`), Inter font.
- **Shell (`components/layout/`)**: `AppShell` (`bg-blue-soft`) + dark navy `AppSidebar` / `MobileNav` + translucent `AppTopbar` + `MainContainer`.
- **Feature Modules (`features/`)**: Separation of `types`, `demo-data`, `calculation-utils`, `storage-utils`, and `components/` across `career-pathways`, `career-simulator`, `learning-roadmap`, `skill-gap`, and `careers`.
- **Services (`services/` & `lib/api-client.ts`)**: Typed API client with `AbortController` timeouts, `XMLHttpRequest` upload progress, 401 refresh hook, and strict `demo-token` isolation.

---

## 6. Demo Data and Authentication Limitations
- **Demo Data**: `DEMO_CAREERS`, `DEMO_CAREER_RECOMMENDATIONS`, `getDemoUserSkills()`, and `useDemoUser()` provide illustrative frontend-only data. Readiness scores, learning hours, weekly schedules, and budget breakdowns are deterministic mathematical projections—not AI predictions or live labor-market data.
- **Development Demo Auth**: `AuthProvider` enables demo sign-in only when `NODE_ENV === "development"` (using `sessionStorage` and `skillbridge_dev_demo_session=1`). Passwords are never stored in browser storage, and `"demo-token"` is blocked in `AuthProvider`, `api-client.ts`, and `authService` from ever being sent to backend endpoints.
- **Forgot Password**: Intentionally displays an honest notice that password recovery is unavailable until backend email/reset support is implemented.

---

## 7. Browser Storage Details
All persistent frontend-only state uses `React.useSyncExternalStore` with server snapshots (zero hydration mismatch) and runtime schema validation (corrupted JSON recovery):
- `saved_career_ids` (`lib/saved-careers-storage.ts`) — Array of saved career IDs.
- `skillbridge_career_simulations_v1` (`features/career-simulator/storage-utils.ts`) — Saved transition simulation inputs and summary metrics.
- `skillbridge_learning_roadmap_progress_v1` (`features/learning-roadmap/storage-utils.ts`) — Task status map (`not_started` | `in_progress` | `completed`) keyed by career pair.
- `skillbridge_saved_roadmaps_v1` (`features/learning-roadmap/storage-utils.ts`) — Saved roadmap snapshots with duplicate prevention.
- `skillbridge_demo_user_email` (`sessionStorage`, dev-only) — Demo session email only.

---

## 8. Backend Integration Requirements
To transition from frontend preview to live backend integration (future phase, not started):
1. Connect `careersService`, `skillGapService`, `careerPathwaysService`, `simulatorService`, and `roadmapService` to live FastAPI endpoints.
2. Replace `useDemoUser()`, `DEMO_CAREERS`, and `getDemoUserSkills()` with authenticated API data and loading/error states.
3. Persist saved careers, simulations, roadmap progress, and user profile updates to the backend database.
4. Implement real notification feed (`AppTopbar`), `/settings` preferences, and backend-backed password reset.
5. Perform end-to-end integration and security testing with production cookie/CSRF/CORS policies.

---

## 9. Known Limitations
- **Backend Offline in Frontend-Only Mode**: Resume upload, Skills API mutations, and production authentication require a running FastAPI backend (`NEXT_PUBLIC_API_BASE_URL`).
- **Automated Live Browser Verification**: Chrome DevTools MCP could not connect because Chrome remote debugging (`DevToolsActivePort`) was unavailable in this environment. Visual rendering, React Flow canvas interactions, Recharts tooltips, and browser-refresh persistence require manual verification in Chrome at `http://localhost:3000`.
- **Settings Page**: `/settings` remains a placeholder page.

---

## 10. Environment Setup Instructions
1. Ensure Node.js `>= 20` and `pnpm` are installed.
2. Navigate to `L:\Skillbridge-AI\skillbridge frontend` and install dependencies (`pnpm install` if needed).
3. Optional `.env.local` (only `NEXT_PUBLIC_*` variables are exposed client-side):
   - `NEXT_PUBLIC_APP_NAME=SkillBridge AI`
   - `NEXT_PUBLIC_APP_URL=http://localhost:3000`
   - `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1`
   - `NEXT_PUBLIC_API_TIMEOUT_MS=15000`

---

## 11. Development and Production Commands
Run inside `L:\Skillbridge-AI\skillbridge frontend`:
- `pnpm run dev` — Start development server (`http://localhost:3000`)
- `pnpm run typecheck` — Run `tsc --noEmit`
- `pnpm run lint` — Run `eslint`
- `pnpm run build` — Build optimized production bundle
- `pnpm run start` — Serve production build
- `node --experimental-strip-types --import ./tests/ts-alias-loader.mjs --test tests/calculations.test.ts` — Run frontend calculation, storage, and security unit tests

---

## 12. Testing and Verification Results
- `pnpm run typecheck`: Verified after final edits (see Phase 12 Final Report).
- `pnpm run lint`: Verified after final edits (see Phase 12 Final Report).
- `pnpm run build`: Verified after final edits (see Phase 12 Final Report).
- Automated unit tests (`tests/calculations.test.ts`): Covers readiness calculations, simulator/scenario scaling, roadmap generation/schedule/progress (including already-qualified user omission of Phases 1–4), corrupted-storage recovery, and `apiClient` `demo-token` isolation.
- Live browser verification: Not completed via `chrome_devtools` MCP due to missing `DevToolsActivePort`.

---

## 13. Outstanding Issues
- Live Chrome browser verification across Phases 8–12 remains pending until Chrome remote debugging is enabled or tested manually.
- Backend API integration and `/settings` implementation remain intentionally deferred to post-handover integration phases.
