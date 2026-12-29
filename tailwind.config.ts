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
        // Syzygy Design System — Obsidian, Paper Bone & Lacquer Vermilion
        "rm-void": "#08080A",
        "rm-surface": "#101013",
        "rm-surface-raised": "#17171B",
        "rm-surface-inset": "#0C0C0F",
        "rm-ink": "#F5F2EB",
        "rm-ink-secondary": "#B3AEA5",
        "rm-ink-muted": "#78746C",
        "rm-ink-faint": "#45423D",
        "rm-vermilion": "#DB1A1C",
        "rm-vermilion-bright": "#EF2B2D",
        "rm-vermilion-deep": "#8F1012",
        "rm-live": "#76C893",
        "rm-beta": "#E0A458",
        "rm-sunset": "#C86D51",

        // Legacy Palette Aliases (preserved for Admin & backward compatibility)
        "deep-void": "#08080A",
        "void-dark": "#050507",
        "redmoon-crimson": "#DB1A1C",
        "redmoon-glow": "#EF2B2D",
        "hud-silver": "#F5F2EB",
        "orbital-grey": "#78746C",
        "surface": "#101013",
        "surface-elevated": "#17171B",

        // Legacy Semantic Aliases (preserved for Admin)
        "neon-green": "#76C893",
        "solar-yellow": "#E0A458",
        "tech-blue": "#5B9BD5",
        "sunset-orange": "#C86D51",
        "accent-purple": "#8B5CF6",
        "accent-cyan": "#06B6D4",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        editorial: ["var(--font-editorial)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],

        // Legacy font aliases (preserved so Admin never breaks)
        orbitron: ["var(--font-display)", "system-ui", "sans-serif"],
        inter: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "monograph-xl": ["clamp(2.75rem, 6vw, 4.5rem)", { lineHeight: "1.02", letterSpacing: "-0.035em" }],
        "monograph-lg": ["clamp(2rem, 4vw, 3.125rem)", { lineHeight: "1.08", letterSpacing: "-0.03em" }],
        "monograph-md": ["clamp(1.375rem, 2.5vw, 1.875rem)", { lineHeight: "1.18", letterSpacing: "-0.02em" }],
        "display": ["3.75rem", { lineHeight: "1.05", letterSpacing: "-0.03em" }],
        "headline": ["2.25rem", { lineHeight: "1.15", letterSpacing: "-0.025em" }],
        "title": ["1.5rem", { lineHeight: "1.25", letterSpacing: "-0.015em" }],
        "body-lg": ["1.125rem", { lineHeight: "1.65" }],
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "26": "6.5rem",
        "30": "7.5rem",
      },
      borderRadius: {
        "plate": "2px",
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      backdropBlur: {
        glass: "12px",
        "glass-heavy": "20px",
      },
      boxShadow: {
        "plate": "0 20px 60px -20px rgba(0, 0, 0, 0.75)",
        "plate-sm": "0 8px 28px -10px rgba(0, 0, 0, 0.65)",
        // Legacy shadow aliases
        "glow": "0 0 20px rgba(219, 26, 28, 0.25)",
        "glow-lg": "0 0 36px rgba(219, 26, 28, 0.35)",
        "glow-subtle": "0 0 24px rgba(245, 242, 235, 0.04)",
        "elevated": "0 8px 32px rgba(0, 0, 0, 0.45), 0 2px 8px rgba(0, 0, 0, 0.35)",
        "panel": "0 4px 24px rgba(0, 0, 0, 0.55)",
      },
      transitionTimingFunction: {
        "syzygy": "cubic-bezier(0.22, 1, 0.36, 1)",
        "premium": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      transitionDuration: {
        "320": "320ms",
        "400": "400ms",
      },
    },
  },
  plugins: [],
};

export default config;
