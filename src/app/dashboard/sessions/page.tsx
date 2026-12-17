"use client";

import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorBanner, LoadingState } from "@/components/StatusViews";
import { apiClient, ApiError } from "@/lib/api";

export default function SessionsPage() {
  const qc = useQueryClient();

  const sessionsQuery = useQuery({
    queryKey: ["sessions"],
    queryFn: apiClient.listSessions,
  });

  const deleteSession = useMutation({
    mutationFn: (id: string) => apiClient.deleteSession(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sessions"] }),
  });

  return (
    <DashboardShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Saved sessions</h1>

        <p className="rounded border border-line bg-surface p-4 text-sm text-muted">
          Starting a new login session opens a visible browser window, so it only works when the
          app runs on your own computer (not on a cloud server). Cookie values are encrypted and
          never shown here.
        </p>

        {sessionsQuery.isLoading ? (
          <LoadingState label="Loading saved sessions..." />
        ) : sessionsQuery.error ? (
          <ErrorBanner
            message={
              sessionsQuery.error instanceof ApiError
                ? sessionsQuery.error.message
                : "Unable to load saved sessions."
            }
          />
        ) : !sessionsQuery.data?.length ? (
          <EmptyState message="No saved login sessions." />
        ) : (
          <ul className="space-y-3">
            {sessionsQuery.data.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded border border-line bg-surface p-4 text-sm">
                <div>
                  <p className="font-medium">{s.domain}</p>
                  <p className="text-xs text-muted">
                    Expires: {new Date(s.expires_at).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={deleteSession.isPending}
                  onClick={() => deleteSession.mutate(s.id)}
                  className="rounded border border-danger/40 bg-danger-bg px-3 py-1.5 text-xs text-danger disabled:opacity-50"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </DashboardShell>
  );
}
