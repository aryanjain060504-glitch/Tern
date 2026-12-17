"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorBanner, LoadingState } from "@/components/StatusViews";
import { apiClient, ApiError, safeHref, WatchCreateInput } from "@/lib/api";

export default function WatchesPage() {
  const qc = useQueryClient();
  const [url, setUrl] = useState("");
  const [targetType, setTargetType] = useState<"selector" | "instruction">("selector");
  const [checkTarget, setCheckTarget] = useState("");
  const [condition, setCondition] = useState<"price_below" | "text_changed" | "text_appears">("price_below");
  const [threshold, setThreshold] = useState("");
  const [matchText, setMatchText] = useState("");
  const [intervalMinutes, setIntervalMinutes] = useState("60");

  const watchesQuery = useQuery({
    queryKey: ["watches"],
    queryFn: apiClient.listWatches,
  });

  const createWatch = useMutation({
    mutationFn: (body: WatchCreateInput) => apiClient.createWatch(body),
    onSuccess: () => {
      setUrl("");
      setCheckTarget("");
      setThreshold("");
      setMatchText("");
      qc.invalidateQueries({ queryKey: ["watches"] });
    },
  });

  const pauseWatch = useMutation({
    mutationFn: (id: string) => apiClient.pauseWatch(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["watches"] }),
  });

  const deleteWatch = useMutation({
    mutationFn: (id: string) => apiClient.deleteWatch(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["watches"] }),
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: WatchCreateInput = {
      url: url.trim(),
      target_type: targetType,
      check_target: checkTarget.trim(),
      condition,
      interval_minutes: Math.max(60, Number(intervalMinutes) || 60),
    };
    if (condition === "price_below" && threshold !== "") {
      payload.threshold = Number(threshold);
    }
    if (condition === "text_appears" && matchText.trim()) {
      payload.match_text = matchText.trim();
    }
    createWatch.mutate(payload);
  }

  return (
    <DashboardShell>
      <div className="space-y-8">
        <h1 className="text-2xl font-semibold">Watches</h1>

        <form onSubmit={onSubmit} className="space-y-4 rounded border border-line bg-surface p-4">
          <h2 className="text-base font-medium">Create a watch (max 10, min 60 min)</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="watch-url" className="block text-sm">
                Page URL
              </label>
              <input
                id="watch-url"
                type="url"
                required
                placeholder="https://example.com/product"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="watch-interval" className="block text-sm">
                Check interval (minutes, min 60)
              </label>
              <input
                id="watch-interval"
                type="number"
                min={60}
                max={10080}
                required
                value={intervalMinutes}
                onChange={(e) => setIntervalMinutes(e.target.value)}
                className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="watch-type" className="block text-sm">
                What to check type
              </label>
              <select
                id="watch-type"
                value={targetType}
                onChange={(e) => setTargetType(e.target.value as "selector" | "instruction")}
                className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
              >
                <option value="selector">CSS Selector</option>
                <option value="instruction">Plain instruction</option>
              </select>
            </div>

            <div>
              <label htmlFor="watch-target" className="block text-sm">
                Selector or instruction
              </label>
              <input
                id="watch-target"
                type="text"
                required
                placeholder=".price or the current price"
                value={checkTarget}
                onChange={(e) => setCheckTarget(e.target.value)}
                className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="watch-cond" className="block text-sm">
                Condition
              </label>
              <select
                id="watch-cond"
                value={condition}
                onChange={(e) =>
                  setCondition(e.target.value as "price_below" | "text_changed" | "text_appears")
                }
                className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
              >
                <option value="price_below">Price below a number</option>
                <option value="text_changed">Text changed</option>
                <option value="text_appears">Text appears</option>
              </select>
            </div>

            {condition === "price_below" && (
              <div>
                <label htmlFor="watch-threshold" className="block text-sm">
                  Price threshold
                </label>
                <input
                  id="watch-threshold"
                  type="number"
                  step="any"
                  required
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
                />
              </div>
            )}

            {condition === "text_appears" && (
              <div>
                <label htmlFor="watch-match" className="block text-sm">
                  Text to match
                </label>
                <input
                  id="watch-match"
                  type="text"
                  required
                  value={matchText}
                  onChange={(e) => setMatchText(e.target.value)}
                  className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
                />
              </div>
            )}
          </div>

          {createWatch.error && (
            <ErrorBanner
              message={
                createWatch.error instanceof ApiError
                  ? createWatch.error.message
                  : "Unable to create watch."
              }
            />
          )}

          <button
            type="submit"
            disabled={createWatch.isPending}
            className="rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg disabled:opacity-50"
          >
            {createWatch.isPending ? "Creating..." : "Create Watch"}
          </button>
        </form>

        <section aria-labelledby="watches-list-heading" className="space-y-3">
          <h2 id="watches-list-heading" className="text-lg font-semibold">
            Your watches
          </h2>
          {watchesQuery.isLoading ? (
            <LoadingState label="Loading watches..." />
          ) : watchesQuery.error ? (
            <ErrorBanner
              message={
                watchesQuery.error instanceof ApiError
                  ? watchesQuery.error.message
                  : "Unable to load watches."
              }
            />
          ) : !watchesQuery.data?.length ? (
            <EmptyState message="No watches created yet." />
          ) : (
            <ul className="space-y-3">
              {watchesQuery.data.map((w) => (
                <li key={w.id} className="rounded border border-line bg-surface p-4 text-sm space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {safeHref(w.url) ? (
                      <a
                        href={safeHref(w.url)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium underline"
                      >
                        {w.url}
                      </a>
                    ) : (
                      <span className="font-medium">{w.url}</span>
                    )}
                    <span className="rounded border border-line bg-bg px-2 py-0.5 text-xs">
                      {w.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted">
                    Check: {w.check_target} ({w.condition}) · Every {w.interval_minutes} min · Last value:{" "}
                    {w.last_value ?? "not checked yet"}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {w.status === "active" && (
                      <button
                        type="button"
                        onClick={() => pauseWatch.mutate(w.id)}
                        className="rounded border border-line bg-bg px-3 py-1 text-xs hover:bg-surface"
                      >
                        Pause
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteWatch.mutate(w.id)}
                      className="rounded border border-danger/40 bg-danger-bg px-3 py-1 text-xs text-danger"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
