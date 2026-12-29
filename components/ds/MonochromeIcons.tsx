import type { SVGProps } from "react";

export type SocialKind =
  | "github"
  | "x"
  | "discord"
  | "email"
  | "linkedin"
  | "docs"
  | "youtube"
  | "producthunt"
  | "crunchbase"
  | "wikidata"
  | "instagram"
  | "phone"
  | "web";

/** Infers the canonical monochrome social icon from a platform name, label, or URL. */
export function inferSocialKind(hint: string): SocialKind {
  const s = hint.toLowerCase();
  if (s.includes("github")) return "github";
  if (s === "x" || s.includes("twitter") || s.includes("x.com")) return "x";
  if (s.includes("discord")) return "discord";
  if (s.includes("mail") || s.includes("email") || s.includes("@")) return "email";
  if (s.includes("linkedin")) return "linkedin";
  if (s.includes("doc") || s.includes("learn") || s.includes("guide")) return "docs";
  if (s.includes("youtube") || s.includes("youtu.be")) return "youtube";
  if (s.includes("producthunt") || s.includes("product hunt")) return "producthunt";
  if (s.includes("crunchbase")) return "crunchbase";
  if (s.includes("wikidata")) return "wikidata";
  if (s.includes("instagram")) return "instagram";
  if (s.includes("tel:") || s.includes("phone")) return "phone";
  return "web";
}

interface SocialIconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  kind: SocialKind;
}

/** Bare monochrome social/profile glyph (no background square or tinted tile). */
export function SocialIcon({ kind, className = "w-4 h-4 shrink-0", ...props }: SocialIconProps) {
  const base = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    "aria-hidden": true as const,
    className,
    ...props,
  };

  switch (kind) {
    case "github":
      return (
        <svg {...base} fill="currentColor">
          <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.55-1.14-4.55-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.72 0 0 .84-.28 2.75 1.05A9.36 9.36 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.27 10.27 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
        </svg>
      );

    case "x":
      return (
        <svg {...base} fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      );

    case "discord":
      return (
        <svg {...base} fill="currentColor">
          <path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.61 1.25a18.3 18.3 0 0 0-5.48 0 12.6 12.6 0 0 0-.62-1.25.07.07 0 0 0-.08-.04A19.7 19.7 0 0 0 3.68 4.37a.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-2a.07.07 0 0 0-.04-.1 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1-.01-.12c.13-.09.25-.19.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01c.12.1.24.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.9a.08.08 0 0 0-.04.1c.36.7.77 1.37 1.22 2a.08.08 0 0 0 .08.03 19.8 19.8 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" />
        </svg>
      );

    case "linkedin":
      return (
        <svg {...base} fill="currentColor">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14ZM8.34 18.34v-7.82H5.74v7.82h2.6Zm-1.3-8.89a1.51 1.51 0 1 0 0-3.02 1.51 1.51 0 0 0 0 3.02Zm11.3 8.89v-4.29c0-2.3-1.23-3.37-2.87-3.37-1.32 0-1.91.73-2.24 1.24v-1.06h-2.6c.03.69 0 7.48 0 7.48h2.6v-4.18c0-.22.02-.45.08-.61.18-.45.59-.91 1.28-.91.9 0 1.26.69 1.26 1.7v4h2.49Z" />
        </svg>
      );

    case "email":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="1.5" />
          <path d="m3.5 6.5 8.5 6 8.5-6" />
        </svg>
      );

    case "docs":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17.5H6.5A2.5 2.5 0 0 0 4 23V5.5Z" />
          <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17.5h5.5A2.5 2.5 0 0 1 20 23V5.5Z" />
        </svg>
      );

    case "youtube":
      return (
        <svg {...base} fill="currentColor">
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46a2.75 2.75 0 0 0-1.94 1.95C2 8.91 2 12.5 2 12.5s0 3.59.42 5.31a2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95c.42-1.72.42-5.31.42-5.31s0-3.59-.42-5.31ZM10 15.65V9.35l5.2 3.15L10 15.65Z" />
        </svg>
      );

    case "producthunt":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 16V8h3.2a2.5 2.5 0 0 1 0 5H9.5" />
        </svg>
      );

    case "crunchbase":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M10.4 10.6a2.4 2.4 0 1 0 0 2.8" />
          <path d="M13.5 8.5v7" />
          <circle cx="15.8" cy="12.5" r="2.2" />
        </svg>
      );

    case "wikidata":
      return (
        <svg {...base} fill="currentColor">
          <rect x="2.5" y="5" width="2" height="14" />
          <rect x="6" y="5" width="3.2" height="14" />
          <rect x="10.8" y="5" width="1.6" height="14" />
          <rect x="14" y="5" width="3.2" height="14" />
          <rect x="18.8" y="5" width="2.7" height="14" />
        </svg>
      );

    case "instagram":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="4.5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );

    case "phone":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6.6 3.5h3.1l1.4 3.6-2 1.7a12 12 0 0 0 6.1 6.1l1.7-2 3.6 1.4v3.1a1.6 1.6 0 0 1-1.7 1.6A15.4 15.4 0 0 1 5 5.2a1.6 1.6 0 0 1 1.6-1.7Z" />
        </svg>
      );

    default:
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M3.5 12h17" />
          <path d="M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" />
        </svg>
      );
  }
}

export type TechKind =
  | "react"
  | "typescript"
  | "javascript"
  | "nextjs"
  | "tailwind"
  | "threejs"
  | "maplibre"
  | "openstreetmap"
  | "cloudflare"
  | "firebase"
  | "framer"
  | "nodejs"
  | "postgresql"
  | "python"
  | "rust"
  | "swift"
  | "vercel"
  | "docker"
  | "ai"
  | "generic";

export function inferTechKind(name: string): TechKind {
  const s = name.toLowerCase().trim();
  if (s.includes("react") || s === "r3f") return "react";
  if (s.includes("typescript") || s === "ts") return "typescript";
  if (s.includes("javascript") || s === "js") return "javascript";
  if (s.includes("next")) return "nextjs";
  if (s.includes("tailwind")) return "tailwind";
  if (s.includes("three") || s.includes("webgl") || s.includes("glsl")) return "threejs";
  if (s.includes("maplibre")) return "maplibre";
  if (s.includes("openstreetmap") || s === "osm") return "openstreetmap";
  if (s.includes("cloudflare")) return "cloudflare";
  if (s.includes("firebase") || s.includes("firestore")) return "firebase";
  if (s.includes("framer")) return "framer";
  if (s.includes("node")) return "nodejs";
  if (s.includes("postgres") || s.includes("supabase") || s.includes("sql")) return "postgresql";
  if (s.includes("python")) return "python";
  if (s.includes("rust")) return "rust";
  if (s.includes("swift") || s.includes("ios")) return "swift";
  if (s.includes("vercel")) return "vercel";
  if (s.includes("docker")) return "docker";
  if (s.includes("claude") || s.includes("openai") || s.includes("gemini") || s.includes("llm") || s === "ai") return "ai";
  return "generic";
}

interface TechIconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  name: string;
}

/** Bare monochrome framework/technology glyph with clean geometric fallback. */
export function TechIcon({ name, className = "w-3.5 h-3.5 shrink-0", ...props }: TechIconProps) {
  const kind = inferTechKind(name);
  const base = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    "aria-hidden": true as const,
    className,
    ...props,
  };

  switch (kind) {
    case "react":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
        </svg>
      );

    case "typescript":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M7 10.5h5M9.5 10.5V17" />
          <path d="M17 11.4c-.3-.6-1-.9-1.8-.9-1 0-1.7.5-1.7 1.3 0 1.9 3.7 1.1 3.7 3.4 0 1.1-.9 1.8-2.1 1.8-1 0-1.8-.4-2.1-1.1" />
        </svg>
      );

    case "javascript":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M10.5 10.5v5.2a1.6 1.6 0 0 1-3 0.6" />
          <path d="M17 11.4c-.3-.6-1-.9-1.7-.9-1 0-1.6.5-1.6 1.3 0 1.8 3.5 1.1 3.5 3.3 0 1.1-.8 1.9-2 1.9-.9 0-1.7-.4-2-1.1" />
        </svg>
      );

    case "nextjs":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 16V8.5L17 18.5" />
          <path d="M15.5 8.5v4.5" />
        </svg>
      );

    case "tailwind":
      return (
        <svg {...base} fill="currentColor">
          <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.39 10.83 14.53 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.17 14.47 6 12 6ZM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.39 16.83 9.53 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.17 9.47 12 7 12Z" />
        </svg>
      );

    case "threejs":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
          <path d="M4 18.5 11.5 3.5 20 18.5H4Z" />
          <path d="M8 18.5 11.8 11l3.8 7.5" />
          <path d="M7.8 11h7.6" />
        </svg>
      );

    case "maplibre":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z" />
          <path d="M9 4v13.5M15 6.5V20" />
        </svg>
      );

    case "openstreetmap":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M16.2 16.2 21 21" />
          <path d="M7 12.5c1.5-2 3-3 4.5-3s2.5 1.2 3.5 3" />
          <circle cx="11" cy="8.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );

    case "cloudflare":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6.5 17.5h11.2a3.3 3.3 0 0 0 .5-6.56 5 5 0 0 0-9.6-1.44A3.8 3.8 0 0 0 6.5 17.5Z" />
          <path d="M2.5 14h2.5M3.5 17h1.5" />
        </svg>
      );

    case "firebase":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5.5 17.5 8 4.5l4 6.5 3.5-4.5 3 11L12 21l-6.5-3.5Z" />
          <path d="M5.5 17.5 12 11" />
        </svg>
      );

    case "framer":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round">
          <path d="M5.5 3.5h13v5.5H12L5.5 3.5Z" />
          <path d="M5.5 9h6.5l6.5 6H5.5V9Z" />
          <path d="M5.5 15h6.5v5.5L5.5 15Z" />
        </svg>
      );

    case "nodejs":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
          <path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z" />
          <path d="M9.5 14.8V9.2l5 5.6V9.2" strokeLinecap="round" />
        </svg>
      );

    case "postgresql":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="6.5" rx="7" ry="2.8" />
          <path d="M5 6.5v11c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8v-11" />
          <path d="M5 12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8" />
        </svg>
      );

    case "python":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3.5c-3 0-3.5 1.3-3.5 2.7v2.3h5.5v1H7c-1.8 0-3.5 1.1-3.5 3.5s1.4 3.5 3.1 3.5h1.9v-2.2c0-1.6 1.2-2.8 3-2.8h4c1.5 0 2.5-1.1 2.5-2.5V6.2c0-1.5-1.2-2.7-3.5-2.7H12Z" />
          <path d="M12 20.5c3 0 3.5-1.3 3.5-2.7v-2.3H10v-1h7c1.8 0 3.5-1.1 3.5-3.5" />
        </svg>
      );

    case "rust":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8" />
          <path d="M9 15.5v-7h3.5a2 2 0 0 1 0 4H9m3.2 0 2.8 3" />
        </svg>
      );

    case "swift":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 15.5c4 3.8 10.5 4.2 15-.2-3-2.4-2.5-6.8-5.5-10.8 1.2 3.2.8 6-1.2 7.8-2.6-2-5.3-4.6-6.8-6.3 1.5 2.7 3.2 5.3 4.5 7-2.2-.8-4.2-1.8-6-3.2 0 2.2.8 4.2 0 5.7Z" />
        </svg>
      );

    case "vercel":
      return (
        <svg {...base} fill="currentColor">
          <path d="M12 4 21 19.5H3L12 4Z" />
        </svg>
      );

    case "docker":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 13.5h15.5c1.5 0 2.5-.8 2.5-2-.9-.4-1.8-.3-2.4.1-.3-1.2-1.1-2-2-2.4" />
          <path d="M3 13.5c.3 3.4 2.7 5.5 6.8 5.5 4.5 0 7.7-2.1 9-5.5" />
          <path d="M6 10.5h3v3H6zm3 0h3v3H9zm3 0h3v3h-3zm-3-3h3v3H9z" />
        </svg>
      );

    case "ai":
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="6" width="12" height="12" rx="1.5" />
          <path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5" />
          <path d="M10 12h4M12 10v4" />
        </svg>
      );

    default:
      return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="m8 9-3 3 3 3M16 9l3 3-3 3M13.5 7l-3 10" />
        </svg>
      );
  }
}

/** Bare inline monochrome tech item (icon + label, zero square box behind icon). */
export function TechItem({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-mono text-ink-secondary ${className}`}
    >
      <TechIcon name={name} className="w-3.5 h-3.5 text-ink-muted" />
      <span>{name}</span>
    </span>
  );
}
