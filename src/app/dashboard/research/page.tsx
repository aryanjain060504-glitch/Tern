"use client";

import React, { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { DashboardShell } from "@/components/DashboardShell";
import { ScreenshotViewer } from "@/components/ScreenshotViewer";
import { EmptyState, ErrorBanner, LoadingState } from "@/components/StatusViews";
import {
  addSavedResearchId,
  apiClient,
  ApiError,
  getSavedResearchIds,
  safeHref,
} from "@/lib/api";

export default function ResearchPage() {
  const [question, setQuestion] = useState("");
  const [selectedId, setSelectedId] = useState<string>(() => getSavedResearchIds()[0] || "");
  const [lookupId, setLookupId] = useState("");
  const [exportError, setExportError] = useState<string | null>(null);

  const createResearch = useMutation({
    mutationFn: (q: string) => apiClient.createResearch(q),
    onSuccess: (res) => {
      addSavedResearchId(res.id);
      setSelectedId(res.id);
      setQuestion("");
    },
  });

  const researchQuery = useQuery({
    queryKey: ["research", selectedId],
    queryFn: () => apiClient.getResearch(selectedId),
    enabled: Boolean(selectedId),
    refetchInterval: (query) => {
      const st = query.state.data?.status;
      return !st || st === "pending" || st === "running" ? 3000 : false;
    },
  });

  async function handleExport(id: string) {
    setExportError(null);
    try {
      const blob = await apiClient.exportResearchCsv(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `research_${id}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err instanceof ApiError ? err.message : "Export failed.");
    }
  }

  const r = researchQuery.data;
  const sourcesById = new Map((r?.sources || []).map((s) => [s.id, s]));
  const answerLines = (r?.answer || "").split(/\r?\n/).filter((l) => l.trim());

  return (
    <DashboardShell>
      <div className="space-y-8">
        <h1 className="text-2xl font-semibold">Research</h1>

        <div className="grid gap-6 md:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (question.trim()) createResearch.mutate(question.trim());
            }}
            className="space-y-3 rounded border border-line bg-surface p-4"
          >
            <h2 className="text-base font-medium">Ask a question (max 5/day)</h2>
            <div>
              <label htmlFor="research-question" className="block text-sm">
                Question
              </label>
              <textarea
                id="research-question"
                rows={3}
                required
                minLength={3}
                maxLength={2000}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm"
              />
            </div>
            {createResearch.error && (
              <ErrorBanner
                message={
                  createResearch.error instanceof ApiError
                    ? createResearch.error.message
                    : "Unable to start research."
                }
              />
            )}
            <button
              type="submit"
              disabled={createResearch.isPending}
              className="rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg disabled:opacity-50"
            >
              {createResearch.isPending ? "Starting..." : "Start Research"}
            </button>
          </form>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const id = lookupId.trim();
              if (id) {
                addSavedResearchId(id);
                setSelectedId(id);
              }
            }}
            className="space-y-3 rounded border border-line bg-surface p-4"
          >
            <h2 className="text-base font-medium">Open research by ID</h2>
            <div>
              <label htmlFor="research-id" className="block text-sm">
                Research ID
              </label>
              <input
                id="research-id"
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
              Load Research
            </button>
          </form>
        </div>

        {!selectedId ? (
          <EmptyState message="Ask a question or enter a research ID to view results." />
        ) : researchQuery.isLoading ? (
          <LoadingState label="Loading research..." />
        ) : researchQuery.error ? (
          <ErrorBanner
            message={
              researchQuery.error instanceof ApiError
                ? researchQuery.error.message
                : "Unable to load research."
            }
          />
        ) : r ? (
          <section className="space-y-4 rounded border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold">{r.question}</h2>
                <p className="text-xs text-muted">
                  ID: {r.id} · Status: {r.status}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleExport(r.id)}
                className="rounded border border-line bg-bg px-3 py-1.5 text-sm hover:bg-surface"
              >
                Export CSV
              </button>
            </div>

            {exportError && <ErrorBanner message={exportError} />}

            {r.status === "pending" || r.status === "running" ? (
              <LoadingState label="Researching up to 5 sites..." />
            ) : r.answer === "not found" || !r.answer ? (
              <EmptyState message="not found" />
            ) : (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Answer</h3>
                <ul className="space-y-3">
                  {answerLines.map((line, idx) => {
                    const match = line.match(/\[source:([^\]]+)\]/);
                    const src = match ? sourcesById.get(match[1]) : undefined;
                    return (
                      <li key={idx} className="rounded border border-line bg-bg p-3 text-sm space-y-2">
                        <p>{line}</p>
                        {src && (
                          <div className="space-y-2 border-t border-line pt-2 text-xs">
                            {safeHref(src.url) ? (
                              <a
                                href={safeHref(src.url)!}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-muted underline"
                              >
                                Source: {src.url}
                              </a>
                            ) : (
                              <span className="text-muted">Source: {src.url}</span>
                            )}
                            <ScreenshotViewer path={src.screenshot_path} alt={`Source ${src.url}`} />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>
        ) : null}
      </div>
    </DashboardShell>
  );
}
