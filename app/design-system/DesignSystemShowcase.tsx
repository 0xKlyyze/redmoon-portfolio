"use client";

import { useState } from "react";
import { LayoutGroup } from "framer-motion";
import * as Icons from "lucide-react";
import {
  BrandWordmark,
  CrescentMark,
  TwinCrescentMark,
  Button,
  ButtonLink,
  CornerCard,
  StatusIndicator,
  SocialIcon,
  TechIcon,
  SectionHeading,
  EditorialBreak,
  FeatureList,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CRESCENT_UNIT_PATH,
} from "@/components/ds";
import {
  OccultationTabs,
  AsteroidTagView,
  type OccultationTabItem,
} from "@/components/ds/OccultationTabs";

const COLOR_GROUPS = [
  {
    group: "Grounds & Surfaces",
    tokens: [
      { name: "Canvas", cssVar: "--rm-canvas", hex: "#08080A", note: "Page & 3D ground" },
      { name: "Surface", cssVar: "--rm-surface", hex: "#0F0F12", note: "Cards & inspector" },
      { name: "Raised", cssVar: "--rm-raised", hex: "#16161B", note: "Elevated controls" },
      { name: "Hover", cssVar: "--rm-hover", hex: "#1D1D24", note: "Quiet hover fill" },
    ],
  },
  {
    group: "Ink & Borders",
    tokens: [
      { name: "Ink Primary", cssVar: "--rm-ink", hex: "#F5F5F7", note: "18.2:1 on canvas" },
      { name: "Ink Secondary", cssVar: "--rm-ink-secondary", hex: "#B4B4BE", note: "9.7:1 on canvas" },
      { name: "Ink Muted", cssVar: "--rm-ink-muted", hex: "#858594", note: "5.4:1 on canvas" },
      { name: "Border", cssVar: "--rm-border", hex: "#24242C", note: "1px crisp structure" },
    ],
  },
  {
    group: "Brand & Semantic",
    tokens: [
      { name: "Vermilion", cssVar: "--rm-crimson", hex: "#E4191C", note: "4.71:1 w/ white" },
      { name: "Vermilion Text", cssVar: "--rm-crimson-text", hex: "#F23A3D", note: "5.3:1 on canvas" },
      { name: "Live", cssVar: "--rm-live", hex: "#2EC486", note: "9.1:1 on surface" },
      { name: "Beta", cssVar: "--rm-beta", hex: "#E8B23A", note: "10.6:1 on surface" },
      { name: "Sunset", cssVar: "--rm-sunset", hex: "#E07A4F", note: "6.9:1 on surface" },
    ],
  },
] as const;

const SOCIAL_SPECIMENS = [
  { key: "github", label: "GitHub" },
  { key: "x", label: "X" },
  { key: "discord", label: "Discord" },
  { key: "email", label: "Email" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "youtube", label: "YouTube" },
  { key: "docs", label: "Docs" },
  { key: "crunchbase", label: "Crunchbase" },
  { key: "producthunt", label: "Product Hunt" },
  { key: "wikidata", label: "Wikidata" },
  { key: "phone", label: "Phone" },
  { key: "globe", label: "Website" },
] as const;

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
  "Framer Motion",
  "Node.js",
  "Python",
  "Swift",
  "PostgreSQL",
  "Vercel",
  "AI / LLM",
  "Custom Engine",
] as const;

const DEMO_TABS: readonly OccultationTabItem<"overview" | "features" | "pricing">[] = [
  { id: "overview", label: "Overview" },
  { id: "features", label: "Features" },
  { id: "pricing", label: "Pricing" },
];

const DEMO_BILLING: readonly OccultationTabItem<"monthly" | "annual">[] = [
  { id: "monthly", label: "Monthly" },
  { id: "annual", label: "Annual" },
];

const DEMO_PRODUCTS = [
  { id: "yomimaru", name: "Yomimaru", color: "#E4191C", logo: "/logos/favicon.svg", status: "Live" as const, tagline: "Stop studying. Start reading." },
  { id: "yomitabi", name: "Yomitabi", color: "#D99A66", logo: "/logos/yomitabi-icon.webp", status: "Live" as const, tagline: "Slow trips through Japan, with the words you need" },
  { id: "tangence", name: "Tangence", color: "#8B5CF6", logo: "/logos/tangence-mark.svg", status: "Beta" as const, tagline: "Linear for solo founders and their agents" },
  { id: "orbit", name: "Orbit", color: "#4DA3FF", logo: "/logos/favicon.svg", status: "Beta" as const, tagline: "Privacy-first DeFi portfolio analysis" },
  { id: "nutriko", name: "Nutriko", color: "#2EC486", logo: "/logos/favicon.svg", status: "Beta" as const, tagline: "AI-tailored nutrition guide" },
] as const;

const DEMO_PRICING = [
  {
    name: "Ronin",
    monthly: 0,
    annual: 0,
    description: "The full reader, free forever, no card needed.",
    features: [
      "Full public domain library and daily news",
      "Guided reading path matched to your level",
      "WaniKani and MaruMori progress sync",
    ],
    highlighted: false,
  },
  {
    name: "Samurai",
    monthly: 9.99,
    annual: 7.99,
    description: "Daily spaced-repetition tools and unlimited text imports.",
    features: [
      "500 AI reading explanations per month",
      "Unlimited custom text and article imports",
      "9-stage bidirectional SRS review deck",
    ],
    highlighted: false,
  },
  {
    name: "Shogun",
    monthly: 19.99,
    annual: 15.99,
    description: "Complete mastery toolkit with Tomo-Sensei and story generation.",
    features: [
      "2,000 AI credits per month",
      "Unlimited Tomo-Sensei sentence conversations",
      "Custom graded story generation at your level",
    ],
    highlighted: true,
  },
] as const;

export default function DesignSystemShowcase() {
  const [sectionTab, setSectionTab] = useState<"overview" | "features" | "pricing">("overview");
  const [dockProduct, setDockProduct] = useState<string>("yomimaru");
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  // Interactive 3D asteroid hover tag stage state
  const [hoveredTag, setHoveredTag] = useState<string | null>("yomitabi");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const activeDockData = DEMO_PRODUCTS.find((p) => p.id === dockProduct) ?? DEMO_PRODUCTS[0];
  const selectedTagData = DEMO_PRODUCTS.find((p) => p.id === selectedTag) ?? null;

  return (
    <LayoutGroup id="design-system-gallery">
      <div className="mt-16 space-y-20">
        {/* 1. Brand Marks & Lower-Right Occultation Geometry */}
        <section aria-labelledby="ds-brand">
          <SectionHeading
            id="ds-brand"
            description="Every vector mark is flat, unlit, and derived directly from the Redmoon wordmark: twin circular forms eclipsed from the lower-right quadrant (R = 1.0, inner r = 0.957R, offset +0.786R / +0.519R)."
          >
            Brand marks and geometry
          </SectionHeading>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {/* Primary Wordmark */}
            <CornerCard className="flex flex-col justify-between p-7">
              <div className="flex min-h-[110px] items-center justify-center">
                <BrandWordmark className="h-11 w-auto sm:h-12" />
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-rm-border-subtle pt-4 text-xs">
                <span className="font-medium text-rm-ink">Primary wordmark</span>
                <span className="font-mono text-rm-ink-muted">#E4191C · #FFFFFF</span>
              </div>
            </CornerCard>

            {/* Occultation Geometric Anatomy */}
            <CornerCard className="flex flex-col justify-between p-7">
              <div className="flex min-h-[110px] items-center justify-center gap-8">
                <svg
                  width="96"
                  height="96"
                  viewBox="0 0 120 120"
                  fill="none"
                  aria-label="Lunar occultation construction geometry"
                >
                  {/* Reference circles */}
                  <circle cx="52" cy="52" r="38" stroke="#2C2C36" strokeWidth="1" strokeDasharray="3 3" />
                  <circle cx="81.9" cy="71.7" r="36.4" stroke="#E4191C" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
                  {/* Resulting crescent */}
                  <g transform="translate(10.7 10.7) scale(0.826)">
                    <path d={CRESCENT_UNIT_PATH} fill="#E4191C" />
                  </g>
                  {/* Vector arrow toward bottom-right occultation origin */}
                  <path d="M 52 52 L 81.9 71.7" stroke="#F5F5F7" strokeWidth="1.2" />
                  <circle cx="52" cy="52" r="2" fill="#F5F5F7" />
                  <circle cx="81.9" cy="71.7" r="2" fill="#E4191C" />
                </svg>
                <div className="space-y-1.5 font-mono text-xs text-rm-ink-secondary tabular-nums">
                  <div>Outer R = 1.000</div>
                  <div>Umbra r = 0.957</div>
                  <div>Offset Δx = +0.786R</div>
                  <div>Offset Δy = +0.519R</div>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-rm-border-subtle pt-4 text-xs">
                <span className="font-medium text-rm-ink">Occultation vector</span>
                <span className="font-mono text-rm-ink-muted">Origin (100%, 100%)</span>
              </div>
            </CornerCard>
          </div>

          {/* Secondary Mark Variants */}
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-rm-border bg-rm-surface p-6">
              <div className="flex h-12 items-center justify-center">
                <BrandWordmark variant="mono-light" showTrademark={false} className="h-7 w-auto" />
              </div>
              <p className="mt-4 text-center text-xs text-rm-ink-muted">Monochrome alabaster</p>
            </div>

            <div className="rounded-xl border border-rm-border bg-rm-surface p-6">
              <div className="flex h-12 items-center justify-center">
                <TwinCrescentMark height={32} tone="crimson" />
              </div>
              <p className="mt-4 text-center text-xs text-rm-ink-muted">Twin crescent emblem</p>
            </div>

            <div className="rounded-xl border border-rm-border bg-rm-surface p-6">
              <div className="flex h-12 items-center justify-center gap-5">
                <CrescentMark size={30} tone="crimson" />
                <CrescentMark size={30} tone="ink" />
              </div>
              <p className="mt-4 text-center text-xs text-rm-ink-muted">Single occultation mark</p>
            </div>
          </div>
        </section>

        {/* 2. Color Tokens */}
        <section aria-labelledby="ds-colors">
          <SectionHeading
            id="ds-colors"
            description="Warm-neutral obsidian grounds paired with exact logo vermilion (#E4191C) and crisp alabaster ink. Every foreground/background pair clears WCAG AA without translucent haze."
          >
            Color tokens
          </SectionHeading>

          <div className="mt-8 space-y-8">
            {COLOR_GROUPS.map((group) => (
              <div key={group.group}>
                <h3 className="font-display text-sm font-semibold text-rm-ink">
                  {group.group}
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {group.tokens.map((token) => (
                    <div
                      key={token.cssVar}
                      className="flex items-center gap-3.5 rounded-lg border border-rm-border bg-rm-surface p-3.5"
                    >
                      <span
                        aria-hidden="true"
                        className="h-10 w-10 shrink-0 rounded-md border border-rm-border-strong"
                        style={{ backgroundColor: token.hex }}
                      />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-rm-ink">
                          {token.name}
                        </div>
                        <div className="font-mono text-xs text-rm-ink-secondary tabular-nums">
                          {token.hex}
                        </div>
                        <div className="truncate text-[11px] text-rm-ink-muted">
                          {token.note}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Typography Scale */}
        <section aria-labelledby="ds-type">
          <SectionHeading
            id="ds-type"
            description="Space Grotesk carries architectural headings; Plus Jakarta Sans delivers effortless dark-mode body legibility; IBM Plex Mono is reserved strictly for tabular numbers, code, and factual metadata."
          >
            Typography
          </SectionHeading>

          <div className="mt-8 space-y-7">
            <div className="grid items-baseline gap-2 sm:grid-cols-[12rem_1fr]">
              <div className="font-mono text-xs text-rm-ink-muted">
                Display · 44px / -0.03em
              </div>
              <p className="font-display text-4xl font-bold tracking-[-0.03em] text-rm-ink sm:text-[2.75rem] sm:leading-[1.08]">
                Software for people and agents
              </p>
            </div>

            <div className="grid items-baseline gap-2 sm:grid-cols-[12rem_1fr]">
              <div className="font-mono text-xs text-rm-ink-muted">
                Section · 24px / -0.02em
              </div>
              <p className="font-display text-2xl font-semibold tracking-[-0.02em] text-rm-ink">
                AI inside the interface, never beside it
              </p>
            </div>

            <div className="grid items-baseline gap-2 sm:grid-cols-[12rem_1fr]">
              <div className="font-mono text-xs text-rm-ink-muted">
                Body · 16px / 1.65
              </div>
              <p className="max-w-[60ch] text-base leading-relaxed text-rm-ink-secondary">
                Redmoon is an independent software studio registered in Tallinn, Estonia. Body copy uses
                Plus Jakarta Sans at 15–16px with generous leading and balanced line breaks.
              </p>
            </div>

            <div className="grid items-baseline gap-2 sm:grid-cols-[12rem_1fr]">
              <div className="font-mono text-xs text-rm-ink-muted">
                Data · 13px Mono
              </div>
              <p className="font-mono text-[13px] text-rm-ink-secondary tabular-nums">
                EEARIREG.17506382 · 2026-05-13 · $19.99/mo · 35.6762° N, 139.6503° E
              </p>
            </div>
          </div>
        </section>

        {/* 4. Buttons & CTAs — Bottom-Right Occultation Hover */}
        <section aria-labelledby="ds-buttons">
          <SectionHeading
            id="ds-buttons"
            description="Hover any button below. Primary, secondary, and neutral CTAs share one crisp circular wipe originating from the bottom-right edge (100%, 100%), with solid high-contrast states at rest and on hover."
          >
            Buttons and CTAs
          </SectionHeading>

          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center gap-3.5">
              <Button variant="primary" size="lg">
                <span>Enter orbital view</span>
                <ArrowRightIcon size={16} />
              </Button>
              <Button variant="secondary" size="lg">
                <span>Read as text</span>
                <ArrowUpRightIcon size={16} />
              </Button>
              <Button variant="neutral" size="lg">
                <span>Inspect studio</span>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <Button variant="primary" size="md">
                <span>Open Yomimaru</span>
                <ArrowUpRightIcon size={15} />
              </Button>
              <Button variant="secondary" size="md">
                View roadmap
              </Button>
              <ButtonLink href="/products" variant="neutral" size="sm">
                Small link CTA
              </ButtonLink>
              <Button variant="primary" size="md" disabled>
                Disabled
              </Button>
            </div>
          </div>
        </section>

        {/* 5. Occultation Switchers & Status Indicators */}
        <section aria-labelledby="ds-switchers">
          <SectionHeading
            id="ds-switchers"
            description="Switchers use a solid lunar-alabaster active pill with a micro occultation crescent. Status indicators pair calm geometric lunar glyphs with plain labels — zero pulsing dots or heavy bordered chips."
          >
            Switchers and status
          </SectionHeading>

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            {/* Segmented Tab Switcher */}
            <div className="space-y-4">
              <h3 className="font-display text-sm font-semibold text-rm-ink">
                Section switcher
              </h3>
              <OccultationTabs
                items={DEMO_TABS}
                value={sectionTab}
                onChange={setSectionTab}
                layoutId="ds-demo-tabs"
                ariaLabel="Demo section switcher"
              />
              <p className="text-sm text-rm-ink-secondary">
                {sectionTab === "overview" &&
                  "Overview keeps copy direct, pairing description text with monochrome tech stack items and external links."}
                {sectionTab === "features" &&
                  "Features present clean structured rows without nested cards, tinted icon squares, or inline em-dash bullets."}
                {sectionTab === "pricing" &&
                  "Pricing displays tabular currency figures inside restrained CornerCards with a clear single recommendation."}
              </p>
            </div>

            {/* Status Indicators */}
            <div className="space-y-4">
              <h3 className="font-display text-sm font-semibold text-rm-ink">
                Status indicators
              </h3>
              <div className="flex flex-wrap items-center gap-7 pt-1">
                <StatusIndicator status="Live" />
                <StatusIndicator status="Beta" />
                <StatusIndicator status="Sunset" />
              </div>
              <p className="text-sm text-rm-ink-muted">
                Waxing crescent for Live, dashed lunar ring for Beta, and horizon arc for Sunset — distinct shapes for color-blind legibility.
              </p>
            </div>
          </div>

          {/* Orbital Product Switcher */}
          <div className="mt-10 space-y-4">
            <h3 className="font-display text-sm font-semibold text-rm-ink">
              Orbital product switcher
            </h3>
            <div className="overflow-x-auto pb-1">
              <OccultationTabs
                items={DEMO_PRODUCTS.map((p) => ({
                  id: p.id,
                  label: p.name,
                  accentColor: p.color,
                }))}
                value={dockProduct}
                onChange={setDockProduct}
                layoutId="ds-product-dock"
                size="sm"
                ariaLabel="Demo orbital product switcher"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-rm-ink-secondary">
              <span className="font-display font-semibold text-rm-ink">
                {activeDockData.name}
              </span>
              <StatusIndicator status={activeDockData.status} />
              <span className="text-rm-ink-muted">{activeDockData.tagline}</span>
            </div>
          </div>
        </section>

        {/* 6. Interactive 3D Asteroid Hover Tag Specimen */}
        <section aria-labelledby="ds-asteroid-tags">
          <SectionHeading
            id="ds-asteroid-tags"
            description="Hover or click any orbiting node below. Each tag renders a bare product icon, crisp Space Grotesk label, and a lower-right occultation sweep in the product's hue. Selecting an asteroid fades its tag cleanly out of view."
          >
            3D asteroid hover tags
          </SectionHeading>

          <div className="relative mt-8 overflow-hidden rounded-xl border border-rm-border bg-[#060608] p-6">
            {/* Subtle orbital arcs hinting at the 3D scene */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 320"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
              preserveAspectRatio="xMidYMid slice"
            >
              <ellipse cx="400" cy="180" rx="220" ry="74" stroke="#24242C" strokeWidth="1" fill="none" />
              <ellipse cx="400" cy="180" rx="340" ry="118" stroke="#1A1A22" strokeWidth="1" fill="none" />
              <circle cx="400" cy="180" r="24" fill="#E4191C" fillOpacity="0.16" />
              <circle cx="400" cy="180" r="10" fill="#E4191C" />
            </svg>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 text-xs text-rm-ink-muted">
              <span>
                {selectedTagData
                  ? `Focused: ${selectedTagData.name} (tag faded cleanly while HUD inspects)`
                  : hoveredTag
                    ? `Hovering: ${DEMO_PRODUCTS.find((p) => p.id === hoveredTag)?.name}`
                    : "Hover any tag or click to simulate focus"}
              </span>
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag(null)}
                  className="font-medium text-rm-crimson-text transition-colors hover:text-rm-ink"
                >
                  Return to overview
                </button>
              )}
            </div>

            <div className="relative z-10 grid min-h-[220px] grid-cols-2 place-items-center gap-y-10 py-6 sm:grid-cols-3 lg:grid-cols-5">
              {DEMO_PRODUCTS.map((item) => {
                const isHovered = hoveredTag === item.id;
                const isSelected = selectedTag === item.id;
                return (
                  <div key={item.id} className="flex flex-col items-center gap-3">
                    <div className="flex h-10 items-end justify-center">
                      <AsteroidTagView
                        name={item.name}
                        logo={item.logo}
                        color={item.color}
                        isHovered={isHovered}
                        isSelected={isSelected}
                        onSelect={() => setSelectedTag(item.id)}
                        onHoverStart={() => setHoveredTag(item.id)}
                        onHoverEnd={() => setHoveredTag(null)}
                      />
                    </div>

                    {/* Simulated asteroid body */}
                    <button
                      type="button"
                      onClick={() => setSelectedTag(isSelected ? null : item.id)}
                      onMouseEnter={() => setHoveredTag(item.id)}
                      onMouseLeave={() => setHoveredTag(null)}
                      aria-label={`Select ${item.name} asteroid`}
                      className="relative flex h-12 w-12 items-center justify-center rounded-full border transition-transform duration-300"
                      style={{
                        borderColor: isSelected || isHovered ? item.color : `${item.color}45`,
                        backgroundColor: `${item.color}18`,
                        transform: isSelected ? "scale(1.18)" : isHovered ? "scale(1.08)" : "scale(1)",
                      }}
                    >
                      <span
                        className="h-5 w-5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Corner-Detail Cards */}
        <section aria-labelledby="ds-cards">
          <SectionHeading
            id="ds-cards"
            description="Used sparingly for self-contained objects like product listings, roadmaps, and pricing tiers — never nested inside other cards. The lower-right corner echo unifies static cards with the CTA hover origin."
          >
            Corner-detail cards
          </SectionHeading>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <CornerCard className="p-6">
              <h3 className="font-display text-base font-semibold text-rm-ink">
                Static container
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-rm-ink-secondary">
                Matte #0F0F12 ground with 1px structural border and a quiet lower-right eclipse mark.
              </p>
            </CornerCard>

            <CornerCard interactive className="p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-rm-ink">
                  Interactive callout
                </h3>
                <ArrowUpRightIcon size={15} className="text-rm-ink-muted transition-colors group-hover:text-rm-ink" />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-rm-ink-secondary">
                Hover sharpens the border and lights the bottom-right corner mark in Redmoon crimson.
              </p>
            </CornerCard>

            <CornerCard highlighted className="p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-rm-ink">
                  Highlighted focus
                </h3>
                <span className="font-mono text-[11px] text-rm-crimson-text">Featured</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-rm-ink-secondary">
                Reserved for the single recommended tier or active focal item in a comparison set.
              </p>
            </CornerCard>
          </div>
        </section>

        {/* 8. Feature Lists & Pricing */}
        <section aria-labelledby="ds-features-pricing">
          <SectionHeading
            id="ds-features-pricing"
            description="Features rely on clean typography and bare monochrome icons without inline em-dash punctuation or card wrapping. Pricing pairs tabular numbers with an interactive billing switcher."
          >
            Feature lists and pricing
          </SectionHeading>

          <FeatureList
            className="mt-8"
            columns={2}
            items={[
              {
                icon: <Icons.BookOpen className="h-4 w-4" />,
                title: "Inline grammar intelligence",
                description:
                  "Explanations anchor directly to the Japanese sentence you are reading instead of opening a separate side panel.",
              },
              {
                icon: <Icons.Map className="h-4 w-4" />,
                title: "First-hand regional maps",
                description:
                  "Every Yomitabi trip draws its own MapLibre vector map from OpenStreetMap with verified transit fares.",
              },
              {
                icon: <Icons.Layers className="h-4 w-4" />,
                title: "Agent-ready task batches",
                description:
                  "Tangence sorts raw mobile captures into priority queues that coding agents pick up with full design context.",
              },
              {
                icon: <Icons.ShieldCheck className="h-4 w-4" />,
                title: "Privacy without wallet prompts",
                description:
                  "Orbit tracks multi-protocol positions manually with zero browser wallet signatures or tracking scripts.",
              },
            ]}
          />

          <div className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="font-display text-base font-semibold text-rm-ink">
                Access tiers specimen
              </h3>
              <OccultationTabs
                items={DEMO_BILLING}
                value={billing}
                onChange={setBilling}
                layoutId="ds-billing-toggle"
                size="sm"
                ariaLabel="Billing cycle"
              />
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {DEMO_PRICING.map((plan) => {
                const amount = billing === "monthly" ? plan.monthly : plan.annual;
                return (
                  <CornerCard
                    key={plan.name}
                    highlighted={plan.highlighted}
                    className="flex flex-col justify-between p-5"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="font-display text-base font-semibold text-rm-ink">
                          {plan.name}
                        </h4>
                        {plan.highlighted && (
                          <span className="font-mono text-[11px] text-rm-crimson-text">
                            Recommended
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex items-baseline gap-1.5">
                        <span className="font-display text-2xl font-bold tracking-tight text-rm-ink tabular-nums">
                          {amount === 0 ? "Free" : `$${amount.toFixed(2)}`}
                        </span>
                        <span className="font-mono text-xs text-rm-ink-muted">
                          {amount === 0 ? "forever" : billing === "monthly" ? "/mo" : "/mo billed yearly"}
                        </span>
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-rm-ink-secondary">
                        {plan.description}
                      </p>

                      <ul className="mt-4 space-y-2 border-t border-rm-border-subtle pt-4">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2 text-xs text-rm-ink-secondary">
                            <Icons.Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rm-ink-muted" aria-hidden="true" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6">
                      <Button
                        variant={plan.highlighted ? "primary" : "secondary"}
                        size="sm"
                        className="w-full"
                      >
                        {amount === 0 ? "Start free" : `Choose ${plan.name}`}
                      </Button>
                    </div>
                  </CornerCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. Monochrome Social & Tech Stack Icons */}
        <section aria-labelledby="ds-icons">
          <SectionHeading
            id="ds-icons"
            description="Every social link and technology stack item pairs cleanly with a bare monochrome SVG mark — zero tinted square tiles, zero glowing halos."
          >
            Monochrome icons
          </SectionHeading>

          <div className="mt-8 space-y-8">
            <div>
              <h3 className="font-display text-sm font-semibold text-rm-ink">
                Social and destinations
              </h3>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3.5">
                {SOCIAL_SPECIMENS.map((item) => (
                  <li
                    key={item.key}
                    className="inline-flex items-center gap-2 text-sm text-rm-ink-secondary"
                  >
                    <SocialIcon platform={item.key} size={15} className="text-rm-ink" />
                    <span>{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-rm-ink">
                Frameworks and stack (with clean geometric fallback)
              </h3>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3.5">
                {TECH_SPECIMENS.map((tech) => (
                  <li
                    key={tech}
                    className="inline-flex items-center gap-2 text-sm text-rm-ink-secondary"
                  >
                    <TechIcon name={tech} size={15} className="text-rm-ink" />
                    <span>{tech}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 10. Section Rhythm & Rare Divider */}
        <section aria-labelledby="ds-rhythm">
          <SectionHeading
            id="ds-rhythm"
            description="Sections separate primarily through generous vertical rhythm (56–80px above headings, 16–24px below) rather than hairline borders between every block. When a major narrative boundary warrants a physical mark, use a single centered crescent break."
          >
            Section rhythm and dividers
          </SectionHeading>

          <div className="mt-8 rounded-xl border border-rm-border bg-rm-surface p-7">
            <p className="text-center text-sm text-rm-ink-secondary">
              Primary separation comes from scale and whitespace alone.
            </p>
            <EditorialBreak className="my-7" />
            <p className="text-center text-xs text-rm-ink-muted">
              The crescent break appears sparingly for major transitions only.
            </p>
          </div>
        </section>
      </div>
    </LayoutGroup>
  );
}
