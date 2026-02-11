# Sprint 1 Status

## Goal
Implement idea input, structure generation endpoint, and persistence for core startup model tables.

## Constraints
- Next.js App Router only
- TypeScript strict mode
- RLS enabled for application tables
- Context7/version-aware package choices

## Inputs/Keys Required
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (required for server-side persistence)
- `OPENAI_API_KEY` (required for OpenAI generation path)

## Acceptance Criteria
- User can enter idea in UI
- `/api/structure` validates input and returns structured output
- Structured sections persist in DB when server-side credentials are available
- Sprint 1 code passes lint/build

## Completed
- Added Sprint 1 tables and RLS in Supabase:
  - `startups`
  - `startup_sections`
  - `scores`
  - `score_history`
- Added migration file: `supabase/migrations/20260211230000_sprint1_core_tables_and_rls.sql`
- Implemented structure generation service with:
  - JSON schema validation
  - Retry loop for malformed output
  - OpenAI path + deterministic fallback path
- Implemented route handler: `app/api/structure/route.ts`
- Implemented landing/workspace flow:
  - `app/idea-workspace.tsx`
  - `app/page.tsx`
- Added environment contract updates in `.env.example`
- Verified checks:
  - `npm run lint` passes
  - `npm run build` passes

## Carry-over
- Add `SUPABASE_SERVICE_ROLE_KEY` to enable server-side persistence in runtime.
- Add `OPENAI_API_KEY` to enable model-backed generation path in runtime.
- Add auth flow so `startups.user_id` is assigned for owner-scoped RLS access.

## Sprint 1.1 (Auth + Tests)

### Completed
- Added route-level auth enforcement in `app/api/structure/route.ts`:
  - Requires `Authorization: Bearer <access_token>`
  - Returns `401` for missing or invalid token
- Added server-side token verification helper:
  - `lib/auth/get-authenticated-user.ts`
  - Uses `supabase.auth.getUser(token)` with anon client
- Updated persistence ownership:
  - `services/startups/persist.ts` now requires `userId`
  - Persists `startups.user_id = authenticated user id`
- Added client auth/session flow:
  - `app/idea-workspace.tsx` now supports sign up/sign in/sign out
  - Structure request includes bearer token from active session
- Added tests:
  - `app/api/structure/route.test.ts` (401, 400, success path)
  - `services/startups/persist.test.ts` (missing service role, successful write path)
- Added test tooling:
  - `vitest.config.ts`
  - `npm test` script in `package.json`

### Verification
- `npm test` passed (5 tests)
- `npm run lint` passed
- `npm run build` passed

### Carry-over
- Move from local state auth UX to SSR cookie-based auth (`@supabase/ssr`) for stronger session consistency across server-rendered routes.
