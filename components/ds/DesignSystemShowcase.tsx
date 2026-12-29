"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  Check,
  Compass,
  Copy,
  Layers,
  Link2,
  MapPin,
  Scale,
  Sliders,
} from "lucide-react";
import {
  Button,
  ButtonLink,
  CornerCard,
  CRESCENT_UNIT_PATH,
  FeatureItem,
  Hairline,
  Kbd,
  KeyValueList,
  RedmoonCrescent,
  RedmoonDoubleCrescent,
  RedmoonWordmark,
  SectionHeader,
  SocialIcon,
  StatusTag,
  TechIcon,
  type SocialKind,
} from "@/components/ds";
import { OccultationSwitcher } from "@/components/ds/OccultationSwitcher";

const SURFACE_TOKENS = [
  { token: "bg-ground", name: "Ground", hex: "#08090A", role: "Primary page & 3D canvas obsidian" },
  { token: "bg-plane", name: "Plane", hex: "#0E0F12", role: "Inspector, modal, & editorial surfaces" },
  { token: "bg-elevated", name: "Elevated", hex: "#14161A", role: "Secondary CTAs, active tabs, chips" },
  { token: "bg-surface-hover", name: "Hover", hex: "#1A1D23", role: "Occultation hover sweep fill" },
  { token: "bg-surface-active", name: "Active", hex: "#22262E", role: "Pressed & high-emphasis plane" },
];

const INK_AND_ACCENT_TOKENS = [
  { token: "text-ink-primary", name: "Primary Ink", hex: "#F4F5F7", role: "Headlines & primary actions" },
  { token: "text-ink-secondary", name: "Secondary Ink", hex: "#9A9FA8", role: "Body copy & quiet UI labels" },
  { token: "text-ink-tertiary", name: "Tertiary Ink", hex: "#666B75", role: "Metadata, keys, & timestamps" },
  { token: "bg-vermilion", name: "Redmoon Vermilion", hex: "#E4191C", role: "Logo red & primary CTA fill" },
  { token: "text-status-live", name: "Status Live", hex: "#4ADE80", role: "Restrained live product state" },
  { token: "text-status-beta", name: "Status Beta", hex: "#F0B949", role: "Restrained beta product state" },
  { token: "text-status-sunset", name: "Status Sunset", hex: "#D88366", role: "Archived / sunset state" },
];

const SOCIAL_SPECIMENS: { kind: SocialKind; label: string }[] = [
  { kind: "github", label: "GitHub" },
  { kind: "x", label: "X" },
  { kind: "discord", label: "Discord" },
  { kind: "email", label: "Email" },
  { kind: "linkedin", label: "LinkedIn" },
  { kind: "docs", label: "Docs" },
  { kind: "youtube", label: "YouTube" },
  { kind: "producthunt", label: "Product Hunt" },
  { kind: "crunchbase", label: "Crunchbase" },
  { kind: "wikidata", label: "Wikidata" },
  { kind: "roadmap", label: "Roadmap" },
  { kind: "website", label: "Website" },
];

const TECH_SPECIMENS = [
  "React",
  "TypeScript",
  "Next.js",
  "MapLibre GL",
  "OpenStreetMap",
  "Cloudflare Pages",
  "Firebase",
  "Tailwind CSS",
  "Three.js",
  "Node.js",
  "Python",
  "PostgreSQL",
  "Framer Motion",
  "Swift",
  "Vercel",
  "AI Engine",
  "Custom Tool",
];

const ASTEROID_SPECIMENS = [
  { id: "yomimaru", name: "Yomimaru", color: "#E4191C", logo: "/logos/favicon.svg" },
  { id: "yomitabi", name: "Yomitabi", color: "#D99A66", logo: "/logos/yomitabi-icon.webp" },
  { id: "tangence", name: "Tangence", color: "#8B5CF6", logo: "/logos/tangence-mark.svg" },
  { id: "orbit", name: "Orbit", color: "#60A5FA", logo: "/logos/favicon.svg" },
  { id: "nutriko", name: "Nutriko", color: "#4ADE80", logo: "/logos/favicon.svg" },
];

const PRICING_SPECIMENS = [
  {
    name: "Ronin",
    price: "Free",
    cycle: "forever",
    description: "The full reader, free forever, no card needed.",
    highlighted: false,
    features: [
      "Full public library and daily news unlocked",
      "Guided reading path adapted to your level",
      "WaniKani and MaruMori progress sync",
    ],
  },
  {
    name: "Samurai",
    price: "$9.99",
    cycle: "/mo",
    description: "Focused tools for daily Japanese reading.",
    highlighted: false,
    features: [
      "500 monthly AI credits for inline explanations",
      "Unlimited custom text and article imports",
      "Daily spaced-repetition review deck",
    ],
  },
  {
    name: "Shogun",
    price: "$19.99",
    cycle: "/mo",
    description: "The complete Japanese reading toolkit.",
    highlighted: true,
    features: [
      "2,000 monthly AI credits across every tool",
      "Unlimited conversations with Tomo-Sensei",
      "14-day free trial before first charge",
    ],
  },
];

function SwatchRow({
  name,
  token,
  hex,
  role,
}: {
  name: string;
  token: string;
  hex: string;
  role: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="rm-occult-item group flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-plane p-3 text-left transition-colors hover:border-white/[0.14]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="h-8 w-8 shrink-0 rounded-md border border-white/[0.14]"
          style={{ backgroundColor: hex }}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[13.5px] font-medium text-ink-primary">{name}</span>
            <span className="font-mono text-[11px] text-ink-tertiary">{token}</span>
          </div>
          <p className="truncate text-[12px] text-ink-secondary">{role}</p>
        </div>
      </div>

      <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11.5px] text-ink-tertiary transition-colors group-hover:text-ink-primary">
        <span>{copied ? "Copied" : hex}</span>
        {copied ? <Check className="h-3.5 w-3.5 text-status-live" /> : <Copy className="h-3 w-3" />}
      </span>
    </button>
  );
}

/** Interactive replica of the restyled 3D AsteroidLabel pill for live inspection. */
function AsteroidTagSpecimen({
  name,
  logo,
  color,
  forceHover,
  forceSelected,
}: {
  name: string;
  logo: string;
  color: string;
  forceHover: boolean;
  forceSelected: boolean;
}) {
  const [localHover, setLocalHover] = useState(false);
  const isHovered = forceHover || localHover;
  const isSelected = forceSelected;

  return (
    <div
      onMouseEnter={() => setLocalHover(true)}
      onMouseLeave={() => setLocalHover(false)}
      style={{
        position: "relative",
        overflow: "hidden",
        cursor: isSelected ? "default" : "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: "7px",
        padding: "5px 11px 5px 8px",
        backgroundColor: "rgba(14, 15, 18, 0.92)",
        borderRadius: "8px",
        border: isHovered
          ? "1px solid rgba(255, 255, 255, 0.24)"
          : "1px solid rgba(255, 255, 255, 0.11)",
        boxShadow: isHovered
          ? "0 10px 28px -6px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.08)"
          : "0 6px 20px -6px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.04)",
        backdropFilter: "blur(10px)",
        transform: isSelected
          ? "scale(0.92)"
          : isHovered
            ? "translateY(-2px) scale(1.04)"
            : "scale(1)",
        opacity: isSelected ? 0.15 : isHovered ? 1 : 0.88,
        transition:
          "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out, border-color 220ms ease-out, box-shadow 220ms ease-out",
        whiteSpace: "nowrap",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#1A1D23",
          clipPath: isHovered ? "circle(155% at 100% 100%)" : "circle(0% at 100% 100%)",
          transition: "clip-path 300ms cubic-bezier(0.22, 1, 0.36, 1)",
          pointerEvents: "none",
        }}
      />
      <svg
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
        style={{
          position: "absolute",
          right: 0,
          bottom: 0,
          width: "14px",
          height: "14px",
          pointerEvents: "none",
        }}
      >
        <path
          d="M13.5 4.5A9 9 0 0 1 4.5 13.5"
          stroke={isHovered ? color : "rgba(255, 255, 255, 0.14)"}
          strokeWidth="1.4"
          style={{ transition: "stroke 240ms ease-out" }}
        />
      </svg>
      <img
        src={logo}
        alt={name}
        style={{
          position: "relative",
          zIndex: 1,
          width: "16px",
          height: "16px",
          objectFit: "contain",
          flexShrink: 0,
        }}
      />
      <span
        style={{
          position: "relative",
          zIndex: 1,
          fontSize: "12.5px",
          fontWeight: 500,
          letterSpacing: "-0.015em",
          color: isHovered ? "#FFFFFF" : "#E4E6EB",
          transition: "color 200ms ease-out",
        }}
      >
        {name}
      </span>
    </div>
  );
}

export default function DesignSystemShowcase() {
  const [inspectorTab, setInspectorTab] = useState<"overview" | "features" | "pricing">("overview");
  const [modalTab, setModalTab] = useState<"overview" | "connect" | "legal">("overview");
  const [dockProduct, setDockProduct] = useState<string>("yomimaru");
  const [tagState, setTagState] = useState<"interactive" | "hovered" | "selected">("interactive");
  const [ctaClicks, setCtaClicks] = useState(0);

  return (
    <div className="space-y-20">
      {/* Quick jump navigation */}
      <nav aria-label="Design system sections" className="flex flex-wrap justify-center gap-2">
        {[
          ["#marks", "Brand Marks"],
          ["#tokens", "Color & Surfaces"],
          ["#typography", "Typography"],
          ["#buttons", "CTAs"],
          ["#switchers", "Switchers"],
          ["#status", "Status"],
          ["#cards", "Cards & Pricing"],
          ["#icons", "Icons"],
          ["#asteroid-tags", "3D Hover Tags"],
        ].map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="rm-occult-item rounded-md border border-white/[0.08] bg-plane px-3 py-1.5 text-[12.5px] text-ink-secondary transition-colors hover:border-white/[0.16] hover:text-ink-primary"
          >
            {label}
          </a>
        ))}
      </nav>

      {/* 1. Brand Marks & Logo Construction */}
      <section id="marks" className="space-y-6 scroll-mt-24">
        <SectionHeader
          title="Brand marks and lunar geometry"
          description="Flat vermilion (#E4191C), obsidian (#08090A), and crisp white (#FFFFFF). The lower-right lunar occultation bite carved from each crescent 'o' defines every directional hover, switcher notch, and corner detail across the system."
          align="center"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <CornerCard className="flex flex-col items-center justify-center p-10">
            <RedmoonWordmark className="h-9 w-auto sm:h-10" />
            <span className="mt-5 font-mono text-[11px] text-ink-tertiary">
              Primary wordmark · flat SVG
            </span>
          </CornerCard>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.06] bg-plane p-6">
              <RedmoonDoubleCrescent className="h-7 w-auto" />
              <span className="mt-4 font-mono text-[11px] text-ink-tertiary">Double crescent</span>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.06] bg-plane p-6">
              <RedmoonCrescent className="h-8 w-8" />
              <span className="mt-4 font-mono text-[11px] text-ink-tertiary">Unit crescent</span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.06] bg-plane p-8">
            <RedmoonWordmark variant="mono-white" showTm={false} className="h-7 w-auto" />
            <span className="mt-4 font-mono text-[11px] text-ink-tertiary">
              Monochrome white · no TM
            </span>
          </div>

          {/* Exact crescent construction blueprint */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-plane p-6">
            <svg viewBox="0 0 120 120" fill="none" className="h-24 w-24 shrink-0">
              <circle cx="52" cy="52" r="46" stroke="rgba(255,255,255,0.14)" strokeDasharray="3 3" />
              <circle cx="88.1" cy="75.8" r="43.9" stroke="rgba(228,25,28,0.45)" strokeDasharray="3 3" />
              <g transform="translate(2, 2)">
                <path d={CRESCENT_UNIT_PATH} fill="#E4191C" />
              </g>
            </svg>
            <div className="space-y-1.5 text-[12.5px]">
              <div className="font-medium text-ink-primary">Occultation ratio</div>
              <p className="text-ink-secondary leading-relaxed">
                Inner radius <span className="font-mono text-ink-primary">0.954R</span> shifted{" "}
                <span className="font-mono text-ink-primary">(+0.784R, +0.518R)</span> toward the
                bottom-right edge.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Color Tokens & Surface Ladder */}
      <section id="tokens" className="space-y-6 scroll-mt-24">
        <SectionHeader
          title="Monochrome surface ladder and accent tokens"
          description="Five quiet obsidian elevation steps establish hierarchy without heavy borders or glass blur noise. Click any swatch to copy its hex value."
          align="center"
        />

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <div className="px-1 text-[12px] font-medium text-ink-tertiary">Surface elevation</div>
            {SURFACE_TOKENS.map((item) => (
              <SwatchRow key={item.token} {...item} />
            ))}
          </div>

          <div className="space-y-2">
            <div className="px-1 text-[12px] font-medium text-ink-tertiary">Ink, brand, and status</div>
            {INK_AND_ACCENT_TOKENS.map((item) => (
              <SwatchRow key={item.token} {...item} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Typography */}
      <section id="typography" className="space-y-6 scroll-mt-24">
        <SectionHeader
          title="Typography"
          description="Geist for crisp geometric-grotesque optical clarity with negative display tracking, paired with Geist Mono for tabular data and keyboard controls."
          align="center"
        />

        <div className="space-y-6 rounded-xl border border-white/[0.06] bg-plane p-6 sm:p-8">
          <div className="grid gap-1 sm:grid-cols-[140px_1fr] sm:items-baseline">
            <span className="font-mono text-[11px] text-ink-tertiary">Display · -0.04em</span>
            <p className="text-[36px] font-medium leading-[1.06] tracking-[-0.04em] text-ink-primary sm:text-[46px]">
              Software for people and agents
            </p>
          </div>

          <div className="grid gap-1 sm:grid-cols-[140px_1fr] sm:items-baseline">
            <span className="font-mono text-[11px] text-ink-tertiary">Section · -0.025em</span>
            <p className="text-[22px] font-medium leading-[1.2] tracking-[-0.025em] text-ink-primary">
              Quiet optical discipline across every plane
            </p>
          </div>

          <div className="grid gap-1 sm:grid-cols-[140px_1fr] sm:items-baseline">
            <span className="font-mono text-[11px] text-ink-tertiary">Title · -0.015em</span>
            <p className="text-[17px] font-medium leading-[1.3] tracking-[-0.015em] text-ink-primary">
              Yomimaru adaptive Japanese reader
            </p>
          </div>

          <div className="grid gap-1 sm:grid-cols-[140px_1fr] sm:items-baseline">
            <span className="font-mono text-[11px] text-ink-tertiary">Body · 15px / 1.65</span>
            <p className="text-[15px] leading-[1.65] text-ink-secondary">
              Redmoon designs focused software where AI works inside the interface instead of
              sitting in a chat panel beside it.
            </p>
          </div>

          <div className="grid gap-1 sm:grid-cols-[140px_1fr] sm:items-baseline">
            <span className="font-mono text-[11px] text-ink-tertiary">Mono · Tabular</span>
            <div className="flex flex-wrap items-center gap-4 font-mono text-[13px] text-ink-primary tabular-nums">
              <span>$19.99 /mo</span>
              <span className="text-ink-tertiary">17506382</span>
              <span className="inline-flex items-center gap-1.5 font-sans text-xs text-ink-secondary">
                <Kbd>1</Kbd>
                <Kbd>←</Kbd>
                <Kbd>→</Kbd>
                <Kbd>Esc</Kbd>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Interactive CTAs */}
      <section id="buttons" className="space-y-6 scroll-mt-24">
        <SectionHeader
          title="CTAs and bottom-right occultation hover"
          description="Solid, high-contrast surfaces with zero washed-out translucent fills. Hover any primary, solid, or secondary CTA to see the cohesive circular fill sweep originating from the bottom-right corner."
          align="center"
        />

        <div className="rounded-xl border border-white/[0.06] bg-plane p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="lg" onClick={() => setCtaClicks((c) => c + 1)}>
              <span>Primary vermilion</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="solid" size="lg" onClick={() => setCtaClicks((c) => c + 1)}>
              <span>Solid paper</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
            <Button variant="secondary" size="lg" onClick={() => setCtaClicks((c) => c + 1)}>
              <span>Secondary obsidian</span>
            </Button>
            <Button variant="ghost" size="lg" onClick={() => setCtaClicks((c) => c + 1)}>
              <span>Ghost utility</span>
            </Button>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="sm" onClick={() => setCtaClicks((c) => c + 1)}>
              Small primary
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setCtaClicks((c) => c + 1)}>
              Small secondary
            </Button>
            <ButtonLink href="/?view=3d" variant="primary" size="md">
              <span>Launch 3D scene</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </ButtonLink>
          </div>

          <p className="mt-5 text-center font-mono text-[11px] text-ink-tertiary tabular-nums">
            Interactive clicks recorded: {ctaClicks}
          </p>
        </div>
      </section>

      {/* 5. Occultation Switchers & Command Dock */}
      <section id="switchers" className="space-y-6 scroll-mt-24">
        <SectionHeader
          title="Occultation switchers and product dock"
          description="Segmented controls with bottom-right occultation hover sweeps and a razor-thin vermilion crescent notch anchored to the active pill."
          align="center"
        />

        <div className="space-y-5 rounded-xl border border-white/[0.06] bg-plane p-6 sm:p-8">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2.5">
              <div className="text-[12px] font-medium text-ink-tertiary">Inspector view switcher</div>
              <OccultationSwitcher<"overview" | "features" | "pricing">
                options={[
                  { id: "overview", label: "Overview" },
                  { id: "features", label: "Features" },
                  { id: "pricing", label: "Pricing" },
                ]}
                value={inspectorTab}
                onChange={setInspectorTab}
                layoutId="ds-inspector-demo"
                fullWidth
              />
              <p className="text-[12.5px] text-ink-secondary">
                Active pane: <span className="font-mono text-ink-primary">{inspectorTab}</span>
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="text-[12px] font-medium text-ink-tertiary">Studio modal tabs</div>
              <OccultationSwitcher<"overview" | "connect" | "legal">
                options={[
                  { id: "overview", label: "Overview", icon: <Building2 className="h-3.5 w-3.5" /> },
                  { id: "connect", label: "Connect", icon: <Link2 className="h-3.5 w-3.5" /> },
                  { id: "legal", label: "Legal", icon: <Scale className="h-3.5 w-3.5" /> },
                ]}
                value={modalTab}
                onChange={setModalTab}
                layoutId="ds-modal-demo"
                fullWidth
              />
              <p className="text-[12.5px] text-ink-secondary">
                Active tab: <span className="font-mono text-ink-primary">{modalTab}</span>
              </p>
            </div>
          </div>

          <div className="pt-2">
            <div className="mb-2.5 text-center text-[12px] font-medium text-ink-tertiary">
              3D command dock selector (keyboard 1–5)
            </div>
            <div className="flex justify-center">
              <OccultationSwitcher
                options={ASTEROID_SPECIMENS.map((item, idx) => ({
                  id: item.id,
                  label: item.name,
                  shortcut: String(idx + 1),
                }))}
                value={dockProduct}
                onChange={setDockProduct}
                layoutId="ds-dock-demo"
                size="sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. Status Indicators */}
      <section id="status" className="space-y-6 scroll-mt-24">
        <SectionHeader
          title="Restrained status indicators"
          description="Inline monospace capsules aligned flush with titles. No static or pulsing status dots, no floating offsets, and no neon halos."
          align="center"
        />

        <div className="flex flex-wrap items-center justify-center gap-6 rounded-xl border border-white/[0.06] bg-plane p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <span className="text-[15px] font-medium text-ink-primary">Yomimaru</span>
            <StatusTag status="Live" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-[15px] font-medium text-ink-primary">Tangence</span>
            <StatusTag status="Beta" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-[15px] font-medium text-ink-primary">Archive</span>
            <StatusTag status="Sunset" />
          </div>
        </div>
      </section>

      {/* 7. Corner-Detail Cards, Structured Features & Pricing */}
      <section id="cards" className="space-y-6 scroll-mt-24">
        <SectionHeader
          title="Corner-detail cards, feature lists, and pricing"
          description="Single-level elevation without nested boxes. Selective callouts carry a bottom-right lunar corner detail aligned with our CTA hover origin."
          align="center"
        />

        <div className="grid gap-4 md:grid-cols-2">
          <CornerCard className="p-6" accent="vermilion">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h3 className="text-[17px] font-medium tracking-[-0.015em] text-ink-primary">
                  Yomimaru
                </h3>
                <StatusTag status="Live" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-ink-tertiary transition-colors group-hover/card:text-ink-primary" />
            </div>
            <p className="mt-2 text-[13.5px] leading-[1.65] text-ink-secondary">
              Japanese reading app with adaptive furigana, instant lookup, and an inline grammar
              tutor that lives inside the sentence.
            </p>
          </CornerCard>

          <CornerCard className="p-6" accent="neutral">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h3 className="text-[17px] font-medium tracking-[-0.015em] text-ink-primary">
                  Tangence Roadmap
                </h3>
                <StatusTag status="Beta" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-ink-tertiary transition-colors group-hover/card:text-ink-primary" />
            </div>
            <p className="mt-2 text-[13.5px] leading-[1.65] text-ink-secondary">
              Follow shipped milestones, active agent batches, and planned capabilities directly in
              the public roadmap.
            </p>
          </CornerCard>
        </div>

        {/* Structured two-line feature list (zero em-dash rows, zero icon tiles) */}
        <div className="grid gap-6 rounded-xl border border-white/[0.06] bg-plane p-6 sm:grid-cols-2 sm:p-7">
          <FeatureItem
            icon={<BookOpen className="h-4 w-4" />}
            title="Adaptive furigana"
            description="Readings automatically fade as vocabulary moves into your known deck."
          />
          <FeatureItem
            icon={<Compass className="h-4 w-4" />}
            title="First-hand Japan routes"
            description="Every trip records real travel times, checked fares, and on-site signage."
          />
          <FeatureItem
            icon={<Sliders className="h-4 w-4" />}
            title="Eisenhower triage"
            description="Captured bugs and ideas sort themselves before your coding agent picks them up."
          />
          <FeatureItem
            icon={<Layers className="h-4 w-4" />}
            title="Shared context layer"
            description="Specs, previews, and task queues sit side-by-side for humans and agents."
          />
        </div>

        {/* Pricing specimens */}
        <div className="grid gap-4 md:grid-cols-3">
          {PRICING_SPECIMENS.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col rounded-xl border p-5 ${
                plan.highlighted
                  ? "border-white/[0.16] bg-elevated"
                  : "border-white/[0.06] bg-plane"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-medium text-ink-primary">{plan.name}</h3>
                {plan.highlighted && (
                  <span className="rounded-[4px] bg-vermilion px-1.5 py-[2px] font-mono text-[10px] font-medium leading-none text-white">
                    Popular
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="font-mono text-[24px] font-medium tracking-[-0.03em] text-ink-primary tabular-nums">
                  {plan.price}
                </span>
                <span className="font-mono text-[11.5px] text-ink-tertiary">{plan.cycle}</span>
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink-secondary">
                {plan.description}
              </p>
              <ul className="mt-4 space-y-2 border-t border-white/[0.06] pt-4 text-[12.5px] text-ink-secondary">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-tertiary" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Bare Monochrome Icon Library */}
      <section id="icons" className="space-y-6 scroll-mt-24">
        <SectionHeader
          title="Monochrome icons"
          description="Crisp, bare SVG icons rendered directly in currentColor without tinted square tiles behind them."
          align="center"
        />

        <div className="space-y-6 rounded-xl border border-white/[0.06] bg-plane p-6 sm:p-7">
          <div>
            <div className="mb-3 text-[12px] font-medium text-ink-tertiary">
              Social and external links
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-3">
              {SOCIAL_SPECIMENS.map((item) => (
                <div
                  key={item.kind}
                  className="inline-flex items-center gap-2 text-[13px] text-ink-secondary transition-colors hover:text-ink-primary"
                >
                  <SocialIcon kind={item.kind} size={15} />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <Hairline />

          <div>
            <div className="mb-3 text-[12px] font-medium text-ink-tertiary">
              Frameworks and technology stack (including geometric fallback)
            </div>
            <div className="flex flex-wrap gap-2">
              {TECH_SPECIMENS.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.07] bg-elevated px-2.5 py-1 text-[12.5px] text-ink-secondary"
                >
                  <TechIcon name={tech} size={14} className="text-ink-tertiary" />
                  <span>{tech}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. Quiet Key-Value Lists & Minimal Dividers */}
      <section className="space-y-6">
        <SectionHeader
          title="Tonal grouping and minimal dividers"
          description="Use tonal surface elevation and vertical rhythm instead of drawing a hairline under every row."
          align="center"
        />

        <KeyValueList
          items={[
            { label: "Design direction", value: "Redmoon Instrument (Linear-Inspired · Redmoon Craft)" },
            { label: "Primary typeface", value: "Geist (display -0.04em, body 15px / 1.65)" },
            { label: "Technical mono", value: "Geist Mono (tabular numerals, shortcuts, dates)" },
            {
              label: "Camera framing",
              value: (
                <span className="font-mono text-[12.5px]">
                  desktop u=0.33 v=0.50 · mobile u=0.50 v=0.25
                </span>
              ),
            },
            {
              label: "Jurisdiction",
              value: (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-ink-tertiary" />
                  <span>Tallinn, Estonia</span>
                </span>
              ),
            },
          ]}
        />
      </section>

      {/* 10. Interactive 3D Asteroid Hover Tag Specimen */}
      <section id="asteroid-tags" className="space-y-6 scroll-mt-24">
        <SectionHeader
          title="3D asteroid hover tag specimen"
          description="Matches AsteroidLabel inside the WebGL scene: bare product mark, crisp Geist label, bottom-right occultation hover sweep, and subtle product-tinted crescent sliver."
          align="center"
        />

        <div className="space-y-5 rounded-xl border border-white/[0.08] bg-[#060708] p-6 sm:p-10">
          <div className="flex justify-center">
            <OccultationSwitcher<"interactive" | "hovered" | "selected">
              options={[
                { id: "interactive", label: "Interactive" },
                { id: "hovered", label: "Force hovered" },
                { id: "selected", label: "Selected fade-out" },
              ]}
              value={tagState}
              onChange={setTagState}
              layoutId="ds-tag-state"
              size="sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 py-6">
            {ASTEROID_SPECIMENS.map((item) => (
              <AsteroidTagSpecimen
                key={item.id}
                name={item.name}
                logo={item.logo}
                color={item.color}
                forceHover={tagState === "hovered"}
                forceSelected={tagState === "selected"}
              />
            ))}
          </div>

          <p className="text-center text-[12px] text-ink-tertiary">
            Hover any tag above in Interactive mode to inspect the bottom-right eclipse transition.
          </p>
        </div>
      </section>
    </div>
  );
}
