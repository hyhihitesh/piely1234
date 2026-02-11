import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { StructureOutput } from "@/services/structure/schema";

export type PersistResult =
  | {
      persisted: true;
      startupId: string;
    }
  | {
      persisted: false;
      reason: "missing_service_role";
    };

const buildTitle = (idea: string) => {
  const line = idea.split(/[.!?\n]/).find((value) => value.trim().length > 0) ?? idea;
  return line.trim().slice(0, 80);
};

export const persistStartupStructure = async (
  userId: string,
  idea: string,
  structure: StructureOutput,
): Promise<PersistResult> => {
  const supabaseAdmin = createSupabaseAdminClient();
  if (!supabaseAdmin) {
    return { persisted: false, reason: "missing_service_role" };
  }

  const { data: startup, error: startupError } = await supabaseAdmin
    .from("startups")
    .insert({
      title: buildTitle(idea),
      idea_input: idea,
      stage: "draft",
      user_id: userId,
    })
    .select("id")
    .single();

  if (startupError || !startup) {
    throw new Error(`Failed to create startup: ${startupError?.message ?? "unknown error"}`);
  }

  const startupId = startup.id;
  const sections = [
    { section_key: "problem", content: structure.problem },
    { section_key: "icp", content: structure.icp },
    { section_key: "solution", content: structure.solution },
    { section_key: "market", content: structure.market },
    { section_key: "business_model", content: structure.business_model },
    { section_key: "differentiation", content: structure.differentiation },
    { section_key: "risks", content: structure.risks },
  ].map((section) => ({ ...section, startup_id: startupId }));

  const { error: sectionsError } = await supabaseAdmin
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

  const { error: scoreError } = await supabaseAdmin.from("scores").insert({
    startup_id: startupId,
    total_score: 0,
    breakdown: initialBreakdown,
  });
  if (scoreError) {
    throw new Error(`Failed to save startup score: ${scoreError.message}`);
  }

  const { error: scoreHistoryError } = await supabaseAdmin
    .from("score_history")
    .insert({
      startup_id: startupId,
      source: "initial_structure",
      total_score: 0,
      breakdown: initialBreakdown,
    });
  if (scoreHistoryError) {
    throw new Error(`Failed to save score history: ${scoreHistoryError.message}`);
  }

  return { persisted: true, startupId };
};
