"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import * as Icons from "lucide-react";
import { PRODUCTS } from "@/lib/seo/entities";
import {
  ActionLink,
  CornerCard,
  CrescentMark,
  FeatureRow,
  PricingTier,
  SocialIcon,
  StatusTag,
  TechItem,
} from "@/components/ds";
import { OccultationSwitcher, type SwitcherOption } from "@/components/ds/OccultationTabs";

type DossierTab = "overview" | "features" | "pricing";

const PRODUCTS_WITH_PAGES = new Set(PRODUCTS.filter((p) => p.hasPage).map((p) => p.slug));

function resolveLucideIcon(name?: string): React.ComponentType<{ className?: string }> {
  if (!name || name === "Sparkles") return Icons.Layers;
  const candidate = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[name];
  return typeof candidate === "function" ? candidate : Icons.Layers;
}

export default function HUD() {
  const activeAsteroid = useAppStore((state) => state.activeAsteroid);
  const asteroids = useAppStore((state) => state.asteroids);
  const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);
  const isOnboardingComplete = useAppStore((state) => state.isOnboardingComplete);

  const [activeTab, setActiveTab] = useState<DossierTab>("overview");
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const data = useMemo(
    () => asteroids.find((a) => a.id === activeAsteroid) ?? null,
    [asteroids, activeAsteroid],
  );

  // Reset dossier tab and sheet height when switching products
  useEffect(() => {
    setActiveTab("overview");
    setMobileExpanded(false);
  }, [activeAsteroid]);

  // Escape closes focused dossier
  useEffect(() => {
    if (!activeAsteroid) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveAsteroid(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeAsteroid, setActiveAsteroid]);

  const dossierTabs = useMemo<SwitcherOption<DossierTab>[]>(() => {
    if (!data) return [];
    const tabs: SwitcherOption<DossierTab>[] = [{ id: "overview", label: "Overview" }];
    if (data.metadata.features && data.metadata.features.length > 0) {
      tabs.push({ id: "features", label: "Features" });
    }
    if (data.pricingPlans && data.pricingPlans.length > 0) {
      tabs.push({ id: "pricing", label: "Plans" });
    }
    return tabs;
  }, [data]);

  const orbitOptions = useMemo<SwitcherOption<string>[]>(() => {
    return [
      {
        id: "__overview__",
        label: "Orbit",
        icon: <CrescentMark tone="current" className="w-3 h-3" />,
      },
      ...asteroids.map((a) => ({
        id: a.id,
        label: a.name,
      })),
    ];
  }, [asteroids]);

  const hasDedicatedPage = data ? PRODUCTS_WITH_PAGES.has(data.id) : false;

  const connectItems = useMemo(() => {
    if (!data) return [];
    const links = data.metadata.links;
    const list: { key: string; label: string; href: string; kind: "x" | "github" | "discord" | "email" | "docs" }[] = [];
    if (links.twitter) list.push({ key: "twitter", label: "X", href: links.twitter, kind: "x" });
    if (links.githubUrl) list.push({ key: "github", label: "GitHub", href: links.githubUrl, kind: "github" });
    if (links.discord) list.push({ key: "discord", label: "Discord", href: links.discord, kind: "discord" });
    if (links.docsUrl) list.push({ key: "docs", label: "Docs", href: links.docsUrl, kind: "docs" });
    if (links.supportEmail) {
      list.push({
        key: "email",
        label: links.supportEmail,
        href: `mailto:${links.supportEmail}`,
        kind: "email",
      });
    }
    return list;
  }, [data]);

  return (
    <>
      {/* Orbital Product Switcher Dock — pairs with CameraController framing */}
      <AnimatePresence>
        {isOnboardingComplete && asteroids.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed z-40 pointer-events-none safe-area-bottom transition-all duration-340 ease-occult ${
              data
                ? "hidden md:flex md:left-6 md:bottom-6"
                : "inset-x-4 bottom-5 md:bottom-6 flex justify-center"
            }`}
          >
            <div className="pointer-events-auto max-w-full overflow-x-auto hide-scrollbar-mobile">
              <OccultationSwitcher
                variant="dock"
                ariaLabel="Select orbiting product"
                options={orbitOptions}
                value={activeAsteroid ?? "__overview__"}
                onChange={(id) => setActiveAsteroid(id === "__overview__" ? null : id)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Suspended Architectural Dossier (desktop) & Non-occluding Sheet (mobile) */}
      <AnimatePresence>
        {data && (
          <motion.aside
            key="hud-dossier-layer"
            aria-label={`${data.name} dossier`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 md:inset-auto md:right-6 md:top-20 md:bottom-6 md:w-[420px] lg:w-[464px] z-50 flex items-end md:block pointer-events-none"
          >
            {/* Mobile tap-outside zone above the sheet (keeps asteroid fully visible — no dark fog) */}
            <button
              type="button"
              aria-label="Close product panel"
              onClick={() => setActiveAsteroid(null)}
              className="md:hidden absolute inset-0 bg-transparent pointer-events-auto cursor-default"
            />

            <motion.div
              key={data.id}
              initial={{ opacity: 0, y: 20, x: 12 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              exit={{ opacity: 0, y: 16, x: 16 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-auto relative w-full md:h-full rm-corner-card bg-obsidian/[0.96] border-white/[0.14] flex flex-col overflow-hidden transition-[height] duration-300 ease-occult ${
                mobileExpanded ? "h-[84vh]" : "h-[58vh]"
              }`}
            >
              {/* Restrained 2px product chromatic hairline at top-left */}
              <div className="h-[2px] w-full bg-white/[0.06] shrink-0">
                <div
                  className="h-full w-16"
                  style={{ backgroundColor: data.visualAsset.color }}
                />
              </div>

              {/* Dossier Header */}
              <div className="px-5 pt-5 pb-4 md:px-6 md:pt-6 shrink-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    {/* Bare product mark — no square tinted tile */}
                    <Image
                      src={data.visualAsset.logo}
                      alt={data.name}
                      width={36}
                      height={36}
                      className="w-9 h-9 object-contain shrink-0 mt-0.5"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-display text-xl md:text-2xl font-bold tracking-[-0.025em] text-white leading-tight">
                          {data.name}
                        </h2>
                        <StatusTag status={data.status} />
                      </div>
                      <p className="mt-1 text-sm text-ink-secondary leading-snug">
                        {data.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setMobileExpanded((prev) => !prev)}
                      aria-label={mobileExpanded ? "Compact view" : "Expand view"}
                      className="md:hidden p-2 rounded-[4px] text-ink-muted hover:text-white hover:bg-white/[0.06] transition-colors"
                    >
                      {mobileExpanded ? (
                        <Icons.ChevronDown className="w-4 h-4" />
                      ) : (
                        <Icons.ChevronUp className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveAsteroid(null)}
                      aria-label="Close dossier"
                      className="p-2 rounded-[4px] text-ink-muted hover:text-white hover:bg-white/[0.06] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson"
                    >
                      <Icons.X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Occultation Tab Switcher (shown only when multiple sections exist) */}
                {dossierTabs.length > 1 && (
                  <div className="mt-5">
                    <OccultationSwitcher
                      variant="segmented"
                      fullWidth
                      ariaLabel={`${data.name} sections`}
                      options={dossierTabs}
                      value={activeTab}
                      onChange={setActiveTab}
                    />
                  </div>
                )}
              </div>

              {/* Scrollable Dossier Body */}
              <div className="flex-1 overflow-y-auto custom-scrollbar hide-scrollbar-mobile px-5 pb-6 md:px-6 space-y-7">
                {activeTab === "overview" && (
                  <div className="space-y-7 pt-1">
                    <p className="text-sm leading-relaxed text-ink-primary/90">
                      {data.metadata.description}
                    </p>

                    {/* Tangence public roadmap callout (CornerCard, zero gradient slop) */}
                    {data.metadata.links.forgeDashboardUrl && (
                      <a
                        href={data.metadata.links.forgeDashboardUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block group focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson rounded-[4px]"
                      >
                        <CornerCard interactive className="p-4 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <Image
                              src="/logos/tangence-mark.svg"
                              alt="Tangence"
                              width={22}
                              height={22}
                              className="w-5 h-5 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-display text-sm font-semibold text-white group-hover:text-crimson transition-colors">
                                Tangence Roadmap
                              </p>
                              <p className="text-xs text-ink-muted">
                                Public development milestones
                              </p>
                            </div>
                          </div>
                          <Icons.ArrowUpRight className="w-4 h-4 text-ink-muted group-hover:text-white transition-colors shrink-0" />
                        </CornerCard>
                      </a>
                    )}

                    {/* Bare monochrome tech stack */}
                    {data.metadata.techStack && data.metadata.techStack.length > 0 && (
                      <div>
                        <h3 className="font-display text-xs font-semibold text-white tracking-[-0.01em]">
                          Stack
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2.5">
                          {data.metadata.techStack.map((tech) => (
                            <TechItem key={tech} name={tech} />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Bare monochrome social & documentation links */}
                    {connectItems.length > 0 && (
                      <div>
                        <h3 className="font-display text-xs font-semibold text-white tracking-[-0.01em]">
                          Links
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2.5">
                          {connectItems.map((item) => (
                            <a
                              key={item.key}
                              href={item.href}
                              target={item.kind === "email" ? undefined : "_blank"}
                              rel={item.kind === "email" ? undefined : "noopener noreferrer"}
                              className="inline-flex items-center gap-2 text-xs text-ink-secondary hover:text-white transition-colors"
                            >
                              <SocialIcon kind={item.kind} className="w-3.5 h-3.5 text-ink-muted" />
                              <span>{item.label}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "features" && data.metadata.features && (
                  <div className="space-y-6 pt-1">
                    {data.metadata.features.map((feature, i) => {
                      const IconComp = resolveLucideIcon(feature.icon);
                      return (
                        <FeatureRow
                          key={`${feature.name}-${i}`}
                          icon={<IconComp className="w-4 h-4" />}
                          title={feature.name}
                          description={feature.description}
                        />
                      );
                    })}
                  </div>
                )}

                {activeTab === "pricing" && data.pricingPlans && (
                  <div className="space-y-4 pt-1">
                    {data.pricingPlans.map((plan, i) => (
                      <PricingTier key={`${plan.name}-${i}`} plan={plan} />
                    ))}
                  </div>
                )}
              </div>

              {/* Sticky High-Contrast CTA Footer */}
              {(data.metadata.links.liveUrl || hasDedicatedPage) && (
                <div className="px-5 py-4 md:px-6 border-t border-white/[0.08] bg-void/90 shrink-0 safe-area-bottom">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    {data.metadata.links.liveUrl && (
                      <ActionLink
                        href={data.metadata.links.liveUrl}
                        variant="primary"
                        size="md"
                        fullWidth
                        external
                        target="_blank"
                        iconRight={<Icons.ArrowUpRight className="w-4 h-4" />}
                      >
                        {data.metadata.links.liveLabel || "Launch Application"}
                      </ActionLink>
                    )}
                    {hasDedicatedPage && (
                      <ActionLink
                        href={`/products/${data.id}`}
                        variant="secondary"
                        size="md"
                        className="sm:shrink-0"
                      >
                        Details
                      </ActionLink>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
