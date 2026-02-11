import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth/get-authenticated-user", () => ({
  getAuthenticatedUser: vi.fn(),
}));

vi.mock("@/lib/supabase/ssr-server", () => ({
  createSupabaseServerClient: vi.fn(),
}));

vi.mock("@/services/scoring/score", () => ({
  scoreSection: vi.fn(),
}));

describe("POST /api/score-section", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    const { getAuthenticatedUser } = await import("@/lib/auth/get-authenticated-user");
    (getAuthenticatedUser as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: false,
      error: "missing_session",
    });

    const { POST } = await import("@/app/api/score-section/route");
    const request = new Request("http://localhost/api/score-section", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ startupId: "00000000-0000-0000-0000-000000000000", sectionKey: "problem" }),
    });

    const response = await POST(request);
    const payload = await response.json();
    expect(response.status).toBe(401);
    expect(payload.ok).toBe(false);
  });

  it("scores a section and updates score tables", async () => {
    const { getAuthenticatedUser } = await import("@/lib/auth/get-authenticated-user");
    (getAuthenticatedUser as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      user: { id: "user-1" },
    });

    const { createSupabaseServerClient } = await import("@/lib/supabase/ssr-server");
    (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      from: (table: string) => {
        if (table === "startup_sections") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  single: async () => ({
                    data: { content: { statement: "test" } },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        if (table === "scores") {
          return {
            select: () => ({
              eq: () => ({
                single: async () => ({
                  data: { breakdown: { problem_clarity: 0 } },
                  error: null,
                }),
              }),
            }),
            update: () => ({
              eq: async () => ({ error: null }),
            }),
          };
        }
        return {
          insert: async () => ({ error: null }),
        };
      },
    });

    const { scoreSection } = await import("@/services/scoring/score");
    (scoreSection as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { score: 4, justification: "ok", key_gaps: ["gap"] },
      meta: { provider: "openai", retries: 0, usage: null },
    });

    const { POST } = await import("@/app/api/score-section/route");
    const request = new Request("http://localhost/api/score-section", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ startupId: "00000000-0000-0000-0000-000000000000", sectionKey: "problem" }),
    });

    const response = await POST(request);
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.pillarScore).toBe(16);
  });
});
