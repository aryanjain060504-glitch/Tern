import React from "react";

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <p className="rounded border border-line bg-surface p-4 text-sm text-muted" role="status">
      {label}
    </p>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <p className="rounded border border-line bg-surface p-4 text-sm text-muted">
      {message}
    </p>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <p className="rounded border border-danger/30 bg-danger-bg p-3 text-sm text-danger" role="alert">
      {message}
    </p>
  );
}
