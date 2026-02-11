# Piely UI Modernization Plan (Modern AI App Quality)

## 1) Current UX Problems (Observed)

1. Visual hierarchy is weak:
- Everything is the same gray card style, so user attention is not guided.

2. Information is shown as raw JSON blocks:
- Founders need readable strategy summaries, not developer payload dumps.

3. Interaction model feels form-heavy:
- Core flow looks like a static admin page, not an AI-first workspace.

4. No strong product identity:
- Typography, spacing, and motion do not create a memorable brand experience.

5. Primary actions are not consistently prioritized:
- Generate, score, and plan actions are separated but not orchestrated as a guided journey.

---

## 2) Redesign Goal

Build a modern AI product experience that feels:
- Clear: user always knows next best action.
- Conversational: generation + refinement feel interactive, not batch-only.
- Premium: strong visual identity, modern layout system, polished motion.
- Decision-oriented: outputs are readable strategy artifacts, not raw JSON.

---

## 3) Product Experience Direction

Design language:
- Theme: dark-neutral with high-contrast accents (not generic purple gradient).
- Typography:
  - Display: `Manrope` or `Sora` for headings.
  - Body: `Instrument Sans` or `Plus Jakarta Sans` for UI text.
  - Mono only for developer/debug panels.
- Layout:
  - Left rail navigation (Problem, ICP, Solution, Market, Model, Differentiation, Risks, Score, Plan).
  - Main center workspace for active section.
  - Right AI action rail (`Improve`, `Stress Test`, `Investor Questions`, `Next Steps`).
- Motion:
  - Section switch fade/slide.
  - Stagger-in cards on generation.
  - Subtle success states after score/task updates.

---

## 4) IA and Screen Structure

## A. App Shell (new)
- Persistent header:
  - Startup selector
  - Progress indicator (`Structure`, `Score`, `Plan`)
  - Primary CTA (`Run Full Analysis`)
- Left sidebar:
  - Section nav + completion states
- Main canvas:
  - Active section editor + AI output summary
- Right rail:
  - Contextual AI actions + quick diagnostics

## B. Workspace Reframe
- Replace raw JSON cards with:
  - `SectionSummaryCard`
  - `Evidence / Assumption / Risk` chips
  - Expandable “View raw JSON” drawer (secondary)

## C. Score Experience
- Replace plain blocks with:
  - Circular total score meter
  - Pillar bars (animated)
  - “What moved score” timeline from `score_history`

## D. Plan Experience
- Week board with modern task cards:
  - status pill, expected outcome, validation signal
  - reflection CTA only when `done`
  - quick filters (`All`, `In Progress`, `Done`)

---

## 5) Component Plan (Code-Level)

Create components under `app/components/`:

1. `AppShell.tsx`
2. `SidebarNav.tsx`
3. `SectionSummaryCard.tsx`
4. `ScoreMeter.tsx`
5. `PillarBreakdown.tsx`
6. `PlanBoard.tsx`
7. `TaskCard.tsx`
8. `ReflectionDrawer.tsx`
9. `AiActionRail.tsx`
10. `EmptyStateModern.tsx`

Refactor `app/idea-workspace.tsx`:
- Keep API logic/hooks.
- Move UI rendering into composable components.

---

## 6) Design Tokens (Tailwind + CSS Variables)

Define in `app/globals.css`:
- Color tokens:
  - `--bg`, `--surface-1`, `--surface-2`, `--text-primary`, `--text-secondary`, `--accent`
- Radius tokens:
  - `--r-sm`, `--r-md`, `--r-lg`, `--r-xl`
- Spacing scale:
  - 4/8/12/16/24/32/48
- Shadow system:
  - soft elevation + focus ring token

Rule:
- No inline one-off colors for primary surfaces.
- All major UI colors from tokens only.

---

## 7) Content and Output Formatting

Transform generated structure into user-friendly prose:
- Problem:
  - `Statement`, `Pain Level`, `Alternatives`, `Evidence`
- ICP:
  - `Segment`, `Demographics`, `Behaviors`, `Urgency Trigger`

Add formatter layer:
- `services/structure/format.ts` (or `lib/ui/formatters.ts`)
- Converts raw section JSON into presentational blocks.

---

## 8) Accessibility and Quality Rules

1. Keyboard navigation for all actionable controls.
2. Visible focus states on buttons, tabs, and task cards.
3. Minimum contrast AA for all text.
4. Loading skeletons instead of layout jumps.
5. Error messages mapped per feature block (not global only).

---

## 9) Implementation Phases

## Phase 1 (Foundation)
- New app shell layout
- Design tokens
- Typography upgrade
- Component scaffolding

## Phase 2 (Core UX)
- Replace JSON section cards with structured summary cards
- Add score meter and modern breakdown
- Improve plan board + task cards

## Phase 3 (AI-first polish)
- Right AI action rail
- Contextual action suggestions
- Better empty/loading/success micro-interactions

## Phase 4 (Validation and hardening)
- Playwright visual + interaction checks
- Accessibility pass
- Mobile responsiveness tuning

---

## 10) Acceptance Criteria

1. No raw JSON shown as default primary content.
2. User can identify current section, score state, and next action in under 5 seconds.
3. Generate -> Score -> Plan path feels linear and guided.
4. UI is responsive and readable at mobile and desktop breakpoints.
5. Visual identity is consistent (tokens, typography, spacing, motion).

---

## 11) Deliverables

1. New UI architecture in `app/components/*`.
2. Refactored `app/idea-workspace.tsx` using composed components.
3. Tokenized styles in `app/globals.css`.
4. Updated docs with before/after screenshots.
5. Playwright e2e for key flow.

---

## 12) Suggested Execution Order (Next Session)

1. Implement `AppShell + SidebarNav + tokens`.
2. Replace section rendering with `SectionSummaryCard`.
3. Upgrade score panel (`ScoreMeter`, `PillarBreakdown`).
4. Upgrade plan panel (`PlanBoard`, `TaskCard`, reflection drawer).
5. Add AI action rail and motion polish.
6. Run `npm test`, `npm run lint`, `npm run build`, and browser QA.
