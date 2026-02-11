import { NextResponse } from "next/server";

import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";
import { createSupabaseServerClient } from "@/lib/supabase/ssr-server";
import { scoreSection } from "@/services/scoring/score";
import {
  ScoreSectionInputSchema,
  SECTION_TO_PILLAR,
} from "@/services/scoring/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const mapScoreToPoints = (score: number) => score * 4;

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser();
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized", details: auth.error },
        { status: 401 },
      );
    }

    const body = await request.json();
    const parsedInput = ScoreSectionInputSchema.safeParse(body);
    if (!parsedInput.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid input", details: parsedInput.error.flatten() },
        { status: 400 },
      );
    }

    const { startupId, sectionKey } = parsedInput.data;
    const supabase = await createSupabaseServerClient();

    const { data: section, error: sectionError } = await supabase
      .from("startup_sections")
      .select("content")
      .eq("startup_id", startupId)
      .eq("section_key", sectionKey)
      .single();

    if (sectionError || !section) {
      return NextResponse.json(
        { ok: false, error: "Section not found", details: sectionError?.message },
        { status: 404 },
      );
    }

    const scored = await scoreSection(sectionKey, section.content);
    const pillarKey = SECTION_TO_PILLAR[sectionKey];
    const pillarScore = mapScoreToPoints(scored.data.score);

    const { data: existingScore, error: scoreError } = await supabase
      .from("scores")
      .select("breakdown")
      .eq("startup_id", startupId)
      .single();

    if (scoreError || !existingScore) {
      return NextResponse.json(
        { ok: false, error: "Score record missing", details: scoreError?.message },
        { status: 404 },
      );
    }

    const breakdown = {
      problem_clarity: 0,
      icp_precision: 0,
      differentiation_strength: 0,
      monetization_logic: 0,
      validation_progress: 0,
      ...(existingScore.breakdown as Record<string, number>),
      [pillarKey]: pillarScore,
    };

    const totalScore = Object.values(breakdown).reduce(
      (sum, value) => sum + (typeof value === "number" ? value : 0),
      0,
    );

    const { error: updateError } = await supabase
      .from("scores")
      .update({ total_score: totalScore, breakdown })
      .eq("startup_id", startupId);

    if (updateError) {
      throw new Error(`Failed to update scores: ${updateError.message}`);
    }

    const { error: historyError } = await supabase.from("score_history").insert({
      startup_id: startupId,
      source: "section_score",
      total_score: totalScore,
      breakdown,
    });

    if (historyError) {
      throw new Error(`Failed to save score history: ${historyError.message}`);
    }

    return NextResponse.json({
      ok: true,
      startupId,
      sectionKey,
      pillarScore,
      totalScore,
      breakdown,
      generation: scored.meta,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Failed to score section",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
