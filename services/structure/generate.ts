import OpenAI from "openai";

import { env, hasOpenAI } from "@/lib/env";
import {
  StructureOutputSchema,
  type StructureOutput,
} from "@/services/structure/schema";

const STRUCTURE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "problem",
    "icp",
    "solution",
    "market",
    "business_model",
    "differentiation",
    "risks",
  ],
  properties: {
    problem: {
      type: "object",
      additionalProperties: false,
      required: [
        "statement",
        "pain_level",
        "current_alternatives",
        "evidence",
      ],
      properties: {
        statement: { type: "string" },
        pain_level: { type: "string", enum: ["Low", "Moderate", "High"] },
        current_alternatives: { type: "array", items: { type: "string" } },
        evidence: { type: "string" },
      },
    },
    icp: {
      type: "object",
      additionalProperties: false,
      required: [
        "segment",
        "demographics",
        "behavioral_traits",
        "urgency_trigger",
      ],
      properties: {
        segment: { type: "string" },
        demographics: { type: "string" },
        behavioral_traits: { type: "string" },
        urgency_trigger: { type: "string" },
      },
    },
    solution: {
      type: "object",
      additionalProperties: false,
      required: ["core_value", "unique_mechanism", "why_now"],
      properties: {
        core_value: { type: "string" },
        unique_mechanism: { type: "string" },
        why_now: { type: "string" },
      },
    },
    market: {
      type: "object",
      additionalProperties: false,
      required: ["category", "estimated_size", "trend_support"],
      properties: {
        category: { type: "string" },
        estimated_size: { type: "string" },
        trend_support: { type: "string" },
      },
    },
    business_model: {
      type: "object",
      additionalProperties: false,
      required: ["revenue_stream", "pricing_hypothesis", "cost_structure"],
      properties: {
        revenue_stream: { type: "string" },
        pricing_hypothesis: { type: "string" },
        cost_structure: { type: "string" },
      },
    },
    differentiation: {
      type: "object",
      additionalProperties: false,
      required: ["primary_competitor", "switching_reason", "defensibility"],
      properties: {
        primary_competitor: { type: "string" },
        switching_reason: { type: "string" },
        defensibility: { type: "string" },
      },
    },
    risks: { type: "array", items: { type: "string" } },
  },
} as const;

const SYSTEM_PROMPT =
  "You are a startup strategy consultant. Return only JSON using the provided schema. Keep all fields concrete and concise.";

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

export type StructureGenerationResult = {
  data: StructureOutput;
  meta: GenerationMeta;
};

const coerceTitle = (idea: string) => {
  const line = idea.split(/[.!?\n]/).find((value) => value.trim().length > 0) ?? idea;
  return line.trim().slice(0, 80);
};

const fallbackStructure = (idea: string): StructureOutput => {
  const summary = coerceTitle(idea);
  return {
    problem: {
      statement: `Target users struggle with ${summary.toLowerCase()}.`,
      pain_level: "Moderate",
      current_alternatives: [
        "Manual spreadsheets and notes",
        "General-purpose productivity tools",
      ],
      evidence: "Problem assumption inferred from founder input; external validation pending.",
    },
    icp: {
      segment: "Early-stage founders",
      demographics: "Solo founders or teams of 2-5, pre-seed to seed stage",
      behavioral_traits: "Moves fast, experiments weekly, and uses SaaS tools heavily",
      urgency_trigger: "Needs a structured plan to reduce execution ambiguity",
    },
    solution: {
      core_value: "Turn a startup idea into structured execution steps quickly",
      unique_mechanism: "Framework-driven decomposition into problem, ICP, model, and tasks",
      why_now: "AI lowers planning overhead while founders need faster iteration cycles",
    },
    market: {
      category: "Startup planning and validation software",
      estimated_size: "Large global founder tooling market; exact sizing pending",
      trend_support: "Increase in AI-assisted workflow adoption for founder operations",
    },
    business_model: {
      revenue_stream: "Subscription pricing across free and paid tiers",
      pricing_hypothesis: "Low-friction free tier with paid upgrade for deeper planning workflows",
      cost_structure: "Cloud hosting, AI token usage, and customer support",
    },
    differentiation: {
      primary_competitor: "Notion templates and generic startup canvases",
      switching_reason: "Automated structure + scoring + execution plan in one workflow",
      defensibility: "Compounding proprietary user workflows and validation outcomes over time",
    },
    risks: [
      "Low-quality input from users can reduce output quality",
      "AI cost can grow with frequent regeneration",
      "Need clear proof of real-world startup outcome improvement",
    ],
  };
};

const parseStructuredOutput = (rawText: string): StructureOutput | null => {
  try {
    const parsed = JSON.parse(rawText);
    const validated = StructureOutputSchema.safeParse(parsed);
    if (!validated.success) {
      return null;
    }
    return validated.data;
  } catch {
    return null;
  }
};

export const generateStructure = async (
  idea: string,
): Promise<StructureGenerationResult> => {
  if (!openaiClient) {
    return {
      data: fallbackStructure(idea),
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
        { role: "user", content: `Startup idea:\n${idea}` },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "startup_structure",
          strict: true,
          schema: STRUCTURE_JSON_SCHEMA,
        },
      },
    });

    lastUsage = {
      inputTokens: response.usage?.input_tokens ?? 0,
      outputTokens: response.usage?.output_tokens ?? 0,
    };

    const content = response.output_text ?? "";
    const structured = parseStructuredOutput(content);
    if (structured) {
      return {
        data: structured,
        meta: {
          provider: "openai",
          retries: attempts - 1,
          usage: lastUsage,
        },
      };
    }
  }

  return {
    data: fallbackStructure(idea),
    meta: {
      provider: "fallback",
      retries: maxAttempts,
      usage: lastUsage,
    },
  };
};
