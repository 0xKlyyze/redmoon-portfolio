import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export type SocialPlatform =
  | "github"
  | "x"
  | "twitter"
  | "discord"
  | "email"
  | "mail"
  | "support"
  | "linkedin"
  | "docs"
  | "youtube"
  | "instagram"
  | "producthunt"
  | "crunchbase"
  | "wikidata"
  | "phone"
  | "globe";

/**
 * Bare monochrome social and platform marks (currentColor, zero container chrome).
 * Server-safe SVG components.
 */
export function SocialGlyph({
  platform,
  className = "h-4 w-4 shrink-0",
  ...rest
}: { platform: string } & IconProps) {
  const key = platform.toLowerCase().trim();

  if (key.includes("github")) {
    return (
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className} {...rest}>
        <path d="M8 0.5A7.5 7.5 0 0 0 5.63 15.12c.38.07.52-.16.52-.36v-1.27c-2.1.46-2.54-1.01-2.54-1.01-.34-.87-.84-1.1-.84-1.1-.69-.47.05-.46.05-.46.76.05 1.16.78 1.16.78.67 1.16 1.77.82 2.2.63.07-.49.26-.82.48-1.01-1.68-.19-3.44-.84-3.44-3.73 0-.82.3-1.5.78-2.02-.08-.19-.34-.96.07-2 0 0 .64-.2 2.08.78a7.2 7.2 0 0 1 3.78 0c1.44-.98 2.08-.78 2.08-.78.41 1.04.15 1.81.07 2 .49.52.78 1.2.78 2.02 0 2.9-1.77 3.54-3.45 3.73.27.23.51.69.51 1.4v2.07c0 .2.14.44.52.36A7.5 7.5 0 0 0 8 0.5Z" />
      </svg>
    );
  }

  if (key === "x" || key.includes("twitter")) {
    return (
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className} {...rest}>
        <path d="M9.42 6.86 14.98.5h-1.32L8.83 6.02 4.98.5H.5l5.83 8.33L.5 15.5h1.32l5.1-5.83 4.07 5.83h4.48L9.42 6.86Zm-1.81 2.07-.59-.83L2.3 1.48h2.03l3.8 5.33.59.83 4.94 6.94h-2.03L7.61 8.93Z" />
      </svg>
    );
  }

  if (key.includes("discord")) {
    return (
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className} {...rest}>
        <path d="M13.55 2.98a13.2 13.2 0 0 0-3.26-1.01c-.14.25-.3.59-.41.85a12.2 12.2 0 0 0-3.76 0c-.11-.26-.28-.6-.42-.85-1.15.2-2.24.54-3.26 1.01C.38 6.06-.18 9.06.1 12.02a13.3 13.3 0 0 0 4 2.02c.32-.44.61-.91.86-1.4a8.6 8.6 0 0 1-1.35-.65c.11-.08.22-.17.33-.26a9.45 9.45 0 0 0 8.12 0c.11.09.22.18.33.26-.43.26-.88.47-1.35.65.25.5.54.96.86 1.4a13.25 13.25 0 0 0 4-2.02c.33-3.44-.56-6.41-2.35-9.04ZM5.35 10.2c-.78 0-1.42-.72-1.42-1.6 0-.88.63-1.6 1.42-1.6.8 0 1.43.72 1.42 1.6 0 .88-.63 1.6-1.42 1.6Zm5.3 0c-.78 0-1.42-.72-1.42-1.6 0-.88.63-1.6 1.42-1.6.8 0 1.43.72 1.42 1.6 0 .88-.62 1.6-1.42 1.6Z" />
      </svg>
    );
  }

  if (key.includes("linkedin")) {
    return (
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className} {...rest}>
        <path d="M2.75 1.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5ZM1.6 5.5h2.3v9H1.6v-9Zm4 0h2.2v1.23h.03c.31-.58 1.06-1.23 2.2-1.23 2.35 0 2.78 1.54 2.78 3.55v5.45h-2.3V9.67c0-1.15-.02-2.63-1.6-2.63-1.61 0-1.85 1.25-1.85 2.55v4.91H5.6v-9Z" />
      </svg>
    );
  }

  if (key.includes("mail") || key === "email") {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true" className={className} {...rest}>
        <rect x="1.5" y="3" width="13" height="10" rx="1" />
        <path d="M2 3.75 8 8.5l6-4.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (key.includes("support")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true" className={className} {...rest}>
        <circle cx="8" cy="8" r="6.25" />
        <circle cx="8" cy="8" r="2.5" />
        <path d="M3.6 3.6 6.2 6.2M12.4 3.6 9.8 6.2M3.6 12.4 6.2 9.8M12.4 12.4 9.8 9.8" />
      </svg>
    );
  }

  if (key.includes("doc")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true" className={className} {...rest}>
        <path d="M2.5 2.5h4.25A2.25 2.25 0 0 1 9 4.75V13.5a1.5 1.5 0 0 0-1.5-1.5h-5V2.5Z" strokeLinejoin="round" />
        <path d="M13.5 2.5H9.25A2.25 2.25 0 0 0 7 4.75V13.5A1.5 1.5 0 0 1 8.5 12h5V2.5Z" strokeLinejoin="round" />
      </svg>
    );
  }

  if (key.includes("youtube")) {
    return (
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className} {...rest}>
        <path d="M14.7 4.2a1.85 1.85 0 0 0-1.3-1.3C12.25 2.6 8 2.6 8 2.6s-4.25 0-5.4.3A1.85 1.85 0 0 0 1.3 4.2C1 5.35 1 8 1 8s0 2.65.3 3.8a1.85 1.85 0 0 0 1.3 1.3c1.15.3 5.4.3 5.4.3s4.25 0 5.4-.3a1.85 1.85 0 0 0 1.3-1.3C15 10.65 15 8 15 8s0-2.65-.3-3.8ZM6.6 10.3V5.7L10.6 8l-4 2.3Z" />
      </svg>
    );
  }

  if (key.includes("instagram")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true" className={className} {...rest}>
        <rect x="2" y="2" width="12" height="12" rx="3.2" />
        <circle cx="8" cy="8" r="2.75" />
        <circle cx="11.4" cy="4.6" r="0.65" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (key.includes("product") || key === "producthunt") {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true" className={className} {...rest}>
        <circle cx="8" cy="8" r="6.25" />
        <path d="M6.25 11.25V4.75h2.2a1.75 1.75 0 0 1 0 3.5h-2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (key.includes("crunchbase")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true" className={className} {...rest}>
        <rect x="1.75" y="1.75" width="12.5" height="12.5" rx="1.5" />
        <path d="M6.9 6.6a1.7 1.7 0 1 0 0 2.8M9.3 4.8v5.9m0-3.2a1.65 1.65 0 1 1 0 3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (key.includes("wikidata")) {
    return (
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className} {...rest}>
        <rect x="1.5" y="3" width="1.2" height="10" />
        <rect x="3.8" y="3" width="2.2" height="10" />
        <rect x="7.1" y="3" width="1.2" height="10" />
        <rect x="9.4" y="3" width="2.2" height="10" />
        <rect x="12.8" y="3" width="1.7" height="10" />
      </svg>
    );
  }

  if (key.includes("phone") || key.includes("tel")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true" className={className} {...rest}>
        <path d="M4.2 2.25h2.2l1 2.75-1.35 1.05a7.5 7.5 0 0 0 3.9 3.9l1.05-1.35 2.75 1v2.2a1.2 1.2 0 0 1-1.2 1.2A10.25 10.25 0 0 1 3 3.45a1.2 1.2 0 0 1 1.2-1.2Z" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true" className={className} {...rest}>
      <circle cx="8" cy="8" r="6.25" />
      <ellipse cx="8" cy="8" rx="2.9" ry="6.25" />
      <path d="M2 8h12" />
    </svg>
  );
}

/**
 * Bare monochrome framework / technology stack glyphs (currentColor, zero tiles).
 * Matches common frameworks and gracefully falls back to a crisp geometric node.
 */
export function TechGlyph({
  name,
  className = "h-3.5 w-3.5 shrink-0",
  ...rest
}: { name: string } & IconProps) {
  const key = name.toLowerCase().trim();

  if (key.includes("react")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden="true" className={className} {...rest}>
        <circle cx="8" cy="8" r="1.25" fill="currentColor" stroke="none" />
        <ellipse cx="8" cy="8" rx="6.5" ry="2.55" />
        <ellipse cx="8" cy="8" rx="6.5" ry="2.55" transform="rotate(60 8 8)" />
        <ellipse cx="8" cy="8" rx="6.5" ry="2.55" transform="rotate(120 8 8)" />
      </svg>
    );
  }

  if (key.includes("typescript") || key === "ts") {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <rect x="1.75" y="1.75" width="12.5" height="12.5" rx="1" />
        <path d="M4.2 6.2h3.6M6 6.2v5.3M11.8 7.3a1.35 1.35 0 0 0-2.55.55c0 .75.65 1 1.4 1.25.75.25 1.25.55 1.25 1.25a1.4 1.4 0 0 1-2.65.65" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (key.includes("javascript") || key === "js") {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <rect x="1.75" y="1.75" width="12.5" height="12.5" rx="1" />
        <path d="M6.8 6.2v4.1a1.25 1.25 0 0 1-2.45.35M11.8 7.3a1.35 1.35 0 0 0-2.55.55c0 .75.65 1 1.4 1.25.75.25 1.25.55 1.25 1.25a1.4 1.4 0 0 1-2.65.65" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (key.includes("next")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <circle cx="8" cy="8" r="6.25" />
        <path d="M5.5 11.2V5.3l6.1 7.6M10.5 5.3v3.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (key.includes("maplibre")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <path d="M8 14s4.5-3.85 4.5-7.65a4.5 4.5 0 1 0-9 0C3.5 10.15 8 14 8 14Z" strokeLinejoin="round" />
        <polygon points="8,4.2 10,6.6 8,9 6,6.6" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (key.includes("openstreetmap") || key === "osm") {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <path d="M1.75 4.2 5.75 2.6l4.5 1.8 4-1.6v9l-4 1.6-4.5-1.8-4 1.6v-9Z" strokeLinejoin="round" />
        <path d="M5.75 2.6v9M10.25 4.4v9" />
      </svg>
    );
  }

  if (key.includes("cloudflare")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <path d="M4.2 11.75h8.1a2.2 2.2 0 0 0 .35-4.37 3.7 3.7 0 0 0-7.08-1.03A2.75 2.75 0 0 0 4.2 11.75Z" strokeLinejoin="round" />
        <path d="M1.75 11.75h1.1" strokeLinecap="round" />
      </svg>
    );
  }

  if (key.includes("firebase") || key.includes("firestore")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <path d="M3.2 12.1 5.1 2.4l2.7 4.7 3.1-2.8 1.9 7.8L8 14.35l-4.8-2.25Z" strokeLinejoin="round" />
        <path d="M3.2 12.1 10.9 4.3" />
      </svg>
    );
  }

  if (key.includes("tailwind")) {
    return (
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className} {...rest}>
        <path d="M8 3.6c-1.9 0-3.1.95-3.6 2.85.72-.95 1.56-1.3 2.52-1.06.55.14.94.54 1.38.98.7.72 1.52 1.55 3.3 1.55 1.9 0 3.1-.95 3.6-2.85-.72.95-1.56 1.3-2.52 1.06-.55-.14-.94-.54-1.38-.98-.7-.72-1.52-1.55-3.3-1.55ZM4.4 7.9c-1.9 0-3.1.95-3.6 2.85.72-.95 1.56-1.3 2.52-1.06.55.14.94.54 1.38.98.7.72 1.52 1.55 3.3 1.55 1.9 0 3.1-.95 3.6-2.85-.72.95-1.56 1.3-2.52 1.06-.55-.14-.94-.54-1.38-.98-.7-.72-1.52-1.55-3.3-1.55Z" />
      </svg>
    );
  }

  if (key.includes("three") || key.includes("webgl") || key.includes("r3f")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true" className={className} {...rest}>
        <polygon points="8,1.8 14,13.2 2,13.2" strokeLinejoin="round" />
        <polygon points="8,7.4 11,13.2 5,13.2" strokeLinejoin="round" />
      </svg>
    );
  }

  if (key.includes("node")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <polygon points="8,1.6 13.6,4.8 13.6,11.2 8,14.4 2.4,11.2 2.4,4.8" strokeLinejoin="round" />
        <path d="M6 10.2V5.8l4 4.4V5.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (key.includes("python")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <path d="M8 2h2.2a1.8 1.8 0 0 1 1.8 1.8V7H6.2A2.2 2.2 0 0 0 4 9.2V11H3.2A1.7 1.7 0 0 1 1.5 9.3V6.7A1.7 1.7 0 0 1 3.2 5H8V2Z" strokeLinejoin="round" />
        <path d="M8 14H5.8A1.8 1.8 0 0 1 4 12.2V9h5.8A2.2 2.2 0 0 0 12 6.8V5h.8a1.7 1.7 0 0 1 1.7 1.7v2.6a1.7 1.7 0 0 1-1.7 1.7H8v3Z" strokeLinejoin="round" />
      </svg>
    );
  }

  if (key.includes("postgres") || key.includes("supabase") || key.includes("sql") || key.includes("redis")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <ellipse cx="8" cy="3.8" rx="5.2" ry="2" />
        <path d="M2.8 3.8v8.4c0 1.1 2.33 2 5.2 2s5.2-.9 5.2-2V3.8" />
        <path d="M2.8 8c0 1.1 2.33 2 5.2 2s5.2-.9 5.2-2" />
      </svg>
    );
  }

  if (key.includes("framer") || key.includes("motion")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <path d="M3.5 2h9v4h-4.5l4.5 4.5H8V14l-4.5-3.5V6h4.5L3.5 2Z" strokeLinejoin="round" />
      </svg>
    );
  }

  if (key.includes("ai") || key.includes("llm") || key.includes("agent") || key.includes("claude") || key.includes("gemini") || key.includes("openai")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <circle cx="8" cy="8" r="2.25" />
        <path d="M8 1.75v3M8 11.25v3M1.75 8h3M11.25 8h3M3.6 3.6l2.1 2.1M10.3 10.3l2.1 2.1M12.4 3.6l-2.1 2.1M5.7 10.3l-2.1 2.1" strokeLinecap="round" />
      </svg>
    );
  }

  if (key.includes("stripe")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true" className={className} {...rest}>
        <path d="M11 4.6c-.85-.55-2-.85-3.15-.85-1.65 0-2.65.72-2.65 1.85 0 2.55 6 1.55 6 4.75 0 1.45-1.35 2.4-3.35 2.4-1.35 0-2.65-.4-3.55-1.05" strokeLinecap="round" />
      </svg>
    );
  }

  if (key.includes("swift") || key.includes("ios") || key.includes("pwa") || key.includes("mobile")) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
        <rect x="4" y="1.75" width="8" height="12.5" rx="1.4" />
        <path d="M7 11.75h2" strokeLinecap="round" />
      </svg>
    );
  }

  // Clean architectural hexagonal terminal fallback
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={className} {...rest}>
      <polygon points="8,1.75 13.5,4.9 13.5,11.1 8,14.25 2.5,11.1 2.5,4.9" strokeLinejoin="round" />
      <circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Minimal architectural directional & utility glyphs for UI chrome.
 */
export function ArrowRightGlyph({ className = "h-3.5 w-3.5", ...rest }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={className} {...rest}>
      <path d="M2.5 8h10.5M9 3.75 13.25 8 9 12.25" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}

export function ArrowUpRightGlyph({ className = "h-3.5 w-3.5", ...rest }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={className} {...rest}>
      <path d="M4.25 11.75 11.75 4.25M5.5 4.25h6.25v6.25" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}

export function ArrowLeftGlyph({ className = "h-3.5 w-3.5", ...rest }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={className} {...rest}>
      <path d="M13.5 8H3M7 3.75 2.75 8 7 12.25" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}

export function CloseGlyph({ className = "h-4 w-4", ...rest }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={className} {...rest}>
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" strokeLinecap="square" />
    </svg>
  );
}

export function CheckGlyph({ className = "h-3.5 w-3.5", ...rest }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={className} {...rest}>
      <path d="M3 8.25 6.4 11.5 13 4.5" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}
