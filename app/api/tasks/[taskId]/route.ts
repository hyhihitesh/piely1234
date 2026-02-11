import { NextResponse } from "next/server";
import { z } from "zod";

import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";
import { createSupabaseServerClient } from "@/lib/supabase/ssr-server";
import { getTaskById, updateTaskStatus } from "@/services/tasks/repository";

const UpdateTaskStatusInputSchema = z.object({
  status: z.enum(["todo", "in_progress", "done"]),
});

type RouteContext = {
  params: Promise<{
    taskId: string;
  }>;
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const auth = await getAuthenticatedUser();
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized", details: auth.error },
        { status: 401 },
      );
    }

    const parsedBody = UpdateTaskStatusInputSchema.safeParse(await request.json());
    if (!parsedBody.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid input", details: parsedBody.error.flatten() },
        { status: 400 },
      );
    }

    const { taskId } = await context.params;
    const supabase = await createSupabaseServerClient();
    const existingTask = await getTaskById(supabase, taskId);
    const updatedTask = await updateTaskStatus(supabase, taskId, parsedBody.data.status);
    const needsReflection =
      existingTask.status !== "done" && updatedTask.status === "done";

    return NextResponse.json({ ok: true, task: updatedTask, needsReflection });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Failed to update task",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
