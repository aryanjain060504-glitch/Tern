"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { DashboardShell } from "@/components/DashboardShell";
import { ScreenshotViewer } from "@/components/ScreenshotViewer";
import { EmptyState, ErrorBanner, LoadingState } from "@/components/StatusViews";
import { ActionItem, apiClient, ApiError } from "@/lib/api";

export default function ApprovalsPage() {
  const qc = useQueryClient();
  const [handled, setHandled] = useState<ActionItem[]>([]);
  const [dialog, setDialog] = useState<{ action: ActionItem; decision: "approve" | "reject" } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const actionsQuery = useQuery({
    queryKey: ["actions"],
    queryFn: apiClient.listActions,
  });

  const decideMutation = useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: "approve" | "reject" }) =>
      decision === "approve" ? apiClient.approveAction(id) : apiClient.rejectAction(id),
    onSuccess: (updated) => {
      setHandled((prev) => [updated, ...prev.filter((x) => x.id !== updated.id)]);
      setDialog(null);
      setActionError(null);
      qc.invalidateQueries({ queryKey: ["actions"] });
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : "Action failed.");
      setDialog(null);
      qc.invalidateQueries({ queryKey: ["actions"] });
    },
  });

  return (
    <DashboardShell>
      <div className="space-y-8">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">Approvals</h1>
          <button
            type="button"
            onClick={() => actionsQuery.refetch()}
            className="rounded border border-line bg-bg px-3 py-1.5 text-sm hover:bg-surface"
          >
            Refresh
          </button>
        </div>

        {actionError && <ErrorBanner message={actionError} />}

        <section aria-labelledby="pending-actions-heading" className="space-y-3">
          <h2 id="pending-actions-heading" className="text-lg font-semibold">
            Pending actions
          </h2>
          {actionsQuery.isLoading ? (
            <LoadingState label="Loading pending actions..." />
          ) : actionsQuery.error ? (
            <ErrorBanner
              message={
                actionsQuery.error instanceof ApiError
                  ? actionsQuery.error.message
                  : "Unable to load actions."
              }
            />
          ) : !actionsQuery.data?.length ? (
            <EmptyState message="No pending actions right now." />
          ) : (
            <ul className="space-y-4">
              {actionsQuery.data.map((a) => {
                const expired = new Date(a.expires_at).getTime() <= Date.now();
                return (
                  <li key={a.id} className="rounded border border-line bg-surface p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium">{a.summary}</span>
                      <span className="rounded border border-line bg-bg px-2 py-0.5 text-xs">
                        {expired ? "expired" : a.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted">
                      Type: {a.type} · Expires: {new Date(a.expires_at).toLocaleString()}
                    </p>
                    <ScreenshotViewer path={a.screenshot_path} alt={`Screenshot for ${a.summary}`} />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={expired}
                        onClick={() => setDialog({ action: a, decision: "approve" })}
                        className="rounded bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={expired}
                        onClick={() => setDialog({ action: a, decision: "reject" })}
                        className="rounded border border-danger/40 bg-danger-bg px-3 py-1.5 text-sm font-medium text-danger disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {handled.length > 0 && (
          <section aria-labelledby="handled-actions-heading" className="space-y-3">
            <h2 id="handled-actions-heading" className="text-lg font-semibold">
              Handled in this session
            </h2>
            <ul className="space-y-2">
              {handled.map((a) => (
                <li key={a.id} className="rounded border border-line bg-surface p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span>{a.summary}</span>
                    <span className="rounded border border-line bg-bg px-2 py-0.5 text-xs">
                      {a.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(dialog)}
        title={dialog?.decision === "approve" ? "Confirm approval" : "Confirm rejection"}
        description={
          dialog
            ? `Are you sure you want to ${dialog.decision} "${dialog.action.summary}"?`
            : ""
        }
        confirmLabel={dialog?.decision === "approve" ? "Yes, approve" : "Yes, reject"}
        confirmTone={dialog?.decision === "reject" ? "danger" : "default"}
        busy={decideMutation.isPending}
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          if (dialog) {
            decideMutation.mutate({ id: dialog.action.id, decision: dialog.decision });
          }
        }}
      />
    </DashboardShell>
  );
}
