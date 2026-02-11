# Piely.app — Story-Driven Sprint Plan (Codex-Ready)

This plan is a narrative sprint roadmap that aligns product intent with implementation steps. It also lists the MCP tools and Codex skills we’ll use so the build stays consistent, fast, and production-grade. The end state is a clean, production-ready modular monolith.

---

## Story Arc

Piely turns a founder’s fuzzy idea into structured clarity and a measurable execution path within 30 minutes. Each sprint builds a new “chapter” of that journey.

---

## Sprint 0 — Foundations: “The Studio Is Built”

**Goal:** Establish a clean monolith architecture, stable infra, and baseline UI shell.

**Key Deliverables**
- Next.js + TypeScript monolith app scaffold
- Supabase project + pgvector enabled
- Stripe products + webhook plumbing
- Base layout: Sidebar, Header, Workspace, AI Panel
- Environment config and typed secrets

**MCP Tools / Skills to Use**
- Skills: `supabase-postgres-best-practices`, `security-best-practices`, `security-threat-model`
- Skills: `frontend-design`, `web-design-guidelines`
- Skills: `using-superpowers` (workflow shortcuts), `systematic-debugging`

**Engineering Notes**
- Add strict env validation and typed config.
- Keep backend logic in `/lib` and `/services`, API handlers thin.
- Start with RLS policies and roles early.

---

## Sprint 1 — Structure: “Idea Becomes a Model”

**Goal:** Convert idea input into structured, persisted startup model.

**Key Deliverables**
- Landing page + idea input
- AI Structure Engine endpoint with strict JSON schema + retries
- Core tables: users, startups, startup_sections, scores, score_history
- Workspace renders structured output and supports edits

**MCP Tools / Skills to Use**
- Skills: `openai-docs` (API usage + best practices)
- Skills: `verification-before-completion` (validate JSON + data integrity)
- Skills: `web-artifacts-builder` (documenting endpoints + artifacts)

**Engineering Notes**
- Validate all AI output with schema.
- Store full generation traces and token usage.

---

## Sprint 2 — Scoring: “Clarity Becomes a Score”

**Goal:** Hybrid scoring system with transparent breakdown.

**Key Deliverables**
- /api/score-section endpoint
- Scoring aggregation and history tracking
- Score UI widget + pillar breakdown (Pro gated)
- Auto re-score on edits and reflections

**MCP Tools / Skills to Use**
- Skills: `react-best-practices`, `systematic-debugging`
- Skills: `security-best-practices` (API hardening)

**Engineering Notes**
- Keep scoring deterministic after AI rating step.
- Emit events to update score history.

---

## Sprint 3 — Plan Engine: “Strategy Becomes Motion”

**Goal:** Generate and execute a 30-day atomic plan.

**Key Deliverables**
- /api/generate-plan endpoint
- tasks + reflections tables
- Task completion flow + reflection modal
- /api/analyze-reflection with score adjustment
- Realtime updates for task + score

**MCP Tools / Skills to Use**
- Skills: `supabase-postgres-best-practices`
- Skills: `multi-agent-patterns` (optional: multi-step AI workflows)

**Engineering Notes**
- Keep tasks atomic and time-bounded.
- Reflection analysis should be capped in score impact.

---

## Sprint 4 — Investor Mode: “Readiness Becomes a Pitch”

**Goal:** Generate investor artifacts and critical feedback.

**Key Deliverables**
- /api/generate-pitch endpoint + stored versions
- /api/investor-sim endpoint + stored Q&A
- Stage label logic + risk banners

**MCP Tools / Skills to Use**
- Skills: `web-artifacts-builder` (pitch output formats)
- Skills: `verification-before-completion`

**Engineering Notes**
- Investor output should be grounded in current model state.

---

## Sprint 5 — Monetization: “Free ? Pro Conversion”

**Goal:** Stripe subscriptions + server-side gating.

**Key Deliverables**
- Stripe webhooks for role sync
- Feature flags and entitlements
- Server-side enforcement for Pro features

**MCP Tools / Skills to Use**
- Skills: `security-best-practices`

**Engineering Notes**
- Never trust client for gating.
- Keep entitlements cached server-side.

---

## Sprint 6 — Hardening: “Stable at Scale”

**Goal:** Reliability, observability, and edge-case resilience.

**Key Deliverables**
- AI cost caps + usage tracking
- Error handling + retries
- Snapshot versioning of major edits
- Edge case QA and stability tests

**MCP Tools / Skills to Use**
- Skills: `systematic-debugging`, `verification-before-completion`
- Skills: `security-threat-model`

---

## Shared Tooling / MCP Skills Registry

We will use these skills during development:
- `openai-docs` — API documentation, limits, best practices
- `supabase-postgres-best-practices` — DB design + RLS
- `security-best-practices`, `security-threat-model` — app security
- `frontend-design`, `web-design-guidelines`, `web-artifacts-builder` — UI consistency + artifact output
- `react-best-practices` — clean UI architecture
- `systematic-debugging`, `verification-before-completion` — correctness discipline
- `multi-agent-patterns`, `subagent-driven-development`, `tool-design` — structured AI workflows when needed
- `using-superpowers` — acceleration tactics

---

## Output Quality Standards

- Production-ready code with strict typing.
- Schema validation at every AI boundary.
- Deterministic system logic for scoring and gating.
- Fail-safe retries and graceful AI fallbacks.
- No blank states: always render content or explicit empty-states.

---

## Definition of Done

- Idea ? Structure ? Score ? Plan ? Pitch flows end-to-end.
- Server-side feature gating enforced.
- All AI calls validated and logged.
- Readiness score recalculates correctly.

---

End of story-driven sprint plan.
