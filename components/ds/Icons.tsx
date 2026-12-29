import type { SVGProps } from "react";

type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  size?: number;
};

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
  | "crunchbase"
  | "producthunt"
  | "wikidata"
  | "phone"
  | "globe";

/** Maps a URL or free-form platform string to a normalized SocialPlatform key. */
export function resolveSocialPlatform(input: string): SocialPlatform {
  const s = input.toLowerCase();
  if (s.includes("github")) return "github";
  if (s.includes("x.com") || s === "x" || s.includes("twitter")) return "x";
  if (s.includes("discord")) return "discord";
  if (s.includes("mailto:") || s === "email" || s === "mail") return "email";
  if (s.includes("linkedin")) return "linkedin";
  if (s.includes("youtube") || s.includes("youtu.be")) return "youtube";
  if (s.includes("instagram")) return "instagram";
  if (s.includes("docs") || s.includes("documentation") || s.includes("/learn")) return "docs";
  if (s.includes("crunchbase")) return "crunchbase";
  if (s.includes("producthunt")) return "producthunt";
  if (s.includes("wikidata")) return "wikidata";
  if (s.includes("tel:") || s === "phone") return "phone";
  return "globe";
}

/**
 * Bare monochrome social & destination icon.
 * Always rendered naked (no tinted square background tiles behind it).
 */
export function SocialIcon({
  platform,
  size = 15,
  className = "shrink-0",
  ...rest
}: IconProps & { platform: string }) {
  const key = resolveSocialPlatform(platform);
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true as const,
    className,
    ...rest,
  };

  switch (key) {
    case "github":
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M12 2C6.48 2 2 6.58 2 12.24c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.9 1.56 2.35 1.11 2.92.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.36 9.36 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.24C22 6.58 17.52 2 12 2Z"
          />
        </svg>
      );
    case "x":
    case "twitter":
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"
          />
        </svg>
      );
    case "discord":
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M19.27 5.33A16.9 16.9 0 0 0 15.1 4c-.18.32-.39.75-.53 1.1a15.7 15.7 0 0 0-5.14 0C9.29 4.75 9.08 4.32 8.9 4a16.8 16.8 0 0 0-4.17 1.33C2.1 9.28 1.38 13.13 1.74 16.92a17.1 17.1 0 0 0 5.11 2.63c.41-.57.78-1.18 1.1-1.82-.6-.23-1.18-.52-1.73-.85.15-.11.29-.22.43-.34 3.33 1.56 6.95 1.56 10.24 0 .14.12.28.23.43.34-.55.33-1.13.62-1.73.85.32.64.69 1.25 1.1 1.82a17.05 17.05 0 0 0 5.11-2.63c.42-4.4-.72-8.21-2.53-11.59ZM8.68 14.59c-.99 0-1.8-.92-1.8-2.04s.8-2.04 1.8-2.04c1.01 0 1.82.92 1.8 2.04 0 1.12-.8 2.04-1.8 2.04Zm6.64 0c-.99 0-1.8-.92-1.8-2.04s.8-2.04 1.8-2.04c1.01 0 1.82.92 1.8 2.04 0 1.12-.79 2.04-1.8 2.04Z"
          />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M4.98 3.5a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5ZM3 9h4v12H3V9Zm7 0h3.8v1.64h.05c.53-1 1.82-2.06 3.75-2.06 4.01 0 4.75 2.64 4.75 6.07V21h-4v-5.6c0-1.34-.03-3.06-1.86-3.06-1.87 0-2.16 1.46-2.16 2.96V21h-4V9Z"
          />
        </svg>
      );
    case "youtube":
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.92 4.78 12 4.78 12 4.78s-5.92 0-7.64.46a2.75 2.75 0 0 0-1.94 1.95A28.8 28.8 0 0 0 2 12a28.8 28.8 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.72.46 7.64.46 7.64.46s5.92 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.8 28.8 0 0 0 22 12a28.8 28.8 0 0 0-.42-4.81ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z"
          />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
        </svg>
      );
    case "email":
      return (
        <svg {...common}>
          <rect x="2.5" y="4.5" width="19" height="15" rx="2.2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M3.5 6.5 12 12.75 20.5 6.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "docs":
      return (
        <svg {...common}>
          <path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v16.5H7A2.5 2.5 0 0 0 4.5 22V5.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M4.5 19.5A2.5 2.5 0 0 1 7 17h12.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M8.5 8h7M8.5 11.5h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "crunchbase":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.7" />
          <path d="M10.8 10.2a2.6 2.6 0 1 0 0 3.6M13.8 8v8m0-3.7a2.2 2.2 0 1 1 0 3.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "producthunt":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
          <path d="M9.5 16.5V7.5h3.3a2.7 2.7 0 0 1 0 5.4H9.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "wikidata":
      return (
        <svg {...common}>
          <path d="M3.5 6v12M6.5 6v12M10 6v12M13.5 6v12M16 6v12M20 6v12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "phone":
      return (
        <svg {...common}>
          <path d="M5.5 4h3.2l1.6 4.2-2 1.5a12.5 12.5 0 0 0 6 6l1.5-2L20 15.3v3.2a1.5 1.5 0 0 1-1.6 1.5A15.5 15.5 0 0 1 4 5.6 1.5 1.5 0 0 1 5.5 4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
          <path d="M3.5 12h17M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
  }
}

export type TechKey =
  | "react"
  | "typescript"
  | "javascript"
  | "nextjs"
  | "maplibre"
  | "openstreetmap"
  | "cloudflare"
  | "firebase"
  | "tailwind"
  | "threejs"
  | "framer"
  | "nodejs"
  | "python"
  | "swift"
  | "postgres"
  | "vercel"
  | "ai"
  | "generic";

export function resolveTechKey(name: string): TechKey {
  const s = name.toLowerCase().trim();
  if (s.includes("next")) return "nextjs";
  if (s.includes("react")) return "react";
  if (s.includes("typescript") || s === "ts") return "typescript";
  if (s.includes("javascript") || s === "js") return "javascript";
  if (s.includes("maplibre") || s.includes("mapbox")) return "maplibre";
  if (s.includes("openstreetmap") || s === "osm") return "openstreetmap";
  if (s.includes("cloudflare")) return "cloudflare";
  if (s.includes("firebase") || s.includes("firestore")) return "firebase";
  if (s.includes("tailwind")) return "tailwind";
  if (s.includes("three") || s.includes("webgl") || s.includes("r3f")) return "threejs";
  if (s.includes("framer")) return "framer";
  if (s.includes("node")) return "nodejs";
  if (s.includes("python")) return "python";
  if (s.includes("swift") || s.includes("ios")) return "swift";
  if (s.includes("postgres") || s.includes("sql") || s.includes("supabase")) return "postgres";
  if (s.includes("vercel")) return "vercel";
  if (s.includes("claude") || s.includes("openai") || s.includes("gemini") || s.includes("llm") || s === "ai") return "ai";
  return "generic";
}

/**
 * Bare monochrome technology/framework icon with a crisp geometric fallback.
 * Never wrapped in tinted square backgrounds.
 */
export function TechIcon({
  name,
  size = 14,
  className = "shrink-0",
  ...rest
}: IconProps & { name: string }) {
  const key = resolveTechKey(name);
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true as const,
    className,
    ...rest,
  };

  switch (key) {
    case "react":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="2.1" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="currentColor" strokeWidth="1.5" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" stroke="currentColor" strokeWidth="1.5" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "typescript":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M6.8 10.5h5.4M9.5 10.5v7M17.4 11.4c-.5-.6-1.2-.9-2-.9-1.1 0-1.9.6-1.9 1.5 0 2 4.1 1.1 4.1 3.5 0 1.2-1 2-2.4 2-1 0-1.9-.4-2.4-1.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "javascript":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M10.5 10.5v5a1.8 1.8 0 0 1-3.3 1M17.5 11.5c-.5-.6-1.2-.9-2-.9-1.1 0-1.9.6-1.9 1.5 0 2 4.1 1.1 4.1 3.5 0 1.2-1 2-2.4 2-1 0-1.9-.4-2.4-1.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "nextjs":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8.8 16.2V8.2l8.2 10.4M15.2 8.2v4.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "maplibre":
      return (
        <svg {...common}>
          <path d="M12 2.8 4.2 7.2v9.6L12 21.2l7.8-4.4V7.2L12 2.8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 7.2v9.6M8.2 11.4 12 7.2l3.8 4.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "openstreetmap":
      return (
        <svg {...common}>
          <path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2v-13Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9 4.5v13M15 6.5v13" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "cloudflare":
      return (
        <svg {...common}>
          <path d="M6.8 17.5h11a3.4 3.4 0 0 0 .5-6.75A5.4 5.4 0 0 0 7.9 9.2 4.1 4.1 0 0 0 6.8 17.5Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
          <path d="M3.2 14.5h2.2M2.5 17.2h2.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "firebase":
      return (
        <svg {...common}>
          <path d="M5.5 17.6 8.2 4.2l3.8 7 3.8-4.4 2.7 10.8L12 21.2l-6.5-3.6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M5.5 17.6 15.8 6.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "tailwind":
      return (
        <svg {...common}>
          <path d="M4.2 11c1.1-2.6 2.8-3.9 5.2-3.9 3.6 0 4 2.7 5.8 3.1 1.2.3 2.3-.1 3.3-1.2-1.1 2.6-2.8 3.9-5.2 3.9-3.6 0-4-2.7-5.8-3.1-1.2-.3-2.3.1-3.3 1.2ZM4.2 16.8c1.1-2.6 2.8-3.9 5.2-3.9 3.6 0 4 2.7 5.8 3.1 1.2.3 2.3-.1 3.3-1.2-1.1 2.6-2.8 3.9-5.2 3.9-3.6 0-4-2.7-5.8-3.1-1.2-.3-2.3.1-3.3 1.2Z" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
        </svg>
      );
    case "threejs":
      return (
        <svg {...common}>
          <path d="M4.5 5 19.5 9.2 8.7 19.5 4.5 5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 7.1 6.6 12.2l7.5 2.1L12 7.1Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );
    case "framer":
      return (
        <svg {...common}>
          <path d="M5.5 3.5h13v6h-6.5l-6.5-6Zm0 6h6.5l6.5 6h-13v-6Zm0 6h6.5v5.5l-6.5-5.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case "nodejs":
      return (
        <svg {...common}>
          <path d="M12 2.8 4.2 7.3v9.4L12 21.2l7.8-4.5V7.3L12 2.8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9.2 14.2V9.8l5.6 4.4V9.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "python":
      return (
        <svg {...common}>
          <path d="M12 3.5c-3.5 0-3.3 1.5-3.3 1.5V7.5h6.7v1H6.5S3.5 8.2 3.5 12c0 3.7 2.5 3.5 2.5 3.5h1.8v-2.4s-.1-2.6 2.5-2.6h4.2s2.2 0 2.2-2.2V5.7S17 3.5 12 3.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 20.5c3.5 0 3.3-1.5 3.3-1.5v-2.5H8.6v-1h8.9s3 .3 3-3.5c0-3.7-2.5-3.5-2.5-3.5h-1.8v2.4s.1 2.6-2.5 2.6H9.5s-2.2 0-2.2 2.2v2.6S7 20.5 12 20.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case "swift":
      return (
        <svg {...common}>
          <path d="M19.5 16.5c-2.8 2.4-7.4 2.5-11.4-.2 2.4.3 4.8-.2 6.2-1.5-3.5-1.5-6.6-4.8-8.2-8.2 2.4 2.1 5.2 3.4 7.7 4-1.8-2.3-3-4.9-3.4-7.1 2.5 2.7 5.6 5.2 8.2 6.4.4-2.1 0-4.3-1.1-6.1 3.7 2.7 4.7 8.4 2 12.7Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case "postgres":
      return (
        <svg {...common}>
          <ellipse cx="12" cy="6.5" rx="7.5" ry="3" stroke="currentColor" strokeWidth="1.6" />
          <path d="M4.5 6.5v11c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-11" stroke="currentColor" strokeWidth="1.6" />
          <path d="M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "vercel":
      return (
        <svg {...common}>
          <path d="M12 4.5 20.5 19H3.5L12 4.5Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
        </svg>
      );
    case "ai":
      return (
        <svg {...common}>
          <rect x="6" y="6" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9 2.8V6M15 2.8V6M9 18v3.2M15 18v3.2M2.8 9H6M2.8 15H6M18 9h3.2M18 15h3.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.5 5.5l-3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

/** Crisp directional arrows for CTAs and navigation links. */
export function ArrowUpRightIcon({ size = 15, className = "shrink-0", ...rest }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className} {...rest}>
      <path d="M5.5 14.5 14.5 5.5M14.5 5.5H7.5M14.5 5.5V12.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 15, className = "shrink-0", ...rest }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className} {...rest}>
      <path d="M4.5 10H15.5M15.5 10L11 5.5M15.5 10L11 14.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
