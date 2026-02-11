# Piely.app — Product Requirements Document (PRD)

## 1. Product Overview

### Product Name
Piely.app

### Tagline
We don’t just organize your idea. We turn it into forward motion.

### Product Summary
Piely is a web-based SaaS Startup Momentum Engine that transforms early-stage startup ideas into structured strategic models, measurable readiness scores, and actionable 30-day validation plans.

The system combines a fixed startup framework (Problem, ICP, Business Model, etc.) with AI-assisted generation, structured evaluation, and execution tracking.

The goal is to remove startup confusion and create measurable forward motion within the first 30 minutes of use.

---

## 2. Goals & Success Metrics

### Primary Goals
1. Convert freeform startup ideas into structured startup models.
2. Provide a 100-point readiness score across defined pillars.
3. Generate atomic 30-day execution plans.
4. Enable investor simulation and pitch outline generation.
5. Drive measurable execution momentum.

### North Star Metric
Percentage of users who generate and begin executing a 30-day plan within 14 days.

### Supporting Metrics
- Average clarity score improvement over time
- AI refinement usage frequency
- Task completion rate
- Free → Pro conversion rate

---

## 3. Target User

### Primary Persona
Early-stage founder who:
- Has a startup idea
- Feels overwhelmed or unclear
- Needs structure
- Wants investor readiness
- Is pre-traction or early validation

Not targeted in V1:
- Enterprise teams
- Accelerators
- Multi-user collaboration

---

## 4. System Architecture Philosophy

Piely follows a System-First Architecture with AI Enhancement.

### Deterministic System Layer
- Fixed startup structure
- Fixed scoring pillars
- Fixed stage thresholds
- Fixed feature gating rules

### AI Enhancement Layer
- Structure generation
- Section improvement suggestions
- Qualitative scoring evaluation
- Investor simulation
- Task generation
- Reflection analysis

AI does not define architecture. The system governs scoring and flow.

---

## 5. Core Product Modules

### 5.1 Landing Page
- Headline
- Subheadline
- CTA: "Start With Your Idea"
- Idea input field before signup

Acceptance Criteria:
- User can input idea without authentication
- Idea triggers structure generation

---

### 5.2 Structured Workspace

Flat Sidebar Navigation:
1. Overview
2. Problem
3. ICP
4. Solution
5. Market
6. Business Model
7. Differentiation
8. Validation
9. 30-Day Plan
10. Pitch

Each Section Includes:
- AI-generated structured content
- User editable fields
- Section strength indicator
- Weakness flags
- Improve with AI button

No blank pages allowed.

---

### 5.3 Idea Structuring Engine

Input:
- Freeform startup description

Output (Strict JSON Schema):
{
  problem,
  icp,
  solution,
  market,
  business_model,
  differentiation,
  risks
}

Requirements:
- Schema validation
- Retry logic on malformed JSON
- Store structured sections in database

---

### 5.4 Hybrid Scoring Engine

Total Score: 100

Pillars (20 points each):
1. Problem Clarity
2. ICP Precision
3. Differentiation Strength
4. Monetization Logic
5. Validation Progress

Flow:
- AI evaluates section quality
- AI returns qualitative rating (1-5 scale)
- System maps to numeric score
- Scores aggregated

Score recalculates on:
- Section edit
- Task completion
- Reflection submission

---

### 5.5 30-Day Atomic Plan

Generated based on:
- Current startup structure
- Readiness score
- Stage

Structure:
Week 1–4
Each week contains atomic tasks:
- Task title
- Expected outcome
- Validation signal

Task Capabilities:
- Mark complete
- Add reflection
- Reflection triggers scoring update

Free Tier:
- Week 1 only

Pro Tier:
- Full 30-day plan

---

### 5.6 Investor Mode

Generates structured pitch outline:
- Problem
- Market
- Solution
- Business Model
- Traction (if any)
- Roadmap
- Ask

Investor Readiness Label based on score:
<60 → Pre-validation
60–75 → Early validation
75+ → Investor-ready framing

Warnings displayed if weak areas exist.

---

### 5.7 Investor Simulation

User clicks: "Simulate Investor"

AI returns:
- 5 critical questions
- Risk severity rating

Tone:
- Analytical
- Calm
- Skeptical

---

### 5.8 AI Clarity Engine Panel

Right Sidebar Actions:
- Improve Section
- Stress Test Assumptions
- Simulate Investor Questions
- Generate Next Actions

AI responses must follow consultant tone guidelines.

---

## 6. Subscription Model

### Starter (Free)
- 1 Startup
- Full structure generation
- Overall readiness score only
- Week 1 plan
- Limited AI refinements
- Limited investor simulation
- Watermarked pitch export

### Pro
- Unlimited startups
- Full score breakdown
- Full 30-day plan
- Unlimited refinements
- Task tracking
- Full investor simulation
- Clean pitch export

### Founder
- Everything in Pro
- Financial projections generator
- Advanced investor simulation depth
- Priority AI processing

---

## 7. Technical Requirements

### Frontend
- Next.js
- Streaming AI responses
- Minimal grayscale UI
- Inter typography

### Backend
- Next.js API routes or Supabase Edge Functions
- AI orchestration service

### Database
- Supabase PostgreSQL
- pgvector extension enabled

Tables:
- users
- startups
- startup_sections
- tasks
- reflections
- scores
- score_history
- subscriptions

### AI Layer
- Structured JSON enforcement
- Retry logic
- Model routing per task
- Token caps
- Cost logging

### Realtime
- Supabase Realtime for task + score sync only

### Billing
- Stripe integration
- Feature flag gating server-side

---

## 8. Non-Functional Requirements

Performance:
- Structure generation < 10 seconds
- Score update < 5 seconds

Security:
- HTTPS enforced
- Auth via Supabase
- Server-side feature gating

Scalability:
- Stateless API
- Modular monolith architecture

Reliability:
- Graceful AI failure handling
- Retry on malformed responses

---

## 9. UX & Tone Guidelines

Design:
- Minimal grayscale
- No emojis
- No gamification
- Calm, structured interface

Voice:
- Analytical
- Consultant tone
- Direct but calm
- No hype language

---

## 10. Out of Scope (V1)

- Team collaboration
- Multi-user editing
- Marketplace features
- Exit planning tools
- Deep analytics dashboards
- Mobile app

---

## 11. Milestones

Week 1:
- Landing + Idea Input

Week 2:
- Structure Engine + Workspace

Week 3:
- Scoring + 30-Day Plan

Week 4:
- Investor Mode + Billing + Beta Launch

---

---

## 12. AI Prompt Templates (Production-Ready)

All prompts must follow:
- Deterministic structure
- Explicit JSON schema enforcement
- Temperature control per task
- No emojis
- Analytical consultant tone

All responses MUST return valid JSON unless explicitly specified otherwise.

---

### 12.1 Structure Generation Prompt

**Model Tier:** High reasoning model  
**Temperature:** 0.4  
**Output Format:** Strict JSON

**System Prompt:**
You are a startup strategy consultant. Your role is to transform early-stage startup ideas into structured, logically coherent startup models. Be analytical, precise, and critical. Avoid hype language.

Return ONLY valid JSON matching the required schema.

**User Input:**
Freeform startup idea.

**Required JSON Schema:**
{
  "problem": {
    "statement": "string",
    "pain_level": "Low | Moderate | High",
    "current_alternatives": ["string"],
    "evidence": "string"
  },
  "icp": {
    "segment": "string",
    "demographics": "string",
    "behavioral_traits": "string",
    "urgency_trigger": "string"
  },
  "solution": {
    "core_value": "string",
    "unique_mechanism": "string",
    "why_now": "string"
  },
  "market": {
    "category": "string",
    "estimated_size": "string",
    "trend_support": "string"
  },
  "business_model": {
    "revenue_stream": "string",
    "pricing_hypothesis": "string",
    "cost_structure": "string"
  },
  "differentiation": {
    "primary_competitor": "string",
    "switching_reason": "string",
    "defensibility": "string"
  },
  "risks": ["string"]
}

If uncertain, make reasonable strategic assumptions.

---

### 12.2 Section Improvement Prompt

**Model Tier:** Mid-tier reasoning  
**Temperature:** 0.3

**System Prompt:**
You are evaluating a startup section for clarity, precision, and investor readiness. Identify weaknesses and propose structured improvements. Be analytical and direct.

Return JSON:
{
  "weaknesses": ["string"],
  "improved_version": "string",
  "reasoning": "string"
}

---

### 12.3 Hybrid Scoring Evaluation Prompt

**Model Tier:** Mid-tier reasoning  
**Temperature:** 0.2

**System Prompt:**
Evaluate the following startup section using a 1–5 clarity scale.

Scoring Criteria:
1 = vague and broad
2 = partially defined
3 = moderately clear
4 = specific and defensible
5 = highly precise and evidence-backed

Return JSON:
{
  "score": 1-5,
  "justification": "string",
  "key_gaps": ["string"]
}

The system will map this score to a 20-point weighted pillar.

---

### 12.4 30-Day Plan Generator Prompt

**Model Tier:** Mid-tier reasoning  
**Temperature:** 0.4

**System Prompt:**
Generate a realistic 30-day validation plan for an early-stage startup. Focus on atomic, real-world validation tasks.

Return JSON:
{
  "week_1": [{"task": "string", "expected_outcome": "string", "validation_signal": "string"}],
  "week_2": [...],
  "week_3": [...],
  "week_4": [...]
}

Tasks must be specific and executable within 1–3 days each.

---

### 12.5 Reflection Analysis Prompt

**Model Tier:** Lightweight model  
**Temperature:** 0.2

**System Prompt:**
Analyze the founder's task reflection. Determine whether validation evidence strengthens, weakens, or does not affect the startup hypothesis.

Return JSON:
{
  "validation_impact": "Positive | Neutral | Negative",
  "reasoning": "string",
  "score_adjustment_recommendation": -2 to +2
}

System applies adjustment within capped boundaries.

---

### 12.6 Investor Simulation Prompt

**Model Tier:** High reasoning model  
**Temperature:** 0.5

**System Prompt:**
You are a skeptical early-stage venture investor. Review the startup model critically. Ask sharp, strategic questions that would surface structural weaknesses.

Return JSON:
{
  "questions": ["string"],
  "overall_risk_assessment": "Low | Moderate | High",
  "primary_concern": "string"
}

Do not provide encouragement. Maintain professional tone.

---

### 12.7 Pitch Outline Generator Prompt

**Model Tier:** High reasoning model  
**Temperature:** 0.4

**System Prompt:**
Generate a concise 10-slide pitch outline suitable for early-stage investors.

Return JSON:
{
  "slides": [
    {"title": "string", "content": "string"}
  ]
}

Adjust tone based on readiness stage.

---

End of PRD.


