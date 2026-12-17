"use client";

import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { DashboardShell } from "@/components/DashboardShell";
import { ErrorBanner } from "@/components/StatusViews";
import { apiClient, ApiError, TelegramLinkCode } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function SettingsPage() {
  const { signOut } = useAuth();
  const [linkCode, setLinkCode] = useState<TelegramLinkCode | null>(null);
  const [copied, setCopied] = useState(false);

  const generateCode = useMutation({
    mutationFn: apiClient.createTelegramLinkCode,
    onSuccess: (data) => {
      setLinkCode(data);
      setCopied(false);
    },
  });

  async function copyCommand() {
    if (!linkCode) return;
    await navigator.clipboard.writeText(`/start ${linkCode.code}`);
    setCopied(true);
  }

  return (
    <DashboardShell>
      <div className="space-y-8">
        <h1 className="text-2xl font-semibold">Settings</h1>

        <section aria-labelledby="telegram-heading" className="space-y-4 rounded border border-line bg-surface p-5">
          <h2 id="telegram-heading" className="text-lg font-semibold">
            Telegram link
          </h2>
          <p className="text-sm text-muted">
            Telegram link status is not exposed by a read endpoint on the current backend. Generate a
            10-minute one-time code below and send it to your bot to link or re-link your chat.
          </p>

          {generateCode.error && (
            <ErrorBanner
              message={
                generateCode.error instanceof ApiError
                  ? generateCode.error.message
                  : "Unable to generate link code."
              }
            />
          )}

          <button
            type="button"
            disabled={generateCode.isPending}
            onClick={() => generateCode.mutate()}
            className="rounded bg-accent px-4 py-2 text-sm font-medium text-accent-fg disabled:opacity-50"
          >
            {generateCode.isPending ? "Generating..." : "Generate Telegram link code"}
          </button>

          {linkCode && (
            <div className="space-y-2 rounded border border-line bg-bg p-4 text-sm">
              <p>
                Send this command to your Telegram bot:{" "}
                <code className="font-mono font-medium">/start {linkCode.code}</code>
              </p>
              <p className="text-xs text-muted">
                Expires in 10 minutes ({new Date(linkCode.expires_at).toLocaleString()}).
              </p>
              <button
                type="button"
                onClick={copyCommand}
                className="rounded border border-line bg-surface px-3 py-1 text-xs hover:bg-bg"
              >
                {copied ? "Copied!" : "Copy /start command"}
              </button>
            </div>
          )}
        </section>

        <section aria-labelledby="account-heading" className="space-y-3 rounded border border-line bg-surface p-5">
          <h2 id="account-heading" className="text-lg font-semibold">
            Session
          </h2>
          <button
            type="button"
            onClick={signOut}
            className="rounded border border-danger/40 bg-danger-bg px-4 py-2 text-sm font-medium text-danger"
          >
            Logout
          </button>
        </section>
      </div>
    </DashboardShell>
  );
}
