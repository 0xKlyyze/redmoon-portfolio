"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Compass,
  Cpu,
  Layers,
} from "lucide-react";
import {
  RedmoonWordmark,
  RedmoonSyzygyMark,
  LunarCrescent,
  ActionButton,
  ActionLink,
  PhaseStatus,
  SectionTitle,
  EclipseSeparator,
  SyzygyPlate,
  PricingTier,
  SocialGlyph,
  TechGlyph,
  type BrandMarkVariant,
  type PricingTierPlan,
} from "@/components/ds";
import {
  ArchitecturalTabs,
  OrbitalProductSwitcher,
  type TabOption,
} from "@/components/ds/SegmentedTabs";
import type { ProductStatus } from "@/lib/seo/entities";

const EASE_SYZYGY: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface Swatch {
  name: string;
  token: string;
  hex: string;
  role: string;
  contrast?: string;
}

const TOKEN_GROUPS: { label: string; swatches: Swatch[] }[] = [
  {
    label: "Ground & Surfaces",
    swatches: [
      { name: "Obsidian Void", token: "--rm-void", hex: "#08080A", role: "Primary page & 3D sky ground" },
      { name: "Sumi Plate", token: "--rm-surface", hex: "#101013", role: "Default architectural plate" },
      { name: "Raised Slate", token: "--rm-surface-raised", hex: "#17171B", role: "Active deck, tabs & secondary CTA" },
      { name: "Recessed Well", token: "--rm-surface-inset", hex: "#0C0C0F", role: "Specimens & colophon footers" },
    ],
  },
  {
    label: "Ink & Paper",
    swatches: [
      { name: "Paper Bone", token: "--rm-ink", hex: "#F5F2EB", role: "Primary ink & solid primary CTA", contrast: "17.8:1" },
      { name: "Warm Stone", token: "--rm-ink-secondary", hex: "#B3AEA5", role: "Body copy & editorial subtitles", contrast: "8.9:1" },
      { name: "Ash Muted", token: "--rm-ink-muted", hex: "#78746C", role: "Telemetry, indices & metadata", contrast: "4.4:1" },
      { name: "Graphite Faint", token: "--rm-ink-faint", hex: "#45423D", role: "Non-text dividers & colophons" },
    ],
  },
  {
    label: "Lacquer & Phase Tones",
    swatches: [
      { name: "Lacquer Vermilion", token: "--rm-vermilion", hex: "#DB1A1C", role: "Brand red from logo wordmark" },
      { name: "Vermilion Bright", token: "--rm-vermilion-bright", hex: "#EF2B2D", role: "High-emphasis interactive shift" },
      { name: "Celadon Live", token: "--rm-live", hex: "#76C893", role: "Live celestial phase ink" },
      { name: "Ochre Beta", token: "--rm-beta", hex: "#E0A458", role: "Beta waxing crescent ink" },
      { name: "Terracotta Sunset", token: "--rm-sunset", hex: "#C86D51", role: "Sunset waning ring ink" },
    ],
  },
];

const DEMO_PRODUCTS = [
  { id: "yomimaru", name: "Yomimaru", color: "#DB1A1C", status: "Live" as ProductStatus, logo: "/logos/favicon.svg", tagline: "Stop studying. Start reading." },
  { id: "yomitabi", name: "Yomitabi", color: "#D99A66", status: "Live" as ProductStatus, logo: "/logos/yomitabi-icon.webp", tagline: "Slow trips through Japan, with the words you need." },
  { id: "tangence", name: "Tangence", color: "#8B5CF6", status: "Beta" as ProductStatus, logo: "/logos/tangence-mark.svg", tagline: "Linear for solo founders and their agents." },
  { id: "orbit", name: "Orbit", color: "#2A9DFF", status: "Beta" as ProductStatus, logo: "/logos/favicon.svg", tagline: "DeFi portfolio analysis." },
  { id: "nutriko", name: "Nutriko", color: "#76C893", status: "Beta" as ProductStatus, logo: "/logos/favicon.svg", tagline: "AI-tailored nutrition guide." },
];

const DEMO_TABS: readonly TabOption<"synopsis" | "capabilities" | "plans">[] = [
  { id: "synopsis", index: "01", label: "Synopsis" },
  { id: "capabilities", index: "02", label: "Capabilities", count: 4 },
  { id: "plans", index: "03", label: "Plans", count: 2 },
];

const DEMO_FEATURES = [
  {
    name: "Inline Grammar Tutor",
    description: "Explanations unfold directly inside the sentence you are reading rather than a detached sidebar.",
    Icon: BookOpen,
  },
  {
    name: "Adaptive Furigana",
    description: "Readings fade automatically as your vocabulary mastery grows across novels and news.",
    Icon: Layers,
  },
  {
    name: "Agent-Native Loops",
    description: "Structured context keeps founder decisions sharp while coding agents execute clean batches.",
    Icon: Cpu,
  },
  {
    name: "Field-Verified Cartography",
    description: "Custom vector maps built on OpenStreetMap data with dated transit fares and local signage.",
    Icon: Compass,
  },
];

const DEMO_PLANS: PricingTierPlan[] = [
  {
    name: "Reader",
    price: 0,
    billingCycle: "free",
    currency: "USD",
    description: "Public library texts, kana training, and daily easy-Japanese news.",
    features: [
      "Full Yomibunko graded library",
      "Instant dictionary tap lookup",
      "Unlimited kana drills",
    ],
  },
  {
    name: "Studio Pro",
    price: 19.99,
    billingCycle: "monthly",
    currency: "USD",
    description: "Complete native reading workflow with embedded AI grammar guidance.",
    highlighted: true,
    features: [
      "Inline sentence grammar tutor",
      "Any web article or EPUB import",
      "Spaced-repetition card sync",
    ],
  },
];

const SOCIAL_ATLAS = [
  { id: "github", label: "GitHub" },
  { id: "x", label: "X" },
  { id: "discord", label: "Discord" },
  { id: "email", label: "Email" },
  { id: "support", label: "Support" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "docs", label: "Docs" },
  { id: "youtube", label: "YouTube" },
  { id: "producthunt", label: "Product Hunt" },
  { id: "crunchbase", label: "Crunchbase" },
  { id: "wikidata", label: "Wikidata" },
  { id: "phone", label: "Phone" },
  { id: "globe", label: "Web / Fallback" },
];

const TECH_ATLAS = [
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
  "PostgreSQL",
  "AI Agents",
  "Stripe",
  "iOS / PWA",
  "Custom Engine",
];

export default function DesignSystemGallery() {
  const [markSurface, setMarkSurface] = useState<"obsidian" | "bone">("obsidian");
  const [markVariant, setMarkVariant] = useState<BrandMarkVariant>("color");
  const [showTm, setShowTm] = useState(true);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const [selectedProductId, setSelectedProductId] = useState("yomimaru");
  const [demoTab, setDemoTab] = useState<"synopsis" | "capabilities" | "plans">("synopsis");
  const [demoStatus, setDemoStatus] = useState<ProductStatus>("Live");

  const [tagHovered, setTagHovered] = useState(false);
  const [tagSelected, setTagSelected] = useState(false);

  const selectedProduct =
    DEMO_PRODUCTS.find((p) => p.id === selectedProductId) ?? DEMO_PRODUCTS[0];

  const handleCopy = (hex: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1400);
  };

  return (
    <div className="space-y-20 pb-8">
      {/* ================================================================
          MASTHEAD — CENTERED MONOGRAPH TITLE
          ================================================================ */}
      <header className="text-center">
        <div className="mb-5 flex justify-center">
          <RedmoonSyzygyMark className="h-6 w-auto" />
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-rm-vermilion">
          Syzygy · Design System Monograph
        </p>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.035em] text-rm-ink sm:text-5xl md:text-[3.5rem] md:leading-[1.04]">
          Obsidian, Paper Bone{" "}
          <span className="font-editorial font-normal italic text-rm-vermilion">
            &amp; Lacquer
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-[600px] text-sm leading-[1.8] text-rm-ink-secondary md:text-base">
          A custom visual grammar engineered from the twin eclipsing crescents of
          the Redmoon mark. Flat architectural plates, bare monochrome iconography,
          high-contrast solid CTAs, and an unobstructed Horizon Observatory HUD.
        </p>
      </header>

      <EclipseSeparator />

      {/* ================================================================
          01 BRAND MARKS & SYZYGY GEOMETRY
          ================================================================ */}
      <section aria-labelledby="ds-marks">
        <SectionTitle
          id="ds-marks"
          index="01"
          title="Identity & Syzygy Geometry"
          subtitle="Pure two-arc vector paths derived mathematically from the new logo. Zero masks, zero glow filters, crisp at any pixel density."
        />

        <div className="mt-10 space-y-5">
          {/* Interactive Wordmark Stage */}
          <div
            className={`relative flex min-h-[200px] flex-col items-center justify-center rounded-[2px] border px-6 py-12 transition-colors duration-300 ${
              markSurface === "bone"
                ? "border-rm-ink bg-rm-ink text-rm-void"
                : "border-[var(--rm-rule-strong)] bg-rm-surface-inset text-rm-ink"
            }`}
          >
            <RedmoonWordmark
              variant={
                markSurface === "bone" && markVariant === "bone"
                  ? "obsidian"
                  : markVariant
              }
              showTm={showTm}
              className="h-10 w-auto sm:h-12 md:h-14"
            />
            <span
              className={`mt-6 font-mono text-[10px] uppercase tracking-[0.2em] ${
                markSurface === "bone" ? "text-rm-void/60" : "text-rm-ink-muted"
              }`}
            >
              Aspect 5.53:1 · Exact twin-arc paths · #DB1A1C + #F5F2EB
            </span>
          </div>

          {/* Interactive Mark Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2px] border border-[var(--rm-rule)] bg-rm-surface px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-muted">
                Variant
              </span>
              {(["color", "bone", "vermilion", "obsidian"] as BrandMarkVariant[]).map(
                (v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      setMarkVariant(v);
                      if (v === "obsidian") setMarkSurface("bone");
                      else if (v === "bone") setMarkSurface("obsidian");
                    }}
                    className={`rounded-[2px] px-2.5 py-1 font-mono text-[11px] capitalize transition-colors ${
                      markVariant === v
                        ? "bg-rm-ink text-rm-void font-medium"
                        : "text-rm-ink-secondary hover:text-rm-ink"
                    }`}
                  >
                    {v}
                  </button>
                ),
              )}
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  setMarkSurface((s) => (s === "obsidian" ? "bone" : "obsidian"))
                }
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-rm-ink-secondary transition-colors hover:text-rm-ink"
              >
                Ground: {markSurface}
              </button>
              <button
                type="button"
                onClick={() => setShowTm((v) => !v)}
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-rm-ink-secondary transition-colors hover:text-rm-ink"
              >
                TM: {showTm ? "On" : "Off"}
              </button>
            </div>
          </div>

          {/* Monogram & Geometric Construction Blueprint */}
          <div className="grid gap-4 md:grid-cols-2">
            <SyzygyPlate variant="surface" className="flex flex-col justify-between p-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-rm-ink-muted">
                  Compact Monograms
                </p>
                <div className="mt-6 flex items-center gap-10">
                  <div className="space-y-2">
                    <RedmoonSyzygyMark className="h-7 w-auto" />
                    <p className="font-mono text-[10px] text-rm-ink-muted">
                      Syzygy Twin (oo)
                    </p>
                  </div>
                  <div className="space-y-2">
                    <LunarCrescent color="#DB1A1C" className="h-7 w-7" />
                    <p className="font-mono text-[10px] text-rm-ink-muted">
                      Single Crescent
                    </p>
                  </div>
                  <div className="space-y-2">
                    <LunarCrescent color="#F5F2EB" className="h-7 w-7" />
                    <p className="font-mono text-[10px] text-rm-ink-muted">
                      Bone Motif
                    </p>
                  </div>
                </div>
              </div>
              <p className="mt-6 text-xs leading-relaxed text-rm-ink-secondary">
                Extracted directly from the logo&apos;s eclipsing &ldquo;oo&rdquo; pair
                for favicons, chapter breaks, and compact navigation anchors.
              </p>
            </SyzygyPlate>

            {/* Mathematical Crescent Blueprint */}
            <SyzygyPlate variant="inset" className="p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-rm-ink-muted">
                Crescent Construction · Exact Ratios
              </p>
              <div className="mt-4 flex items-center justify-between gap-4">
                <svg
                  viewBox="0 0 180 120"
                  className="h-28 w-auto shrink-0"
                  aria-label="Lunar crescent two-circle construction blueprint"
                >
                  {/* Meridian crosshair */}
                  <line x1="10" y1="54" x2="170" y2="54" stroke="rgba(245,242,235,0.1)" strokeDasharray="2 3" />
                  <line x1="68" y1="6" x2="68" y2="114" stroke="rgba(245,242,235,0.1)" strokeDasharray="2 3" />
                  {/* Outer circle guide */}
                  <circle cx="68" cy="54" r="38" fill="none" stroke="rgba(245,242,235,0.22)" strokeDasharray="3 3" />
                  {/* Inner eclipse circle guide */}
                  <circle cx="99" cy="74" r="37.4" fill="none" stroke="rgba(219,26,28,0.45)" strokeDasharray="3 3" />
                  {/* Resulting solid crescent */}
                  <path
                    d="M 101.7 36.5 A 38 38 0 1 0 66.2 92 A 37.4 37.4 0 0 1 101.7 36.5 Z"
                    fill="#DB1A1C"
                  />
                  {/* Center markers */}
                  <circle cx="68" cy="54" r="2" fill="#F5F2EB" />
                  <circle cx="99" cy="74" r="2" fill="#DB1A1C" />
                </svg>

                <dl className="space-y-1.5 font-mono text-[11px] text-rm-ink-secondary">
                  <div>
                    <dt className="inline text-rm-ink-muted">R1: </dt>
                    <dd className="inline">1.000u</dd>
                  </div>
                  <div>
                    <dt className="inline text-rm-ink-muted">R2: </dt>
                    <dd className="inline">0.984u</dd>
                  </div>
                  <div>
                    <dt className="inline text-rm-ink-muted">Δx: </dt>
                    <dd className="inline">+0.813u</dd>
                  </div>
                  <div>
                    <dt className="inline text-rm-ink-muted">Δy: </dt>
                    <dd className="inline">+0.520u</dd>
                  </div>
                </dl>
              </div>
            </SyzygyPlate>
          </div>
        </div>
      </section>

      <EclipseSeparator />

      {/* ================================================================
          02 COLOR TOKENS & CONTRAST HIERARCHY
          ================================================================ */}
      <section aria-labelledby="ds-tokens">
        <SectionTitle
          id="ds-tokens"
          index="02"
          title="Color Tokens"
          subtitle="Warm obsidian grounds, unbleached paper bone ink, and lacquer vermilion sampled directly from the mark. Click any token to copy."
        />

        <div className="mt-10 space-y-8">
          {TOKEN_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-rm-ink-muted">
                {group.label}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {group.swatches.map((s) => {
                  const isCopied = copiedHex === s.hex;
                  return (
                    <button
                      key={s.token}
                      type="button"
                      onClick={() => handleCopy(s.hex)}
                      className="group flex items-center gap-4 rounded-[2px] border border-[var(--rm-rule)] bg-rm-surface p-3.5 text-left transition-colors hover:border-[var(--rm-rule-strong)]"
                    >
                      <span
                        className="h-11 w-11 shrink-0 rounded-[2px] border border-[var(--rm-rule-strong)]"
                        style={{ backgroundColor: s.hex }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-rm-ink">
                            {s.name}
                          </span>
                          <span className="font-mono text-[11px] text-rm-ink-muted group-hover:text-rm-ink">
                            {isCopied ? "Copied" : s.hex}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-rm-ink-secondary">
                          {s.role}
                        </p>
                        <div className="mt-1 flex items-center gap-3 font-mono text-[10px] text-rm-ink-muted">
                          <span>{s.token}</span>
                          {s.contrast && <span>AA/AAA {s.contrast}</span>}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <EclipseSeparator />

      {/* ================================================================
          03 TYPOGRAPHY SYSTEM
          ================================================================ */}
      <section aria-labelledby="ds-type">
        <SectionTitle
          id="ds-type"
          index="03"
          title="Typography"
          subtitle="Four deliberate voices: Bricolage Grotesque for structure, Instrument Serif italic for editorial warmth, Plus Jakarta Sans for body reading, and IBM Plex Mono for telemetry."
        />

        <div className="mt-10 divide-y divide-[var(--rm-rule)] border-y border-[var(--rm-rule)]">
          <div className="py-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-rm-vermilion">
              Display · Bricolage Grotesque · -0.035em
            </p>
            <p className="mt-2 font-display text-4xl font-semibold tracking-[-0.035em] text-rm-ink md:text-5xl">
              Observatory of Quiet Tools
            </p>
          </div>

          <div className="py-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-rm-ink-muted">
              Editorial Accent · Instrument Serif Italic · 400
            </p>
            <p className="mt-2 font-editorial text-3xl italic text-rm-ink-secondary md:text-4xl">
              Software where intelligence lives inside the sentence, never beside it.
            </p>
          </div>

          <div className="py-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-rm-ink-muted">
              Body · Plus Jakarta Sans · 15–17px / 1.75
            </p>
            <p className="mt-2 max-w-[600px] font-body text-base leading-[1.75] text-rm-ink-secondary">
              Redmoon Systems OÜ is an independent studio registered in Tallinn and
              operated from Tokyo. Every interface strips away decorative chrome so
              reading, navigation, and decision-making stay effortless.
            </p>
          </div>

          <div className="py-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-rm-ink-muted">
              Telemetry &amp; Figures · IBM Plex Mono · Tabular Numerals
            </p>
            <p className="mt-2 font-mono text-sm tabular-nums tracking-[0.06em] text-rm-ink">
              EEARIREG.17506382 · 35.6762° N, 139.6503° E · $19.99 / MO · ORBIT 01/05
            </p>
          </div>
        </div>
      </section>

      <EclipseSeparator />

      {/* ================================================================
          04 KINETIC TACTILE CTAS — THE ECLIPSE WIPE
          ================================================================ */}
      <section aria-labelledby="ds-ctas">
        <SectionTitle
          id="ds-ctas"
          index="04"
          title="Kinetic CTAs"
          subtitle="Solid high-contrast ink plates with zero translucency. Hover any control to feel the unified Eclipse Wipe curtain and twin-glyph slot-sliding arrow."
        />

        <SyzygyPlate variant="inset" className="mt-10 p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <ActionButton variant="primary" size="lg">
              Primary · Bone to Vermilion
            </ActionButton>
            <ActionButton variant="vermilion" size="lg">
              Vermilion Inversion
            </ActionButton>
            <ActionButton variant="secondary" size="lg">
              Secondary · Slate to Bone
            </ActionButton>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-7 border-t border-[var(--rm-rule-subtle)] pt-7">
            <ActionLink href="/products" variant="primary" size="sm">
              Compact Primary
            </ActionLink>
            <ActionLink href="https://yomimaru.app" variant="secondary" size="sm" external>
              External Launch
            </ActionLink>
            <ActionLink href="/about" variant="link" size="md">
              Architectural Baseline Link
            </ActionLink>
          </div>
        </SyzygyPlate>
      </section>

      <EclipseSeparator />

      {/* ================================================================
          05 SWITCHERS, PHASE STATUS & HORIZON HUD ARCHITECTURE
          ================================================================ */}
      <section aria-labelledby="ds-switchers">
        <SectionTitle
          id="ds-switchers"
          index="05"
          title="Switchers & Phase Status"
          subtitle="Bespoke orbital navigation rails, sliding vernier tabs, and celestial phase glyphs — zero pill bubbles, zero pulsing dots."
        />

        <div className="mt-10 space-y-6">
          {/* Live Orbital Product Switcher */}
          <SyzygyPlate variant="surface" className="p-6">
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-rm-ink-muted">
              Orbital Product Switcher · Click to transition
            </p>
            <div className="rounded-[2px] border border-[var(--rm-rule-strong)] bg-rm-void p-1.5">
              <OrbitalProductSwitcher
                items={DEMO_PRODUCTS.map((p) => ({
                  id: p.id,
                  name: p.name,
                  color: p.color,
                }))}
                activeId={selectedProductId}
                onSelect={(id) => {
                  setSelectedProductId(id);
                  const found = DEMO_PRODUCTS.find((p) => p.id === id);
                  if (found) setDemoStatus(found.status);
                }}
                layoutId="ds-orbital-switcher"
              />
            </div>

            <div className="mt-6">
              <ArchitecturalTabs
                tabs={DEMO_TABS}
                activeId={demoTab}
                onChange={setDemoTab}
                layoutId="ds-arch-tabs"
                accentColor={selectedProduct.color}
              />
              <div className="mt-4 min-h-[56px]">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={`${selectedProduct.id}-${demoTab}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: EASE_SYZYGY }}
                    className="text-sm leading-relaxed text-rm-ink-secondary"
                  >
                    {demoTab === "synopsis" && (
                      <>
                        <strong className="font-semibold text-rm-ink">
                          {selectedProduct.name}
                        </strong>{" "}
                        — {selectedProduct.tagline} Anchored in the lower Floating
                        Horizon Monograph Console while the 3D body orbits clearly at{" "}
                        <span className="font-mono text-xs text-rm-ink">
                          u: 0.50, v: 0.29
                        </span>
                        .
                      </>
                    )}
                    {demoTab === "capabilities" &&
                      "Capabilities render in a flat two-column typographic matrix with bare icons directly on obsidian — never nested cards or em-dash rows."}
                    {demoTab === "plans" &&
                      "Access plans align tabular monospace pricing with a flush top-edge lacquer register for highlighted tiers."}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </SyzygyPlate>

          {/* Celestial Phase Status Specimen */}
          <SyzygyPlate variant="surface" className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-rm-ink-muted">
                  Celestial Phase Status
                </p>
                <p className="mt-1 text-xs text-rm-ink-secondary">
                  Full disc (Live), waxing crescent (Beta), waning meridian ring (Sunset).
                </p>
              </div>
              <div className="flex items-center gap-6">
                {(["Live", "Beta", "Sunset"] as ProductStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setDemoStatus(st)}
                    className={`rounded-[2px] border px-3 py-1.5 transition-colors ${
                      demoStatus === st
                        ? "border-[var(--rm-rule-strong)] bg-rm-surface-raised"
                        : "border-transparent hover:border-[var(--rm-rule)]"
                    }`}
                  >
                    <PhaseStatus status={st} />
                  </button>
                ))}
              </div>
            </div>
          </SyzygyPlate>
        </div>
      </section>

      <EclipseSeparator />

      {/* ================================================================
          06 BESPOKE CARDS, CAPABILITIES & PRICING
          ================================================================ */}
      <section aria-labelledby="ds-cards">
        <SectionTitle
          id="ds-cards"
          index="06"
          title="Cards, Capabilities & Pricing"
          subtitle="Single-level architectural plates with a 2px product accent spine and whisper-subtle eclipse corner motif — zero nested chrome."
        />

        <div className="mt-10 space-y-6">
          {/* Syzygy Plate Specimen */}
          <SyzygyPlate
            accentColor={selectedProduct.color}
            interactive
            eclipseWatermark
            className="p-6 md:p-8"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-rm-ink">
                {selectedProduct.name}
              </h3>
              <PhaseStatus status={demoStatus} />
            </div>
            <p className="mt-1.5 font-editorial text-lg italic text-rm-ink-secondary">
              {selectedProduct.tagline}
            </p>
            <div className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {DEMO_FEATURES.map(({ name, description, Icon }) => (
                <div key={name} className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className="h-4 w-4 shrink-0"
                      style={{ color: selectedProduct.color }}
                    />
                    <h4 className="font-display text-sm font-semibold text-rm-ink">
                      {name}
                    </h4>
                  </div>
                  <p className="text-xs leading-relaxed text-rm-ink-secondary">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </SyzygyPlate>

          {/* Pricing Specimens */}
          <div className="grid gap-4 md:grid-cols-2">
            {DEMO_PLANS.map((plan) => (
              <PricingTier
                key={plan.name}
                plan={plan}
                accentColor={selectedProduct.color}
              />
            ))}
          </div>
        </div>
      </section>

      <EclipseSeparator />

      {/* ================================================================
          07 BARE MONOCHROME ICON ATLAS
          ================================================================ */}
      <section aria-labelledby="ds-icons">
        <SectionTitle
          id="ds-icons"
          index="07"
          title="Monochrome Icon Atlas"
          subtitle="Clean bare currentColor glyphs rendered directly beside labels — zero square tinted tiles, zero sparkle clichés."
        />

        <div className="mt-10 space-y-8">
          <div>
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-rm-ink-muted">
              Social &amp; Platform Channels
            </p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3.5 sm:grid-cols-3 md:grid-cols-4">
              {SOCIAL_ATLAS.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-2.5 text-sm text-rm-ink-secondary"
                >
                  <SocialGlyph platform={item.id} className="h-4 w-4 text-rm-ink" />
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-rm-ink-muted">
              Frameworks &amp; Tech Stack (with geometric fallback)
            </p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3.5 sm:grid-cols-3 md:grid-cols-4">
              {TECH_ATLAS.map((tech) => (
                <li
                  key={tech}
                  className="flex items-center gap-2.5 font-mono text-xs text-rm-ink-secondary"
                >
                  <TechGlyph name={tech} className="h-4 w-4 text-rm-ink" />
                  <span>{tech}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <EclipseSeparator />

      {/* ================================================================
          08 CREATIVE SECTION TITLES & CHAPTER RHYTHM
          ================================================================ */}
      <section aria-labelledby="ds-titles">
        <SectionTitle
          id="ds-titles"
          index="08"
          title="Section Titles & Rhythm"
          subtitle="Spatial tension, tabular plate indices, and the twin-crescent chapter break replace monotonous hairline dividers and left mini-lines."
        />

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <SyzygyPlate variant="inset" className="p-6">
            <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-muted">
              Editorial Centered Monograph
            </p>
            <SectionTitle
              as="h3"
              index="01"
              title="Inside Yomimaru"
              subtitle="Centered axial balance for long-form studio pages."
              align="center"
            />
          </SyzygyPlate>

          <SyzygyPlate variant="inset" className="p-6">
            <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-muted">
              Observatory Tabular Register
            </p>
            <SectionTitle
              as="h3"
              index="02"
              title="Orbital Telemetry"
              subtitle="Flush-left plate numeral paired with crisp display weight."
              align="left"
            />
          </SyzygyPlate>
        </div>
      </section>

      <EclipseSeparator />

      {/* ================================================================
          09 INTERACTIVE 3D ASTEROID HOVER TAG SPECIMEN
          ================================================================ */}
      <section aria-labelledby="ds-asteroid-tag">
        <SectionTitle
          id="ds-asteroid-tag"
          index="09"
          title="3D Asteroid Hover Tag"
          subtitle="Interactive specimen reproducing AsteroidLabel.tsx verbatim: solid obsidian plate, 2px product spine, bare logo, plumb stem, and selected-state fade-out."
        />

        <div className="mt-10 overflow-hidden rounded-[2px] border border-[var(--rm-rule-strong)] bg-rm-void">
          {/* Interactive Observatory Stage */}
          <div className="relative flex h-[310px] flex-col items-center justify-center overflow-hidden px-6">
            {/* Subtle meridian rings */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-64 w-64 rounded-full border border-[var(--rm-rule-subtle)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-px w-full bg-[var(--rm-rule-subtle)]"
            />

            {/* Specimen Plate Tag positioned snugly above simulated ring */}
            <div className="relative z-10 flex flex-col items-center">
              <div
                onClick={() => setTagSelected((s) => !s)}
                onMouseEnter={() => setTagHovered(true)}
                onMouseLeave={() => setTagHovered(false)}
                style={{
                  cursor: tagSelected ? "default" : "pointer",
                  position: "relative",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "6px 11px 6px 10px",
                  backgroundColor: tagHovered
                    ? "rgba(20, 20, 24, 0.96)"
                    : "rgba(11, 11, 14, 0.90)",
                  borderRadius: "2px",
                  border: tagHovered
                    ? "1px solid rgba(245, 242, 235, 0.36)"
                    : "1px solid rgba(245, 242, 235, 0.14)",
                  borderLeft: `2px solid ${selectedProduct.color}`,
                  boxShadow: "0 10px 26px -10px rgba(0, 0, 0, 0.85)",
                  transformOrigin: "bottom center",
                  transform: tagSelected
                    ? "translateY(4px) scale(0.94)"
                    : tagHovered
                      ? "translateY(-2px) scale(1.03)"
                      : "translateY(0) scale(1)",
                  opacity: tagSelected ? 0 : tagHovered ? 1 : 0.88,
                  transition:
                    "opacity 240ms cubic-bezier(0.22, 1, 0.36, 1), transform 240ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, background-color 220ms ease",
                  whiteSpace: "nowrap",
                  marginBottom: "18px",
                }}
              >
                <img
                  src={selectedProduct.logo}
                  alt={selectedProduct.name}
                  style={{
                    width: "16px",
                    height: "16px",
                    objectFit: "contain",
                    flexShrink: 0,
                    display: "block",
                  }}
                />
                <span
                  style={{
                    fontFamily: "var(--font-display), system-ui, sans-serif",
                    fontSize: "12.5px",
                    fontWeight: 600,
                    letterSpacing: "-0.01em",
                    color: "#F5F2EB",
                    lineHeight: 1,
                  }}
                >
                  {selectedProduct.name}
                </span>
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  style={{
                    color: tagHovered ? "#F5F2EB" : "rgba(245, 242, 235, 0.42)",
                    transform: tagHovered ? "translate(1px, -1px)" : "translate(0, 0)",
                    transition:
                      "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), color 220ms ease",
                  }}
                >
                  <path
                    d="M4.25 11.75 11.75 4.25M5.5 4.25h6.25v6.25"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="square"
                  />
                </svg>
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: "50%",
                    bottom: "-5px",
                    width: "1px",
                    height: "4px",
                    marginLeft: "-0.5px",
                    backgroundColor: tagHovered
                      ? selectedProduct.color
                      : "rgba(245, 242, 235, 0.28)",
                  }}
                />
              </div>

              {/* Simulated orbital ring & faceted asteroid */}
              <button
                type="button"
                onClick={() => setTagSelected((s) => !s)}
                onMouseEnter={() => setTagHovered(true)}
                onMouseLeave={() => setTagHovered(false)}
                aria-label="Toggle asteroid selected state"
                className="relative flex h-24 w-24 items-center justify-center rounded-full transition-transform duration-300"
                style={{
                  border: `1px solid ${selectedProduct.color}`,
                  transform: tagSelected ? "scale(1.18)" : tagHovered ? "scale(1.06)" : "scale(1)",
                }}
              >
                <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
                  <polygon
                    points="24,4 42,14 38,36 22,44 8,34 6,16"
                    fill="#18181D"
                    stroke={selectedProduct.color}
                    strokeWidth="1.2"
                  />
                  <polyline
                    points="6,16 24,22 42,14"
                    fill="none"
                    stroke="rgba(245,242,235,0.22)"
                    strokeWidth="0.9"
                  />
                  <line
                    x1="24"
                    y1="22"
                    x2="22"
                    y2="44"
                    stroke="rgba(245,242,235,0.18)"
                    strokeWidth="0.9"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Specimen Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rm-rule)] bg-rm-surface px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {DEMO_PRODUCTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedProductId(p.id);
                    setTagSelected(false);
                  }}
                  className={`inline-flex items-center gap-2 rounded-[2px] px-2.5 py-1 font-display text-xs transition-colors ${
                    selectedProductId === p.id
                      ? "bg-rm-surface-raised text-rm-ink border border-[var(--rm-rule-strong)]"
                      : "text-rm-ink-muted hover:text-rm-ink"
                  }`}
                >
                  <span
                    className="h-2.5 w-[2px]"
                    style={{ backgroundColor: p.color }}
                  />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-rm-ink-muted">
                State: {tagSelected ? "Selected (hidden)" : tagHovered ? "Hovered" : "Idle"}
              </span>
              <button
                type="button"
                onClick={() => setTagSelected((s) => !s)}
                className="rounded-[2px] border border-[var(--rm-rule-strong)] bg-rm-surface-raised px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-rm-ink transition-colors hover:bg-rm-ink hover:text-rm-void"
              >
                {tagSelected ? "Reset Label" : "Simulate Select"}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
