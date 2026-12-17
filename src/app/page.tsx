"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { PipMascot } from "@/components/PipMascot";
import "./landing.css";

function TiltCard({
  id,
  children,
  className = "",
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -7;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 7;
    el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
  }

  function onLeave() {
    if (ref.current) ref.current.style.transform = "";
  }

  return (
    <div
      id={id}
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`jelly-card ${className}`}
    >
      {children}
    </div>
  );
}

const STEPS = [
  { n: "01", title: "Give Tern a goal", desc: "Type what you want checked, researched, or filled in plain words." },
  { n: "02", title: "Real browser runs", desc: "Tern opens a guarded browser in the worker—never touching private IPs." },
  { n: "03", title: "Proof comes back", desc: "Review screenshots, cited sources, and clean summaries in your dashboard." },
  { n: "04", title: "You stay in control", desc: "Any form submit or sensitive action pauses until you tap Approve." },
];

const FAQS = [
  {
    q: "What is Tern?",
    a: "Tern.ai is a personal AI agent with its own browser that automates page checks, research, daily briefs, and form filling under your supervision.",
  },
  {
    q: "Does it act without asking me?",
    a: "No. Every submit, post, or purchase pauses and waits for your explicit approval before anything is sent.",
  },
  {
    q: "Where is my data stored?",
    a: "Tasks, watches, briefs, research sources, and encrypted session cookies live in your private MongoDB database scoped to your user ID.",
  },
  {
    q: "Can it use my logged-in accounts?",
    a: "Yes, locally: you log in yourself in a visible browser, cookies are encrypted with Fernet, and the session stays locked to that domain.",
  },
  {
    q: "Why is the first load slow?",
    a: "The free server sleeps when idle and takes about a minute to wake up.",
  },
  {
    q: "Is it free?",
    a: "It is a personal project running on free tiers with daily usage limits.",
  },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [stageTilt, setStageTilt] = useState({ rx: 0, ry: 0 });

  function handleHeroPointer(e: React.MouseEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setStageTilt({ rx: ny * -8, ry: nx * 9 });
  }

  function resetHeroPointer() {
    setStageTilt({ rx: 0, ry: 0 });
  }

  return (
    <div className="pastel-shell">
      <div className="aura" aria-hidden="true" />

      <div className="pastel-content">
        <header className="nav-wrap">
          <div className="nav-bar">
            <Link href="/" className="flex items-center gap-2.5 text-base font-bold tracking-tight text-fg">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#FF7D9A] to-[#9B87F5] text-white shadow-sm">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.6C12.55 2.6 12.88 3.15 13.08 4.7c.62 4.7 1.52 5.6 6.22 6.22 1.55.2 2.1.53 2.1 1.08s-.55.88-2.1 1.08c-4.7.62-5.6 1.52-6.22 6.22-.2 1.55-.53 2.1-1.08 2.1s-.88-.55-1.08-2.1c-.62-4.7-1.52-5.6-6.22-6.22C3.15 12.88 2.6 12.55 2.6 12s.55-.88 2.1-1.08c4.7-.62 5.6-1.52 6.22-6.22C11.12 3.15 11.45 2.6 12 2.6Z" />
                </svg>
              </span>
              <span>
                Tern<span className="font-medium text-[#8B72F2]">.ai</span>
              </span>
            </Link>

            <nav aria-label="Primary" className="nav-links hidden md:flex">
              <a href="#features" className="nav-chip">Features</a>
              <a href="#how-it-works" className="nav-chip">How It Works</a>
              <a href="#safety" className="nav-chip">Safety</a>
              <a href="#faqs" className="nav-chip">FAQs</a>
            </nav>

            <div className="flex items-center gap-2">
              <Link href="/login" className="hidden px-2.5 text-sm font-medium text-muted hover:text-fg sm:inline-block">
                Sign in
              </Link>
              <Link href="/signup" className="jelly-btn-primary">
                Start for Free
              </Link>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-fg md:hidden"
                aria-expanded={menuOpen}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                onClick={() => setMenuOpen((o) => !o)}
              >
                {menuOpen ? "✕" : "☰"}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="mx-auto mt-2 max-w-md rounded-3xl border border-line bg-surface p-3 shadow-lg md:hidden">
              <div className="flex flex-col gap-1">
                <a href="#features" onClick={() => setMenuOpen(false)} className="nav-chip">Features</a>
                <a href="#how-it-works" onClick={() => setMenuOpen(false)} className="nav-chip">How It Works</a>
                <a href="#safety" onClick={() => setMenuOpen(false)} className="nav-chip">Safety</a>
                <a href="#faqs" onClick={() => setMenuOpen(false)} className="nav-chip">FAQs</a>
                <Link href="/login" onClick={() => setMenuOpen(false)} className="nav-chip">Sign in</Link>
              </div>
            </div>
          )}
        </header>

        <main className="mx-auto max-w-container px-4 pb-24 pt-12 sm:pt-16">
          {/* Asymmetrical Designer Hero */}
          <section
            onMouseMove={handleHeroPointer}
            onMouseLeave={resetHeroPointer}
            className="grid items-center gap-10 lg:grid-cols-12"
          >
            <div className="space-y-6 lg:col-span-7">
              <div className="cute-badge">
                <span aria-hidden="true">✦</span>
                <span>Personal AI Agent with its own browser</span>
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-fg sm:text-6xl sm:leading-[1.06]">
                Let your <em className="hero-em">AI agent</em> browse while you&apos;re away.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Tern opens real websites, watches prices, runs cited research, and sends you a daily brief—never submitting anything without your approval.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/signup" className="jelly-btn-primary">
                  Start a Task
                </Link>
                <a href="#how-it-works" className="jelly-btn-soft">
                  See it in action
                </a>
              </div>
            </div>

            {/* Interactive 3D Jelly Companion */}
            <div className="mascot-stage lg:col-span-5">
              <div
                className="mascot-card flex flex-col items-center justify-center py-10 text-center"
                style={{
                  transform: `rotateX(${stageTilt.rx.toFixed(2)}deg) rotateY(${stageTilt.ry.toFixed(2)}deg)`,
                }}
              >
                <div className="float-3d">
                  <PipMascot size="lg" caption="Hi! I'm Pip — click to boop me" />
                </div>
              </div>
            </div>
          </section>

          {/* Editorial Bento Grid (Features) */}
          <section id="features" className="mt-24 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8B72F2]">Capabilities</p>
                <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Everything Tern handles for you</h2>
              </div>
              <p className="max-w-sm text-sm text-muted">
                Built around real browser automation, strict user isolation, and human approval.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-12">
              <TiltCard className="md:col-span-7">
                <div className="flex items-start justify-between gap-4">
                  <span className="jelly-icon bg-[#FFE4EB] text-[#E14B72]" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="4" y="4" width="16" height="16" rx="4" />
                      <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className="rounded-full bg-[#FFE4EB] px-3 py-1 text-xs font-semibold text-[#B91C4A]">
                    1-hour expiry
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">Form filling with approval</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Fills fields freely while blocking passwords and payment cards, captures a screenshot, and submits only after you approve.
                </p>
              </TiltCard>

              <TiltCard className="md:col-span-5">
                <div className="flex items-start justify-between gap-4">
                  <span className="jelly-icon bg-[#FFF0D6] text-[#B45309]" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="8" />
                      <path d="M12 8v4l2.5 2.5" strokeLinecap="round" />
                    </svg>
                  </span>
                  <span className="rounded-full bg-[#FFF0D6] px-3 py-1 text-xs font-semibold text-[#92400E]">
                    $49 → $32
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">Page &amp; price watcher</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Checks pages on a schedule (static first, Playwright for JS) and alerts once when your condition triggers.
                </p>
              </TiltCard>

              <TiltCard className="md:col-span-5">
                <div className="flex items-start justify-between gap-4">
                  <span className="jelly-icon bg-[#DFFBF1] text-[#059669]" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="6" />
                      <path d="M20 20l-4-4" strokeLinecap="round" />
                    </svg>
                  </span>
                  <span className="rounded-full bg-[#DFFBF1] px-3 py-1 text-xs font-semibold text-[#065F46]">
                    CSV export
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">Multi-site research with proof</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Visits up to 5 sites, strips uncited claims, and attaches a source link and screenshot for every fact.
                </p>
              </TiltCard>

              <TiltCard className="md:col-span-7">
                <div className="flex items-start justify-between gap-4">
                  <span className="jelly-icon bg-[#EFE9FF] text-[#6D28D9]" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className="rounded-full bg-[#EFE9FF] px-3 py-1 text-xs font-semibold text-[#5c469c]">
                    /task · /research · /actions
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">Telegram control &amp; daily briefs</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Get morning summaries of what changed on your favorite pages, start tasks from Telegram, and tap Approve or Reject from your phone.
                </p>
              </TiltCard>

              <TiltCard className="md:col-span-6">
                <span className="jelly-icon bg-[#E6F4FF] text-[#0284C7]" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="5" y="11" width="14" height="9" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                </span>
                <h3 className="mt-4 text-lg font-semibold">Saved login sessions</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Log in yourself locally; cookies are Fernet-encrypted, locked to one domain, read-only by default, and expire in 7 days.
                </p>
              </TiltCard>

              <TiltCard id="safety" className="md:col-span-6">
                <span className="jelly-icon bg-[#FFE9DF] text-[#EA580C]" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z" strokeLinejoin="round" />
                  </svg>
                </span>
                <h3 className="mt-4 text-lg font-semibold">Safety guardrails</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Blocks private/internal IPs, hides passwords and cookies from AI, treats web text as untrusted, and enforces daily &amp; step limits.
                </p>
              </TiltCard>
            </div>
          </section>

          {/* How It Works */}
          <section id="how-it-works" className="mt-24 space-y-6">
            <h2 className="text-center text-2xl font-bold sm:text-3xl">How It Works</h2>
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step) => (
                <li key={step.n} className="jelly-card">
                  <span className="inline-block rounded-full bg-[#EFE9FF] px-3 py-1 text-xs font-bold text-[#5c469c]">
                    {step.n}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-fg">{step.title}</h3>
                  <p className="mt-1 text-sm text-muted">{step.desc}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* FAQs */}
          <section id="faqs" className="mt-24 space-y-6">
            <h2 className="text-center text-2xl font-bold sm:text-3xl">FAQs</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              {FAQS.map((item) => (
                <div key={item.q} className="jelly-card">
                  <dt className="text-sm font-semibold text-fg">{item.q}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-muted">{item.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </main>

        <footer className="border-t border-line bg-surface/80">
          <div className="mx-auto flex max-w-container flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-muted">
            <span className="font-semibold text-fg">Tern.ai</span>
            <span>Personal project. Always review the screenshot before approving.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
