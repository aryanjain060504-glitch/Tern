"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorBanner, LoadingState } from "@/components/StatusViews";
import { apiClient, ApiError, BriefCreateInput, safeHref } from "@/lib/api";

export default function BriefsPage() {
  const qc = useQueryClient();
  const [urlsText, setUrlsText] = useState("");
  const [runTime, setRunTime] = useState("08:30");
  const [timezone, setTimezone] = useState("UTC");

  const briefsQuery = useQuery({
    queryKey: ["briefs"],
    queryFn: apiClient.listBriefs,
  });

  const createBrief = useMutation({
    mutationFn: (body: BriefCreateInput) => apiClient.createBrief(body),
    onSuccess: () => {
      setUrlsText("");
      qc.invalidateQueries({ queryKey: ["briefs"] });
    },
  });

  const deleteBrief = useMutation({
    mutationFn: (id: string) => apiClient.deleteBrief(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["briefs"] }),
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const urls = urlsText
      .split(/\r?\n/)
      .map((u) => u.trim())
      .filter(Boolean);
    createBrief.mutate({ urls, run_time: runTime.trim(), timezone: timezone.trim() });
  }

  return (
    <DashboardShell>
      <div className="space-y-8">
        <h1 className="text-2xl font-semibold">Daily Briefs</h1>

        <form onSubmit={onSubmit} className="space-y-4 rounded border border-line bg-surface p-4">
          <h2 className="text-base font-medium">Create a daily brief (max 5, up to 10 URLs)</h2>
          <div>
            <label htmlFor="brief-urls" className="block text-sm">
              Source URLs (one per line)
            </label>
            <textarea
              id="brief-urls"
              rows={4}
              required
              placeholder={"https://example.com/news\nhttps://example.com/changelog"}
              value={urlsText}
              onChange={(e) => setUrlsText(e.target.value)}
              className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="brief-time" className="block text-sm">
                Run time (24h HH:MM)
              </label>
              <input
                id="brief-time"
                type="text"
                required
                pattern="^(?:[01]\d|2[0-3]):[0-5]\d$"
                value={runTime}
                onChange={(e) => setRunTime(e.target.value)}
                className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="brief-tz" className="block text-sm">
                Timezone (IANA, e.g. UTC or Asia/Kolkata)
              </label>
              <input
                id="brief-tz"
                type="text"
                required
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
              />
            </div>
          </div>

          {createBrief.error && (
            <ErrorBanner
              message={
                createBrief.error instanceof ApiError
                  ? createBrief.error.message
                  : "Unable to create brief."
              }
            />
          )}

          <button
            type="submit"
            disabled={createBrief.isPending}
            className="rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg disabled:opacity-50"
          >
            {createBrief.isPending ? "Creating..." : "Create Brief"}
          </button>
        </form>

        <section aria-labelledby="briefs-list-heading" className="space-y-3">
          <h2 id="briefs-list-heading" className="text-lg font-semibold">
            Your briefs
          </h2>
          {briefsQuery.isLoading ? (
            <LoadingState label="Loading briefs..." />
          ) : briefsQuery.error ? (
            <ErrorBanner
              message={
                briefsQuery.error instanceof ApiError
                  ? briefsQuery.error.message
                  : "Unable to load briefs."
              }
            />
          ) : !briefsQuery.data?.length ? (
            <EmptyState message="No daily briefs configured yet." />
          ) : (
            <ul className="space-y-3">
              {briefsQuery.data.map((b) => (
                <li key={b.id} className="rounded border border-line bg-surface p-4 text-sm space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium">
                      Runs at {b.run_time} ({b.timezone})
                    </span>
                    <span className="text-xs text-muted">
                      Next run: {new Date(b.next_run_at).toLocaleString()}
                    </span>
                  </div>
                  <ul className="list-disc pl-5 text-xs text-muted">
                    {b.urls.map((u) => (
                      <li key={u}>
                        {safeHref(u) ? (
                          <a href={safeHref(u)!} target="_blank" rel="noopener noreferrer" className="underline">
                            {u}
                          </a>
                        ) : (
                          <span>{u}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                  <div className="rounded border border-line bg-bg p-3 text-xs">
                    <p className="font-medium text-fg">Last summary</p>
                    <p className="mt-1 whitespace-pre-wrap text-muted">
                      {b.last_summary || "No summary generated yet."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBrief.mutate(b.id)}
                    className="rounded border border-danger/40 bg-danger-bg px-3 py-1 text-xs text-danger"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
