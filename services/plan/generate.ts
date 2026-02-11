import OpenAI from "openai";

import { env, hasOpenAI } from "@/lib/env";
import { PlanOutputSchema, type PlanOutput } from "@/services/plan/schema";

const PLAN_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["week_1", "week_2", "week_3", "week_4"],
  properties: {
    week_1: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["task", "expected_outcome", "validation_signal"],
        properties: {
          task: { type: "string" },
          expected_outcome: { type: "string" },
          validation_signal: { type: "string" },
        },
      },
    },
    week_2: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["task", "expected_outcome", "validation_signal"],
        properties: {
          task: { type: "string" },
          expected_outcome: { type: "string" },
          validation_signal: { type: "string" },
        },
      },
    },
    week_3: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["task", "expected_outcome", "validation_signal"],
        properties: {
          task: { type: "string" },
          expected_outcome: { type: "string" },
          validation_signal: { type: "string" },
        },
      },
    },
    week_4: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["task", "expected_outcome", "validation_signal"],
        properties: {
          task: { type: "string" },
          expected_outcome: { type: "string" },
          validation_signal: { type: "string" },
        },
      },
    },
  },
} as const;

const SYSTEM_PROMPT =
  "Generate a realistic 30-day startup validation plan. Return only JSON using the schema.";

const openaiClient = hasOpenAI
  ? new OpenAI({
      apiKey: env.openaiApiKey,
    })
  : null;

type GenerationMeta = {
  provider: "openai" | "fallback";
  retries: number;
  usage: {
    inputTokens: number;
    outputTokens: number;
  } | null;
};

export type PlanGenerationResult = {
  data: PlanOutput;
  meta: GenerationMeta;
};

const parsePlanOutput = (rawText: string): PlanOutput | null => {
  try {
    const parsed = JSON.parse(rawText);
    const validated = PlanOutputSchema.safeParse(parsed);
    if (!validated.success) {
      return null;
    }
    return validated.data;
  } catch {
    return null;
  }
};

const fallbackPlan = (): PlanOutput => ({
  week_1: [
    {
      task: "Run 5 customer interviews around the core pain",
      expected_outcome: "Evidence that problem is frequent and expensive",
      validation_signal: "At least 3 users report the same pain pattern",
    },
  ],
  week_2: [
    {
      task: "Build and share a clickable prototype with 5 target users",
      expected_outcome: "Usability and desirability insights",
      validation_signal: "At least 2 users request follow-up access",
    },
  ],
  week_3: [
    {
      task: "Test one pricing hypothesis with a landing page",
      expected_outcome: "Early willingness-to-pay evidence",
      validation_signal: "At least 5% conversion to waitlist or pre-order intent",
    },
  ],
  week_4: [
    {
      task: "Summarize findings and define next validation sprint",
      expected_outcome: "Decision-ready roadmap and assumptions log",
      validation_signal: "Top 3 assumptions marked validated/invalidated",
    },
  ],
});

export const generatePlan = async (
  structure: unknown,
  breakdown: Record<string, number>,
): Promise<PlanGenerationResult> => {
  if (!openaiClient) {
    return {
      data: fallbackPlan(),
      meta: { provider: "fallback", retries: 0, usage: null },
    };
  }

  const maxAttempts = 3;
  let attempts = 0;
  let lastUsage: GenerationMeta["usage"] = null;

  while (attempts < maxAttempts) {
    attempts += 1;

    const response = await openaiClient.responses.create({
      model: env.openaiModel,
      input: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Startup structure:\n${JSON.stringify(structure)}\n\nCurrent score breakdown:\n${JSON.stringify(
            breakdown,
          )}\n\nGenerate atomic tasks that can be completed in 1-3 days each.`,
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "startup_plan_30_day",
          strict: true,
          schema: PLAN_JSON_SCHEMA,
        },
      },
    });

    lastUsage = {
      inputTokens: response.usage?.input_tokens ?? 0,
      outputTokens: response.usage?.output_tokens ?? 0,
    };

    const parsed = parsePlanOutput(response.output_text ?? "");
    if (parsed) {
      return {
        data: parsed,
        meta: { provider: "openai", retries: attempts - 1, usage: lastUsage },
      };
    }
  }

  return {
    data: fallbackPlan(),
    meta: { provider: "fallback", retries: maxAttempts, usage: lastUsage },
  };
};
