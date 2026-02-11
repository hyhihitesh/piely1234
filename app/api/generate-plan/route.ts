import { NextResponse } from "next/server";
import { z } from "zod";

import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";
import { createSupabaseServerClient } from "@/lib/supabase/ssr-server";
import { generatePlan } from "@/services/plan/generate";
import { createTasksBatch } from "@/services/tasks/repository";

const GeneratePlanInputSchema = z.object({
  startupId: z.string().uuid(),
});

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser();
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized", details: auth.error },
        { status: 401 },
      );
    }

    const parsedBody = GeneratePlanInputSchema.safeParse(await request.json());
    if (!parsedBody.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid input",
          details: parsedBody.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { startupId } = parsedBody.data;
    const supabase = await createSupabaseServerClient();

    const { data: startup, error: startupError } = await supabase
      .from("startups")
      .select("id")
      .eq("id", startupId)
      .eq("user_id", auth.user.id)
      .single();
    if (startupError || !startup) {
      return NextResponse.json(
        { ok: false, error: "Startup not found", details: startupError?.message },
        { status: 404 },
      );
    }

    const { data: sections, error: sectionsError } = await supabase
      .from("startup_sections")
      .select("section_key,content")
      .eq("startup_id", startupId);
    if (sectionsError || !sections || sections.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Startup sections missing", details: sectionsError?.message },
        { status: 404 },
      );
    }

    const { data: scoreRow, error: scoreError } = await supabase
      .from("scores")
      .select("breakdown")
      .eq("startup_id", startupId)
      .single();
    if (scoreError || !scoreRow) {
      return NextResponse.json(
        { ok: false, error: "Score record missing", details: scoreError?.message },
        { status: 404 },
      );
    }

    const structure: Record<string, unknown> = {};
    for (const section of sections) {
      structure[section.section_key] = section.content;
    }
    const breakdown = (scoreRow.breakdown ?? {}) as Record<string, number>;

    const generated = await generatePlan(structure, breakdown);
    await supabase.from("tasks").delete().eq("startup_id", startupId);

    const taskRows = [
      ...generated.data.week_1.map((task, index) => ({
        startupId,
        weekNumber: 1,
        title: task.task,
        expectedOutcome: task.expected_outcome,
        validationSignal: task.validation_signal,
        sortOrder: index,
      })),
      ...generated.data.week_2.map((task, index) => ({
        startupId,
        weekNumber: 2,
        title: task.task,
        expectedOutcome: task.expected_outcome,
        validationSignal: task.validation_signal,
        sortOrder: index,
      })),
      ...generated.data.week_3.map((task, index) => ({
        startupId,
        weekNumber: 3,
        title: task.task,
        expectedOutcome: task.expected_outcome,
        validationSignal: task.validation_signal,
        sortOrder: index,
      })),
      ...generated.data.week_4.map((task, index) => ({
        startupId,
        weekNumber: 4,
        title: task.task,
        expectedOutcome: task.expected_outcome,
        validationSignal: task.validation_signal,
        sortOrder: index,
      })),
    ];

    await createTasksBatch(supabase, taskRows);

    return NextResponse.json({
      ok: true,
      startupId,
      plan: generated.data,
      generation: generated.meta,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Failed to generate plan",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
