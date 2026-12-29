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
        // Redmoon First-Principles Tri-Tone Architecture
        void: "#080809",
        obsidian: "#0D0D10",
        graphite: "#141418",
        "slate-panel": "#1C1C22",

        // Optical Ink Ramp
        "ink-primary": "#F5F5F7",
        "ink-secondary": "#A3A3AD",
        "ink-muted": "#7A7A85",
        "ink-inverse": "#080809",

        // Brand Signal (sampled directly from the Redmoon mark)
        crimson: "#E4191C",
        "crimson-deep": "#B81114",

        // Restrained Functional Status
        "status-live": "#22C55E",
        "status-beta": "#EAB308",
        "status-sunset": "#F97316",

        // Architectural Hairlines
        hairline: "rgba(255, 255, 255, 0.10)",
        "hairline-strong": "rgba(255, 255, 255, 0.22)",

        // Legacy Palette Aliases (preserved for components/Admin/*)
        "deep-void": "#080809",
        "void-dark": "#050506",
        "redmoon-crimson": "#E4191C",
        "redmoon-glow": "#FF3B3E",
        "hud-silver": "#F5F5F7",
        "orbital-grey": "#8A8A94",
        surface: "#0D0D10",
        "surface-elevated": "#141418",
        "neon-green": "#22C55E",
        "solar-yellow": "#EAB308",
        "tech-blue": "#3898FF",
        "sunset-orange": "#F97316",
        "accent-purple": "#8B5CF6",
        "accent-cyan": "#06B6D4",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        // Legacy aliases for Admin compatibility
        orbitron: ["var(--font-display)", "system-ui", "sans-serif"],
        inter: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-xl": ["3.5rem", { lineHeight: "1.06", letterSpacing: "-0.035em" }],
        "display-lg": ["2.5rem", { lineHeight: "1.1", letterSpacing: "-0.03em" }],
        "display-md": ["1.75rem", { lineHeight: "1.18", letterSpacing: "-0.025em" }],
        "display-sm": ["1.25rem", { lineHeight: "1.28", letterSpacing: "-0.015em" }],
        "body-lg": ["1.0625rem", { lineHeight: "1.65" }],
        meta: ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.08em" }],
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "26": "6.5rem",
        "30": "7.5rem",
      },
      borderRadius: {
        sharp: "2px",
        frame: "4px",
      },
      backdropBlur: {
        glass: "12px",
        "glass-heavy": "20px",
      },
      transitionTimingFunction: {
        occult: "cubic-bezier(0.22, 1, 0.36, 1)",
        premium: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      transitionDuration: {
        "340": "340ms",
        "400": "400ms",
      },
    },
  },
  plugins: [],
};

export default config;
