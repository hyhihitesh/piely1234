import { z } from "zod";

export const ScoreSectionInputSchema = z.object({
  startupId: z.string().uuid(),
  sectionKey: z.enum([
    "problem",
    "icp",
    "solution",
    "market",
    "business_model",
    "differentiation",
    "risks",
  ]),
});

export const ScoreOutputSchema = z.object({
  score: z.number().int().min(1).max(5),
  justification: z.string().min(1),
  key_gaps: z.array(z.string()).min(1),
});

export type ScoreSectionInput = z.infer<typeof ScoreSectionInputSchema>;
export type ScoreOutput = z.infer<typeof ScoreOutputSchema>;

export const SECTION_TO_PILLAR: Record<
  ScoreSectionInput["sectionKey"],
  "problem_clarity" | "icp_precision" | "differentiation_strength" | "monetization_logic" | "validation_progress"
> = {
  problem: "problem_clarity",
  icp: "icp_precision",
  differentiation: "differentiation_strength",
  business_model: "monetization_logic",
  risks: "validation_progress",
  solution: "validation_progress",
  market: "validation_progress",
};
