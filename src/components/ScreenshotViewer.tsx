"use client";

import React, { useEffect, useState } from "react";
import { API_URL, getToken } from "@/lib/api";

export function ScreenshotViewer({ path, alt }: { path: string | null | undefined; alt: string }) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!path) return;
    // Only fetch if path looks like an HTTP URL or an API path.
    const isHttp = path.startsWith("http://") || path.startsWith("https://");
    const isApiPath = path.startsWith("/");
    if (!isHttp && !isApiPath) {
      setFailed(true);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;
    const token = getToken();
    const target = isHttp ? path : `${API_URL}${path}`;

    fetch(target, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Missing image");
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path]);

  if (!path) {
    return <p className="text-xs text-muted">No screenshot available.</p>;
  }

  if (failed || !blobUrl) {
    return (
      <div className="rounded border border-line bg-surface p-3 text-xs text-muted">
        {failed ? `Screenshot unavailable (${path})` : "Loading screenshot..."}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="block overflow-hidden rounded border border-line text-left hover:opacity-90"
        aria-label={`Open larger screenshot: ${alt}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={blobUrl} alt={alt} className="max-h-48 w-auto object-contain" />
        <span className="block border-t border-line bg-surface px-2 py-1 text-xs text-muted">
          Click to view larger
        </span>
      </button>

      {expanded && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setExpanded(false)}
        >
          <div className="max-h-[90vh] max-w-4xl overflow-auto rounded bg-bg p-3" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="rounded border border-line px-3 py-1 text-xs text-fg"
              >
                Close
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={blobUrl} alt={alt} className="max-h-[80vh] w-auto object-contain" />
          </div>
        </div>
      )}
    </>
  );
}
