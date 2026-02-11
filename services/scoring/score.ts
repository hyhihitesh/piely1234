import OpenAI from "openai";

import { env, hasOpenAI } from "@/lib/env";
import {
  ScoreOutputSchema,
  type ScoreOutput,
} from "@/services/scoring/schema";

const SCORE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["score", "justification", "key_gaps"],
  properties: {
    score: { type: "integer", minimum: 1, maximum: 5 },
    justification: { type: "string" },
    key_gaps: { type: "array", items: { type: "string" } },
  },
} as const;

const SYSTEM_PROMPT =
  "Evaluate the startup section using the 1-5 clarity scale. Return only JSON.";

const openaiClient = hasOpenAI
  ? new OpenAI({ apiKey: env.openaiApiKey })
  : null;

export type ScoreGenerationResult = {
  data: ScoreOutput;
  meta: {
    provider: "openai" | "fallback";
    retries: number;
    usage: { inputTokens: number; outputTokens: number } | null;
  };
};

const fallbackScore = (): ScoreOutput => ({
  score: 3,
  justification: "Fallback score applied because AI is unavailable.",
  key_gaps: ["AI scoring unavailable; manual review required."],
});

const parseScoreOutput = (rawText: string): ScoreOutput | null => {
  try {
    const parsed = JSON.parse(rawText);
    const validated = ScoreOutputSchema.safeParse(parsed);
    if (!validated.success) {
      return null;
    }
    return validated.data;
  } catch {
    return null;
  }
};

export const scoreSection = async (
  sectionKey: string,
  content: unknown,
): Promise<ScoreGenerationResult> => {
  if (!openaiClient) {
    return {
      data: fallbackScore(),
      meta: { provider: "fallback", retries: 0, usage: null },
    };
  }

  const maxAttempts = 3;
  let attempts = 0;
  let lastUsage: ScoreGenerationResult["meta"]["usage"] = null;

  while (attempts < maxAttempts) {
    attempts += 1;
    const response = await openaiClient.responses.create({
      model: env.openaiModel,
      input: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Section key: ${sectionKey}\nContent: ${JSON.stringify(content)}\n\nScoring criteria:\n1=vague, 2=partial, 3=moderate, 4=specific, 5=precise and evidence-backed.`,
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "section_score",
          strict: true,
          schema: SCORE_JSON_SCHEMA,
        },
      },
    });

    lastUsage = {
      inputTokens: response.usage?.input_tokens ?? 0,
      outputTokens: response.usage?.output_tokens ?? 0,
    };

    const contentText = response.output_text ?? "";
    const scored = parseScoreOutput(contentText);
    if (scored) {
      return {
        data: scored,
        meta: { provider: "openai", retries: attempts - 1, usage: lastUsage },
      };
    }
  }

  return {
    data: fallbackScore(),
    meta: { provider: "fallback", retries: maxAttempts, usage: lastUsage },
  };
};
