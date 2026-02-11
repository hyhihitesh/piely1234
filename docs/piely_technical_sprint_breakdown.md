# Piely.app — Technical Task Breakdown for Sprint Planning

This document converts the PRD into actionable engineering tasks organized by sprint. Designed for handoff to Codex or development team.

---

# Sprint 0 — Project Setup & Architecture (Week 0)

## 0.1 Repository & Environment Setup
- Initialize Next.js project
- Configure TypeScript
- Setup ESLint + Prettier
- Configure environment variable system
- Setup folder structure (app/, lib/, services/, types/)

## 0.2 Supabase Setup
- Create Supabase project
- Enable PostgreSQL
- Enable pgvector extension
- Configure Auth (email + OAuth optional)
- Create service role keys

## 0.3 Stripe Setup
- Create Stripe project
- Configure product tiers (Starter, Pro, Founder)
- Setup webhook endpoint

## 0.4 Base UI System
- Install Tailwind
- Implement design tokens (colors, spacing, typography)
- Configure Inter font
- Create layout shell (Sidebar + Header + Main + AI Panel)

Acceptance Criteria:
- App boots
- Auth works
- Base layout renders

---

# Sprint 1 — Idea Input & Structure Engine (Week 1)

## 1.1 Landing Page
- Build hero section
- Implement idea input form
- Add loading state

## 1.2 AI Orchestrator Service
- Create /api/structure endpoint
- Implement OpenAI call wrapper
- Add strict JSON validation
- Implement retry logic on malformed JSON
- Add token logging

## 1.3 Database Schema (Core Tables)
Create tables:
- users
- startups
- startup_sections
- scores
- score_history

## 1.4 Save & Render Structured Sections
- Store structure output
- Render sections in workspace
- Allow section editing

Acceptance Criteria:
- User enters idea
- Structured model renders
- Data persists in DB

---

# Sprint 2 — Hybrid Scoring System (Week 2)

## 2.1 Scoring API Endpoint
- /api/score-section
- Accept section content
- Call scoring prompt
- Map 1–5 score to 20-point pillar

## 2.2 Aggregate Score Logic
- Compute 100-point total
- Store breakdown
- Update score history

## 2.3 Score UI Component
- Display total score
- Display pillar breakdown (Pro only)
- Add weak section highlighting

## 2.4 Auto Re-Score Triggers
- On section edit
- On reflection submission

Acceptance Criteria:
- Score updates when section changes
- Weak areas visibly flagged

---

# Sprint 3 — 30-Day Plan Engine (Week 3)

## 3.1 30-Day Plan Generator Endpoint
- /api/generate-plan
- Structured JSON schema
- Save weekly tasks

## 3.2 Tasks Table
- tasks
- reflections

## 3.3 Task Completion Flow
- Mark task complete
- Trigger reflection modal
- Store reflection

## 3.4 Reflection Analysis Endpoint
- /api/analyze-reflection
- Adjust validation score
- Update readiness score

## 3.5 Realtime Sync
- Enable Supabase Realtime for:
  - Task completion
  - Score update

Acceptance Criteria:
- Plan generates
- Tasks complete
- Score adjusts dynamically

---

# Sprint 4 — Investor Mode & Pitch (Week 4)

## 4.1 Pitch Generator Endpoint
- /api/generate-pitch
- Generate structured slide outline
- Save pitch versions

## 4.2 Investor Simulation Endpoint
- /api/investor-sim
- Generate critical questions
- Save results

## 4.3 Stage Label Logic
- <60 Pre-validation
- 60–75 Early Validation
- 75+ Investor-ready

## 4.4 Warning Banner System
- Display risk alerts
- Highlight low-score pillars

Acceptance Criteria:
- Pitch generates
- Simulation works
- Risk flags visible

---

# Sprint 5 — Subscription & Feature Gating (Week 5)

## 5.1 Stripe Webhooks
- Handle subscription updates
- Update user role in DB

## 5.2 Feature Flags System
- max_projects
- ai_refinement_limit
- full_30_day_plan
- investor_sim_unlimited

## 5.3 Server-Side Gating
- Protect Pro endpoints
- Enforce plan limits

Acceptance Criteria:
- Starter vs Pro restrictions enforced
- Upgrade flow functional

---

# Sprint 6 — Performance & Hardening (Week 6)

## 6.1 AI Cost Controls
- Token cap per request
- Daily AI usage tracking
- Logging dashboard

## 6.2 Error Handling
- Graceful AI fallback
- Timeout handling
- Schema validation enforcement

## 6.3 Snapshot Versioning
- Save snapshot on major edits
- Store version history

## 6.4 QA & Edge Case Testing
- Empty input
- Malformed AI response
- Subscription downgrade

Acceptance Criteria:
- No major crash flows
- AI errors handled gracefully

---

# Optional Post-V1 Enhancements

- Financial projections module
- Advanced investor mode depth
- Multi-startup benchmarking
- Collaboration
- Public share link

---

# Deployment Plan

- Deploy frontend to Vercel
- Connect Supabase production DB
- Configure Stripe production keys
- Enable monitoring (logs + error tracking)

---

# Definition of Done (V1)

- Idea → Structure → Score → Plan → Pitch works end-to-end
- No blank pages
- Server-side gating active
- All AI calls validated
- Score recalculates correctly

---

End of Technical Sprint Breakdown.

