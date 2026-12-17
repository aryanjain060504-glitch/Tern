"use client";

import React, { useEffect, useState } from "react";

interface PipMascotProps {
  size?: "sm" | "md" | "lg";
  shy?: boolean;
  caption?: string;
}

const SIZES = {
  sm: "h-9 w-9",
  md: "h-20 w-20",
  lg: "h-36 w-36",
};

export function PipMascot({ size = "md", shy = false, caption }: PipMascotProps) {
  const [eye, setEye] = useState({ x: 0, y: 0 });
  const [squished, setSquished] = useState(false);

  useEffect(() => {
    function onMove(e: MouseEvent) {
      if (shy) return;
      const nx = e.clientX / (window.innerWidth || 1) - 0.5;
      const ny = e.clientY / (window.innerHeight || 1) - 0.5;
      setEye({ x: nx * 5, y: ny * 4 });
    }
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [shy]);

  function boop() {
    setSquished(true);
    setTimeout(() => setSquished(false), 260);
  }

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={boop}
        title="Boop Pip!"
        aria-label="Tern jelly companion Pip"
        className={`border-0 bg-transparent p-0 transition-transform duration-300 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-1 hover:scale-105 ${
          squished ? "scale-x-110 scale-y-90 translate-y-1" : ""
        }`}
        style={{ filter: "drop-shadow(0 12px 18px rgba(255, 107, 139, 0.25))" }}
      >
        <svg viewBox="0 0 120 120" className={SIZES[size]} aria-hidden="true">
          <defs>
            <radialGradient id="pipBodyShared" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFF5F8" />
              <stop offset="35%" stopColor="#FF9BB3" />
              <stop offset="85%" stopColor="#FF6B8B" />
              <stop offset="100%" stopColor="#E14B72" />
            </radialGradient>
            <linearGradient id="pipAntennaShared" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#C4B5FD" />
              <stop offset="100%" stopColor="#8B72F2" />
            </linearGradient>
          </defs>
          <path d="M60 22 C60 12, 68 10, 68 10" stroke="#8B72F2" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="70" cy="10" r="6" fill="url(#pipAntennaShared)" />
          <path
            d="M24 68 C24 38, 40 24, 60 24 C80 24, 96 38, 96 68 C96 92, 82 102, 60 102 C38 102, 24 92, 24 68 Z"
            fill="url(#pipBodyShared)"
          />
          <ellipse cx="44" cy="40" rx="13" ry="6" transform="rotate(-24 44 40)" fill="rgba(255,255,255,0.68)" />
          <ellipse cx="37" cy="70" rx="6" ry="3.5" fill="rgba(255,255,255,0.45)" />
          <ellipse cx="83" cy="70" rx="6" ry="3.5" fill="rgba(255,255,255,0.45)" />

          {shy ? (
            <g stroke="#231F3A" strokeWidth="3.2" strokeLinecap="round" fill="none">
              <path d="M40 60 Q47 54 54 60" />
              <path d="M66 60 Q73 54 80 60" />
            </g>
          ) : (
            <g transform={`translate(${eye.x}, ${eye.y})`}>
              <circle cx="47" cy="60" r="5.2" fill="#231F3A" />
              <circle cx="73" cy="60" r="5.2" fill="#231F3A" />
              <circle cx="45.4" cy="58.2" r="1.8" fill="#ffffff" />
              <circle cx="71.4" cy="58.2" r="1.8" fill="#ffffff" />
            </g>
          )}
          <path d="M53 71 Q60 77 67 71" stroke="#231F3A" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      </button>
      {caption && (
        <span className="rounded-full border border-line bg-bg px-3 py-1 text-xs font-medium text-muted">
          {caption}
        </span>
      )}
    </div>
  );
}
