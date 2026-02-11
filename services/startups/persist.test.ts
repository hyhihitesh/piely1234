import { beforeEach, describe, expect, it, vi } from "vitest";

import type { StructureOutput } from "@/services/structure/schema";

const mockCreateSupabaseAdminClient = vi.fn();

vi.mock("@/lib/supabase/admin", () => ({
  createSupabaseAdminClient: () => mockCreateSupabaseAdminClient(),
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

describe("persistStartupStructure", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns non-persisted result when service role client is missing", async () => {
    mockCreateSupabaseAdminClient.mockReturnValue(null);
    const { persistStartupStructure } = await import("@/services/startups/persist");
    const result = await persistStartupStructure(
      "user-1",
      "Valid startup idea text that is long enough",
      structureFixture,
    );
    expect(result).toEqual({ persisted: false, reason: "missing_service_role" });
  });

  it("writes startup and related records with user ownership", async () => {
    let startupInsertPayload: unknown = null;
    const tableInserts: Record<string, unknown> = {};

    const fakeClient = {
      from: (table: string) => {
        if (table === "startups") {
          return {
            insert: (payload: unknown) => {
              startupInsertPayload = payload;
              return {
                select: () => ({
                  single: async () => ({ data: { id: "startup-1" }, error: null }),
                }),
              };
            },
          };
        }

        return {
          insert: async (payload: unknown) => {
            tableInserts[table] = payload;
            return { error: null };
          },
        };
      },
    };

    mockCreateSupabaseAdminClient.mockReturnValue(fakeClient);
    const { persistStartupStructure } = await import("@/services/startups/persist");
    const result = await persistStartupStructure(
      "user-1",
      "Valid startup idea text that is long enough",
      structureFixture,
    );

    expect(result).toEqual({ persisted: true, startupId: "startup-1" });
    expect(startupInsertPayload).toMatchObject({
      user_id: "user-1",
      stage: "draft",
    });
    expect(Array.isArray(tableInserts.startup_sections)).toBe(true);
    expect(tableInserts.scores).toMatchObject({
      startup_id: "startup-1",
      total_score: 0,
    });
    expect(tableInserts.score_history).toMatchObject({
      startup_id: "startup-1",
      source: "initial_structure",
      total_score: 0,
    });
  });
});
