"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueries } from "@tanstack/react-query";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorBanner } from "@/components/StatusViews";
import {
  addSavedTaskId,
  apiClient,
  ApiError,
  getSavedTaskIds,
  Task,
} from "@/lib/api";

export default function TasksPage() {
  const router = useRouter();
  const [goal, setGoal] = useState("");
  const [lookupId, setLookupId] = useState("");
  const [taskIds, setTaskIds] = useState<string[]>(() => getSavedTaskIds());

  const createTask = useMutation({
    mutationFn: (text: string) => apiClient.createTask(text),
    onSuccess: (task) => {
      addSavedTaskId(task.id);
      setTaskIds(getSavedTaskIds());
      setGoal("");
      router.push(`/dashboard/tasks/${task.id}`);
    },
  });

  const taskQueries = useQueries({
    queries: taskIds.map((id) => ({
      queryKey: ["task", id],
      queryFn: () => apiClient.getTask(id),
    })),
  });

  const tasks: Task[] = taskQueries
    .map((q) => q.data)
    .filter((t): t is Task => Boolean(t));

  return (
    <DashboardShell>
      <div className="space-y-8">
        <h1 className="text-2xl font-semibold">Tasks</h1>

        <div className="grid gap-6 md:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (goal.trim()) createTask.mutate(goal.trim());
            }}
            className="space-y-3 rounded border border-line bg-surface p-4"
          >
            <h2 className="text-base font-medium">Create a task (max 20/day)</h2>
            <div>
              <label htmlFor="task-goal" className="block text-sm">
                Goal
              </label>
              <textarea
                id="task-goal"
                rows={3}
                required
                maxLength={2000}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
              />
            </div>
            {createTask.error && (
              <ErrorBanner
                message={
                  createTask.error instanceof ApiError
                    ? createTask.error.message
                    : "Unable to create task."
                }
              />
            )}
            <button
              type="submit"
              disabled={createTask.isPending}
              className="rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg disabled:opacity-50"
            >
              {createTask.isPending ? "Creating..." : "Create Task"}
            </button>
          </form>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const id = lookupId.trim();
              if (id) {
                addSavedTaskId(id);
                router.push(`/dashboard/tasks/${encodeURIComponent(id)}`);
              }
            }}
            className="space-y-3 rounded border border-line bg-surface p-4"
          >
            <h2 className="text-base font-medium">Open task by ID</h2>
            <div>
              <label htmlFor="lookup-task-id" className="block text-sm">
                Task ID
              </label>
              <input
                id="lookup-task-id"
                type="text"
                required
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded border border-line bg-bg px-4 py-2 text-sm font-medium hover:bg-surface"
            >
              View Task
            </button>
          </form>
        </div>

        <section aria-labelledby="session-tasks-heading" className="space-y-3">
          <h2 id="session-tasks-heading" className="text-lg font-semibold">
            Tasks in this session
          </h2>
          {tasks.length === 0 ? (
            <EmptyState message="No tasks created or opened in this session yet." />
          ) : (
            <ul className="space-y-2">
              {tasks.map((t) => (
                <li key={t.id} className="rounded border border-line bg-surface p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/dashboard/tasks/${t.id}`} className="font-medium hover:underline">
                      {t.goal}
                    </Link>
                    <span className="rounded border border-line bg-bg px-2 py-0.5 text-xs">
                      {t.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    ID: {t.id} · {new Date(t.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
