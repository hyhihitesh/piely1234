import { describe, expect, it } from "vitest";

import { applyValidationProgressAdjustment } from "@/services/scoring/apply-adjustment";

describe("applyValidationProgressAdjustment", () => {
  it("returns rpc response values", async () => {
    const mockSupabase = {
      rpc: async () => ({
        data: [{ total_score: 20, breakdown: { validation_progress: 20 } }],
        error: null,
      }),
    };

    const result = await applyValidationProgressAdjustment(mockSupabase as never, {
      startupId: "startup-1",
      taskId: "task-1",
      reflectionText: "Validated by 5 interviews",
      validationImpact: "Positive",
      scoreAdjustmentRecommendation: 2,
      reasoning: "Strong evidence",
    });
    expect(result.breakdown.validation_progress).toBe(20);
    expect(result.totalScore).toBe(20);
  });
});
