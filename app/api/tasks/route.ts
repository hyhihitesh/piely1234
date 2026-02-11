import { NextResponse } from "next/server";
import { z } from "zod";

import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";
import { createSupabaseServerClient } from "@/lib/supabase/ssr-server";
import { createTask, listTasksByStartup } from "@/services/tasks/repository";

const CreateTaskInputSchema = z.object({
  startupId: z.string().uuid(),
  title: z.string().min(1),
  weekNumber: z.number().int().min(1).max(4),
  expectedOutcome: z.string().min(1),
  validationSignal: z.string().min(1),
});

const QuerySchema = z.object({
  startupId: z.string().uuid(),
});

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser();
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized", details: auth.error },
        { status: 401 },
      );
    }

    const searchParams = new URL(request.url).searchParams;
    const parsedQuery = QuerySchema.safeParse({
      startupId: searchParams.get("startupId"),
    });
    if (!parsedQuery.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid query", details: parsedQuery.error.flatten() },
        { status: 400 },
      );
    }

    const { startupId } = parsedQuery.data;
    const supabase = await createSupabaseServerClient();
    const tasks = await listTasksByStartup(supabase, startupId);

    return NextResponse.json({ ok: true, tasks });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Failed to list tasks",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser();
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized", details: auth.error },
        { status: 401 },
      );
    }

    const parsedBody = CreateTaskInputSchema.safeParse(await request.json());
    if (!parsedBody.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid input", details: parsedBody.error.flatten() },
        { status: 400 },
      );
    }

    const supabase = await createSupabaseServerClient();
    const task = await createTask(supabase, parsedBody.data);
    return NextResponse.json({ ok: true, task });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Failed to create task",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
