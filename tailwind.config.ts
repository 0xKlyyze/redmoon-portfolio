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
        // ============================================================
        // Umbra & Syzygy — Redmoon Design System Semantic Tokens
        // ============================================================
        obsidian: "#0B0A0A",
        umbra: "#121010",
        penumbra: "#1A1717",
        basalt: "#24201F",

        chalk: "#F5F2EC",
        "chalk-muted": "#B7B0A8",
        "chalk-quiet": "#9A9289",

        // Sampled directly from the new Redmoon wordmark (#E4191C)
        vermilion: "#E4191C",
        "vermilion-cta": "#D9181B",
        "vermilion-ink": "#F24D47",
        "vermilion-deep": "#B31215",

        // Mineral astronomical status tones (paired with lunar phase shapes)
        "status-live": "#5EC492",
        "status-beta": "#E5A94C",
        "status-sunset": "#D4846A",

        // ============================================================
        // Legacy Aliases (preserved for components/Admin/* stability)
        // ============================================================
        "deep-void": "#0B0A0A",
        "void-dark": "#070606",
        "redmoon-crimson": "#E4191C",
        "redmoon-glow": "#F24D47",
        "hud-silver": "#F5F2EC",
        "orbital-grey": "#9A9289",
        surface: "#121010",
        "surface-elevated": "#1A1717",

        "neon-green": "#5EC492",
        "solar-yellow": "#E5A94C",
        "tech-blue": "#5BA4E6",
        "sunset-orange": "#D4846A",
        "accent-purple": "#9E7CF6",
        "accent-cyan": "#4EB8C8",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        // Legacy font aliases mapped cleanly to our new pairing so Admin never breaks
        orbitron: ["var(--font-display)", "system-ui", "sans-serif"],
        inter: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        display: ["3.75rem", { lineHeight: "1.06", letterSpacing: "-0.03em" }],
        headline: ["2.25rem", { lineHeight: "1.14", letterSpacing: "-0.025em" }],
        title: ["1.5rem", { lineHeight: "1.25", letterSpacing: "-0.015em" }],
        "body-lg": ["1.125rem", { lineHeight: "1.65" }],
      },
      spacing: {
        18: "4.5rem",
        22: "5.5rem",
        26: "6.5rem",
        30: "7.5rem",
      },
      backdropBlur: {
        glass: "12px",
        "glass-heavy": "20px",
      },
      boxShadow: {
        folio: "0 24px 64px -20px rgba(0, 0, 0, 0.72), 0 8px 20px -10px rgba(0, 0, 0, 0.5)",
        elevated: "0 12px 32px -12px rgba(0, 0, 0, 0.55)",
        panel: "0 16px 40px -16px rgba(0, 0, 0, 0.65)",
      },
      borderRadius: {
        plate: "4px",
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      transitionTimingFunction: {
        eclipse: "cubic-bezier(0.16, 1, 0.3, 1)",
        premium: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      transitionDuration: {
        320: "320ms",
        400: "400ms",
      },
    },
  },
  plugins: [],
};

export default config;
