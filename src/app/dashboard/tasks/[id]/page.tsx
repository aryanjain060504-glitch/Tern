"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorBanner, LoadingState } from "@/components/StatusViews";
import { addSavedTaskId, apiClient, ApiError } from "@/lib/api";

const ACTIVE_STATUSES = new Set(["pending", "running", "paused_for_approval"]);

function displayStatus(status: string): string {
  if (status === "paused_for_approval") return "waiting for approval";
  return status;
}

export default function TaskDetailPage() {
  const params = useParams<{ id: string }>();
  const taskId = params?.id || "";

  useEffect(() => {
    if (taskId) addSavedTaskId(taskId);
  }, [taskId]);

  const taskQuery = useQuery({
    queryKey: ["task", taskId],
    queryFn: () => apiClient.getTask(taskId),
    enabled: Boolean(taskId),
    refetchInterval: (query) => {
      const st = query.state.data?.status;
      return !st || ACTIVE_STATUSES.has(st) ? 3000 : false;
    },
  });

  const task = taskQuery.data;
  const isPolling = Boolean(task && ACTIVE_STATUSES.has(task.status));

  return (
    <DashboardShell>
      <div className="space-y-6">
        <Link href="/dashboard/tasks" className="text-sm text-muted hover:text-fg">
          ← Back to Tasks
        </Link>

        {taskQuery.isLoading ? (
          <LoadingState label="Loading task..." />
        ) : taskQuery.error ? (
          <ErrorBanner
            message={
              taskQuery.error instanceof ApiError
                ? taskQuery.error.message
                : "Unable to load task."
            }
          />
        ) : task ? (
          <>
            <section className="rounded border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-xl font-semibold">{task.goal}</h1>
                <span className="rounded border border-line bg-bg px-3 py-1 text-xs font-medium">
                  {displayStatus(task.status)}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted">
                Task ID: {task.id} · Created: {new Date(task.created_at).toLocaleString()}
                {isPolling ? " · Refreshing every 3s" : ""}
              </p>
              {task.status === "paused_for_approval" && (
                <div className="mt-3">
                  <Link
                    href="/dashboard/approvals"
                    className="inline-block rounded bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg"
                  >
                    Review pending approval
                  </Link>
                </div>
              )}
            </section>

            <section aria-labelledby="steps-heading" className="space-y-3">
              <h2 id="steps-heading" className="text-lg font-semibold">
                Steps timeline
              </h2>
              <EmptyState message="No step log endpoint is exposed on the current backend yet. Pending form screenshots appear on the Approvals page." />
            </section>
          </>
        ) : null}
      </div>
    </DashboardShell>
  );
}
