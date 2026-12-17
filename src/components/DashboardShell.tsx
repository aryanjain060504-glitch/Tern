"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PipMascot } from "@/components/PipMascot";
import { RequireAuth, useAuth } from "@/lib/auth";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home" },
  { href: "/dashboard/tasks", label: "Tasks" },
  { href: "/dashboard/approvals", label: "Approvals" },
  { href: "/dashboard/watches", label: "Watches" },
  { href: "/dashboard/briefs", label: "Briefs" },
  { href: "/dashboard/research", label: "Research" },
  { href: "/dashboard/sessions", label: "Saved sessions" },
  { href: "/dashboard/settings", label: "Settings" },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { signOut } = useAuth();

  return (
    <RequireAuth>
      <div className="min-h-screen bg-bg text-fg">
        <header className="border-b border-line bg-surface">
          <div className="mx-auto flex max-w-container flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-2">
              <PipMascot size="sm" />
              <Link href="/dashboard" className="text-base font-bold tracking-tight text-fg">
                Tern<span className="font-normal text-accent">.ai</span>
              </Link>
            </div>
            <nav aria-label="Dashboard navigation" className="flex flex-wrap items-center gap-2">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={
                      active
                        ? "rounded-full bg-accent px-3.5 py-1.5 text-sm font-medium text-accent-fg shadow-sm"
                        : "rounded-full px-3.5 py-1.5 text-sm text-muted hover:bg-bg hover:text-fg"
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={signOut}
                className="rounded-full border border-line bg-bg px-3.5 py-1.5 text-sm text-fg hover:bg-surface"
              >
                Logout
              </button>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-container px-4 py-6">{children}</main>
      </div>
    </RequireAuth>
  );
}
