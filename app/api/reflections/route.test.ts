import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetAuthenticatedUser = vi.fn();
const mockCreateSupabaseServerClient = vi.fn();
const mockAnalyzeReflection = vi.fn();
const mockApplyValidationProgressAdjustment = vi.fn();
const mockGetTaskById = vi.fn();

vi.mock("@/lib/auth/get-authenticated-user", () => ({
  getAuthenticatedUser: (...args: unknown[]) => mockGetAuthenticatedUser(...args),
}));

vi.mock("@/lib/supabase/ssr-server", () => ({
  createSupabaseServerClient: (...args: unknown[]) =>
    mockCreateSupabaseServerClient(...args),
}));

vi.mock("@/services/reflections/analyze", () => ({
  analyzeReflection: (...args: unknown[]) => mockAnalyzeReflection(...args),
}));

vi.mock("@/services/scoring/apply-adjustment", () => ({
  applyValidationProgressAdjustment: (...args: unknown[]) =>
    mockApplyValidationProgressAdjustment(...args),
}));

vi.mock("@/services/tasks/repository", () => ({
  getTaskById: (...args: unknown[]) => mockGetTaskById(...args),
}));

describe("POST /api/reflections", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    mockGetAuthenticatedUser.mockResolvedValue({ ok: false, error: "missing_session" });

    const { POST } = await import("@/app/api/reflections/route");
    const request = new Request("http://localhost/api/reflections", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        taskId: "00000000-0000-0000-0000-000000000000",
        startupId: "00000000-0000-0000-0000-000000000000",
        reflectionText: "Validated with customer call and got clear signal.",
      }),
    });
    const response = await POST(request);
    expect(response.status).toBe(401);
  });

  it("saves reflection and updates score", async () => {
    mockGetAuthenticatedUser.mockResolvedValue({ ok: true, user: { id: "user-1" } });
    mockCreateSupabaseServerClient.mockResolvedValue({});
    mockGetTaskById.mockResolvedValue({
      id: "task-1",
      startup_id: "00000000-0000-0000-0000-000000000000",
      status: "done",
    });
    mockAnalyzeReflection.mockResolvedValue({
      data: {
        validation_impact: "Positive",
        reasoning: "Evidence supports demand.",
        score_adjustment_recommendation: 2,
      },
      meta: { provider: "fallback", retries: 0, usage: null },
    });
    mockApplyValidationProgressAdjustment.mockResolvedValue({
      totalScore: 42,
      breakdown: { validation_progress: 10 },
    });

    const { POST } = await import("@/app/api/reflections/route");
    const request = new Request("http://localhost/api/reflections", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        taskId: "00000000-0000-0000-0000-000000000000",
        startupId: "00000000-0000-0000-0000-000000000000",
        reflectionText: "Validated with customer call and got clear signal.",
      }),
    });
    const response = await POST(request);
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.scoreUpdate.totalScore).toBe(42);
  });
});
