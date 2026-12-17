import type { Config } from "tailwindcss";
import { tokens } from "./src/styles/tokens";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: tokens.colors.bg,
        surface: tokens.colors.surface,
        fg: tokens.colors.fg,
        muted: tokens.colors.muted,
        line: tokens.colors.line,
        accent: tokens.colors.accent,
        "accent-fg": tokens.colors.accentFg,
        danger: tokens.colors.danger,
        "danger-bg": tokens.colors.dangerBg,
        warning: tokens.colors.warning,
        "warning-bg": tokens.colors.warningBg,
        success: tokens.colors.success,
        "success-bg": tokens.colors.successBg,
      },
      fontFamily: {
        sans: [tokens.fonts.sans],
        serif: [tokens.fonts.serif],
        mono: [tokens.fonts.mono],
      },
      maxWidth: {
        container: tokens.spacing.container,
      },
    },
  },
  plugins: [],
};

export default config;
