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
        // Lunar Monograph — Core Palette
        ground: "#0B0B0D",
        surface: "#111114",
        "surface-raised": "#17181C",
        "surface-subtle": "#1C1D22",

        // Ink Hierarchy
        ink: "#F3F4F6",
        "ink-secondary": "#9EA3AE",
        "ink-muted": "#666C77",

        // Brand Accents (pulled from redmoon-logo.png & app emblem)
        crimson: "#D11F24",
        "crimson-hover": "#E2282E",
        "crimson-pressed": "#B5191E",
        silver: "#C8CDD6",

        // Hairlines
        line: "rgba(255, 255, 255, 0.09)",
        "line-strong": "rgba(255, 255, 255, 0.18)",

        // Restrained Semantic Status Ink
        "status-live": "#7DD3A8",
        "status-beta": "#E2B96F",
        "status-sunset": "#9EA3AE",

        // Legacy aliases retained for Admin components
        "deep-void": "#0B0B0D",
        "void-dark": "#070709",
        "redmoon-crimson": "#D11F24",
        "redmoon-glow": "#E2282E",
        "hud-silver": "#D8DCE3",
        "orbital-grey": "#8A909C",
        "surface-elevated": "#17181C",
        "neon-green": "#7DD3A8",
        "solar-yellow": "#E2B96F",
        "tech-blue": "#6BA8E5",
        "sunset-orange": "#D98A5C",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        // Legacy aliases retained for Admin components
        orbitron: ["var(--font-display)", "system-ui", "sans-serif"],
        inter: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xs: "2px",
        sm: "3px",
        md: "4px",
        lg: "6px",
      },
      transitionTimingFunction: {
        optical: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      transitionDuration: {
        "160": "160ms",
        "240": "240ms",
        "320": "320ms",
      },
    },
  },
  plugins: [],
};

export default config;
