import type { SVGProps } from "react";

type GlyphProps = Omit<SVGProps<SVGSVGElement>, "children">;

export type SocialPlatform =
  | "github"
  | "x"
  | "twitter"
  | "discord"
  | "email"
  | "linkedin"
  | "youtube"
  | "instagram"
  | "docs"
  | "producthunt"
  | "crunchbase"
  | "wikidata"
  | "phone"
  | "location"
  | "globe";

/**
 * Bare monochrome social & external-channel glyphs (zero square tiles behind them).
 * Uniform 24x24 optical frame using currentColor so every surface controls contrast cleanly.
 */
export function SocialGlyph({
  platform,
  className = "w-4 h-4",
  ...props
}: { platform: SocialPlatform | string } & GlyphProps) {
  const key = platform.toLowerCase().trim();
  const iconClass = `shrink-0 ${className}`;

  if (key === "github" || key.includes("github.com")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true" {...props}>
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
      </svg>
    );
  }

  if (key === "x" || key === "twitter" || key.includes("x.com") || key.includes("twitter.com")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true" {...props}>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
      </svg>
    );
  }

  if (key === "discord" || key.includes("discord.")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true" {...props}>
        <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
      </svg>
    );
  }

  if (key === "linkedin" || key.includes("linkedin.com")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true" {...props}>
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
      </svg>
    );
  }

  if (key === "youtube" || key.includes("youtube.com")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true" {...props}>
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
      </svg>
    );
  }

  if (key === "instagram" || key.includes("instagram.com")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5" />
        <circle cx="12" cy="12" r="4.25" />
        <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (key === "email" || key === "mail" || key.startsWith("mailto:")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
        <path d="M3.5 6.5L12 13l8.5-6.5" />
      </svg>
    );
  }

  if (key === "docs" || key === "documentation" || key === "book") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z" />
        <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 1.5V5.5Z" />
      </svg>
    );
  }

  if (key === "producthunt" || key.includes("producthunt.com")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <circle cx="12" cy="12" r="9.25" />
        <path d="M9.5 16.5V7.5h3.4a2.7 2.7 0 0 1 0 5.4H9.5" />
      </svg>
    );
  }

  if (key === "crunchbase" || key.includes("crunchbase.com")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M10.5 10.3a2.7 2.7 0 1 0 0 3.4" />
        <path d="M13.8 8v8" />
        <circle cx="16.2" cy="12.5" r="2.3" />
      </svg>
    );
  }

  if (key === "wikidata" || key.includes("wikidata.org")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true" {...props}>
        <rect x="3" y="5" width="2" height="14" />
        <rect x="6.5" y="5" width="3.5" height="14" />
        <rect x="11.5" y="5" width="1.8" height="14" />
        <rect x="15" y="5" width="3.5" height="14" />
        <rect x="20" y="5" width="1.5" height="14" />
      </svg>
    );
  }

  if (key === "phone" || key.startsWith("tel:")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M21 16.5v2.7a1.8 1.8 0 0 1-1.96 1.8A17.8 17.8 0 0 1 3 4.96 1.8 1.8 0 0 1 4.8 3h2.7a1.8 1.8 0 0 1 1.8 1.55c.11.86.32 1.7.62 2.5a1.8 1.8 0 0 1-.4 1.9l-1.15 1.15a14.4 14.4 0 0 0 5.53 5.53l1.15-1.15a1.8 1.8 0 0 1 1.9-.4c.8.3 1.64.51 2.5.62A1.8 1.8 0 0 1 21 16.5Z" />
      </svg>
    );
  }

  if (key === "location" || key === "address") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
        <circle cx="12" cy="10" r="2.25" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 12h17" />
      <path d="M12 3a13.5 13.5 0 0 1 0 18A13.5 13.5 0 0 1 12 3Z" />
    </svg>
  );
}

/**
 * Bare monochrome framework & infrastructure glyphs matched cleanly by tech stack name.
 * Falls back to a crisp geometric orbital-code mark for unrecognized stack entries.
 */
export function TechGlyph({
  name,
  className = "w-3.5 h-3.5",
  ...props
}: { name: string } & GlyphProps) {
  const key = name.toLowerCase().trim();
  const iconClass = `shrink-0 ${className}`;

  // React / React Native
  if (key.includes("react")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={iconClass} aria-hidden="true" {...props}>
        <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
      </svg>
    );
  }

  // TypeScript
  if (key === "ts" || key.includes("typescript")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <rect x="3" y="3" width="18" height="18" rx="2.5" />
        <path d="M7.5 10.5h5M10 10.5V17" />
        <path d="M17.2 11.4c-.4-.6-1.1-.9-1.9-.9-1.2 0-2 .6-2 1.5 0 1 .7 1.3 2 1.6 1.3.3 2.1.7 2.1 1.8 0 1.1-.9 1.8-2.3 1.8-1 0-1.9-.4-2.4-1.1" />
      </svg>
    );
  }

  // Next.js
  if (key.includes("next")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <circle cx="12" cy="12" r="9.25" />
        <path d="M8.5 16V8.5l8 10.2" />
        <path d="M15.5 8.5v4.5" />
      </svg>
    );
  }

  // Tailwind CSS
  if (key.includes("tailwind")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true" {...props}>
        <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.47 6 12 6Zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.47 12 7 12Z" />
      </svg>
    );
  }

  // MapLibre GL
  if (key.includes("maplibre")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M3 6.5L9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z" />
        <path d="M9 4v13.5M15 6.5V20" />
      </svg>
    );
  }

  // OpenStreetMap
  if (key.includes("openstreetmap") || key === "osm") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <circle cx="11" cy="11" r="7.5" />
        <path d="M16.5 16.5L21 21" />
        <path d="M7.5 11.5L11 7l3.5 4.5L11 15l-3.5-3.5Z" />
      </svg>
    );
  }

  // Cloudflare / Cloudflare Pages / Workers
  if (key.includes("cloudflare")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M7.5 18h10.2a3.3 3.3 0 0 0 .5-6.56A5.5 5.5 0 0 0 7.45 9.6 4.2 4.2 0 0 0 7.5 18Z" />
        <path d="M17.5 18h2.5" />
      </svg>
    );
  }

  // Firebase / Firestore
  if (key.includes("firebase") || key.includes("firestore")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M5 17.5L8.2 4.5l3.6 6.7 3.8-4.2L19 17.5 12 21l-7-3.5Z" />
        <path d="M5 17.5l6.8-6.3" />
      </svg>
    );
  }

  // Three.js / WebGL / R3F
  if (key.includes("three") || key.includes("webgl") || key.includes("r3f")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M4 19L12 4l8 15H4Z" />
        <path d="M8 19l4-7.5L16 19" />
        <path d="M8 11.5h8" />
      </svg>
    );
  }

  // Framer Motion
  if (key.includes("framer") || key.includes("motion")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M6 3h12v6h-6L6 3Z" />
        <path d="M6 9h6l6 6H6V9Z" />
        <path d="M6 15h6v6l-6-6Z" />
      </svg>
    );
  }

  // Node.js
  if (key.includes("node")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M12 2.5L20 7v10l-8 4.5L4 17V7l8-4.5Z" />
        <path d="M9.5 15V9.5l5 5.5V9.5" />
      </svg>
    );
  }

  // Python
  if (key.includes("python")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M12 3c-3 0-4 1.2-4 3v2h5v1H7c-2.2 0-3.5 1.4-3.5 3.8S4.8 16.5 7 16.5h1.5V14c0-1.7 1.3-3 3-3h4c1.4 0 2.5-1.1 2.5-2.5V6c0-1.8-1.4-3-6-3Z" />
        <path d="M12 21c3 0 4-1.2 4-3v-2h-5v-1h6c2.2 0 3.5-1.4 3.5-3.8S19.2 7.5 17 7.5h-1.5V10c0 1.7-1.3 3-3 3h-4c-1.4 0-2.5 1.1-2.5 2.5V18c0 1.8 1.4 3 6 3Z" />
      </svg>
    );
  }

  // PostgreSQL / SQL / Supabase / Database
  if (key.includes("postgres") || key.includes("sql") || key.includes("supabase") || key.includes("db")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <ellipse cx="12" cy="6" rx="7.5" ry="3" />
        <path d="M4.5 6v12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6" />
        <path d="M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3" />
      </svg>
    );
  }

  // Swift / iOS
  if (key.includes("swift") || key === "ios") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M20 17.5c-4.5 2.5-11.5 1.2-15.5-3.8 3.2 1.8 6.8 1.6 8.8.4C9.5 11.4 6.8 8 5.8 5.2c2.8 2.4 6 4.4 8.2 5.2-1.4-2.2-2.6-4.5-3-6.4 3.2 2.8 6.6 6.2 7.2 10.2.8.8 1.4 2 1.8 3.3Z" />
      </svg>
    );
  }

  // Rust
  if (key.includes("rust")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <circle cx="12" cy="12" r="7" />
        <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
        <circle cx="12" cy="12" r="2.2" />
      </svg>
    );
  }

  // Vite
  if (key.includes("vite")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M13 2.5L4.5 13.5H12l-1 8 8.5-11H12l1-8Z" />
      </svg>
    );
  }

  // Vercel
  if (key.includes("vercel")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={iconClass} aria-hidden="true" {...props}>
        <path d="M12 4L21 19.5H3L12 4Z" />
      </svg>
    );
  }

  // Docker
  if (key.includes("docker")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <path d="M3 13.5h15.5c.8 0 1.8-.3 2.5-1.2-.5-.8-1.5-1-2.2-.8.2-1-.2-2-1-2.5-.7.7-.9 1.7-.7 2.5H3c0 4.5 3.2 7 8 7s8.2-2.4 9.5-6" />
        <path d="M6.5 10.5h3v3h-3zM9.5 10.5h3v3h-3zM12.5 10.5h3v3h-3zM9.5 7.5h3v3h-3z" />
      </svg>
    );
  }

  // AI / LLM / Claude / OpenAI / Agents / MCP
  if (key.includes("ai") || key.includes("claude") || key.includes("llm") || key.includes("agent") || key.includes("mcp") || key.includes("gemini")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
      </svg>
    );
  }

  // Clean geometric fallback (precision code / bracket orbital mark)
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={iconClass} aria-hidden="true" {...props}>
      <path d="M8.5 7L3.5 12l5 5" />
      <path d="M15.5 7l5 5-5 5" />
      <path d="M13.5 5.5l-3 13" />
    </svg>
  );
}
