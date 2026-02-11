# Piely Agent Rules

This file defines how coding agents must operate in this repository.
These rules are stack-specific and optimized for production delivery.

## 1. Instruction Contract

1. Always extract these four items before coding:
- Goal
- Constraints
- Inputs/keys required
- Acceptance criteria
2. If any item is missing, make the smallest safe assumption and state it in the update.
3. Do not propose-only. Implement, verify, and report outcomes in the same turn when feasible.
4. For ambiguous options with non-obvious tradeoffs, stop and ask for a decision.

## 2. Source-of-Truth Policy

1. Use `Context7` first for library/framework guidance.
2. Cross-check with official docs when behavior is version-sensitive.
3. Prefer primary sources only:
- `nextjs.org`
- `supabase.com`
- `docs.stripe.com`
- `platform.openai.com`
4. Do not rely on blog posts as primary guidance for architecture or security decisions.

## 3. Version Policy

1. At sprint start, verify latest stable versions with:
- `npm view next version`
- `npm view react version`
- `npm view tailwindcss version`
- `npm view @supabase/supabase-js version`
- `npm view stripe version`
2. Record version decisions in PR/commit notes when pinning or upgrading.
3. Upgrade only with an explicit compatibility check for:
- Next.js App Router behavior
- React compatibility
- Supabase client breaking changes
- Stripe webhook/event handling changes

## 4. Stack Defaults (Piely)

1. Frontend and API framework:
- Next.js App Router only (`app/` + Route Handlers)
- TypeScript strict mode required
2. Styling:
- Tailwind CSS v4
- Keep tokens centralized in CSS variables
3. Database/Auth:
- Supabase PostgreSQL with RLS enabled on app tables
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` allowed in client
- Service role key never in client code
4. Billing:
- Stripe server-only secret key and webhook secret
- Verify webhook signature on every webhook request
- Use idempotency keys for mutation-style Stripe requests
5. AI:
- OpenAI Structured Outputs with explicit JSON schema whenever output is machine-consumed
- Validate model output before persistence
- Log model, token usage, retries, and error class

## 5. Security Boundaries

1. Never expose secrets in client bundles or logs.
2. Keep privileged operations server-side only.
3. Enforce authorization in server handlers, not client UI gates.
4. Treat uploaded and model-generated content as untrusted input.

## 6. Architecture Rules

1. Keep a modular monolith:
- `app/` for UI and route handlers
- `lib/` for shared primitives (env, clients, helpers)
- `services/` for domain/business logic
- `types/` for shared contracts
2. Route Handlers must stay thin; move business logic to `services/`.
3. Database changes must use migrations; no dashboard-only schema drift.
4. Generate and use typed DB definitions after schema changes.

## 7. API and Data Rules

1. Validate request/response payloads with schemas (for example `zod`).
2. Return typed, predictable API shapes.
3. For AI JSON flows:
- schema-first prompt
- strict parsing
- bounded retries
- failure path with actionable error

## 8. Quality Gates (Required Before Marking Done)

1. `npm run lint`
2. `npm run build`
3. Run relevant tests for touched modules
4. Verify key UX flows affected by the change
5. Summarize:
- what changed
- what was verified
- known risks or follow-ups

## 9. Sprint Execution Rules

1. Start each sprint with a short plan and completion criteria.
2. Finish the sprint with:
- implemented scope
- verification results
- explicit carry-over items
3. Do not start the next sprint until current sprint status is reported.

## 10. MCP Usage Rules

1. Context7 MCP:
- reference docs, versioned behavior, API examples
2. Supabase MCP:
- inspect project schema/status, verify project-specific operations
3. Next.js runtime MCP:
- diagnose running app/runtime errors when applicable
4. Playwright MCP:
- verify real browser behavior for critical UI flows

## 11. Current Baseline (to re-verify each sprint)

- Next.js: `16.1.6`
- React: `19.2.x`
- Tailwind CSS: `4.1.x`
- `@supabase/supabase-js`: `2.x` (project currently on `2.58.0`)
- Stripe SDK: `20.x` when introduced

