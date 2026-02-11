import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

type TaskInsertInput = {
  startupId: string;
  title: string;
  weekNumber: number;
  expectedOutcome: string;
  validationSignal: string;
  sortOrder?: number;
};

type ReflectionInsertInput = {
  taskId: string;
  startupId: string;
  reflectionText: string;
  validationImpact: "Positive" | "Neutral" | "Negative";
  scoreAdjustmentRecommendation: number;
  reasoning: string;
};

const taskSelection =
  "id,startup_id,title,week_number,expected_outcome,validation_signal,status,sort_order,created_at,updated_at";

type TaskRow = Database["public"]["Tables"]["tasks"]["Row"];
type ReflectionRow = Database["public"]["Tables"]["reflections"]["Row"];

export const listTasksByStartup = async (
  supabase: SupabaseClient,
  startupId: string,
) : Promise<TaskRow[]> => {
  const { data, error } = await supabase
    .from("tasks")
    .select(taskSelection)
    .eq("startup_id", startupId)
    .order("week_number", { ascending: true })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to list tasks: ${error.message}`);
  }

  return (data ?? []) as TaskRow[];
};

export const createTask = async (
  supabase: SupabaseClient,
  input: TaskInsertInput,
) : Promise<TaskRow> => {
  const { data, error } = await supabase
    .from("tasks")
    .insert({
      startup_id: input.startupId,
      title: input.title,
      week_number: input.weekNumber,
      expected_outcome: input.expectedOutcome,
      validation_signal: input.validationSignal,
      sort_order: input.sortOrder ?? 0,
    })
    .select(taskSelection)
    .single();

  if (error || !data) {
    throw new Error(`Failed to create task: ${error?.message ?? "unknown error"}`);
  }

  return data as TaskRow;
};

export const createTasksBatch = async (
  supabase: SupabaseClient,
  tasks: TaskInsertInput[],
) : Promise<TaskRow[]> => {
  if (tasks.length === 0) {
    return [];
  }

  const rows = tasks.map((task) => ({
    startup_id: task.startupId,
    title: task.title,
    week_number: task.weekNumber,
    expected_outcome: task.expectedOutcome,
    validation_signal: task.validationSignal,
    sort_order: task.sortOrder ?? 0,
  }));

  const { data, error } = await supabase
    .from("tasks")
    .insert(rows)
    .select(taskSelection);

  if (error) {
    throw new Error(`Failed to create task batch: ${error.message}`);
  }

  return (data ?? []) as TaskRow[];
};

export const getTaskById = async (
  supabase: SupabaseClient,
  taskId: string,
) : Promise<TaskRow> => {
  const { data, error } = await supabase
    .from("tasks")
    .select(taskSelection)
    .eq("id", taskId)
    .single();

  if (error || !data) {
    throw new Error(`Task not found: ${error?.message ?? "unknown error"}`);
  }

  return data as TaskRow;
};

export const updateTaskStatus = async (
  supabase: SupabaseClient,
  taskId: string,
  status: "todo" | "in_progress" | "done",
) : Promise<TaskRow> => {
  const { data, error } = await supabase
    .from("tasks")
    .update({ status })
    .eq("id", taskId)
    .select(taskSelection)
    .single();

  if (error || !data) {
    throw new Error(`Failed to update task status: ${error?.message ?? "unknown error"}`);
  }

  return data as TaskRow;
};

export const createReflection = async (
  supabase: SupabaseClient,
  input: ReflectionInsertInput,
) : Promise<ReflectionRow> => {
  const { data, error } = await supabase
    .from("reflections")
    .insert({
      task_id: input.taskId,
      startup_id: input.startupId,
      reflection_text: input.reflectionText,
      validation_impact: input.validationImpact,
      score_adjustment_recommendation: input.scoreAdjustmentRecommendation,
      reasoning: input.reasoning,
    })
    .select(
      "id,task_id,startup_id,reflection_text,validation_impact,score_adjustment_recommendation,reasoning,created_at",
    )
    .single();

  if (error || !data) {
    throw new Error(`Failed to create reflection: ${error?.message ?? "unknown error"}`);
  }

  return data as ReflectionRow;
};
