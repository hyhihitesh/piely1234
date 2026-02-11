import type { StructureOutput } from "@/services/structure/schema";

export type StructureApiResponse = {
  ok: boolean;
  error?: string;
  details?: unknown;
  idea?: string;
  structure?: StructureOutput;
  persistence?:
    | { persisted: true; startupId: string }
    | { persisted: false; reason: "missing_service_role" };
  generation?: {
    provider: "openai" | "fallback";
    retries: number;
    usage: { inputTokens: number; outputTokens: number } | null;
  };
};

export type ScoreApiResponse = {
  ok: boolean;
  error?: string;
  details?: unknown;
  startupId?: string;
  sectionKey?: string;
  pillarScore?: number;
  totalScore?: number;
  breakdown?: Record<string, number>;
  generation?: {
    provider: "openai" | "fallback";
    retries: number;
    usage: { inputTokens: number; outputTokens: number } | null;
  };
};

export type PlanTask = {
  task: string;
  expected_outcome: string;
  validation_signal: string;
};

export type PlanOutput = {
  week_1: PlanTask[];
  week_2: PlanTask[];
  week_3: PlanTask[];
  week_4: PlanTask[];
};

export type GeneratePlanApiResponse = {
  ok: boolean;
  error?: string;
  details?: unknown;
  startupId?: string;
  plan?: PlanOutput;
  generation?: {
    provider: "openai" | "fallback";
    retries: number;
    usage: { inputTokens: number; outputTokens: number } | null;
  };
};

export type TaskStatus = "todo" | "in_progress" | "done";

export type TaskRecord = {
  id: string;
  startup_id: string;
  title: string;
  week_number: number;
  expected_outcome: string;
  validation_signal: string;
  status: TaskStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type TasksApiResponse = {
  ok: boolean;
  error?: string;
  details?: unknown;
  tasks?: TaskRecord[];
  task?: TaskRecord;
};

export type ReflectionApiResponse = {
  ok: boolean;
  error?: string;
  details?: unknown;
  reflection?: {
    taskId: string;
    startupId: string;
    validationImpact: "Positive" | "Neutral" | "Negative";
    scoreAdjustmentRecommendation: number;
    reasoning: string;
  };
  scoreUpdate?: {
    totalScore: number;
    breakdown: Record<string, number>;
  };
};
