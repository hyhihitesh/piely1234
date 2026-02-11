# Piely.app — UI/UX Design Specification

This document defines the user experience architecture, interaction flows, layout structure, and wireframe guidance for designer handoff.

Product Positioning:
Systematic, analytical, calm startup operating system.
Tone: Strategic consultant. Minimal grayscale interface.

---

# 1. UX Principles

1. No blank states.
2. No infinite canvas.
3. Structured thinking over freeform writing.
4. Calm visual environment.
5. Action drives score.
6. Weaknesses are visible.
7. AI is assistive, not dominant.

---

# 2. Primary User Flow

## Flow A: First-Time User (Idea → Momentum)

Step 1: Landing Page
→ CTA: "Start With Your Idea"

Step 2: Idea Input Screen
→ Large structured input
→ "Generate Structure" button
→ Loading (streaming structured sections)

Step 3: Dashboard Overview
→ Clarity Score displayed
→ Weakest areas shown
→ System Blueprint preview

Step 4: User clicks 30-Day Plan
→ Sees Week 1 tasks
→ Completes first task
→ Reflection submitted
→ Score updates

Step 5: User explores Investor Mode
→ Sees pitch outline
→ Sees risk warnings
→ Runs investor simulation

Outcome: User feels forward motion.

---

## Flow B: Returning User

Login
→ Dashboard loads with last score
→ AI highlights stalled progress if inactivity > 3 days
→ Suggested next action banner

---

# 3. Information Architecture

## Main Navigation (Left Sidebar)

Overview
Problem
ICP
Solution
Market
Business Model
Differentiation
Validation
30-Day Plan
Pitch

Persistent Header:
- Startup Name
- Clarity Score
- Stage Label
- Upgrade CTA (if free)

Right Panel:
AI Clarity Engine
- Improve
- Stress Test
- Simulate Investor
- Generate Next Action

---

# 4. Wireframe — Layout Structure (Desktop)

ASCII Wireframe

+----------------------------------------------------------------------------------+
| PIELY                              Clarity Score: 72/100   Stage: Early        |
+----------------------------------------------------------------------------------+
| Sidebar           | Main Workspace                          | AI Engine         |
|-------------------|------------------------------------------|------------------|
| Overview          | SECTION TITLE                            | Improve          |
| Problem           | ---------------------------------------- | Stress Test      |
| ICP               | Content block                            | Investor Sim     |
| Solution          |                                          |                  |
| Market            | Weakness Flags                           |                  |
| Business Model    |                                          |                  |
| Differentiation   |                                          |                  |
| Validation        |                                          |                  |
| 30-Day Plan       |                                          |                  |
| Pitch             |                                          |                  |
+----------------------------------------------------------------------------------+

Layout Rules:
- Sidebar fixed width
- Main content scrollable
- AI panel collapsible
- Minimal separators
- No heavy shadows

---

# 5. Wireframe — Overview Blueprint View

+---------------------------------------------------------------+
| SYSTEM BLUEPRINT                                              |
|                                                               |
|        [ Problem ]                                            |
|             |                                                 |
|        [ ICP ]                                                |
|             |                                                 |
|        [ Solution ]                                           |
|             |                                                 |
|        [ Business Model ]                                     |
|             |                                                 |
|        [ Validation ]                                         |
|                                                               |
| Weak Nodes Highlighted in subtle amber border                 |
+---------------------------------------------------------------+

Clicking node navigates to section.

---

# 6. 30-Day Plan UI

View Type: Kanban-style (inside module only)

+---------------------------------------------------------------+
| WEEK 1 | WEEK 2 | WEEK 3 | WEEK 4                            |
+---------------------------------------------------------------+
| [ ] Task 1                                                  |
| [ ] Task 2                                                  |
| [ ] Task 3                                                  |
+---------------------------------------------------------------+

Interaction:
- Checkbox marks complete
- Reflection modal appears
- Score recalculates

---

# 7. Investor Mode UI

+---------------------------------------------------------------+
| Investor Readiness: 63/100  ⚠ Early Validation              |
+---------------------------------------------------------------+
| Slide 1: Problem                                             |
| Slide 2: Market                                              |
| Slide 3: Solution                                            |
| ...                                                           |
+---------------------------------------------------------------+

Warning Banner (if low score):
"Problem urgency not validated."

Button: Simulate Investor

---

# 8. Interaction Design Details

## Section Strength Indicator
- Subtle dot system:
  Green: Strong
  Amber: Needs work
  Red: Critical

## Score Update Animation
- Numeric increment fade
- No gamification

## AI Panel Behavior
- Collapsible
- Scroll independent
- Always context-aware

---

# 9. Mobile Behavior

- Sidebar collapses to drawer
- AI panel becomes bottom sheet
- Blueprint becomes stacked vertical blocks

---

# 10. States & Edge Cases

Loading State:
- Structured streaming skeleton blocks

Empty State:
- No blank page — provide guidance text

Error State:
- "AI response failed. Retrying..."
- Manual retry button

---

# 11. Design System Guidelines

Typography: Inter
Color:
- Background: #0E0F11
- Panel: #15171A
- Border: subtle gray
- Text primary: #E6E6E6
- Amber: muted
- Red: muted
- Green: muted

No gradients.
No heavy shadows.
No emoji.

---

# 12. Microcopy Tone

Examples:
"Your ICP is too broad to validate efficiently."
"Validation evidence insufficient."
"Score updated based on new reflection."

Never use hype language.

---

# 13. Designer Deliverables

1. Desktop high-fidelity dashboard
2. Blueprint view design
3. 30-Day Kanban module
4. Investor Mode layout
5. AI panel interactions
6. Responsive mobile adaptation
7. Component library (buttons, cards, alerts)

---

---

# 14. UX Interaction State Diagrams

This section defines state transitions for core flows. Designers should map these into Figma flow diagrams using arrows and state nodes.

---

## 14.1 Idea → Structure Flow State Diagram

State 1: Landing
→ CTA Clicked

State 2: Idea Input
→ (Generate Clicked)

State 3: Generating (Streaming State)
- Skeleton blocks visible
- Score placeholder shown

If Success → Dashboard Overview
If JSON Error → Retry Automatically
If Retry Fails → Error State with Manual Retry

---

## 14.2 Section Editing & Scoring Flow

State A: Section View (Idle)
→ User Edits Content
→ Auto-save Triggered (Debounced 800ms)
→ Re-score Section (API Call)

State B: Scoring In Progress
- Small inline loader next to score

If Success:
- Score Updates (fade increment animation)
- Weakness flags refresh

If Failure:
- Show "Scoring unavailable" inline alert
- Keep previous score

---

## 14.3 30-Day Task Completion Flow

State 1: Task Visible
→ Checkbox Clicked

State 2: Reflection Modal Opens
- Required reflection field
- Submit button disabled until min 20 characters

State 3: Reflection Submitted
→ Reflection Analysis API
→ Score Adjustment Logic

State 4: Score Updated
- Pillar indicator adjusts
- Completion counter increments

---

## 14.4 Investor Simulation Flow

State 1: Investor Mode View
→ Click "Simulate Investor"

State 2: Loading State
- Structured loading skeleton

State 3: Simulation Display
- 5 structured questions
- Risk label badge

If Score < 60:
- Warning banner persists

---

## 14.5 Subscription Gating Flow

User Clicks Locked Feature
→ Overlay Appears
→ Displays Plan Comparison
→ CTA: Upgrade

If Payment Success:
→ Webhook Confirms
→ Feature Flag Updates
→ Page Soft Refresh

---

# 15. Figma-Ready Layout Grid System

This grid system should be implemented in Figma using layout grids and auto-layout components.

---

## 15.1 Desktop Grid

Canvas Width: 1440px
Content Max Width: 1280px
Grid: 12 columns
Column Width: Flexible
Gutter: 24px
Margins: 80px left/right

Layout Regions:
- Sidebar: 240px fixed
- Main Workspace: 1fr
- AI Panel: 320px fixed (collapsible)

Spacing Scale (8pt system):
4 / 8 / 12 / 16 / 24 / 32 / 48 / 64

---

## 15.2 Tablet Grid

Canvas Width: 1024px
Grid: 8 columns
Sidebar collapses to drawer
AI panel becomes toggle overlay

---

## 15.3 Mobile Grid

Canvas Width: 375px
Grid: 4 columns
Sidebar = slide-in drawer
AI panel = bottom sheet
Sections stacked vertically

---

# 16. Component System (Figma Setup)

Designers should create reusable components with variants.

Core Components:
- Navigation Item (Default / Active / Warning)
- Score Badge (Low / Medium / High)
- Section Card (Strong / Moderate / Weak)
- Task Item (Idle / Complete)
- Warning Banner
- AI Panel Action Button
- Reflection Modal

Use Figma Auto Layout for:
- Section content blocks
- Task lists
- Blueprint nodes

---

# 17. Visual Blueprint Component Specification

Blueprint Node Specs:
- Width: 160–200px
- Height: Auto
- Border radius: 6px
- Border: 1px subtle gray
- Weak Node: Amber border
- Critical Node: Muted red border

Connection Lines:
- 1px neutral gray
- Straight vertical hierarchy

Nodes clickable → navigate to section.

---

# 18. Motion & Interaction Guidelines

Score Update:
- 150ms fade + number increment

Section Save:
- Subtle "Saved" indicator (fade out)

Panel Collapse:
- 200ms slide animation

No bounce effects.
No playful micro-interactions.

---

# 19. Pro-Level Designer Notes

This product should feel like:
- A strategic operating system
- A structured intelligence tool
- Calm and controlled

Avoid:
- Excessive color
- Decorative illustrations
- Gamification visuals
- Startup cliché iconography

Use:
- Thin dividers
- Structured spacing
- Neutral iconography (line-based)

---

End of UI/UX Design Specification.


