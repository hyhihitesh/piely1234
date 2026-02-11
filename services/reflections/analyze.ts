import OpenAI from "openai";
import { z } from "zod";

import { env, hasOpenAI } from "@/lib/env";

const ReflectionAnalysisSchema = z.object({
  validation_impact: z.enum(["Positive", "Neutral", "Negative"]),
  reasoning: z.string().min(1),
  score_adjustment_recommendation: z.number().int().min(-2).max(2),
});

type ReflectionAnalysis = z.infer<typeof ReflectionAnalysisSchema>;

const ANALYSIS_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["validation_impact", "reasoning", "score_adjustment_recommendation"],
  properties: {
    validation_impact: {
      type: "string",
      enum: ["Positive", "Neutral", "Negative"],
    },
    reasoning: { type: "string" },
    score_adjustment_recommendation: {
      type: "integer",
      minimum: -2,
      maximum: 2,
    },
  },
} as const;

const SYSTEM_PROMPT =
  "Analyze founder reflection and decide if validation evidence strengthens or weakens the hypothesis. Return JSON only.";

const openaiClient = hasOpenAI
  ? new OpenAI({
      apiKey: env.openaiApiKey,
    })
  : null;

export type ReflectionAnalysisResult = {
  data: ReflectionAnalysis;
  meta: {
    provider: "openai" | "fallback";
    retries: number;
    usage: {
      inputTokens: number;
      outputTokens: number;
    } | null;
  };
};

const fallbackAnalysis = (): ReflectionAnalysis => ({
  validation_impact: "Neutral",
  reasoning: "Fallback analysis applied because AI is unavailable.",
  score_adjustment_recommendation: 0,
});

const parseAnalysis = (rawText: string): ReflectionAnalysis | null => {
  try {
    const parsed = JSON.parse(rawText);
    const validated = ReflectionAnalysisSchema.safeParse(parsed);
    if (!validated.success) {
      return null;
    }
    return validated.data;
  } catch {
    return null;
  }
};

export const analyzeReflection = async (
  reflectionText: string,
): Promise<ReflectionAnalysisResult> => {
  if (!openaiClient) {
    return {
      data: fallbackAnalysis(),
      meta: { provider: "fallback", retries: 0, usage: null },
    };
  }

  const maxAttempts = 3;
  let attempts = 0;
  let lastUsage: ReflectionAnalysisResult["meta"]["usage"] = null;

  while (attempts < maxAttempts) {
    attempts += 1;
    const response = await openaiClient.responses.create({
      model: env.openaiModel,
      input: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Reflection text:\n${reflectionText}`,
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "reflection_analysis",
          strict: true,
          schema: ANALYSIS_JSON_SCHEMA,
        },
      },
    });

    lastUsage = {
      inputTokens: response.usage?.input_tokens ?? 0,
      outputTokens: response.usage?.output_tokens ?? 0,
    };
    const parsed = parseAnalysis(response.output_text ?? "");
    if (parsed) {
      return {
        data: parsed,
        meta: {
          provider: "openai",
          retries: attempts - 1,
          usage: lastUsage,
        },
      };
    }
  }

  return {
    data: fallbackAnalysis(),
    meta: { provider: "fallback", retries: maxAttempts, usage: lastUsage },
  };
};
