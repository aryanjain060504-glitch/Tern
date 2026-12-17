export const tokens = {
  colors: {
    bg: "#FFFDF9",
    surface: "#FFFFFF",
    fg: "#231F3A",
    muted: "#6B6587",
    line: "rgba(155, 135, 245, 0.24)",
    accent: "#FF6B8B",
    accentFg: "#FFFFFF",
    danger: "#BE123C",
    dangerBg: "#FFF1F2",
    warning: "#92400E",
    warningBg: "#FEF3C7",
    success: "#065F46",
    successBg: "#ECFDF5",
  },
  fonts: {
    sans: '"Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    serif: '"Instrument Serif", "Times New Roman", Times, serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  spacing: {
    container: "72rem",
    section: "3rem",
    card: "1.25rem",
  },
} as const;
