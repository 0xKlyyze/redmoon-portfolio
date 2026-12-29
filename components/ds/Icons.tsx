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
  | "roadmap"
  | "website";

export type TechKind =
  | "react"
  | "typescript"
  | "nextjs"
  | "maplibre"
  | "openstreetmap"
  | "cloudflare"
  | "firebase"
  | "tailwind"
  | "threejs"
  | "nodejs"
  | "python"
  | "postgres"
  | "framer"
  | "swift"
  | "vercel"
  | "ai"
  | "fallback";

interface BaseIconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

/** Infers a monochrome social icon kind from a platform key (e.g. "twitter", "github"). */
export function socialKindFromKey(key: string): SocialKind {
  const k = key.toLowerCase().trim();
  if (k === "github" || k === "githuburl") return "github";
  if (k === "x" || k === "twitter") return "x";
  if (k === "discord") return "discord";
  if (k === "email" || k === "mail" || k === "support" || k === "supportemail") return "email";
  if (k === "linkedin") return "linkedin";
  if (k === "docs" || k === "docsurl" || k === "documentation") return "docs";
  if (k === "youtube") return "youtube";
  if (k === "producthunt" || k === "product hunt") return "producthunt";
  if (k === "crunchbase") return "crunchbase";
  if (k === "wikidata") return "wikidata";
  if (k === "roadmap" || k === "tangence") return "roadmap";
  return "website";
}

/** Infers a monochrome social icon kind from a destination URL. */
export function socialKindFromUrl(url: string): SocialKind {
  const u = url.toLowerCase();
  if (u.startsWith("mailto:")) return "email";
  if (u.includes("github.com")) return "github";
  if (u.includes("x.com") || u.includes("twitter.com")) return "x";
  if (u.includes("discord.gg") || u.includes("discord.com")) return "discord";
  if (u.includes("linkedin.com")) return "linkedin";
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "youtube";
  if (u.includes("producthunt.com")) return "producthunt";
  if (u.includes("crunchbase.com")) return "crunchbase";
  if (u.includes("wikidata.org")) return "wikidata";
  if (u.includes("/roadmap")) return "roadmap";
  if (u.includes("/docs") || u.includes("docs.")) return "docs";
  return "website";
}

/** Resolves a tech stack string into a normalized monochrome tech icon key. */
export function techKindFromName(name: string): TechKind {
  const t = name.toLowerCase().trim();
  if (t.includes("next")) return "nextjs";
  if (t.includes("react")) return "react";
  if (t.includes("typescript") || t === "ts") return "typescript";
  if (t.includes("maplibre")) return "maplibre";
  if (t.includes("openstreetmap") || t === "osm") return "openstreetmap";
  if (t.includes("cloudflare")) return "cloudflare";
  if (t.includes("firebase") || t.includes("firestore")) return "firebase";
  if (t.includes("tailwind")) return "tailwind";
  if (t.includes("three") || t.includes("webgl") || t.includes("r3f")) return "threejs";
  if (t.includes("node")) return "nodejs";
  if (t.includes("python")) return "python";
  if (t.includes("postgres") || t.includes("sql") || t.includes("supabase")) return "postgres";
  if (t.includes("framer")) return "framer";
  if (t.includes("swift") || t.includes("ios")) return "swift";
  if (t.includes("vercel")) return "vercel";
  if (t.includes("ai") || t.includes("llm") || t.includes("claude") || t.includes("openai") || t.includes("gemini")) return "ai";
  return "fallback";
}

/** Bare monochrome social & link icons. Never wrap in a tinted square tile. */
export function SocialIcon({
  kind,
  size = 15,
  className = "shrink-0",
  ...props
}: BaseIconProps & { kind: SocialKind }) {
  const shared: SVGProps<SVGSVGElement> = {
    width: size,
    height: size,
    viewBox: "0 0 16 16",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    "aria-hidden": true,
    className,
    ...props,
  };

  switch (kind) {
    case "github":
      return (
        <svg {...shared}>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8 1.5a6.5 6.5 0 0 0-2.05 12.67c.32.06.44-.14.44-.31v-1.1c-1.81.39-2.19-.87-2.19-.87-.3-.75-.72-.95-.72-.95-.59-.4.04-.4.04-.4.65.05 1 .67 1 .67.58 1 1.52.71 1.9.54.06-.42.23-.71.41-.87-1.45-.17-2.97-.73-2.97-3.22 0-.71.25-1.29.67-1.75-.07-.16-.29-.83.06-1.73 0 0 .55-.17 1.79.67a6.2 6.2 0 0 1 3.26 0c1.24-.84 1.79-.67 1.79-.67.35.9.13 1.57.06 1.73.42.46.67 1.04.67 1.75 0 2.5-1.52 3.05-2.98 3.21.24.2.44.6.44 1.22v1.8c0 .18.12.38.45.31A6.5 6.5 0 0 0 8 1.5Z"
            fill="currentColor"
          />
        </svg>
      );
    case "x":
      return (
        <svg {...shared}>
          <path
            d="M9.32 6.93 14.12 1.5h-1.14L8.82 6.21 5.49 1.5H1.65l5.03 7.12-5.03 5.88h1.14l4.4-5.14 3.52 5.14h3.84L9.32 6.93Zm-1.56 1.82-.51-.72L3.2 2.38h1.75l3.27 4.66.51.72 4.24 6.05h-1.75L7.76 8.75Z"
            fill="currentColor"
          />
        </svg>
      );
    case "discord":
      return (
        <svg {...shared}>
          <path
            d="M13.15 3.47a12.3 12.3 0 0 0-3.07-.96c-.13.24-.29.55-.4.8a11.4 11.4 0 0 0-3.36 0c-.11-.25-.27-.56-.4-.8a12.2 12.2 0 0 0-3.08.96C.9 6.38.37 9.21.63 12a12.3 12.3 0 0 0 3.77 1.9c.3-.42.57-.86.8-1.33a7.9 7.9 0 0 1-1.26-.61c.1-.08.21-.16.31-.24a8.76 8.76 0 0 0 7.5 0c.1.08.2.16.3.24-.4.24-.82.45-1.26.61.23.47.5.91.8 1.33a12.3 12.3 0 0 0 3.77-1.9c.31-3.23-.52-6.04-2.21-8.53ZM5.64 10.28c-.73 0-1.34-.67-1.34-1.5s.59-1.5 1.34-1.5c.75 0 1.35.68 1.34 1.5 0 .83-.59 1.5-1.34 1.5Zm4.72 0c-.74 0-1.34-.67-1.34-1.5s.59-1.5 1.34-1.5c.75 0 1.35.68 1.34 1.5 0 .83-.59 1.5-1.34 1.5Z"
            fill="currentColor"
          />
        </svg>
      );
    case "email":
      return (
        <svg {...shared}>
          <rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.75" stroke="currentColor" strokeWidth="1.35" />
          <path d="m2.5 4.5 5.5 4 5.5-4" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...shared}>
          <path
            d="M3.72 5.95H1.75v8.1h1.97v-8.1ZM2.74 2.15a1.14 1.14 0 1 0 0 2.28 1.14 1.14 0 0 0 0-2.28ZM14.25 9.18c0-2.23-1.19-3.36-2.96-3.36-1.15 0-1.89.6-2.22 1.18V5.95H7.1v8.1h1.97V9.77c0-.95.44-1.9 1.58-1.9 1.07 0 1.63.75 1.63 1.9v4.28h1.97V9.18Z"
            fill="currentColor"
          />
        </svg>
      );
    case "docs":
      return (
        <svg {...shared}>
          <path
            d="M3.25 2.5h6.1l3.4 3.4v7.6a1 1 0 0 1-1 1h-8.5a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M9.25 2.5V6h3.5M5.25 8.75h5.5M5.25 11.25h3.75" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...shared}>
          <path
            d="M14.37 4.86a1.75 1.75 0 0 0-1.23-1.24C12.05 3.33 8 3.33 8 3.33s-4.05 0-5.14.29a1.75 1.75 0 0 0-1.23 1.24C1.33 5.95 1.33 8 1.33 8s0 2.05.3 3.14c.16.6.63 1.07 1.23 1.24 1.09.29 5.14.29 5.14.29s4.05 0 5.14-.29a1.75 1.75 0 0 0 1.23-1.24c.3-1.09.3-3.14.3-3.14s0-2.05-.3-3.14ZM6.67 10.02V5.98L10.17 8l-3.5 2.02Z"
            fill="currentColor"
          />
        </svg>
      );
    case "producthunt":
      return (
        <svg {...shared}>
          <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.35" />
          <path d="M6.25 11.25V4.75h2.2a1.95 1.95 0 0 1 0 3.9h-2.2" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "crunchbase":
      return (
        <svg {...shared}>
          <rect x="2" y="2" width="12" height="12" rx="2.25" stroke="currentColor" strokeWidth="1.35" />
          <path d="M7.1 6.75a1.65 1.65 0 1 0 0 2.5M9.1 5.25v5.5m0-3.2a1.45 1.45 0 1 1 0 2.9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case "wikidata":
      return (
        <svg {...shared}>
          <path d="M2.5 3.5v9M4.75 3.5v9M7.25 3.5v9M8.75 3.5v9M11.25 3.5v9M13.5 3.5v9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case "roadmap":
      return (
        <svg {...shared}>
          <path d="M2.5 4.25h4.5M2.5 8h7.5M2.5 11.75h5.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          <path d="M11 6.5 13.5 8 11 9.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "website":
    default:
      return (
        <svg {...shared}>
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.35" />
          <ellipse cx="8" cy="8" rx="2.75" ry="6" stroke="currentColor" strokeWidth="1.2" />
          <path d="M2.25 8h11.5" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
  }
}

/** Bare monochrome framework and technology stack icons with a clean geometric fallback. */
export function TechIcon({
  name,
  kind: explicitKind,
  size = 14,
  className = "shrink-0",
  ...props
}: BaseIconProps & { name?: string; kind?: TechKind }) {
  const kind = explicitKind ?? (name ? techKindFromName(name) : "fallback");

  const shared: SVGProps<SVGSVGElement> = {
    width: size,
    height: size,
    viewBox: "0 0 16 16",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    "aria-hidden": true,
    className,
    ...props,
  };

  switch (kind) {
    case "react":
      return (
        <svg {...shared}>
          <circle cx="8" cy="8" r="1.35" fill="currentColor" />
          <ellipse cx="8" cy="8" rx="6.2" ry="2.45" stroke="currentColor" strokeWidth="1.15" />
          <ellipse cx="8" cy="8" rx="6.2" ry="2.45" transform="rotate(60 8 8)" stroke="currentColor" strokeWidth="1.15" />
          <ellipse cx="8" cy="8" rx="6.2" ry="2.45" transform="rotate(120 8 8)" stroke="currentColor" strokeWidth="1.15" />
        </svg>
      );
    case "typescript":
      return (
        <svg {...shared}>
          <rect x="2" y="2" width="12" height="12" rx="1.75" stroke="currentColor" strokeWidth="1.3" />
          <path d="M4.25 6.25h3.5M6 6.25v5.25" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <path
            d="M11.6 7.1c-.25-.55-.8-.85-1.45-.85-.82 0-1.4.45-1.4 1.1 0 .68.5.94 1.38 1.18.92.25 1.52.53 1.52 1.35 0 .82-.67 1.37-1.65 1.37-.78 0-1.4-.35-1.65-.92"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "nextjs":
      return (
        <svg {...shared}>
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3" />
          <path d="M5.75 10.75V5.4l5.95 7.45M10.25 5.4v3.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "maplibre":
      return (
        <svg {...shared}>
          <path d="M2.25 3.75 6 2.5l4 1.25 3.75-1.25v9.75L10 13.5 6 12.25l-3.75 1.25V3.75Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M6 2.5v9.75M10 3.75v9.75" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
    case "openstreetmap":
      return (
        <svg {...shared}>
          <path d="M8 13.75s4.25-3.35 4.25-6.9A4.25 4.25 0 1 0 3.75 6.85c0 3.55 4.25 6.9 4.25 6.9Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="8" cy="6.75" r="1.45" stroke="currentColor" strokeWidth="1.25" />
        </svg>
      );
    case "cloudflare":
      return (
        <svg {...shared}>
          <path
            d="M4.25 11.75h7.65a2.35 2.35 0 0 0 .35-4.67 3.65 3.65 0 0 0-7.05-.68 2.65 2.65 0 0 0-.95 5.35Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "firebase":
      return (
        <svg {...shared}>
          <path
            d="M4.1 11.6 5.65 2.75l2.55 4.7 1.8-1.95 1.9 6.1L8 13.75 4.1 11.6Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="m4.1 11.6 5.9-6.1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "tailwind":
      return (
        <svg {...shared}>
          <path
            d="M2.25 6.8c.75-2 2.2-2.8 4.1-2.3 1.35.35 1.95 1.45 2.9 1.75 1.05.33 1.95-.02 2.75-1-.75 2-2.2 2.8-4.1 2.3-1.35-.35-1.95-1.45-2.9-1.75-1.05-.33-1.95.02-2.75 1Zm1.75 4.2c.75-2 2.2-2.8 4.1-2.3 1.35.35 1.95 1.45 2.9 1.75 1.05.33 1.95-.02 2.75-1-.75 2-2.2 2.8-4.1 2.3-1.35-.35-1.95-1.45-2.9-1.75-1.05-.33-1.95.02-2.75 1Z"
            fill="currentColor"
          />
        </svg>
      );
    case "threejs":
      return (
        <svg {...shared}>
          <path d="M2.5 13 8 2.5 13.5 13H2.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M5.25 7.75h5.5L8 13l-2.75-5.25Z" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round" />
        </svg>
      );
    case "nodejs":
      return (
        <svg {...shared}>
          <path d="M8 1.9 13.25 4.95v6.1L8 14.1 2.75 11.05v-6.1L8 1.9Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M8 5.25v5.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    case "python":
      return (
        <svg {...shared}>
          <path d="M5.25 5.25V4A1.75 1.75 0 0 1 7 2.25h2A1.75 1.75 0 0 1 10.75 4v3a1.5 1.5 0 0 1-1.5 1.5H6.5A1.75 1.75 0 0 0 4.75 10.25V12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M10.75 10.75V12A1.75 1.75 0 0 1 9 13.75H7A1.75 1.75 0 0 1 5.25 12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case "postgres":
      return (
        <svg {...shared}>
          <ellipse cx="8" cy="4.25" rx="4.75" ry="1.85" stroke="currentColor" strokeWidth="1.3" />
          <path d="M3.25 4.25v7.5c0 1.02 2.13 1.85 4.75 1.85s4.75-.83 4.75-1.85v-7.5" stroke="currentColor" strokeWidth="1.3" />
          <path d="M3.25 8c0 1.02 2.13 1.85 4.75 1.85S12.75 9.02 12.75 8" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
    case "framer":
      return (
        <svg {...shared}>
          <path d="M4 2.25h8v3.75H8L4 2.25ZM4 6h4l4 4H4V6Zm0 4h4v3.75L4 10Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
        </svg>
      );
    case "swift":
      return (
        <svg {...shared}>
          <path d="M12.75 10.5c.85-2.1-.15-5.35-2.65-7.25 1.25 2.2 1.1 4.2.15 5.15C8.5 7 6.3 5.15 4.5 3.6c1.1 2.25 2.75 4.1 4.15 5.1-1.9-.2-4-.95-5.4-2.15 1.35 3.15 4.65 5.45 7.9 4.7.85.5 1.55 1 2.1 1.65-.15-1-.35-1.8-.5-2.4Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );
    case "vercel":
      return (
        <svg {...shared}>
          <path d="M8 2.75 13.75 12.75H2.25L8 2.75Z" fill="currentColor" />
        </svg>
      );
    case "ai":
      return (
        <svg {...shared}>
          <circle cx="8" cy="8" r="2.25" stroke="currentColor" strokeWidth="1.3" />
          <path d="M8 2.25v2.25M8 11.5v2.25M2.25 8H4.5M11.5 8h2.25M3.9 3.9l1.6 1.6M10.5 10.5l1.6 1.6M12.1 3.9l-1.6 1.6M5.5 10.5l-1.6 1.6" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    case "fallback":
    default:
      return (
        <svg {...shared}>
          <path d="M8 2.25 13.5 5.5 8 8.75 2.5 5.5 8 2.25Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M2.5 8.5 8 11.75 13.5 8.5M2.5 11.25 8 14.25l5.5-3" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
