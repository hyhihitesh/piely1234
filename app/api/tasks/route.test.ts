import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetAuthenticatedUser = vi.fn();
const mockCreateSupabaseServerClient = vi.fn();
const mockListTasksByStartup = vi.fn();
const mockCreateTask = vi.fn();

vi.mock("@/lib/auth/get-authenticated-user", () => ({
  getAuthenticatedUser: (...args: unknown[]) => mockGetAuthenticatedUser(...args),
}));

vi.mock("@/lib/supabase/ssr-server", () => ({
  createSupabaseServerClient: (...args: unknown[]) =>
    mockCreateSupabaseServerClient(...args),
}));

vi.mock("@/services/tasks/repository", () => ({
  listTasksByStartup: (...args: unknown[]) => mockListTasksByStartup(...args),
  createTask: (...args: unknown[]) => mockCreateTask(...args),
}));

describe("/api/tasks route", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("GET returns 401 when unauthenticated", async () => {
    mockGetAuthenticatedUser.mockResolvedValue({ ok: false, error: "missing_session" });

    const { GET } = await import("@/app/api/tasks/route");
    const request = new Request(
      "http://localhost/api/tasks?startupId=00000000-0000-0000-0000-000000000000",
      { method: "GET" },
    );
    const response = await GET(request);
    expect(response.status).toBe(401);
  });

  it("POST creates task with validated payload", async () => {
    mockGetAuthenticatedUser.mockResolvedValue({ ok: true, user: { id: "user-1" } });
    mockCreateSupabaseServerClient.mockResolvedValue({});
    mockCreateTask.mockResolvedValue({
      id: "task-1",
      startup_id: "startup-1",
      title: "Task",
      week_number: 1,
      expected_outcome: "Outcome",
      validation_signal: "Signal",
      status: "todo",
      sort_order: 0,
      created_at: "now",
      updated_at: "now",
    });

    const { POST } = await import("@/app/api/tasks/route");
    const request = new Request("http://localhost/api/tasks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        startupId: "00000000-0000-0000-0000-000000000000",
        title: "Run 5 interviews",
        weekNumber: 1,
        expectedOutcome: "Find repeat pain",
        validationSignal: "3 out of 5 report same pain",
      }),
    });

    const response = await POST(request);
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect(payload.task.id).toBe("task-1");
  });
});
