"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorBanner, LoadingState } from "@/components/StatusViews";
import {
  addSavedTaskId,
  apiClient,
  ApiError,
  getSavedTaskIds,
  Task,
} from "@/lib/api";

const ACTIVE_STATUSES = new Set(["pending", "running", "paused_for_approval"]);

export default function DashboardHomePage() {
  const qc = useQueryClient();
  const [goal, setGoal] = useState("");
  const [taskIds, setTaskIds] = useState<string[]>(() => getSavedTaskIds());

  const actionsQuery = useQuery({
    queryKey: ["actions"],
    queryFn: apiClient.listActions,
  });

  const taskQueries = useQueries({
    queries: taskIds.slice(0, 10).map((id) => ({
      queryKey: ["task", id],
      queryFn: () => apiClient.getTask(id),
    })),
  });

  const createTask = useMutation({
    mutationFn: (text: string) => apiClient.createTask(text),
    onSuccess: (task) => {
      addSavedTaskId(task.id);
      setTaskIds(getSavedTaskIds());
      setGoal("");
      qc.setQueryData(["task", task.id], task);
    },
  });

  const tasks: Task[] = taskQueries
    .map((q) => q.data)
    .filter((t): t is Task => Boolean(t));
  const runningTasks = tasks.filter((t) => ACTIVE_STATUSES.has(t.status));
  const recentTasks = tasks.filter((t) => !ACTIVE_STATUSES.has(t.status));

  return (
    <DashboardShell>
      <div className="space-y-8">
        <section aria-labelledby="new-task-heading" className="rounded border border-line bg-surface p-5">
          <h1 id="new-task-heading" className="text-xl font-semibold">
            What should I do?
          </h1>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (goal.trim()) createTask.mutate(goal.trim());
            }}
            className="mt-3 space-y-3"
          >
            <label htmlFor="home-goal" className="sr-only">
              Task goal
            </label>
            <textarea
              id="home-goal"
              rows={3}
              required
              maxLength={2000}
              placeholder="Describe a goal in plain text..."
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full rounded border border-line bg-bg px-3 py-2 text-sm"
            />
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
              {createTask.isPending ? "Creating..." : "Start Task"}
            </button>
          </form>
        </section>

        <section aria-labelledby="running-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="running-heading" className="text-lg font-semibold">
              Running now
            </h2>
            <Link href="/dashboard/tasks" className="text-sm text-muted hover:text-fg">
              All tasks
            </Link>
          </div>
          {runningTasks.length === 0 ? (
            <EmptyState message="No active tasks in this session." />
          ) : (
            <ul className="space-y-2">
              {runningTasks.map((t) => (
                <li key={t.id} className="rounded border border-line bg-surface p-3 text-sm">
                  <Link href={`/dashboard/tasks/${t.id}`} className="font-medium hover:underline">
                    {t.goal}
                  </Link>
                  <p className="mt-1 text-xs text-muted">
                    Status: {t.status} · {new Date(t.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="approval-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 id="approval-heading" className="text-lg font-semibold">
              Needs your approval
            </h2>
            <Link href="/dashboard/approvals" className="text-sm text-muted hover:text-fg">
              Open Approvals
            </Link>
          </div>
          {actionsQuery.isLoading ? (
            <LoadingState label="Loading pending approvals..." />
          ) : actionsQuery.error ? (
            <ErrorBanner
              message={
                actionsQuery.error instanceof ApiError
                  ? actionsQuery.error.message
                  : "Unable to load approvals."
              }
            />
          ) : !actionsQuery.data?.length ? (
            <EmptyState message="Nothing waiting for your approval." />
          ) : (
            <ul className="space-y-2">
              {actionsQuery.data.map((a) => (
                <li key={a.id} className="rounded border border-line bg-surface p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{a.summary}</span>
                    <Link
                      href="/dashboard/approvals"
                      className="rounded bg-accent px-2.5 py-1 text-xs text-accent-fg"
                    >
                      Review
                    </Link>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    Type: {a.type} · Expires: {new Date(a.expires_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="recent-heading" className="space-y-3">
          <h2 id="recent-heading" className="text-lg font-semibold">
            Recent activity
          </h2>
          {recentTasks.length === 0 ? (
            <EmptyState message="No completed or cancelled tasks in this session yet." />
          ) : (
            <ul className="space-y-2">
              {recentTasks.map((t) => (
                <li key={t.id} className="rounded border border-line bg-surface p-3 text-sm">
                  <Link href={`/dashboard/tasks/${t.id}`} className="font-medium hover:underline">
                    {t.goal}
                  </Link>
                  <p className="mt-1 text-xs text-muted">
                    Status: {t.status} · {new Date(t.created_at).toLocaleString()}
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
