import type { SupabaseClient } from "@supabase/supabase-js";

type ApplyScoreAdjustmentResult = {
  totalScore: number;
  breakdown: Record<string, number>;
};

type ApplyScoreAdjustmentInput = {
  startupId: string;
  taskId: string;
  reflectionText: string;
  validationImpact: "Positive" | "Neutral" | "Negative";
  scoreAdjustmentRecommendation: number;
  reasoning: string;
};

export const applyValidationProgressAdjustment = async (
  supabase: SupabaseClient,
  input: ApplyScoreAdjustmentInput,
): Promise<ApplyScoreAdjustmentResult> => {
  const { data, error } = await supabase.rpc("apply_reflection_adjustment", {
    p_startup_id: input.startupId,
    p_task_id: input.taskId,
    p_reflection_text: input.reflectionText,
    p_validation_impact: input.validationImpact,
    p_score_adjustment_recommendation: input.scoreAdjustmentRecommendation,
    p_reasoning: input.reasoning,
  });
  if (error || !data || data.length === 0) {
    throw new Error(`Failed to apply reflection adjustment: ${error?.message ?? "unknown error"}`);
  }

  const row = data[0] as { total_score: number; breakdown: Record<string, number> };
  return {
    totalScore: row.total_score,
    breakdown: row.breakdown,
  };
};
