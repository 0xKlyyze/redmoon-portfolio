import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Compass, Cpu, Layers, Shield } from "lucide-react";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import {
  ActionButton,
  ActionLink,
  BrandWordmark,
  CornerCard,
  CrescentMark,
  FeatureRow,
  PageHeader,
  PricingTier,
  Rule,
  SectionHeading,
  SocialIcon,
  StatusTag,
  TechIcon,
  TwinCrescentMark,
  type PricingTierData,
  type SocialKind,
} from "@/components/ds";
import {
  InteractiveAsteroidTagSpecimen,
  InteractiveSwitchersSpecimen,
} from "./InteractiveSpecimens";

export const metadata: Metadata = {
  title: "Design System",
  description:
    "Redmoon First-Principles Design System: brand geometry, tri-tone color architecture, typography, occultation motion, and UI primitives.",
  robots: { index: false, follow: false },
};

const COLOR_GROUPS = [
  {
    group: "Tri-Tone Ground & Surfaces",
    tokens: [
      { name: "Void", token: "bg-void", hex: "#080809", role: "Canonical ground & ACES-synced 3D black" },
      { name: "Obsidian", token: "bg-obsidian", hex: "#0D0D10", role: "HUD dossier, modals, selective CornerCards" },
      { name: "Graphite", token: "bg-graphite", hex: "#141418", role: "Secondary CTA resting surface, recessed tracks" },
      { name: "Slate", token: "bg-slate-panel", hex: "#1C1C22", role: "Occultation hover fill on tabs & tags" },
    ],
  },
  {
    group: "Optical Ink & Brand Signal",
    tokens: [
      { name: "Pure White", token: "text-white", hex: "#FFFFFF", role: "Display titles, wordmark m/n, eclipsed labels" },
      { name: "Ink Primary", token: "text-ink-primary", hex: "#F5F5F7", role: "Primary prose & active controls" },
      { name: "Ink Secondary", token: "text-ink-secondary", hex: "#A3A3AD", role: "Editorial copy & descriptions" },
      { name: "Ink Muted", token: "text-ink-muted", hex: "#7A7A85", role: "Metadata, tabular labels, quiet icons" },
      { name: "Redmoon Crimson", token: "bg-crimson", hex: "#E4191C", role: "Sampled directly from the Redmoon mark" },
    ],
  },
  {
    group: "Functional Status (Hairline & Text Only)",
    tokens: [
      { name: "Live", token: "text-status-live", hex: "#22C55E", role: "Production commercial or public release" },
      { name: "Beta", token: "text-status-beta", hex: "#EAB308", role: "Active private or public beta" },
      { name: "Sunset", token: "text-status-sunset", hex: "#F97316", role: "Deprecated or archived software" },
    ],
  },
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
  { kind: "phone", label: "Phone" },
  { kind: "web", label: "Web" },
];

const TECH_SPECIMENS = [
  "React",
  "TypeScript",
  "Next.js",
  "Tailwind CSS",
  "Three.js",
  "MapLibre GL",
  "OpenStreetMap",
  "Cloudflare Pages",
  "Firebase",
  "Framer Motion",
  "Node.js",
  "PostgreSQL",
  "Python",
  "Rust",
  "Swift",
  "Docker",
  "Vercel",
  "Claude AI",
  "Custom Fallback",
];

const SAMPLE_PLANS: PricingTierData[] = [
  {
    name: "Reader",
    price: 0,
    billingCycle: "free",
    currency: "USD",
    description: "Public graded library, kana drills, and instant dictionary lookup.",
    features: [
      "Full Yomibunko public texts",
      "Adaptive furigana controls",
      "No credit card required",
    ],
  },
  {
    name: "Pro",
    price: 19.99,
    billingCycle: "monthly",
    currency: "USD",
    description: "Inline AI grammar explanations, custom web imports, and SRS decks.",
    highlighted: true,
    features: [
      "Unlimited AI sentence explanations",
      "Import any Japanese article or novel",
      "Automated spaced-repetition sync",
    ],
  },
];

export default function DesignSystemPage() {
  return (
    <PageShell>
      <Breadcrumbs
        items={[
          { name: "Redmoon", href: "/" },
          { name: "Design System", href: "/design-system" },
        ]}
      />

      <PageHeader
        title="Redmoon Design System"
        subtitle="First-principles tri-tone architecture engineered directly from the Redmoon mark: obsidian void, optical white, signal crimson, and lower-right lunar occultation."
        meta="Eclipse Precision · Specimen Gallery"
        actions={
          <>
            <ActionLink href="/?view=3d" variant="primary" size="md" iconRight={<ArrowUpRight className="w-4 h-4" />}>
              Inspect 3D HUD
            </ActionLink>
            <ActionLink href="/products" variant="secondary" size="md">
              Editorial pages
            </ActionLink>
          </>
        }
      />

      <Rule className="my-16" />

      {/* 01 · Brand Marks */}
      <section aria-labelledby="ds-brand">
        <SectionHeading
          id="ds-brand"
          title="Brand marks"
          description="Flat vector geometry extracted directly from the brand master. Zero glows, drop shadows, or gradients."
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <CornerCard className="p-7 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-center py-4">
              <BrandWordmark className="h-9 w-auto" />
            </div>
            <div className="flex items-center justify-between font-mono text-[11px] text-ink-muted">
              <span>Primary Wordmark</span>
              <span>Tritone · TM</span>
            </div>
          </CornerCard>

          <CornerCard className="p-7 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-center py-4">
              <BrandWordmark variant="white" showTrademark={false} className="h-8 w-auto" />
            </div>
            <div className="flex items-center justify-between font-mono text-[11px] text-ink-muted">
              <span>Monochrome White</span>
              <span>Compact · No TM</span>
            </div>
          </CornerCard>

          <CornerCard className="p-7 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-center gap-8 py-4">
              <CrescentMark className="h-11 w-11" />
              <CrescentMark tone="white" className="h-11 w-11" />
            </div>
            <div className="flex items-center justify-between font-mono text-[11px] text-ink-muted">
              <span>Single Crescent</span>
              <span>+33.5° lower-right bite</span>
            </div>
          </CornerCard>

          <CornerCard className="p-7 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-center gap-8 py-4">
              <TwinCrescentMark className="h-9 w-auto" />
              <TwinCrescentMark tone="white" className="h-9 w-auto" />
            </div>
            <div className="flex items-center justify-between font-mono text-[11px] text-ink-muted">
              <span>Twin Crescents</span>
              <span>Exact 2.103R pitch</span>
            </div>
          </CornerCard>
        </div>
      </section>

      <Rule className="my-16" />

      {/* 02 · Color Tokens */}
      <section aria-labelledby="ds-colors">
        <SectionHeading
          id="ds-colors"
          title="Color tokens"
          description="Strict tri-tone foundation anchored on #080809 obsidian and #E4191C Redmoon crimson."
        />

        <div className="mt-8 space-y-10">
          {COLOR_GROUPS.map((group) => (
            <div key={group.group}>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted mb-4">
                {group.group}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {group.tokens.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-4 border border-white/[0.08] rounded-[4px] bg-obsidian/60 p-3.5"
                  >
                    <div
                      className="h-10 w-10 shrink-0 rounded-[3px] border border-white/15"
                      style={{ backgroundColor: item.hex }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-sm font-semibold text-white">
                          {item.name}
                        </span>
                        <span className="font-mono text-[11px] text-ink-muted">{item.hex}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-secondary leading-snug">{item.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Rule className="my-16" />

      {/* 03 · Typography */}
      <section aria-labelledby="ds-type">
        <SectionHeading
          id="ds-type"
          title="Typography"
          description="Space Grotesk for architectural display precision, Plus Jakarta Sans for clean reading rhythm, and JetBrains Mono for tabular metadata."
        />

        <div className="mt-8 space-y-8">
          <div>
            <p className="font-mono text-[11px] text-ink-muted mb-2">
              Display XL · Space Grotesk 700 · 44–56px / -0.03em
            </p>
            <p className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-white">
              Software for people and agents.
            </p>
          </div>

          <div>
            <p className="font-mono text-[11px] text-ink-muted mb-2">
              Section Heading · Space Grotesk 600 · 24px / -0.025em
            </p>
            <p className="font-display text-2xl font-semibold tracking-[-0.025em] text-white">
              Intelligence inside the interface, never beside it.
            </p>
          </div>

          <div>
            <p className="font-mono text-[11px] text-ink-muted mb-2">
              Editorial Body · Plus Jakarta Sans 400 · 16px / 1.65
            </p>
            <p className="text-base leading-relaxed text-ink-secondary">
              Redmoon is an independent software studio registered in Tallinn, Estonia. We rely on
              clean typographic scale, optical contrast, and deliberate negative space rather than
              decorative chrome or nested boxes.
            </p>
          </div>

          <div>
            <p className="font-mono text-[11px] text-ink-muted mb-2">
              Tabular Metadata · JetBrains Mono 400–500 · tabular-nums
            </p>
            <p className="font-mono text-sm text-ink-primary tabular-nums">
              EEARIREG.17506382 · $19.99 /MO · DESKTOP (0.28, 0.46) · 2026-05-13
            </p>
          </div>
        </div>
      </section>

      <Rule className="my-16" />

      {/* 04 · CTAs & Bottom-Right Occultation Motion */}
      <section aria-labelledby="ds-cta">
        <SectionHeading
          id="ds-cta"
          title="Actions and occultation hover"
          description="Every primary, secondary, and inverse CTA shares a solid, high-contrast circular hover sweep originating from the bottom-right corner."
        />

        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <ActionButton variant="primary" size="lg" iconRight={<ArrowRight className="w-4 h-4" />}>
              Primary Large
            </ActionButton>
            <ActionButton variant="secondary" size="lg">
              Secondary Large
            </ActionButton>
            <ActionButton variant="inverse" size="lg" iconRight={<ArrowUpRight className="w-4 h-4" />}>
              Inverse Large
            </ActionButton>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ActionButton variant="primary" size="md">
              Primary Default
            </ActionButton>
            <ActionButton variant="secondary" size="md">
              Secondary Default
            </ActionButton>
            <ActionButton variant="primary" size="sm">
              Primary Small
            </ActionButton>
            <ActionButton variant="secondary" size="sm">
              Secondary Small
            </ActionButton>
            <ActionButton variant="secondary" size="sm" disabled>
              Disabled
            </ActionButton>
          </div>
        </div>
      </section>

      <Rule className="my-16" />

      {/* 05 · Occultation Switchers & Tabs */}
      <section aria-labelledby="ds-switchers">
        <SectionHeading
          id="ds-switchers"
          title="Occultation switchers"
          description="Tabs and the 3D orbital product switcher share the bottom-right occultation sweep on hover and lock cleanly to optical white on selection."
        />

        <div className="mt-8">
          <InteractiveSwitchersSpecimen />
        </div>
      </section>

      <Rule className="my-16" />

      {/* 06 · Status Indicators */}
      <section aria-labelledby="ds-status">
        <SectionHeading
          id="ds-status"
          title="Status indicators"
          description="Crisp inline architectural tags with semantic hairline outlines. Zero static or pulsing dots, zero floating pill offsets."
        />

        <div className="mt-8 flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-semibold text-white">Yomimaru</span>
            <StatusTag status="Live" />
          </div>
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-semibold text-white">Tangence</span>
            <StatusTag status="Beta" />
          </div>
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-semibold text-white">Archive</span>
            <StatusTag status="Sunset" />
          </div>
        </div>
      </section>

      <Rule className="my-16" />

      {/* 07 · Corner-Detail Cards */}
      <section aria-labelledby="ds-cards">
        <SectionHeading
          id="ds-cards"
          title="Corner-detail cards"
          description="Used selectively for key product entries, callouts, and structured fact sheets. The bottom-right bracket echoes the CTA occultation origin."
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <CornerCard className="p-5">
            <h3 className="font-display text-sm font-semibold text-white">Static Container</h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Quiet hairline frame with neutral bottom-right corner mark for reference data.
            </p>
          </CornerCard>

          <CornerCard interactive className="p-5 cursor-pointer">
            <h3 className="font-display text-sm font-semibold text-white">Interactive Card</h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Hover to tighten perimeter contrast and illuminate the bottom-right bracket in crimson.
            </p>
          </CornerCard>

          <CornerCard accent className="p-5">
            <h3 className="font-display text-sm font-semibold text-white">Highlighted Tier</h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Top crimson rule and anchored crimson corner detail without shadows or floating tags.
            </p>
          </CornerCard>
        </div>
      </section>

      <Rule className="my-16" />

      {/* 08 · Feature Lists & Pricing */}
      <section aria-labelledby="ds-features">
        <SectionHeading
          id="ds-features"
          title="Feature lists and pricing"
          description="Bare monochrome icons paired with clean stacked copy — zero square icon tiles and zero inline em-dash rows."
        />

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <FeatureRow
            icon={<Compass className="w-4 h-4" />}
            title="Spatial camera framing"
            description="Focused asteroids anchor smoothly beside the dossier so 3D geometry and product copy compose together."
          />
          <FeatureRow
            icon={<Cpu className="w-4 h-4" />}
            title="Agent-ready architecture"
            description="Workflows designed for both human judgement and autonomous coding agents without panel clutter."
          />
          <FeatureRow
            icon={<Layers className="w-4 h-4" />}
            title="Unboxed visual rhythm"
            description="Spacing and typographic hierarchy separate ideas; borders appear only where structure demands them."
          />
          <FeatureRow
            icon={<Shield className="w-4 h-4" />}
            title="Deterministic SSR surface"
            description="Full server-rendered editorial pages mirror every product with single-h1 semantic precision."
          />
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {SAMPLE_PLANS.map((plan) => (
            <PricingTier key={plan.name} plan={plan} />
          ))}
        </div>
      </section>

      <Rule className="my-16" />

      {/* 09 · Monochrome Icons */}
      <section aria-labelledby="ds-icons">
        <SectionHeading
          id="ds-icons"
          title="Monochrome icons"
          description="Bare, optically balanced monochrome marks for social profiles and technical stacks — zero tinted squares behind glyphs."
        />

        <div className="mt-8 space-y-8">
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted mb-4">
              Social & Profile Marks
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-3.5">
              {SOCIAL_SPECIMENS.map((item) => (
                <div
                  key={item.kind}
                  className="inline-flex items-center gap-2.5 text-sm text-ink-primary"
                >
                  <SocialIcon kind={item.kind} className="w-4 h-4 text-ink-secondary" />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted mb-4">
              Frameworks & Stack Marks (with Clean Fallback)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3.5">
              {TECH_SPECIMENS.map((tech) => (
                <div
                  key={tech}
                  className="inline-flex items-center gap-2.5 font-mono text-xs text-ink-secondary"
                >
                  <TechIcon name={tech} className="w-4 h-4 text-ink-muted" />
                  <span>{tech}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Rule className="my-16" />

      {/* 10 · Interactive 3D Asteroid Hover Tag Specimen */}
      <section aria-labelledby="ds-asteroid-tag">
        <SectionHeading
          id="ds-asteroid-tag"
          title="3D asteroid hover tags"
          description="Live interactive specimen of the exact tag rendered above orbiting asteroids in Three.js."
        />

        <div className="mt-8">
          <InteractiveAsteroidTagSpecimen />
        </div>
      </section>
    </PageShell>
  );
}
