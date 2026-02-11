import { z } from "zod";

const textField = z.string().trim().min(1);

export const StructureInputSchema = z.object({
  idea: z.string().trim().min(20).max(4000),
});

export const StructureOutputSchema = z.object({
  problem: z.object({
    statement: textField,
    pain_level: z.enum(["Low", "Moderate", "High"]),
    current_alternatives: z.array(textField).min(1),
    evidence: textField,
  }),
  icp: z.object({
    segment: textField,
    demographics: textField,
    behavioral_traits: textField,
    urgency_trigger: textField,
  }),
  solution: z.object({
    core_value: textField,
    unique_mechanism: textField,
    why_now: textField,
  }),
  market: z.object({
    category: textField,
    estimated_size: textField,
    trend_support: textField,
  }),
  business_model: z.object({
    revenue_stream: textField,
    pricing_hypothesis: textField,
    cost_structure: textField,
  }),
  differentiation: z.object({
    primary_competitor: textField,
    switching_reason: textField,
    defensibility: textField,
  }),
  risks: z.array(textField).min(1),
});

export type StructureInput = z.infer<typeof StructureInputSchema>;
export type StructureOutput = z.infer<typeof StructureOutputSchema>;

export const STRUCTURE_SECTION_KEYS = [
  "problem",
  "icp",
  "solution",
  "market",
  "business_model",
  "differentiation",
  "risks",
] as const;
