"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import * as Icons from "lucide-react";
import {
  ActionLink,
  PhaseStatus,
  PricingTier,
  SocialGlyph,
  TechGlyph,
  ArrowLeftGlyph,
  ArrowRightGlyph,
  ArrowUpRightGlyph,
  CloseGlyph,
} from "@/components/ds";
import {
  ArchitecturalTabs,
  OrbitalProductSwitcher,
  type TabOption,
} from "@/components/ds/SegmentedTabs";

const EASE_SYZYGY: [number, number, number, number] = [0.22, 1, 0.36, 1];

type DossierTab = "overview" | "features" | "plans";

function resolveFeatureIcon(
  name: string,
): React.ComponentType<{ className?: string; style?: React.CSSProperties }> {
  const safeName = !name || name === "Sparkles" ? "Layers" : name;
  const candidate = (Icons as unknown as Record<string, unknown>)[safeName];
  if (
    typeof candidate === "function" ||
    (typeof candidate === "object" && candidate !== null)
  ) {
    return candidate as React.ComponentType<{
      className?: string;
      style?: React.CSSProperties;
    }>;
  }
  return Icons.Layers;
}

/**
 * Floating Horizon Monograph Console.
 * Breaks away from full-height right-side drawers: frames the zoomed 3D asteroid
 * heroically in the upper-center sky (u: 0.50, v: 0.29) while anchoring a wide,
 * low-slung architectural dossier plate along the lower horizon.
 */
export default function HUD() {
  const activeAsteroid = useAppStore((state) => state.activeAsteroid);
  const asteroids = useAppStore((state) => state.asteroids);
  const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);

  const [activeTab, setActiveTab] = useState<DossierTab>("overview");
  const [isExpanded, setIsExpanded] = useState(false);

  const activeIndex = asteroids.findIndex((a) => a.id === activeAsteroid);
  const data = activeIndex >= 0 ? asteroids[activeIndex] : undefined;

  const hasFeatures = Boolean(data?.metadata.features && data.metadata.features.length > 0);
  const hasPlans = Boolean(data?.pricingPlans && data.pricingPlans.length > 0);

  // Reset tab when switching products so we never land on an empty view
  useEffect(() => {
    setActiveTab("overview");
  }, [activeAsteroid]);

  const cycleAsteroid = useCallback(
    (delta: number) => {
      if (asteroids.length < 2 || activeIndex < 0) return;
      const nextIdx = (activeIndex + delta + asteroids.length) % asteroids.length;
      setActiveAsteroid(asteroids[nextIdx].id);
    },
    [asteroids, activeIndex, setActiveAsteroid],
  );

  // Keyboard navigation: Escape closes, Left/Right arrows cycle orbiting bodies
  useEffect(() => {
    if (!data) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveAsteroid(null);
      } else if (e.key === "ArrowLeft") {
        cycleAsteroid(-1);
      } else if (e.key === "ArrowRight") {
        cycleAsteroid(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [data, setActiveAsteroid, cycleAsteroid]);

  const tabs = useMemo<TabOption<DossierTab>[]>(() => {
    const list: TabOption<DossierTab>[] = [
      { id: "overview", index: "01", label: "Synopsis" },
    ];
    if (hasFeatures) {
      list.push({
        id: "features",
        index: "02",
        label: "Capabilities",
        count: data?.metadata.features?.length,
      });
    }
    if (hasPlans) {
      list.push({
        id: "plans",
        index: hasFeatures ? "03" : "02",
        label: "Plans",
        count: data?.pricingPlans?.length,
      });
    }
    return list;
  }, [hasFeatures, hasPlans, data?.metadata.features?.length, data?.pricingPlans?.length]);

  const switcherItems = useMemo(
    () =>
      asteroids.map((a) => ({
        id: a.id,
        name: a.name,
        color: a.visualAsset.color,
      })),
    [asteroids],
  );

  const channelLinks = useMemo(() => {
    if (!data) return [];
    const l = data.metadata.links;
    const items: { key: string; platform: string; label: string; href: string; external: boolean }[] = [];
    if (l.docsUrl) items.push({ key: "docs", platform: "docs", label: "Documentation", href: l.docsUrl, external: true });
    if (l.githubUrl) items.push({ key: "github", platform: "github", label: "GitHub", href: l.githubUrl, external: true });
    if (l.twitter) items.push({ key: "x", platform: "x", label: "X", href: l.twitter, external: true });
    if (l.discord) items.push({ key: "discord", platform: "discord", label: "Discord", href: l.discord, external: true });
    if (l.supportEmail) {
      items.push({
        key: "email",
        platform: "email",
        label: l.supportEmail,
        href: `mailto:${l.supportEmail}`,
        external: false,
      });
    }
    return items;
  }, [data]);

  return (
    <AnimatePresence>
      {data && (
        <motion.aside
          key="horizon-monograph-deck"
          aria-label={`${data.name} monograph`}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 32 }}
          transition={{ duration: 0.42, ease: EASE_SYZYGY }}
          className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center md:bottom-5 md:px-6"
        >
          <div
            className={`pointer-events-auto relative flex w-full flex-col overflow-hidden rounded-t-[2px] border border-b-0 border-[var(--rm-rule-strong)] bg-rm-surface/95 shadow-plate backdrop-blur-md transition-[height,max-height] duration-320 ease-syzygy md:max-w-[1060px] md:rounded-[2px] md:border-b ${
              isExpanded
                ? "h-[84vh] md:h-[74vh]"
                : "h-[58vh] md:h-[388px] md:max-h-[47vh]"
            }`}
          >
            {/* Top 2px solid product lacquer accent bar */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 z-20 h-[2px] transition-colors duration-300"
              style={{ backgroundColor: data.visualAsset.color }}
            />

            {/* Top Command Strip: Orbital Product Switcher + Expand + Close */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--rm-rule)] px-4 py-2.5 md:px-6">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                {asteroids.length > 1 && (
                  <div className="flex shrink-0 items-center gap-1 md:hidden">
                    <button
                      type="button"
                      onClick={() => cycleAsteroid(-1)}
                      aria-label="Previous product"
                      className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[var(--rm-rule)] text-rm-ink-secondary transition-colors hover:border-[var(--rm-rule-strong)] hover:text-rm-ink"
                    >
                      <ArrowLeftGlyph className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => cycleAsteroid(1)}
                      aria-label="Next product"
                      className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[var(--rm-rule)] text-rm-ink-secondary transition-colors hover:border-[var(--rm-rule-strong)] hover:text-rm-ink"
                    >
                      <ArrowRightGlyph className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <OrbitalProductSwitcher
                  items={switcherItems}
                  activeId={data.id}
                  onSelect={(id) => setActiveAsteroid(id)}
                  layoutId="hud-orbital-rail"
                  className="min-w-0"
                />
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsExpanded((v) => !v)}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--rm-rule)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-rm-ink-secondary transition-colors hover:border-[var(--rm-rule-strong)] hover:text-rm-ink"
                >
                  {isExpanded ? "Compact" : "Expand"}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveAsteroid(null)}
                  aria-label="Close product dossier"
                  className="flex h-8 items-center gap-1.5 rounded-[2px] border border-[var(--rm-rule)] px-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-rm-ink-secondary transition-colors hover:border-[var(--rm-rule-strong)] hover:text-rm-ink"
                >
                  <span className="hidden md:inline">Esc</span>
                  <CloseGlyph className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Asymmetric Two-Column Monograph Deck */}
            <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto custom-scrollbar md:grid-cols-[360px_1fr] md:overflow-hidden lg:grid-cols-[390px_1fr]">
              {/* Left Masthead Column — Identity, Tech Stack, Tactile Primary CTA */}
              <div className="flex flex-col justify-between gap-5 p-5 md:overflow-y-auto md:border-r md:border-[var(--rm-rule)] md:p-6 custom-scrollbar">
                <div className="space-y-4">
                  {/* Product identity (bare logo, zero tinted tile) */}
                  <div className="flex items-start gap-3.5">
                    <Image
                      src={data.visualAsset.logo}
                      alt={data.name}
                      width={36}
                      height={36}
                      className="mt-0.5 h-9 w-9 shrink-0 object-contain"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-rm-ink">
                          {data.name}
                        </h2>
                        <PhaseStatus status={data.status} />
                      </div>
                      <p className="mt-1 font-editorial text-lg italic leading-snug text-rm-ink-secondary">
                        {data.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Monochrome tech stack — bare icons next to clean mono labels */}
                  {data.metadata.techStack.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                      {data.metadata.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-rm-ink-muted"
                        >
                          <TechGlyph name={tech} className="h-3.5 w-3.5 text-rm-ink-secondary" />
                          <span>{tech}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Stack — Solid High-Contrast CTAs */}
                <div className="flex flex-col gap-2.5 pt-2">
                  {data.metadata.links.liveUrl && (
                    <ActionLink
                      href={data.metadata.links.liveUrl}
                      variant="primary"
                      size="md"
                      external
                      className="w-full justify-between"
                    >
                      {data.metadata.links.liveLabel || "Launch Application"}
                    </ActionLink>
                  )}

                  {data.metadata.links.forgeDashboardUrl && (
                    <a
                      href={data.metadata.links.forgeDashboardUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rm-cta rm-cta-secondary w-full justify-between px-4 py-2.5 text-xs"
                    >
                      <span className="flex items-center gap-2.5">
                        <Image
                          src="/logos/tangence-mark.svg"
                          alt=""
                          width={16}
                          height={16}
                          className="h-4 w-4 shrink-0 object-contain"
                        />
                        <span>Public Roadmap on Tangence</span>
                      </span>
                      <span className="rm-arrow-aperture rm-arrow-aperture-diag" aria-hidden="true">
                        <span className="rm-arrow-primary">
                          <ArrowUpRightGlyph className="h-3.5 w-3.5" />
                        </span>
                        <span className="rm-arrow-echo">
                          <ArrowUpRightGlyph className="h-3.5 w-3.5" />
                        </span>
                      </span>
                    </a>
                  )}
                </div>
              </div>

              {/* Right Dossier Stage — Clean Tabbed Monograph Views */}
              <div className="flex min-h-0 flex-col p-5 pt-0 md:p-6">
                {tabs.length > 1 && (
                  <ArchitecturalTabs
                    tabs={tabs}
                    activeId={activeTab}
                    onChange={setActiveTab}
                    layoutId="hud-dossier-tab"
                    accentColor={data.visualAsset.color}
                    className="mb-5 shrink-0"
                  />
                )}

                <div className="min-h-0 flex-1 md:overflow-y-auto custom-scrollbar md:pr-1">
                  <AnimatePresence mode="wait">
                    {activeTab === "overview" && (
                      <motion.div
                        key={`${data.id}-overview`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: EASE_SYZYGY }}
                        className="space-y-6"
                      >
                        <div>
                          <p className="text-sm leading-[1.72] text-rm-ink-secondary md:text-[15px]">
                            {data.metadata.description}
                          </p>
                        </div>

                        {/* Quick spec strip */}
                        <dl className="grid grid-cols-2 gap-4 pt-1 sm:grid-cols-3">
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-muted">
                              Model
                            </dt>
                            <dd className="mt-1 font-display text-sm font-medium text-rm-ink">
                              {data.metadata.pricingModel}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-muted">
                              Phase
                            </dt>
                            <dd className="mt-1">
                              <PhaseStatus status={data.status} />
                            </dd>
                          </div>
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-muted">
                              Orbit
                            </dt>
                            <dd className="mt-1 font-mono text-xs text-rm-ink-secondary">
                              {String(activeIndex + 1).padStart(2, "0")} /{" "}
                              {String(asteroids.length).padStart(2, "0")}
                            </dd>
                          </div>
                        </dl>

                        {/* Channels — bare monochrome social glyphs, zero square tiles */}
                        {channelLinks.length > 0 && (
                          <div className="space-y-2.5 pt-1">
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-rm-ink-muted">
                              Channels
                            </p>
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
                              {channelLinks.map((ch) => (
                                <a
                                  key={ch.key}
                                  href={ch.href}
                                  target={ch.external ? "_blank" : undefined}
                                  rel={ch.external ? "noopener noreferrer" : undefined}
                                  className="group inline-flex items-center gap-2 text-xs text-rm-ink-secondary transition-colors duration-200 hover:text-rm-ink"
                                >
                                  <SocialGlyph
                                    platform={ch.platform}
                                    className="h-3.5 w-3.5 text-rm-ink-muted transition-colors group-hover:text-rm-ink"
                                  />
                                  <span>{ch.label}</span>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}

                    {activeTab === "features" && data.metadata.features && (
                      <motion.div
                        key={`${data.id}-features`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: EASE_SYZYGY }}
                        className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2"
                      >
                        {data.metadata.features.map((feature, idx) => {
                          const IconComp = resolveFeatureIcon(feature.icon);
                          return (
                            <div key={idx} className="space-y-1.5">
                              <div className="flex items-center gap-2.5">
                                <IconComp
                                  className="h-4 w-4 shrink-0"
                                  style={{ color: data.visualAsset.color }}
                                />
                                <h3 className="font-display text-sm font-semibold tracking-[-0.01em] text-rm-ink">
                                  {feature.name}
                                </h3>
                              </div>
                              <p className="text-xs leading-relaxed text-rm-ink-secondary">
                                {feature.description}
                              </p>
                            </div>
                          );
                        })}
                      </motion.div>
                    )}

                    {activeTab === "plans" && data.pricingPlans && (
                      <motion.div
                        key={`${data.id}-plans`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: EASE_SYZYGY }}
                        className="space-y-3 pb-2"
                      >
                        {data.pricingPlans.map((plan, idx) => (
                          <PricingTier
                            key={idx}
                            plan={plan}
                            accentColor={data.visualAsset.color}
                            compact
                          />
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
