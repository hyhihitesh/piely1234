import { beforeEach, describe, expect, it, vi } from "vitest";

import type { StructureOutput } from "@/services/structure/schema";

const mockGetAuthenticatedUser = vi.fn();
const mockGenerateStructure = vi.fn();
const mockCreateSupabaseServerClient = vi.fn();

vi.mock("@/lib/auth/get-authenticated-user", () => ({
  getAuthenticatedUser: (...args: unknown[]) => mockGetAuthenticatedUser(...args),
}));

vi.mock("@/lib/supabase/ssr-server", () => ({
  createSupabaseServerClient: (...args: unknown[]) =>
    mockCreateSupabaseServerClient(...args),
}));

vi.mock("@/services/structure/generate", () => ({
  generateStructure: (...args: unknown[]) => mockGenerateStructure(...args),
}));

const structureFixture: StructureOutput = {
  problem: {
    statement: "Founders lack structured planning",
    pain_level: "High",
    current_alternatives: ["Spreadsheets"],
    evidence: "Interview notes",
  },
  icp: {
    segment: "Early-stage founders",
    demographics: "Solo and small teams",
    behavioral_traits: "Fast iteration",
    urgency_trigger: "Investor deadline",
  },
  solution: {
    core_value: "Structured startup planning",
    unique_mechanism: "Scored framework",
    why_now: "AI can compress planning cycles",
  },
  market: {
    category: "Founder tooling",
    estimated_size: "Large",
    trend_support: "AI adoption",
  },
  business_model: {
    revenue_stream: "SaaS subscription",
    pricing_hypothesis: "Free to Pro conversion",
    cost_structure: "Cloud + AI costs",
  },
  differentiation: {
    primary_competitor: "Notion templates",
    switching_reason: "Automated structure and scoring",
    defensibility: "Accumulated validation graph",
  },
  risks: ["Low input quality"],
};

describe("POST /api/structure", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 401 when auth header is missing", async () => {
    mockGetAuthenticatedUser.mockResolvedValue({
      ok: false,
      error: "missing_session",
    });

    const { POST } = await import("@/app/api/structure/route");
    const request = new Request("http://localhost/api/structure", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idea: "This is a sufficiently long startup idea input." }),
    });

    const response = await POST(request);
    const payload = await response.json();

    expect(response.status).toBe(401);
    expect(payload.ok).toBe(false);
    expect(payload.error).toBe("Unauthorized");
  });

  it("returns 400 for invalid input after auth", async () => {
    mockGetAuthenticatedUser.mockResolvedValue({
      ok: true,
      user: { id: "user-1" },
    });

    const { POST } = await import("@/app/api/structure/route");
    const request = new Request("http://localhost/api/structure", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idea: "too short" }),
    });

    const response = await POST(request);
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload.ok).toBe(false);
    expect(payload.error).toBe("Invalid input");
  });

  it("returns structured payload and persists with authenticated user id", async () => {
    mockGetAuthenticatedUser.mockResolvedValue({
      ok: true,
      user: { id: "user-1" },
    });
    mockGenerateStructure.mockResolvedValue({
      data: structureFixture,
      meta: { provider: "openai", retries: 0, usage: null },
    });
    const mockSupabase = {
      from: (table: string) => {
        if (table === "startups") {
          return {
            insert: () => ({
              select: () => ({
                single: async () => ({ data: { id: "startup-1" }, error: null }),
              }),
            }),
          };
        }
        return {
          insert: async () => ({ error: null }),
        };
      },
    };
    mockCreateSupabaseServerClient.mockResolvedValue(mockSupabase);

    const { POST } = await import("@/app/api/structure/route");
    const idea = "This is a sufficiently long startup idea input for route testing.";
    const request = new Request("http://localhost/api/structure", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idea }),
    });

    const response = await POST(request);
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.structure.problem.statement).toBe(structureFixture.problem.statement);
    expect(payload.persistence.persisted).toBe(true);
  });
});
