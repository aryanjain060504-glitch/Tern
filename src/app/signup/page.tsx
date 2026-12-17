"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ErrorBanner } from "@/components/StatusViews";
import { PipMascot } from "@/components/PipMascot";
import { apiClient, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function SignupPage() {
  const router = useRouter();
  const { token, signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shy, setShy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (token) router.replace("/dashboard");
  }, [token, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await apiClient.register(email.trim(), password);
      signIn(res.access_token);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to create account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-bg px-4 py-12" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, rgba(124,232,197,0.28), transparent 40%), radial-gradient(circle at 80% 15%, rgba(255,107,139,0.2), transparent 42%)" }}>
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-md flex-col justify-center">
        <div className="rounded-3xl border border-line bg-surface p-7 shadow-[0_14px_40px_rgba(155,135,245,0.14)]">
        <Link href="/" className="text-sm text-muted hover:text-fg">
          ← Back to Tern.ai
        </Link>
        <div className="mt-3 flex justify-center">
          <PipMascot size="md" shy={shy} caption={shy ? "Keeping your password secret!" : "Say hi to Pip!"} />
        </div>
        <h1 className="mt-3 text-center text-2xl font-semibold">Create your account</h1>
        <p className="mt-1 text-center text-sm text-muted">
          Use a valid email and a password of 10 to 128 characters.
        </p>

        {error && (
          <div className="mt-4">
            <ErrorBanner message={error} />
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="signup-email" className="block text-sm font-medium">
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded border border-line bg-bg px-3 py-2 text-sm text-fg"
            />
          </div>

          <div>
            <label htmlFor="signup-password" className="block text-sm font-medium">
              Password (10–128 characters)
            </label>
            <input
              id="signup-password"
              type="password"
              required
              minLength={10}
              maxLength={128}
              autoComplete="new-password"
              value={password}
              onFocus={() => setShy(true)}
              onBlur={() => setShy(false)}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-line bg-bg px-3.5 py-2.5 text-sm text-fg"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg shadow-sm transition hover:opacity-95 disabled:opacity-50"
          >
            {busy ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-fg underline">
            Sign in
          </Link>
        </p>
      </div>
      </div>
    </div>
  );
}
