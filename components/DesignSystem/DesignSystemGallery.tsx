"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Building2, Mail, Scale, Check } from "lucide-react";
import {
  ActionButton,
  ActionCard,
  EclipseRule,
  FolioPlate,
  LunarCrescent,
  LunarStatus,
  PricingTier,
  RedmoonMonogram,
  RedmoonWordmark,
  SectionHeading,
  SocialGlyph,
  SpecTag,
  TextActionLink,
  contrastInkForHex,
  type PricingTierPlan,
} from "@/components/ds";
import { SegmentedSwitch } from "@/components/ds/SegmentedSwitch";

const NAV_ANCHORS = [
  { href: "#marks", label: "Marks" },
  { href: "#tokens", label: "Palette" },
  { href: "#type", label: "Typography" },
  { href: "#ctas", label: "CTAs" },
  { href: "#switchers", label: "Switchers & Status" },
  { href: "#geometry", label: "Plates & Pricing" },
  { href: "#icons", label: "Icons" },
  { href: "#asteroid-tag", label: "Asteroid Tag" },
];

const COLOR_GROUPS = [
  {
    group: "Grounds & surfaces",
    tokens: [
      { name: "Obsidian", token: "--rm-obsidian", hex: "#0B0A0A", note: "Primary canvas & 3D scene match" },
      { name: "Umbra", token: "--rm-umbra", hex: "#121010", note: "Folio plate & modal surface" },
      { name: "Penumbra", token: "--rm-penumbra", hex: "#1A1717", note: "Raised controls & highlighted tier" },
      { name: "Basalt", token: "--rm-basalt", hex: "#24201F", note: "Active hover & tactile press" },
    ],
  },
  {
    group: "Warm chalk ink",
    tokens: [
      { name: "Chalk", token: "--rm-chalk", hex: "#F5F2EC", note: "Primary ink · 17.7:1 on obsidian" },
      { name: "Chalk Muted", token: "--rm-chalk-muted", hex: "#B7B0A8", note: "Body copy · 8.8:1 on umbra" },
      { name: "Chalk Quiet", token: "--rm-chalk-quiet", hex: "#9A9289", note: "Metadata · 6.2:1 on umbra" },
    ],
  },
  {
    group: "Lacquer vermilion & astronomical status",
    tokens: [
      { name: "Vermilion Mark", token: "--rm-vermilion", hex: "#E4191C", note: "Sampled from the Redmoon logo" },
      { name: "Vermilion CTA", token: "--rm-vermilion-cta", hex: "#D9181B", note: "Primary fill · 5.1:1 with white" },
      { name: "Vermilion Ink", token: "--rm-vermilion-ink", hex: "#F24D47", note: "Accent links · 5.6:1 on obsidian" },
      { name: "Live Jade", token: "--rm-live", hex: "#5EC492", note: "Full disc status · 8.8:1" },
      { name: "Beta Ochre", token: "--rm-beta", hex: "#E5A94C", note: "Crescent status · 9.1:1" },
      { name: "Sunset Terra", token: "--rm-sunset", hex: "#D4846A", note: "Eclipsed status · 6.6:1" },
    ],
  },
];

const PRODUCT_SPECIMENS = [
  {
    id: "yomimaru",
    name: "Yomimaru",
    tagline: "Stop studying. Start reading.",
    status: "Live" as const,
    color: "#E4191C",
    logo: "/logos/favicon.svg",
  },
  {
    id: "yomitabi",
    name: "Yomitabi",
    tagline: "Slow trips through Japan, with the words you need",
    status: "Live" as const,
    color: "#D99A66",
    logo: "/logos/yomitabi-icon.webp",
  },
  {
    id: "tangence",
    name: "Tangence",
    tagline: "Linear for solo founders and their agents",
    status: "Beta" as const,
    color: "#8B5CF6",
    logo: "/logos/tangence-mark.svg",
  },
  {
    id: "orbit",
    name: "Orbit",
    tagline: "DeFi portfolio analysis",
    status: "Beta" as const,
    color: "#2A9DFF",
    logo: "/logos/favicon.svg",
  },
  {
    id: "nutriko",
    name: "Nutriko",
    tagline: "AI-tailored nutrition guide",
    status: "Beta" as const,
    color: "#5EC492",
    logo: "/logos/favicon.svg",
  },
];

const SAMPLE_PLANS: PricingTierPlan[] = [
  {
    name: "Reader",
    price: 0,
    billingCycle: "free",
    currency: "USD",
    description: "Graded library texts, daily news articles, and kana practice.",
    features: ["Yomibunko library", "Adaptive furigana", "Instant lookup"],
  },
  {
    name: "Full Access",
    price: 9.99,
    billingCycle: "monthly",
    currency: "USD",
    description: "In-sentence AI grammar tutor, web article import, and SRS decks.",
    features: ["In-sentence AI tutor", "Any web article", "Spaced-repetition sync"],
    highlighted: true,
  },
];

const SOCIAL_SPECIMENS = [
  { platform: "github", label: "GitHub" },
  { platform: "x", label: "X" },
  { platform: "discord", label: "Discord" },
  { platform: "email", label: "Email" },
  { platform: "linkedin", label: "LinkedIn" },
  { platform: "docs", label: "Docs" },
  { platform: "youtube", label: "YouTube" },
  { platform: "instagram", label: "Instagram" },
  { platform: "producthunt", label: "Product Hunt" },
  { platform: "crunchbase", label: "Crunchbase" },
  { platform: "wikidata", label: "Wikidata" },
  { platform: "phone", label: "Phone" },
  { platform: "location", label: "Location" },
  { platform: "globe", label: "Web" },
];

const TECH_SPECIMENS = [
  "React",
  "TypeScript",
  "Next.js",
  "Tailwind CSS",
  "MapLibre GL",
  "OpenStreetMap",
  "Cloudflare Pages",
  "Firebase",
  "Three.js",
  "Framer Motion",
  "Node.js",
  "Python",
  "PostgreSQL",
  "Swift",
  "Rust",
  "Vite",
  "Claude AI",
  "Docker",
  "Vercel",
];

const DEMO_TABS = [
  { id: "studio" as const, label: "Studio", icon: <Building2 className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: "contact" as const, label: "Contact", icon: <Mail className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: "legal" as const, label: "Legal", icon: <Scale className="w-3.5 h-3.5" aria-hidden="true" /> },
];

const DEMO_TAB_COPY: Record<"studio" | "contact" | "legal", string> = {
  studio:
    "Active tabs invert cleanly into solid Lunar Chalk (#F5F2EC) on Obsidian ink for crisp mechanical state with zero translucent glow.",
  contact:
    "Bare monochrome social glyphs sit beside direct studio channels without square colored background tiles.",
  legal:
    "Legal records link directly to prerendered canonical documents in Tallinn registry order.",
};

export default function DesignSystemGallery() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [markSurface, setMarkSurface] = useState<"obsidian" | "umbra" | "penumbra">("obsidian");
  const [markVariant, setMarkVariant] = useState<"brand" | "monochrome">("brand");
  const [activeProductId, setActiveProductId] = useState(PRODUCT_SPECIMENS[0].id);
  const [demoTab, setDemoTab] = useState<"studio" | "contact" | "legal">("studio");
  const [customTech, setCustomTech] = useState("Astro");
  const [tagState, setTagState] = useState<"rest" | "hover" | "selected">("rest");
  const [tagPointerHover, setTagPointerHover] = useState(false);

  const activeProduct =
    PRODUCT_SPECIMENS.find((p) => p.id === activeProductId) ?? PRODUCT_SPECIMENS[0];

  const handleCopyHex = (hex: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    setCopiedHex(hex);
    setTimeout(() => {
      setCopiedHex((cur) => (cur === hex ? null : cur));
    }, 1500);
  };

  const effectiveTagHover = tagState === "hover" || (tagState === "rest" && tagPointerHover);
  const effectiveTagSelected = tagState === "selected";

  return (
    <div className="mt-10">
      {/* Compact Centered Section Index */}
      <nav aria-label="Design system sections" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-chalk-muted">
        {NAV_ANCHORS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="hover:text-chalk transition-colors py-1"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* ============================================================
          1. BRAND MARKS
          ============================================================ */}
      <section id="marks" aria-labelledby="marks-heading" className="mt-20 scroll-mt-10">
        <SectionHeading
          id="marks-heading"
          title="Brand marks"
          note="Flat vector marks constructed directly from the twin eclipsing crescents (outer r=61, shadow r=58.1, inclination 33.5°)."
        />

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <SegmentedSwitch
            options={[
              { id: "brand" as const, label: "Brand colorway" },
              { id: "monochrome" as const, label: "Monochrome chalk" },
            ]}
            value={markVariant}
            onChange={setMarkVariant}
            layoutId="ds-mark-variant"
            ariaLabel="Logo color variant"
          />
          <SegmentedSwitch
            options={[
              { id: "obsidian" as const, label: "Obsidian" },
              { id: "umbra" as const, label: "Umbra" },
              { id: "penumbra" as const, label: "Penumbra" },
            ]}
            value={markSurface}
            onChange={setMarkSurface}
            layoutId="ds-mark-surface"
            ariaLabel="Logo background surface"
          />
        </div>

        <FolioPlate
          chamfer="lg"
          surface={markSurface === "penumbra" ? "penumbra" : "umbra"}
          className="mt-6"
          innerClassName={`p-8 md:p-12 transition-colors duration-300 ${
            markSurface === "obsidian" ? "!bg-obsidian" : ""
          }`}
        >
          <div className="flex flex-col items-center gap-10">
            <RedmoonWordmark
              variant={markVariant}
              className="h-9 sm:h-14 md:h-16 w-auto text-chalk"
              label="Redmoon wordmark specimen"
            />

            <div className="w-full pt-8 border-t border-[var(--rm-rule-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
              <div className="flex flex-col items-center gap-3">
                <RedmoonWordmark
                  variant={markVariant}
                  showTrademark={false}
                  className="h-6 w-auto text-chalk"
                />
                <span className="font-mono text-xs text-chalk-quiet">Compact wordmark</span>
              </div>

              <div className="flex flex-col items-center gap-3">
                <RedmoonMonogram
                  variant={markVariant}
                  className="h-7 w-auto text-chalk"
                />
                <span className="font-mono text-xs text-chalk-quiet">Twin-crescent monogram</span>
              </div>

              <div className="flex flex-col items-center gap-3">
                <LunarCrescent
                  className={`w-6 h-6 ${markVariant === "brand" ? "text-vermilion" : "text-chalk"}`}
                />
                <span className="font-mono text-xs text-chalk-quiet">Single eclipse notch</span>
              </div>
            </div>
          </div>
        </FolioPlate>
      </section>

      {/* ============================================================
          2. COLOR & SURFACE TOKENS
          ============================================================ */}
      <section id="tokens" aria-labelledby="tokens-heading" className="mt-24 scroll-mt-10">
        <SectionHeading
          id="tokens-heading"
          title="Palette and surface tokens"
          note="Warm obsidian grounds paired with archival lunar chalk and lacquer vermilion. Every ink-on-surface pair clears WCAG AA; click any swatch to copy its hex."
        />

        <div className="mt-10 space-y-10">
          {COLOR_GROUPS.map((group) => (
            <div key={group.group}>
              <SectionHeading size="compact" title={group.group} className="mb-4" />
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                {group.tokens.map((item) => {
                  const isCopied = copiedHex === item.hex;
                  return (
                    <button
                      key={item.token}
                      type="button"
                      onClick={() => handleCopyHex(item.hex)}
                      className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-ink rounded-[2px]"
                    >
                      <FolioPlate
                        chamfer="sm"
                        surface="umbra"
                        interactive
                        innerClassName="p-3.5 flex items-start gap-3.5"
                      >
                        <span
                          className="w-10 h-10 rounded-[2px] border border-[var(--rm-rule-strong)] shrink-0 mt-0.5"
                          style={{ backgroundColor: item.hex }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-display text-sm font-semibold text-chalk truncate">
                              {item.name}
                            </span>
                            <span className="font-mono text-xs tabular-data text-chalk-quiet shrink-0 inline-flex items-center gap-1">
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3 text-status-live" />
                                  <span className="text-status-live">Copied</span>
                                </>
                              ) : (
                                item.hex
                              )}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-chalk-muted leading-snug">{item.note}</p>
                        </div>
                      </FolioPlate>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================
          3. TYPOGRAPHY SCALE
          ============================================================ */}
      <section id="type" aria-labelledby="type-heading" className="mt-24 scroll-mt-10">
        <SectionHeading
          id="type-heading"
          title="Typography"
          note="Syne carries architectural display authority, Schibsted Grotesk anchors body reading and UI clarity, and IBM Plex Mono is reserved strictly for tabular data, dates, and codes."
        />

        <FolioPlate chamfer="md" surface="umbra" className="mt-10" innerClassName="divide-y divide-[var(--rm-rule-subtle)]">
          <div className="p-6 md:p-7">
            <div className="flex items-baseline justify-between gap-4 mb-2">
              <span className="text-xs font-medium text-chalk-quiet">Display · Syne 700</span>
              <span className="font-mono text-xs tabular-data text-chalk-quiet">60px / 1.06 / -0.03em</span>
            </div>
            <p className="font-display text-4xl md:text-6xl font-bold tracking-[-0.03em] leading-[1.06] text-chalk">
              Software inside the orbit
            </p>
          </div>

          <div className="p-6 md:p-7">
            <div className="flex items-baseline justify-between gap-4 mb-2">
              <span className="text-xs font-medium text-chalk-quiet">Section Heading · Syne 600</span>
              <span className="font-mono text-xs tabular-data text-chalk-quiet">28px / 1.18 / -0.025em</span>
            </div>
            <p className="font-display text-2xl md:text-[1.75rem] font-semibold tracking-[-0.025em] text-chalk">
              Designing software for people and agents
            </p>
          </div>

          <div className="p-6 md:p-7">
            <div className="flex items-baseline justify-between gap-4 mb-2">
              <span className="text-xs font-medium text-chalk-quiet">Editorial Body · Schibsted Grotesk 400</span>
              <span className="font-mono text-xs tabular-data text-chalk-quiet">16px / 1.72 / max 65ch</span>
            </div>
            <p className="max-w-[65ch] text-base leading-[1.72] text-chalk-muted">
              Yomimaru puts the AI grammar tutor inside the Japanese sentence you are reading rather than in a
              separate panel next to it. Good typography stays out of the reader&apos;s way while holding an
              unmistakable voice.
            </p>
          </div>

          <div className="p-6 md:p-7">
            <div className="flex items-baseline justify-between gap-4 mb-2">
              <span className="text-xs font-medium text-chalk-quiet">Tabular Data · IBM Plex Mono 400</span>
              <span className="font-mono text-xs tabular-data text-chalk-quiet">13px / tabular-nums</span>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-2 font-mono text-sm tabular-data text-chalk">
              <span>EEARIREG.17506382</span>
              <span>$9.99 /mo</span>
              <span>2026-05-13</span>
              <span>u: 0.50 · v: 0.27</span>
            </div>
          </div>
        </FolioPlate>
      </section>

      {/* ============================================================
          4. TACTILE CTAS & ECLIPSE WIPE HOVER
          ============================================================ */}
      <section id="ctas" aria-labelledby="ctas-heading" className="mt-24 scroll-mt-10">
        <SectionHeading
          id="ctas-heading"
          title="Tactile CTAs"
          note="Solid, full-chroma fills with zero wash or translucency. Hover any action to trigger the curved lunar Eclipse Wipe inversion."
        />

        <FolioPlate chamfer="md" surface="umbra" className="mt-10" innerClassName="p-6 md:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <ActionButton variant="primary" size="lg" trailingArrow>
              Enter the orbit
            </ActionButton>

            <ActionButton variant="secondary" size="lg" trailingArrow={false}>
              Read as text
            </ActionButton>

            <ActionButton
              variant="product"
              productColor={activeProduct.color}
              size="lg"
              external
              trailingArrow
            >
              Open {activeProduct.name}
            </ActionButton>
          </div>

          {/* Interactive product color selector demonstrating automatic WCAG contrast */}
          <div className="pt-6 border-t border-[var(--rm-rule-subtle)] flex flex-col items-center gap-3.5">
            <p className="text-xs text-chalk-quiet text-center">
              Product-accent CTA automatically computes foreground ink ({contrastInkForHex(activeProduct.color)}) for{" "}
              <span className="font-mono text-chalk">{activeProduct.color}</span>:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {PRODUCT_SPECIMENS.map((p) => {
                const isSelected = p.id === activeProduct.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveProductId(p.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[3px] text-xs font-medium border transition-colors ${
                      isSelected
                        ? "bg-chalk text-obsidian border-chalk"
                        : "bg-penumbra text-chalk-muted border-[var(--rm-rule)] hover:text-chalk hover:border-[var(--rm-rule-strong)]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 shrink-0"
                      style={{
                        backgroundColor: p.color,
                        clipPath: "polygon(0 0, 100% 0, 100% 100%)",
                      }}
                    />
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editorial & L4 Hover-Wipe action links */}
          <div className="pt-6 border-t border-[var(--rm-rule-subtle)] flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm">
            <TextActionLink href="#ctas" tone="primary" external rawAnchor>
              Primary vermilion action
            </TextActionLink>
            <TextActionLink href="#ctas" tone="secondary" rawAnchor>
              Secondary editorial action
            </TextActionLink>
            <a href="#ctas" className="rm-prose-link">Inline prose link</a>
          </div>
        </FolioPlate>
      </section>

      {/* ============================================================
          5. EXPRESSIVE SWITCHERS, HORIZON HUD FRAMING & STATUS
          ============================================================ */}
      <section id="switchers" aria-labelledby="switchers-heading" className="mt-24 scroll-mt-10">
        <SectionHeading
          id="switchers-heading"
          title="Switchers and lunar status"
          note="Spring-inverted chalk rails replace translucent pills, and bespoke astronomical phase glyphs replace dots."
        />

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Interactive Segmented Switcher */}
          <FolioPlate chamfer="md" surface="umbra" innerClassName="p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <SectionHeading size="compact" title="Segmented switcher" note="Spring layoutId" />
              <SegmentedSwitch
                options={DEMO_TABS}
                value={demoTab}
                onChange={setDemoTab}
                layoutId="ds-demo-segmented"
                ariaLabel="Interactive segmented switch demonstration"
                fullWidth
              />
            </div>

            <p className="text-sm leading-relaxed text-chalk-muted">{DEMO_TAB_COPY[demoTab]}</p>
          </FolioPlate>

          {/* Typographic Mineral Status Vocabulary */}
          <FolioPlate chamfer="md" surface="umbra" innerClassName="p-6 space-y-5">
            <SectionHeading size="compact" title="Mineral status labels" note="Zero dots" />

            <ul className="space-y-4 text-sm">
              <li className="flex items-start justify-between gap-4">
                <LunarStatus status="Live" />
                <span className="text-xs text-chalk-muted text-right">
                  Commercial or public release
                </span>
              </li>
              <li className="flex items-start justify-between gap-4">
                <LunarStatus status="Beta" />
                <span className="text-xs text-chalk-muted text-right">
                  Active preview or private beta
                </span>
              </li>
              <li className="flex items-start justify-between gap-4">
                <LunarStatus status="Sunset" />
                <span className="text-xs text-chalk-muted text-right">
                  Retired or archived release
                </span>
              </li>
            </ul>
          </FolioPlate>
        </div>

        {/* Interactive Orbital Switcher + Floating Right HUD Framing Blueprint */}
        <FolioPlate chamfer="md" surface="umbra" className="mt-5" innerClassName="p-6 md:p-7 space-y-6">
          <SectionHeading
            size="compact"
            title="Floating right HUD framing & orbital switcher"
            note="u: 0.34 · v: 0.50"
          />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-1 p-1 rounded-[4px] bg-obsidian border border-[var(--rm-rule)] overflow-x-auto max-w-full">
              {PRODUCT_SPECIMENS.map((item) => {
                const selected = item.id === activeProduct.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveProductId(item.id)}
                    className={`relative px-3 py-1.5 rounded-[3px] text-xs font-medium transition-colors whitespace-nowrap ${
                      selected ? "text-obsidian" : "text-chalk-muted hover:text-chalk"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="ds-orbital-switcher"
                        className="absolute inset-0 rounded-[3px] bg-chalk"
                        transition={{ type: "spring", stiffness: 460, damping: 36 }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{item.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="font-display font-semibold text-chalk">{activeProduct.name}</span>
              <LunarStatus status={activeProduct.status} />
            </div>
          </div>

          <p className="text-xs leading-relaxed text-chalk-muted">
            Selecting any product opens the floating right-hand architectural folio on desktop (or the floating
            swipe-to-dismiss sheet on mobile) while framing its 3D asteroid cleanly in open sky (
            <span className="font-mono text-chalk">desktop u=0.34, v=0.50</span>;{" "}
            <span className="font-mono text-chalk">mobile u=0.50, v=0.27</span>), paired with the two-row
            ephemeris plate on mobile.
          </p>
        </FolioPlate>
      </section>

      {/* ============================================================
          6. CHAMFERED PLATES, CLICKABLE ACTION CARDS, DIVIDERS & PRICING
          ============================================================ */}
      <section id="geometry" aria-labelledby="geometry-heading" className="mt-24 scroll-mt-10">
        <SectionHeading
          id="geometry-heading"
          title="Plates, clickable cards, and pricing"
          note="Single-layer 45° chamfered folio plates with a vermilion corner bevel and lower-right lunar wipe on hover."
        />

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          <ActionCard
            href="#geometry"
            onClick={(e) => e.preventDefault()}
            title="Tangence Roadmap"
            subtitle="View the public roadmap"
            variant="invert"
            chamfer="sm"
            external
            icon={
              <img
                src="/logos/tangence-mark.svg"
                alt=""
                className="w-5 h-5 object-contain"
              />
            }
          />

          <ActionCard
            href="#geometry"
            onClick={(e) => e.preventDefault()}
            title="Editorial Surface Card"
            subtitle="45° bevel + basalt lower-right sweep"
            variant="surface"
            chamfer="sm"
            external
            icon={
              <img
                src="/logos/tangence-mark.svg"
                alt=""
                className="w-5 h-5 object-contain"
              />
            }
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {SAMPLE_PLANS.map((plan) => (
            <PricingTier
              key={plan.name}
              plan={plan}
              accentColor={activeProduct.color}
            />
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="font-mono text-xs text-chalk-quiet mb-2">Restrained colophon divider (EclipseRule)</p>
          <EclipseRule className="my-4" />
        </div>
      </section>

      {/* ============================================================
          7. BARE MONOCHROME ICONS (SOCIAL & TECH STACK)
          ============================================================ */}
      <section id="icons" aria-labelledby="icons-heading" className="mt-24 scroll-mt-10">
        <SectionHeading
          id="icons-heading"
          title="Bare monochrome icons"
          note="Zero square tinted tiles behind icons. Social channels and framework marks render cleanly in currentColor with an orbital code fallback."
        />

        <FolioPlate chamfer="md" surface="umbra" className="mt-10" innerClassName="p-6 md:p-8 space-y-8">
          <div>
            <SectionHeading
              size="compact"
              title="Social & channel glyphs"
              note={`${SOCIAL_SPECIMENS.length} icons`}
              className="mb-4"
            />
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-5 gap-y-3.5">
              {SOCIAL_SPECIMENS.map((item) => (
                <li key={item.platform} className="inline-flex items-center gap-2.5 text-sm text-chalk-muted">
                  <SocialGlyph platform={item.platform} className="w-4 h-4 text-chalk" />
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-7 border-t border-[var(--rm-rule-subtle)]">
            <SectionHeading
              size="compact"
              title="Frameworks & infrastructure"
              note={`${TECH_SPECIMENS.length} matched + fallback`}
              className="mb-4"
            />
            <div className="flex flex-wrap gap-2">
              {TECH_SPECIMENS.map((tech) => (
                <SpecTag key={tech} name={tech} />
              ))}
            </div>

            {/* Interactive fallback test */}
            <div className="mt-6 pt-5 border-t border-[var(--rm-rule-subtle)] flex flex-wrap items-center gap-3">
              <label htmlFor="ds-tech-fallback" className="text-xs text-chalk-quiet">
                Test any stack label:
              </label>
              <input
                id="ds-tech-fallback"
                type="text"
                value={customTech}
                onChange={(e) => setCustomTech(e.target.value)}
                placeholder="Type a framework..."
                className="px-3 py-1.5 rounded-[3px] bg-obsidian border border-[var(--rm-rule)] text-xs text-chalk placeholder:text-chalk-quiet focus:outline-none focus:border-vermilion-ink w-44"
              />
              <SpecTag name={customTech.trim() || "Custom stack"} />
            </div>
          </div>
        </FolioPlate>
      </section>

      {/* ============================================================
          8. INTERACTIVE 3D ASTEROID HOVER TAG SPECIMEN
          ============================================================ */}
      <section id="asteroid-tag" aria-labelledby="asteroid-tag-heading" className="mt-24 scroll-mt-10">
        <SectionHeading
          id="asteroid-tag-heading"
          title="3D asteroid hover tag"
          note="Anchored along camera-up above each asteroid's orbital ring. Matte obsidian chamfer, bare mark, crisp Schibsted Grotesk label, and product-hue 45° corner bevel."
        />

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <SegmentedSwitch
            options={[
              { id: "rest" as const, label: "Rest" },
              { id: "hover" as const, label: "Hovered" },
              { id: "selected" as const, label: "Selected (hidden)" },
            ]}
            value={tagState}
            onChange={setTagState}
            layoutId="ds-tag-state"
            ariaLabel="Asteroid tag preview state"
          />
        </div>

        <FolioPlate
          chamfer="lg"
          surface="umbra"
          className="mt-6"
          innerClassName="relative overflow-hidden !bg-obsidian px-6 py-14 flex flex-col items-center justify-center min-h-[260px]"
        >
          {/* Subtle astronomical coordinate hairlines */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <div className="h-full w-px bg-[var(--rm-rule-subtle)]" />
            <div className="absolute w-full h-px bg-[var(--rm-rule-subtle)]" />
            <div
              className="w-40 h-40 rounded-full border border-dashed opacity-20"
              style={{ borderColor: activeProduct.color }}
            />
          </div>

          {/* Live Specimen Tag matching AsteroidLabel.tsx pixel-for-pixel */}
          <div
            onMouseEnter={() => setTagPointerHover(true)}
            onMouseLeave={() => setTagPointerHover(false)}
            onClick={() => setTagState((cur) => (cur === "selected" ? "rest" : "selected"))}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setTagState((cur) => (cur === "selected" ? "rest" : "selected"));
              }
            }}
            aria-label={`Preview ${activeProduct.name} asteroid tag`}
            className="relative z-10 mb-5 cursor-pointer select-none"
            style={{
              padding: "1px",
              backgroundColor: effectiveTagHover ? activeProduct.color : "rgba(245, 242, 236, 0.2)",
              clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%)",
              transformOrigin: "bottom center",
              transform: effectiveTagSelected
                ? "translate3d(0, 4px, 0) scale(0.94)"
                : effectiveTagHover
                  ? "translate3d(0, -2px, 0)"
                  : "translate3d(0, 0, 0)",
              opacity: effectiveTagSelected ? 0 : effectiveTagHover ? 1 : 0.88,
              transition:
                "opacity 240ms cubic-bezier(0.16, 1, 0.3, 1), transform 240ms cubic-bezier(0.16, 1, 0.3, 1), background-color 220ms cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            <div
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "5px 12px 5px 9px",
                backgroundColor: effectiveTagHover ? "rgba(18, 16, 16, 0.96)" : "rgba(11, 10, 10, 0.9)",
                clipPath: "polygon(0 0, calc(100% - 7.5px) 0, 100% 7.5px, 100% 100%, 0 100%)",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  width: "10px",
                  height: "10px",
                  background: `linear-gradient(225deg, ${activeProduct.color} 0%, ${activeProduct.color} 52%, transparent 52%)`,
                  opacity: effectiveTagHover ? 1 : 0.65,
                  transition: "opacity 220ms cubic-bezier(0.16, 1, 0.3, 1)",
                  pointerEvents: "none",
                }}
              />
              <img
                src={activeProduct.logo}
                alt=""
                style={{
                  width: "15px",
                  height: "15px",
                  objectFit: "contain",
                  display: "block",
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontFamily: "var(--font-sans), system-ui, sans-serif",
                  fontSize: "12.5px",
                  fontWeight: 500,
                  letterSpacing: "0.01em",
                  color: "#F5F2EC",
                  lineHeight: 1,
                }}
              >
                {activeProduct.name}
              </span>
            </div>
          </div>

          {/* Abstract faceted asteroid marker beneath the tag */}
          <div className="relative z-10 flex items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 88 88" className="w-20 h-20">
              <ellipse
                cx="44"
                cy="44"
                rx="38"
                ry="13"
                fill="none"
                stroke={activeProduct.color}
                strokeWidth="1.2"
                strokeOpacity={effectiveTagSelected ? 0.75 : effectiveTagHover ? 0.6 : 0.28}
                transform="rotate(-14 44 44)"
              />
              <polygon
                points="44,20 62,31 58,54 42,64 26,52 28,31"
                fill="#1E1B1B"
                stroke={activeProduct.color}
                strokeWidth="1.2"
                strokeOpacity={effectiveTagHover || effectiveTagSelected ? 0.8 : 0.35}
              />
            </svg>
          </div>

          <p className="relative z-10 mt-5 text-xs text-chalk-quiet text-center">
            {effectiveTagSelected
              ? "Tag fades cleanly to opacity 0 while the asteroid is selected in 3D focus."
              : "Hover directly over the tag or switch products above to inspect its live color accent."}
          </p>
        </FolioPlate>
      </section>
    </div>
  );
}
