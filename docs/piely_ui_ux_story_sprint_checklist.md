# Piely UI/UX Story Sprint Checklist (File-Mapped)

This is the execution checklist for UI modernization based on `docs/piely_ui_ux_design_spec.md`.
It is organized story-wise and sprint-wise, with exact file/component targets.

---

## Story Arc

1. **Chapter 1: Orientation**
- Founder lands in a clear operating system shell and understands where to go next.

2. **Chapter 2: Clarity**
- AI output becomes readable strategic sections, not raw JSON dumps.

3. **Chapter 3: Momentum**
- Score and 30-day plan become actionable and visually obvious.

4. **Chapter 4: Readiness**
- Investor surfaces and weakness visibility complete the strategy loop.

---

## Sprint UX-1: App Shell + Navigation (Chapter 1)

## Goal
Implement the structural layout from the spec: persistent header, left sidebar nav, center workspace, right AI rail.

## Files to Create
- `app/components/shell/AppShell.tsx`
- `app/components/shell/AppHeader.tsx`
- `app/components/shell/SidebarNav.tsx`
- `app/components/shell/AiRail.tsx`
- `app/components/shell/MobileDrawer.tsx`
- `app/components/shell/MobileAiSheet.tsx`

## Files to Modify
- `app/idea-workspace.tsx`
- `app/globals.css`
- `app/layout.tsx`

## Checklist
- [ ] Add `AppShell` wrapper to replace single-column stack rendering.
- [ ] Add persistent header with:
  - [ ] startup name
  - [ ] clarity score
  - [ ] stage label
  - [ ] upgrade CTA placeholder
- [ ] Add left nav items:
  - [ ] Overview
  - [ ] Problem
  - [ ] ICP
  - [ ] Solution
  - [ ] Market
  - [ ] Business Model
  - [ ] Differentiation
  - [ ] Validation
  - [ ] 30-Day Plan
  - [ ] Pitch
- [ ] Add right AI rail actions:
  - [ ] Improve
  - [ ] Stress Test
  - [ ] Simulate Investor
  - [ ] Generate Next Action
- [ ] Mobile behavior:
  - [ ] Sidebar becomes drawer
  - [ ] AI panel becomes bottom sheet
- [ ] Keep current business logic unchanged (move only rendering composition).

## Done Criteria
- Layout matches 3-region spec on desktop.
- Navigation and AI rail are persistent.
- Mobile drawer/sheet patterns function.

---

## Sprint UX-2: Structured Section Presentation (Chapter 2)

## Goal
Replace raw JSON rendering with strategic, readable cards and weakness indicators.

## Files to Create
- `app/components/sections/SectionSummaryCard.tsx`
- `app/components/sections/SectionFieldList.tsx`
- `app/components/sections/StrengthIndicator.tsx`
- `app/components/sections/WeaknessFlag.tsx`
- `app/components/sections/RawJsonDrawer.tsx`
- `lib/ui/formatters/structure-formatters.ts`

## Files to Modify
- `app/idea-workspace.tsx`
- `types/structure.ts`

## Checklist
- [ ] Replace `<pre>` JSON blocks with section summary cards.
- [ ] For each section, render labeled fields with readable microcopy.
- [ ] Add section strength indicator (green/amber/red states from score signals).
- [ ] Add weakness flags with short actionable text.
- [ ] Keep raw JSON available behind “View Raw JSON” drawer.
- [ ] Add loading skeleton blocks during structure generation.
- [ ] Add retry CTA for failed generation/scoring errors.

## Done Criteria
- No raw JSON appears as the default primary UI.
- Each section is readable in under 10 seconds.
- Weakness visibility is present per section.

---

## Sprint UX-3: Score + Plan Experience Upgrade (Chapter 3)

## Goal
Convert scoring and plan modules into modern, action-first surfaces.

## Files to Create
- `app/components/score/ScoreMeter.tsx`
- `app/components/score/PillarBreakdown.tsx`
- `app/components/score/ScoreHistoryTimeline.tsx`
- `app/components/plan/PlanBoard.tsx`
- `app/components/plan/TaskCard.tsx`
- `app/components/plan/ReflectionModal.tsx`
- `app/components/common/InlineStatus.tsx`

## Files to Modify
- `app/idea-workspace.tsx`
- `app/api/tasks/[taskId]/route.ts` (if checkbox interaction requires status payload change)
- `app/api/reflections/route.ts` (ensure min-length and messaging alignment)

## Checklist
- [ ] Replace basic score block with:
  - [ ] total score meter
  - [ ] pillar bars
  - [ ] latest score-change context
- [ ] Add score update animation (subtle fade/increment).
- [ ] Replace week tabs list with Kanban-like plan board module.
- [ ] Task completion interaction:
  - [ ] checkbox toggles completion
  - [ ] reflection modal opens after complete
  - [ ] reflection submit min chars updated to `20`
- [ ] Add status microcopy:
  - [ ] “Score updated based on new reflection.”
  - [ ] “Scoring unavailable” fallback inline.

## Done Criteria
- Score interpretation is immediate and visual.
- Plan workflow supports complete -> reflect -> score update loop cleanly.

---

## Sprint UX-4: Blueprint + Investor Readiness (Chapter 4)

## Goal
Deliver missing strategic surfaces from the spec: system blueprint and investor mode scaffolding.

## Files to Create
- `app/components/overview/SystemBlueprint.tsx`
- `app/components/overview/BlueprintNode.tsx`
- `app/components/investor/InvestorReadinessPanel.tsx`
- `app/components/investor/PitchOutlinePanel.tsx`
- `app/components/investor/InvestorSimPanel.tsx`
- `app/api/investor-sim/route.ts` (placeholder if backend not yet implemented)
- `app/api/generate-pitch/route.ts` (placeholder if backend not yet implemented)

## Files to Modify
- `app/idea-workspace.tsx`
- `types/structure.ts`

## Checklist
- [ ] Add Overview blueprint graph with clickable nodes.
- [ ] Weak nodes visually highlighted (amber/red border).
- [ ] Add Investor mode entry in nav and route-level section rendering.
- [ ] Add investor readiness label + warning banner for low score.
- [ ] Add “Simulate Investor” action and display placeholders/results.

## Done Criteria
- Blueprint and investor surfaces exist and are reachable via navigation.
- Warning and readiness states reflect score bands.

---

## Sprint UX-5: Design System and Accessibility Hardening (Cross-Cutting)

## Goal
Lock visual consistency, responsive behavior, and accessibility quality.

## Files to Modify
- `app/globals.css`
- `app/layout.tsx`
- `app/idea-workspace.tsx`
- all `app/components/**/*`

## Checklist
- [ ] Define tokenized color, spacing, radius, and border variables.
- [ ] Standardize typography scale and line-height rhythm.
- [ ] Ensure focus states are visible on all interactive controls.
- [ ] Validate AA contrast in dark theme.
- [ ] Ensure no layout break on common mobile widths.
- [ ] Replace ad-hoc error blocks with reusable alert component.
- [ ] Add empty/loading/error state patterns for each major module.

## Done Criteria
- UI is coherent, accessible, and consistent across modules.

---

## Implementation Order (Recommended)

1. Sprint UX-1 (Shell)  
2. Sprint UX-2 (Section readability)  
3. Sprint UX-3 (Score + Plan modernization)  
4. Sprint UX-4 (Blueprint + Investor)  
5. Sprint UX-5 (hardening pass)

---

## Verification Per Sprint

- [ ] `npm test`
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] Desktop QA (1366px+)
- [ ] Mobile QA (375px baseline)
- [ ] Playwright flow check for:
  - [ ] Generate structure
  - [ ] Recalculate score
  - [ ] Generate plan
  - [ ] Complete task + submit reflection

---

## Notes

- Keep existing API/business logic stable while redesigning presentation first.
- Avoid introducing visual regressions by migrating one module at a time.
- Use feature flags if needed (`ui_v2_shell`, `ui_v2_sections`, `ui_v2_score_plan`) for safer rollout.
