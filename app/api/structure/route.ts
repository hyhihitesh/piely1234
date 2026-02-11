import { NextResponse } from "next/server";

import { getAuthenticatedUser } from "@/lib/auth/get-authenticated-user";
import { createSupabaseServerClient } from "@/lib/supabase/ssr-server";
import { generateStructure } from "@/services/structure/generate";
import { StructureInputSchema } from "@/services/structure/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser();
    if (!auth.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: "Unauthorized",
          details: auth.error,
        },
        { status: 401 },
      );
    }

    const body = await request.json();
    const parsedInput = StructureInputSchema.safeParse(body);
    if (!parsedInput.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid input",
          details: parsedInput.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { idea } = parsedInput.data;
    const generated = await generateStructure(idea);
    const supabase = await createSupabaseServerClient();
    const { data: startup, error: startupError } = await supabase
      .from("startups")
      .insert({
        title: idea.split(/[.!?\n]/)[0]?.slice(0, 80) ?? "Untitled",
        idea_input: idea,
        stage: "draft",
        user_id: auth.user.id,
      })
      .select("id")
      .single();

    if (startupError || !startup) {
      throw new Error(`Failed to create startup: ${startupError?.message ?? "unknown error"}`);
    }

    const sections = [
      { section_key: "problem", content: generated.data.problem },
      { section_key: "icp", content: generated.data.icp },
      { section_key: "solution", content: generated.data.solution },
      { section_key: "market", content: generated.data.market },
      { section_key: "business_model", content: generated.data.business_model },
      { section_key: "differentiation", content: generated.data.differentiation },
      { section_key: "risks", content: generated.data.risks },
    ].map((section) => ({ ...section, startup_id: startup.id }));

    const { error: sectionsError } = await supabase
      .from("startup_sections")
      .insert(sections);
    if (sectionsError) {
      throw new Error(`Failed to save startup sections: ${sectionsError.message}`);
    }

    const initialBreakdown = {
      problem_clarity: 0,
      icp_precision: 0,
      differentiation_strength: 0,
      monetization_logic: 0,
      validation_progress: 0,
    };

    const { error: scoreError } = await supabase.from("scores").insert({
      startup_id: startup.id,
      total_score: 0,
      breakdown: initialBreakdown,
    });
    if (scoreError) {
      throw new Error(`Failed to save startup score: ${scoreError.message}`);
    }

    const { error: scoreHistoryError } = await supabase
      .from("score_history")
      .insert({
        startup_id: startup.id,
        source: "initial_structure",
        total_score: 0,
        breakdown: initialBreakdown,
      });
    if (scoreHistoryError) {
      throw new Error(`Failed to save score history: ${scoreHistoryError.message}`);
    }

    return NextResponse.json({
      ok: true,
      idea,
      structure: generated.data,
      persistence: { persisted: true, startupId: startup.id },
      generation: generated.meta,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Failed to generate structure",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
