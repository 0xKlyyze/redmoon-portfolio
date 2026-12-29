import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Redmoon Semantic Design System Tokens (Umbra & Vermilion)
        "rm-canvas": "var(--rm-canvas)",
        "rm-surface": "var(--rm-surface)",
        "rm-raised": "var(--rm-raised)",
        "rm-hover": "var(--rm-hover)",
        "rm-border": "var(--rm-border)",
        "rm-border-subtle": "var(--rm-border-subtle)",
        "rm-border-strong": "var(--rm-border-strong)",
        "rm-ink": "var(--rm-ink)",
        "rm-ink-secondary": "var(--rm-ink-secondary)",
        "rm-ink-muted": "var(--rm-ink-muted)",
        "rm-crimson": "var(--rm-crimson)",
        "rm-crimson-hover": "var(--rm-crimson-hover)",
        "rm-crimson-text": "var(--rm-crimson-text)",
        "rm-live": "var(--rm-live)",
        "rm-beta": "var(--rm-beta)",
        "rm-sunset": "var(--rm-sunset)",

        // Legacy Palette Aliases (preserved for components/Admin/*)
        "deep-void": "#08080A",
        "void-dark": "#050507",
        "redmoon-crimson": "#E4191C",
        "redmoon-glow": "#F23A3D",
        "hud-silver": "#E2E2E8",
        "orbital-grey": "#858594",
        "surface": "#0F0F12",
        "surface-elevated": "#16161B",
        "neon-green": "#2EC486",
        "solar-yellow": "#E8B23A",
        "tech-blue": "#4DA3FF",
        "sunset-orange": "#E07A4F",
        "accent-purple": "#8B5CF6",
        "accent-cyan": "#06B6D4",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        // Legacy font aliases (remapped cleanly so Admin inherits new type system)
        orbitron: ["var(--font-display)", "sans-serif"],
        inter: ["var(--font-sans)", "sans-serif"],
      },
      fontSize: {
        "display": ["3.5rem", { lineHeight: "1.06", letterSpacing: "-0.03em" }],
        "headline": ["2.25rem", { lineHeight: "1.14", letterSpacing: "-0.025em" }],
        "title": ["1.5rem", { lineHeight: "1.25", letterSpacing: "-0.02em" }],
        "body-lg": ["1.125rem", { lineHeight: "1.65" }],
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "26": "6.5rem",
        "30": "7.5rem",
      },
      backdropBlur: {
        glass: "12px",
        "glass-heavy": "20px",
      },
      boxShadow: {
        "panel": "0 20px 56px -12px rgba(0, 0, 0, 0.72), 0 4px 16px -4px rgba(0, 0, 0, 0.5)",
        "elevated": "0 12px 32px -8px rgba(0, 0, 0, 0.6)",
      },
      borderRadius: {
        "rm": "0.5rem",
        "rm-lg": "0.75rem",
      },
      transitionTimingFunction: {
        "occult": "cubic-bezier(0.22, 1, 0.36, 1)",
        "premium": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      transitionDuration: {
        "350": "350ms",
        "400": "400ms",
      },
    },
  },
  plugins: [],
};
export default config;
