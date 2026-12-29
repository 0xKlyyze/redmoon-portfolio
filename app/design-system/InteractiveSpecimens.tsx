"use client";

import { useState } from "react";
import { Compass, Layers, SlidersHorizontal } from "lucide-react";
import {
  AsteroidTagView,
  CornerCard,
  CrescentMark,
  StatusTag,
} from "@/components/ds";
import { OccultationSwitcher, type SwitcherOption } from "@/components/ds/OccultationTabs";
import type { ProductStatus } from "@/lib/seo/entities";

type SpecTab = "geometry" | "motion" | "framing";

const SPEC_TABS: readonly SwitcherOption<SpecTab>[] = [
  { id: "geometry", label: "Geometry", icon: <Compass className="w-3.5 h-3.5" /> },
  { id: "motion", label: "Occultation", icon: <Layers className="w-3.5 h-3.5" /> },
  { id: "framing", label: "3D Framing", icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
];

const SPEC_TAB_COPY: Record<SpecTab, { headline: string; body: string; metric: string }> = {
  geometry: {
    headline: "Derived from the lower-right lunar bite",
    body: "Each crescent in the Redmoon wordmark is carved by an occulting disc offset toward the bottom-right quadrant (+33.5°). Every interactive corner detail and sweep origin follows that single geometric axis.",
    metric: "R2 / R1 = 0.955 · offset (+0.784R, +0.519R)",
  },
  motion: {
    headline: "Solid high-contrast inversions, never washed fills",
    body: "Primary, secondary, and inverse actions share a circular clip-path sweep originating at 100% 100% over 360ms with cubic-bezier(0.22, 1, 0.36, 1). Reduced-motion users receive instant contrast swaps.",
    metric: "clip-path: circle(0% -> 160% at 100% 100%)",
  },
  framing: {
    headline: "Paired camera anchors and suspended dossier",
    body: "Desktop focuses the selected asteroid at (u: 0.28, v: 0.46) beside a suspended right dossier, keeping space visible on all four sides. Mobile anchors at (u: 0.50, v: 0.24) above a 58vh sheet.",
    metric: "desktop (0.28, 0.46) · mobile (0.50, 0.24)",
  },
};

const ORBIT_PRODUCTS: readonly {
  id: string;
  name: string;
  status: ProductStatus;
  tagline: string;
  logo: string;
}[] = [
  {
    id: "yomimaru",
    name: "Yomimaru",
    status: "Live",
    tagline: "Stop studying. Start reading.",
    logo: "/logos/favicon.svg",
  },
  {
    id: "yomitabi",
    name: "Yomitabi",
    status: "Live",
    tagline: "Slow trips through Japan, with the words you need.",
    logo: "/logos/yomitabi-icon.webp",
  },
  {
    id: "tangence",
    name: "Tangence",
    status: "Beta",
    tagline: "Linear for solo founders and their agents.",
    logo: "/logos/tangence-mark.svg",
  },
  {
    id: "orbit",
    name: "Orbit",
    status: "Beta",
    tagline: "Privacy-first DeFi portfolio analysis.",
    logo: "/logos/favicon.svg",
  },
  {
    id: "nutriko",
    name: "Nutriko",
    status: "Beta",
    tagline: "AI-tailored nutrition around real kitchen constraints.",
    logo: "/logos/favicon.svg",
  },
];

export function InteractiveSwitchersSpecimen() {
  const [specTab, setSpecTab] = useState<SpecTab>("geometry");
  const [orbitSelection, setOrbitSelection] = useState<string>("yomimaru");

  const activeCopy = SPEC_TAB_COPY[specTab];
  const selectedOrbit = ORBIT_PRODUCTS.find((p) => p.id === orbitSelection);

  const dockOptions: SwitcherOption<string>[] = [
    {
      id: "__overview__",
      label: "Orbit",
      icon: <CrescentMark tone="current" className="w-3 h-3" />,
    },
    ...ORBIT_PRODUCTS.map((p) => ({ id: p.id, label: p.name })),
  ];

  return (
    <div className="space-y-10">
      {/* Segmented Panel Switcher */}
      <div className="space-y-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
          Segmented Dossier & Modal Switcher
        </p>
        <OccultationSwitcher
          variant="segmented"
          fullWidth
          ariaLabel="Design principles"
          options={SPEC_TABS}
          value={specTab}
          onChange={setSpecTab}
        />
        <CornerCard className="p-6">
          <h3 className="font-display text-base font-semibold text-white">
            {activeCopy.headline}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{activeCopy.body}</p>
          <p className="mt-4 font-mono text-xs text-ink-muted">{activeCopy.metric}</p>
        </CornerCard>
      </div>

      {/* 3D Orbital Product Switcher */}
      <div className="space-y-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
          3D Orbital Product Switcher Dock
        </p>
        <div className="overflow-x-auto pb-1">
          <OccultationSwitcher
            variant="dock"
            ariaLabel="Orbital product switcher specimen"
            options={dockOptions}
            value={orbitSelection}
            onChange={setOrbitSelection}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-ink-secondary">
          {selectedOrbit ? (
            <>
              <span className="inline-flex items-center gap-2.5">
                <span className="font-display text-sm font-semibold text-white">
                  {selectedOrbit.name}
                </span>
                <StatusTag status={selectedOrbit.status} />
              </span>
              <span>{selectedOrbit.tagline}</span>
            </>
          ) : (
            <span className="font-mono text-ink-muted">
              Overview active — camera anchored at center (0.50, 0.50)
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

type TagPreviewMode = "interactive" | "hovered" | "selected";

const TAG_MODES: readonly SwitcherOption<TagPreviewMode>[] = [
  { id: "interactive", label: "Interactive" },
  { id: "hovered", label: "Force Hover" },
  { id: "selected", label: "Selected Fade" },
];

export function InteractiveAsteroidTagSpecimen() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<TagPreviewMode>("interactive");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <OccultationSwitcher
          variant="segmented"
          ariaLabel="Asteroid tag preview mode"
          options={TAG_MODES}
          value={previewMode}
          onChange={(mode) => {
            setPreviewMode(mode);
            if (mode !== "interactive") {
              setSelectedId(null);
            }
          }}
        />
        {selectedId && previewMode === "interactive" && (
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="font-mono text-xs text-ink-secondary hover:text-white underline underline-offset-4 decoration-white/25"
          >
            Reset selection ({selectedId})
          </button>
        )}
      </div>

      {/* Simulated deep-space viewport stage */}
      <CornerCard className="relative overflow-hidden bg-void p-8 md:p-10">
        {/* Subtle orbital arc lines (pure hairline geometry, zero glow) */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 680 220"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        >
          <ellipse cx="340" cy="240" rx="290" ry="150" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
          <ellipse cx="340" cy="240" rx="190" ry="96" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        </svg>

        <div className="relative z-10 flex flex-wrap items-center justify-center gap-6 py-6">
          {ORBIT_PRODUCTS.slice(0, 4).map((item) => {
            const isSelected =
              previewMode === "selected" ? item.id === "yomimaru" : selectedId === item.id;
            const isHovered =
              previewMode === "hovered" ? true : hoveredId === item.id && !isSelected;

            return (
              <div key={item.id} className="flex flex-col items-center gap-3">
                <AsteroidTagView
                  name={item.name}
                  logo={item.logo}
                  isHovered={isHovered}
                  isSelected={isSelected}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => {
                    if (previewMode === "interactive") {
                      setSelectedId(item.id);
                    }
                  }}
                />
                {/* Minimal rock/ring placeholder illustrating snug anchor clearance */}
                <div
                  className={`h-8 w-8 rounded-full border transition-colors duration-300 ${
                    isHovered || isSelected
                      ? "border-crimson bg-graphite"
                      : "border-white/20 bg-obsidian"
                  }`}
                />
              </div>
            );
          })}
        </div>

        <p className="relative z-10 mt-4 text-center font-mono text-[11px] text-ink-muted">
          Hover any tag to inspect the bottom-right occultation fill, bare logo legibility, and crimson directional cue. Click to test selected fade-out.
        </p>
      </CornerCard>
    </div>
  );
}
