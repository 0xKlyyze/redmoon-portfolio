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
        // Redmoon Instrument — Linear-caliber monochrome surface ladder
        ground: "#08090A",
        plane: "#0E0F12",
        elevated: "#14161A",
        "surface-hover": "#1A1D23",
        "surface-active": "#22262E",

        // Ink contrast ladder
        "ink-primary": "#F4F5F7",
        "ink-secondary": "#9A9FA8",
        "ink-tertiary": "#666B75",
        "ink-faint": "#454952",

        // Redmoon brand vermilion (sampled directly from the new flat logo)
        vermilion: {
          DEFAULT: "#E4191C",
          bright: "#F22C30",
          deep: "#B51215",
        },

        // Restrained semantic status tones
        "status-live": "#4ADE80",
        "status-beta": "#F0B949",
        "status-sunset": "#D88366",

        // Legacy palette aliases retained for components/Admin/*
        "deep-void": "#08090A",
        "void-dark": "#050607",
        "redmoon-crimson": "#E4191C",
        "redmoon-glow": "#F22C30",
        "hud-silver": "#E4E6EB",
        "orbital-grey": "#8A8F98",
        surface: "#0E0F12",
        "surface-elevated": "#14161A",
        "neon-green": "#4ADE80",
        "solar-yellow": "#F0B949",
        "tech-blue": "#60A5FA",
        "sunset-orange": "#D88366",
        "accent-purple": "#8B5CF6",
        "accent-cyan": "#06B6D4",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
        // Legacy aliases mapped cleanly onto Geist so Admin stays consistent without loading Orbitron or Inter
        orbitron: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        inter: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        display: ["3.5rem", { lineHeight: "1.06", letterSpacing: "-0.04em" }],
        "page-title": ["2.75rem", { lineHeight: "1.08", letterSpacing: "-0.035em" }],
        headline: ["2rem", { lineHeight: "1.15", letterSpacing: "-0.03em" }],
        section: ["1.375rem", { lineHeight: "1.22", letterSpacing: "-0.025em" }],
        title: ["1.125rem", { lineHeight: "1.3", letterSpacing: "-0.015em" }],
        "body-lg": ["1.0625rem", { lineHeight: "1.6", letterSpacing: "-0.01em" }],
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
        inspector: "0 24px 64px -16px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.08)",
        dialog: "0 32px 80px -20px rgba(0, 0, 0, 0.84), 0 0 0 1px rgba(255, 255, 255, 0.09)",
        dock: "0 14px 40px -10px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(255, 255, 255, 0.09)",
        // Legacy Admin shadows
        elevated: "0 8px 32px rgba(0, 0, 0, 0.45), 0 2px 8px rgba(0, 0, 0, 0.3)",
        panel: "0 4px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.25rem",
      },
      transitionTimingFunction: {
        instrument: "cubic-bezier(0.22, 1, 0.36, 1)",
        premium: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      transitionDuration: {
        "400": "400ms",
      },
    },
  },
  plugins: [],
};

export default config;
