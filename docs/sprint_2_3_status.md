# Piely Sprint 2 and Sprint 3 Status

## Sprint 2: SSR Auth + Hybrid Scoring

### Goal
- Move auth to SSR cookie-based flow for consistent server route auth.
- Implement section scoring, aggregate score storage, and UI score breakdown.

### Completed
- Migrated auth to `@supabase/ssr` cookie flow:
  - `lib/supabase/ssr-server.ts`
  - `lib/supabase/ssr-client.ts`
  - `proxy.ts` (session refresh on request)
- Updated auth helper to use server cookies:
  - `lib/auth/get-authenticated-user.ts`
- Updated structure API to enforce cookie-authenticated user and persist with RLS:
  - `app/api/structure/route.ts`
- Implemented scoring endpoint and service:
  - `app/api/score-section/route.ts`
  - `services/scoring/score.ts`
  - `services/scoring/schema.ts`
- Updated workspace UI with manual recalc and score breakdown:
  - `app/idea-workspace.tsx`

### Data/Storage
- Uses existing `scores` and `score_history` tables for aggregate and history updates.
- Stores breakdown pillars:
  - `problem_clarity`
  - `icp_precision`
  - `differentiation_strength`
  - `monetization_logic`
  - `validation_progress`

### Verification
- Route tests for `structure` and `score-section` pass.
- Lint and build pass.

---

## Sprint 3: 30-Day Plan + Tasks + Reflection Loop

### Goal
- Generate weekly validation tasks.
- Track task execution.
- Capture reflections and feed score updates.

### Completed
- Added plan generation (AI + schema + fallback):
  - `services/plan/schema.ts`
  - `services/plan/generate.ts`
  - `app/api/generate-plan/route.ts`
- Added task and reflection repository/services:
  - `services/tasks/repository.ts`
  - `services/reflections/analyze.ts`
- Added task APIs:
  - `GET/POST /api/tasks`
  - `PATCH /api/tasks/[taskId]`
- Added reflection API:
  - `POST /api/reflections`
- Added reflection score atomic update via RPC:
  - `services/scoring/apply-adjustment.ts`
  - Migration: `supabase/migrations/20260212001500_reflection_score_atomic_rpc.sql`
  - Supabase migration applied: `sprint3_reflection_score_atomic_rpc`
- Added Sprint 3 migration for tables and RLS:
  - `supabase/migrations/20260211235000_sprint3_plan_tasks_reflections.sql`
  - `tasks` + `reflections` with owner-scoped RLS, indexes, and task update trigger
- Updated workspace UI:
  - Generate plan button
  - Week tabs (1-4)
  - Task status actions
  - Reflection submit flow
  - Plan generation metadata display (provider/retries/usage)

### API Surface Added
- `POST /api/generate-plan`
- `GET /api/tasks?startupId=<uuid>`
- `POST /api/tasks`
- `PATCH /api/tasks/[taskId]`
- `POST /api/reflections`

### Verification
- Test suite passes (`npm test`).
- Lint passes (`npm run lint`).
- Production build passes (`npm run build`).

---

## Supabase Migration State (Applied via MCP)
- `sprint1_core_tables_and_rls`
- `sprint3_reflection_score_atomic_rpc`
- `sprint3_plan_tasks_reflections`

## Notes
- Repo contains both SQL migration files for local/source control consistency.
- `tasks` and `reflections` are now live in Supabase with RLS enabled.
