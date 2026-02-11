import { NextResponse } from "next/server";
import { z } from "zod";

import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";
import { createSupabaseServerClient } from "@/lib/supabase/ssr-server";
import { analyzeReflection } from "@/services/reflections/analyze";
import { applyValidationProgressAdjustment } from "@/services/scoring/apply-adjustment";
import { getTaskById } from "@/services/tasks/repository";

const ReflectionInputSchema = z.object({
  taskId: z.string().uuid(),
  startupId: z.string().uuid(),
  reflectionText: z.string().min(10),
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

    const parsedBody = ReflectionInputSchema.safeParse(await request.json());
    if (!parsedBody.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid input", details: parsedBody.error.flatten() },
        { status: 400 },
      );
    }

    const { taskId, startupId, reflectionText } = parsedBody.data;
    const supabase = await createSupabaseServerClient();
    const task = await getTaskById(supabase, taskId);
    if (task.startup_id !== startupId) {
      return NextResponse.json(
        { ok: false, error: "Task and startup mismatch" },
        { status: 400 },
      );
    }

    const analysis = await analyzeReflection(reflectionText);
    const scoreUpdate = await applyValidationProgressAdjustment(supabase, {
      startupId,
      taskId,
      reflectionText,
      validationImpact: analysis.data.validation_impact,
      scoreAdjustmentRecommendation: analysis.data.score_adjustment_recommendation,
      reasoning: analysis.data.reasoning,
    });

    return NextResponse.json({
      ok: true,
      reflection: {
        taskId,
        startupId,
        validationImpact: analysis.data.validation_impact,
        scoreAdjustmentRecommendation: analysis.data.score_adjustment_recommendation,
        reasoning: analysis.data.reasoning,
      },
      scoreUpdate,
      generation: analysis.meta,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Failed to save reflection",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
