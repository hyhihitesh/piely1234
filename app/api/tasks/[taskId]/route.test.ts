import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetAuthenticatedUser = vi.fn();
const mockCreateSupabaseServerClient = vi.fn();
const mockGetTaskById = vi.fn();
const mockUpdateTaskStatus = vi.fn();

vi.mock("@/lib/auth/get-authenticated-user", () => ({
  getAuthenticatedUser: (...args: unknown[]) => mockGetAuthenticatedUser(...args),
}));

vi.mock("@/lib/supabase/ssr-server", () => ({
  createSupabaseServerClient: (...args: unknown[]) =>
    mockCreateSupabaseServerClient(...args),
}));

vi.mock("@/services/tasks/repository", () => ({
  getTaskById: (...args: unknown[]) => mockGetTaskById(...args),
  updateTaskStatus: (...args: unknown[]) => mockUpdateTaskStatus(...args),
}));

describe("PATCH /api/tasks/[taskId]", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns needsReflection when task transitions to done", async () => {
    mockGetAuthenticatedUser.mockResolvedValue({ ok: true, user: { id: "user-1" } });
    mockCreateSupabaseServerClient.mockResolvedValue({});
    mockGetTaskById.mockResolvedValue({ id: "task-1", status: "in_progress" });
    mockUpdateTaskStatus.mockResolvedValue({ id: "task-1", status: "done" });

    const { PATCH } = await import("@/app/api/tasks/[taskId]/route");
    const request = new Request("http://localhost/api/tasks/task-1", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "done" }),
    });

    const response = await PATCH(request, { params: Promise.resolve({ taskId: "task-1" }) });
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload.needsReflection).toBe(true);
  });
});
