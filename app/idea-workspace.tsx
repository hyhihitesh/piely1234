"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase/ssr-client";

import type { StructureOutput } from "@/services/structure/schema";
import type {
  GeneratePlanApiResponse,
  ReflectionApiResponse,
  ScoreApiResponse,
  StructureApiResponse,
  TaskRecord,
  TaskStatus,
  TasksApiResponse,
} from "@/types/structure";
import type { Session } from "@supabase/supabase-js";

const sectionOrder: Array<keyof StructureOutput> = [
  "problem",
  "icp",
  "solution",
  "market",
  "business_model",
  "differentiation",
  "risks",
];

const scoreSectionKeys = [
  "problem",
  "icp",
  "differentiation",
  "business_model",
  "risks",
] as const;

const prettyLabel = (value: string) =>
  value
    .split("_")
    .map((chunk) => `${chunk[0]?.toUpperCase() ?? ""}${chunk.slice(1)}`)
    .join(" ");

const stringifySection = (section: unknown) => JSON.stringify(section, null, 2);

const weekLabels: Record<number, string> = {
  1: "Week 1",
  2: "Week 2",
  3: "Week 3",
  4: "Week 4",
};

export function IdeaWorkspace() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [session, setSession] = useState<Session | null>(null);

  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<StructureApiResponse | null>(null);
  const [scoreState, setScoreState] = useState<ScoreApiResponse | null>(null);
  const [scoreLoading, setScoreLoading] = useState(false);

  const [planLoading, setPlanLoading] = useState(false);
  const [planGenerationMeta, setPlanGenerationMeta] = useState<{
    provider: "openai" | "fallback";
    retries: number;
    usage: { inputTokens: number; outputTokens: number } | null;
  } | null>(null);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [taskMutatingId, setTaskMutatingId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [activeWeek, setActiveWeek] = useState<1 | 2 | 3 | 4>(1);

  const [reflectionTask, setReflectionTask] = useState<TaskRecord | null>(null);
  const [reflectionText, setReflectionText] = useState("");
  const [reflectionSubmitting, setReflectionSubmitting] = useState(false);

  const supabaseClient = useMemo(() => createSupabaseBrowserClient(), []);

  useEffect(() => {
    let active = true;
    supabaseClient.auth
      .getSession()
      .then(({ data }) => {
        if (active) {
          setSession(data.session ?? null);
        }
      })
      .catch(() => undefined);

    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabaseClient]);

  const canSubmit = useMemo(() => idea.trim().length >= 20 && !loading, [idea, loading]);
  const startupId = result?.persistence?.persisted ? result.persistence.startupId : null;

  const tasksByWeek = useMemo(() => {
    return {
      1: tasks.filter((task) => task.week_number === 1),
      2: tasks.filter((task) => task.week_number === 2),
      3: tasks.filter((task) => task.week_number === 3),
      4: tasks.filter((task) => task.week_number === 4),
    };
  }, [tasks]);

  const signIn = async () => {
    setAuthLoading(true);
    setError("");
    const { error: signInError } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) {
      setError(signInError.message);
    }
    setAuthLoading(false);
  };

  const signUp = async () => {
    setAuthLoading(true);
    setError("");
    const { error: signUpError } = await supabaseClient.auth.signUp({
      email,
      password,
    });
    if (signUpError) {
      setError(signUpError.message);
    }
    setAuthLoading(false);
  };

  const signOut = async () => {
    setAuthLoading(true);
    setError("");
    const { error: signOutError } = await supabaseClient.auth.signOut();
    if (signOutError) {
      setError(signOutError.message);
    }
    setAuthLoading(false);
  };

  const fetchTasks = useCallback(async (startupIdValue: string) => {
    setTasksLoading(true);
    const response = await fetch(`/api/tasks?startupId=${startupIdValue}`, {
      method: "GET",
    });
    const payload = (await response.json()) as TasksApiResponse;
    if (!response.ok || !payload.ok) {
      setError(payload.error ?? "Failed to fetch tasks");
      setTasksLoading(false);
      return;
    }
    setTasks(payload.tasks ?? []);
    setTasksLoading(false);
  }, []);

  useEffect(() => {
    if (!startupId) {
      return;
    }
    void fetchTasks(startupId);
  }, [fetchTasks, startupId]);

  const submitIdea = async () => {
    if (!canSubmit) {
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setTasks([]);
    setPlanGenerationMeta(null);

    try {
      const response = await fetch("/api/structure", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idea }),
      });
      const payload = (await response.json()) as StructureApiResponse;
      if (!response.ok || !payload.ok) {
        setError(payload.error ?? "Failed to structure idea");
        return;
      }

      setResult(payload);
      setScoreState(null);
    } catch {
      setError("Request failed. Check server logs.");
    } finally {
      setLoading(false);
    }
  };

  const recalcScore = async () => {
    if (!startupId) {
      setError("Persisted startup is required before scoring.");
      return;
    }

    setScoreLoading(true);
    setError("");
    let latest: ScoreApiResponse | null = null;

    for (const sectionKey of scoreSectionKeys) {
      const response = await fetch("/api/score-section", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          startupId,
          sectionKey,
        }),
      });

      const payload = (await response.json()) as ScoreApiResponse;
      if (!response.ok || !payload.ok) {
        setError(payload.error ?? "Failed to score section");
        break;
      }
      latest = payload;
    }

    if (latest) {
      setScoreState(latest);
    }
    setScoreLoading(false);
  };

  const generatePlan = async () => {
    if (!startupId) {
      setError("Persisted startup is required before plan generation.");
      return;
    }

    setPlanLoading(true);
    setError("");
    const response = await fetch("/api/generate-plan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ startupId }),
    });

    const payload = (await response.json()) as GeneratePlanApiResponse;
    if (!response.ok || !payload.ok) {
      setError(payload.error ?? "Failed to generate plan");
      setPlanLoading(false);
      return;
    }

    setPlanGenerationMeta(payload.generation ?? null);
    await fetchTasks(startupId);
    setPlanLoading(false);
  };

  const patchTaskStatus = async (task: TaskRecord, nextStatus: TaskStatus) => {
    setTaskMutatingId(task.id);
    setError("");

    const response = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: nextStatus }),
    });

    const payload = (await response.json()) as TasksApiResponse & { needsReflection?: boolean };
    if (!response.ok || !payload.ok || !payload.task) {
      setError(payload.error ?? "Failed to update task");
      setTaskMutatingId(null);
      return;
    }

    setTasks((prev) => prev.map((item) => (item.id === payload.task?.id ? payload.task : item)));
    if (payload.needsReflection) {
      setReflectionTask(payload.task);
      setReflectionText("");
    }

    setTaskMutatingId(null);
  };

  const submitReflection = async () => {
    if (!startupId || !reflectionTask || reflectionText.trim().length < 10) {
      return;
    }

    setReflectionSubmitting(true);
    setError("");

    const response = await fetch("/api/reflections", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        taskId: reflectionTask.id,
        startupId,
        reflectionText,
      }),
    });

    const payload = (await response.json()) as ReflectionApiResponse;
    if (!response.ok || !payload.ok) {
      setError(payload.error ?? "Failed to save reflection");
      setReflectionSubmitting(false);
      return;
    }

    if (payload.scoreUpdate) {
      setScoreState((prev) => ({
        ok: true,
        startupId,
        totalScore: payload.scoreUpdate?.totalScore,
        breakdown: payload.scoreUpdate?.breakdown,
        sectionKey: prev?.sectionKey,
        pillarScore: prev?.pillarScore,
        generation: prev?.generation,
      }));
    }

    setReflectionTask(null);
    setReflectionText("");
    setReflectionSubmitting(false);
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-6 py-10">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-zinc-600">
          Piely Sprint 3
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">Start With Your Idea</h1>
        <p className="max-w-3xl text-sm text-zinc-600">
          Convert your idea into structure, score it, and run a 30-day validation plan.
        </p>
      </header>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-700">
          Authentication
        </h2>
        {!session ? (
          <div className="grid gap-3 md:grid-cols-2">
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              placeholder="Email"
            />
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              placeholder="Password"
            />
            <div className="flex gap-2 md:col-span-2">
              <button
                type="button"
                onClick={signIn}
                disabled={authLoading || !email || !password}
                className="inline-flex h-10 items-center rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white disabled:bg-zinc-400"
              >
                {authLoading ? "Working..." : "Sign In"}
              </button>
              <button
                type="button"
                onClick={signUp}
                disabled={authLoading || !email || !password}
                className="inline-flex h-10 items-center rounded-lg border border-zinc-300 px-4 text-sm font-medium text-zinc-800 disabled:opacity-50"
              >
                Sign Up
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3 text-sm">
            <p>Signed in as {session.user.email ?? session.user.id}</p>
            <button
              type="button"
              onClick={signOut}
              disabled={authLoading}
              className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium"
            >
              Sign Out
            </button>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <label className="mb-2 block text-sm font-medium text-zinc-700" htmlFor="idea-input">
          Idea Input
        </label>
        <textarea
          id="idea-input"
          value={idea}
          onChange={(event) => setIdea(event.target.value)}
          className="min-h-40 w-full resize-y rounded-xl border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm outline-none ring-zinc-300 transition focus:border-zinc-500 focus:ring-2"
          placeholder="Describe your startup idea, target users, and what outcome you want to create."
        />
        <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
          <span>Minimum 20 characters</span>
          <span>{idea.trim().length} chars</span>
        </div>
        {!session ? (
          <p className="mt-3 text-xs text-zinc-600">Sign in is required before generating.</p>
        ) : null}
        <button
          type="button"
          onClick={submitIdea}
          disabled={!canSubmit}
          className="mt-4 inline-flex h-11 items-center rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
        >
          {loading ? "Generating..." : "Generate Structure"}
        </button>
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      </section>

      {result?.structure ? (
        <section className="grid gap-4 md:grid-cols-2">
          {sectionOrder.map((sectionKey) => (
            <article key={sectionKey} className="rounded-2xl border border-zinc-200 bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-700">
                {prettyLabel(sectionKey)}
              </h2>
              <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 text-xs text-zinc-100">
                {stringifySection(result.structure?.[sectionKey])}
              </pre>
            </article>
          ))}
        </section>
      ) : null}

      {result ? (
        <section className="rounded-2xl border border-zinc-200 bg-white p-4">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-700">
            Execution Metadata
          </h3>
          <div className="grid gap-2 text-sm text-zinc-700 md:grid-cols-3">
            <p>Provider: {result.generation?.provider ?? "unknown"}</p>
            <p>Retries: {result.generation?.retries ?? 0}</p>
            <p>Persisted: {result.persistence?.persisted ? `yes (${result.persistence.startupId})` : "no"}</p>
          </div>
        </section>
      ) : null}

      {startupId ? (
        <section className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-700">Score Breakdown</h3>
              <p className="text-xs text-zinc-500">Pro-only in v1.1, visible for now.</p>
            </div>
            <button
              type="button"
              onClick={recalcScore}
              disabled={scoreLoading}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white disabled:bg-zinc-400"
            >
              {scoreLoading ? "Scoring..." : "Recalculate Score"}
            </button>
          </div>
          <div className="mt-4 grid gap-3 text-sm text-zinc-700 md:grid-cols-2">
            <div className="rounded-lg border border-zinc-200 p-3">
              <p className="text-xs uppercase text-zinc-500">Total Score</p>
              <p className="text-2xl font-semibold">{scoreState?.totalScore ?? 0}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 p-3">
              <p className="text-xs uppercase text-zinc-500">Latest Pillar</p>
              <p className="text-sm">
                {scoreState?.sectionKey ?? "n/a"} {"->"} {scoreState?.pillarScore ?? 0}
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-2 text-xs text-zinc-600 md:grid-cols-2">
            {Object.entries(scoreState?.breakdown ?? {}).map(([key, value]) => (
              <div key={key} className="rounded-md border border-zinc-200 px-3 py-2">
                <span className="font-medium">{key.replace(/_/g, " ")}</span>: {value}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {startupId ? (
        <section className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-700">30-Day Plan</h3>
              <p className="text-xs text-zinc-500">Generate tasks and track validation progress by week.</p>
            </div>
            <button
              type="button"
              onClick={generatePlan}
              disabled={planLoading}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white disabled:bg-zinc-400"
            >
              {planLoading ? "Generating..." : "Generate Plan"}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {[1, 2, 3, 4].map((week) => (
              <button
                key={week}
                type="button"
                onClick={() => setActiveWeek(week as 1 | 2 | 3 | 4)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  activeWeek === week
                    ? "bg-zinc-900 text-white"
                    : "border border-zinc-300 text-zinc-700"
                }`}
              >
                {weekLabels[week]}
              </button>
            ))}
          </div>

          {planGenerationMeta ? (
            <div className="mt-3 grid gap-2 text-xs text-zinc-600 md:grid-cols-3">
              <p>Provider: {planGenerationMeta.provider}</p>
              <p>Retries: {planGenerationMeta.retries}</p>
              <p>
                Tokens:{" "}
                {planGenerationMeta.usage
                  ? `${planGenerationMeta.usage.inputTokens}/${planGenerationMeta.usage.outputTokens}`
                  : "n/a"}
              </p>
            </div>
          ) : null}

          <div className="mt-4 space-y-3">
            {tasksLoading ? <p className="text-sm text-zinc-600">Loading tasks...</p> : null}
            {!tasksLoading && tasksByWeek[activeWeek].length === 0 ? (
              <p className="text-sm text-zinc-600">No tasks yet for this week.</p>
            ) : null}

            {tasksByWeek[activeWeek].map((task) => (
              <article key={task.id} className="rounded-lg border border-zinc-200 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-zinc-900">{task.title}</p>
                    <p className="text-xs text-zinc-600">Outcome: {task.expected_outcome}</p>
                    <p className="text-xs text-zinc-600">Signal: {task.validation_signal}</p>
                  </div>
                  <p className="rounded bg-zinc-100 px-2 py-1 text-[11px] uppercase tracking-wide text-zinc-700">
                    {task.status}
                  </p>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    disabled={taskMutatingId === task.id}
                    onClick={() => patchTaskStatus(task, "in_progress")}
                    className="rounded border border-zinc-300 px-2 py-1 text-xs"
                  >
                    Start
                  </button>
                  <button
                    type="button"
                    disabled={taskMutatingId === task.id}
                    onClick={() => patchTaskStatus(task, "done")}
                    className="rounded bg-zinc-900 px-2 py-1 text-xs text-white"
                  >
                    Done + Reflect
                  </button>
                  <button
                    type="button"
                    disabled={taskMutatingId === task.id}
                    onClick={() => patchTaskStatus(task, "todo")}
                    className="rounded border border-zinc-300 px-2 py-1 text-xs"
                  >
                    Reset
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {reflectionTask ? (
        <section className="rounded-2xl border border-zinc-300 bg-zinc-50 p-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-700">Reflection Required</h3>
          <p className="mt-2 text-sm text-zinc-700">Task: {reflectionTask.title}</p>
          <textarea
            value={reflectionText}
            onChange={(event) => setReflectionText(event.target.value)}
            className="mt-3 min-h-28 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
            placeholder="What did you validate, what changed, and what evidence did you collect?"
          />
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={submitReflection}
              disabled={reflectionSubmitting || reflectionText.trim().length < 10}
              className="rounded bg-zinc-900 px-4 py-2 text-xs font-semibold text-white disabled:bg-zinc-400"
            >
              {reflectionSubmitting ? "Saving..." : "Save Reflection"}
            </button>
            <button
              type="button"
              onClick={() => {
                setReflectionTask(null);
                setReflectionText("");
              }}
              className="rounded border border-zinc-300 px-4 py-2 text-xs font-semibold"
            >
              Skip for now
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
