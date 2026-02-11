import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetAuthenticatedUser = vi.fn();
const mockCreateSupabaseServerClient = vi.fn();
const mockGeneratePlan = vi.fn();
const mockCreateTasksBatch = vi.fn();

vi.mock("@/lib/auth/get-authenticated-user", () => ({
  getAuthenticatedUser: (...args: unknown[]) => mockGetAuthenticatedUser(...args),
}));

vi.mock("@/lib/supabase/ssr-server", () => ({
  createSupabaseServerClient: (...args: unknown[]) =>
    mockCreateSupabaseServerClient(...args),
}));

vi.mock("@/services/plan/generate", () => ({
  generatePlan: (...args: unknown[]) => mockGeneratePlan(...args),
}));

vi.mock("@/services/tasks/repository", () => ({
  createTasksBatch: (...args: unknown[]) => mockCreateTasksBatch(...args),
}));

describe("POST /api/generate-plan", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    mockGetAuthenticatedUser.mockResolvedValue({ ok: false, error: "missing_session" });

    const { POST } = await import("@/app/api/generate-plan/route");
    const request = new Request("http://localhost/api/generate-plan", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ startupId: "00000000-0000-0000-0000-000000000000" }),
    });

    const response = await POST(request);
    expect(response.status).toBe(401);
  });

  it("generates plan and persists tasks", async () => {
    mockGetAuthenticatedUser.mockResolvedValue({ ok: true, user: { id: "user-1" } });
    mockGeneratePlan.mockResolvedValue({
      data: {
        week_1: [{ task: "W1", expected_outcome: "O1", validation_signal: "S1" }],
        week_2: [{ task: "W2", expected_outcome: "O2", validation_signal: "S2" }],
        week_3: [{ task: "W3", expected_outcome: "O3", validation_signal: "S3" }],
        week_4: [{ task: "W4", expected_outcome: "O4", validation_signal: "S4" }],
      },
      meta: { provider: "fallback", retries: 0, usage: null },
    });
    mockCreateTasksBatch.mockResolvedValue([]);

    const mockSupabase = {
      from: (table: string) => {
        if (table === "startups") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  single: async () => ({ data: { id: "startup-1" }, error: null }),
                }),
              }),
            }),
          };
        }
        if (table === "startup_sections") {
          return {
            select: () => ({
              eq: async () => ({
                data: [
                  { section_key: "problem", content: { statement: "x" } },
                  { section_key: "icp", content: { segment: "x" } },
                ],
                error: null,
              }),
            }),
          };
        }
        if (table === "scores") {
          return {
            select: () => ({
              eq: () => ({
                single: async () => ({
                  data: { breakdown: { problem_clarity: 8 } },
                  error: null,
                }),
              }),
            }),
          };
        }
        if (table === "tasks") {
          return {
            delete: () => ({
              eq: async () => ({ error: null }),
            }),
          };
        }
        throw new Error(`Unexpected table ${table}`);
      },
    };

    mockCreateSupabaseServerClient.mockResolvedValue(mockSupabase);

    const { POST } = await import("@/app/api/generate-plan/route");
    const request = new Request("http://localhost/api/generate-plan", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ startupId: "00000000-0000-0000-0000-000000000000" }),
    });

    const response = await POST(request);
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(mockCreateTasksBatch).toHaveBeenCalledTimes(1);
  });
});
