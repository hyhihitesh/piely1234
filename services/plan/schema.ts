import { z } from "zod";

export const PlanTaskSchema = z.object({
  task: z.string().min(1),
  expected_outcome: z.string().min(1),
  validation_signal: z.string().min(1),
});

export const PlanOutputSchema = z.object({
  week_1: z.array(PlanTaskSchema).min(1),
  week_2: z.array(PlanTaskSchema).min(1),
  week_3: z.array(PlanTaskSchema).min(1),
  week_4: z.array(PlanTaskSchema).min(1),
});

export type PlanOutput = z.infer<typeof PlanOutputSchema>;
