"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import * as Icons from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import type { AsteroidData } from "@/types";
import {
  ButtonLink,
  CornerCard,
  StatusIndicator,
  SocialIcon,
  TechIcon,
  ArrowUpRightIcon,
  CRESCENT_UNIT_PATH,
} from "@/components/ds";
import { OccultationTabs, type OccultationTabItem } from "@/components/ds/OccultationTabs";

type InspectorTab = "overview" | "features" | "pricing";

const formatPrice = (price: number, currency: string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);

const getBillingLabel = (cycle: string) => {
  switch (cycle) {
    case "monthly":
      return "/mo";
    case "yearly":
      return "/yr";
    case "one-time":
      return " one-time";
    case "free":
      return "forever";
    default:
      return "";
  }
};

function resolveFeatureIcon(name?: string): React.ComponentType<{ className?: string }> {
  if (!name || name === "Sparkles") return Icons.Compass;
  const registry = Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>;
  return registry[name] ?? Icons.Layers;
}

function PricingTierCard({
  plan,
  accentColor,
}: {
  plan: NonNullable<AsteroidData["pricingPlans"]>[number];
  accentColor: string;
}) {
  return (
    <CornerCard
      highlighted={Boolean(plan.highlighted)}
      accentColor={accentColor}
      className="p-4 md:p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <h4 className="font-display text-base font-semibold text-rm-ink">
              {plan.name}
            </h4>
            {plan.highlighted && (
              <span
                className="font-mono text-[11px] font-medium"
                style={{ color: accentColor }}
              >
                Recommended
              </span>
            )}
          </div>
          {plan.description && (
            <p className="mt-1 text-xs leading-relaxed text-rm-ink-secondary">
              {plan.description}
            </p>
          )}
        </div>

        <div className="shrink-0 text-right">
          <div className="font-display text-xl font-bold tracking-tight text-rm-ink tabular-nums">
            {plan.price === 0 ? "Free" : formatPrice(plan.price, plan.currency)}
          </div>
          <div className="font-mono text-[11px] text-rm-ink-muted">
            {getBillingLabel(plan.billingCycle)}
          </div>
        </div>
      </div>

      {plan.features && plan.features.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-rm-border-subtle pt-3.5">
          {plan.features.slice(0, 4).map((feature, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-xs leading-relaxed text-rm-ink-secondary"
            >
              <Icons.Check
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rm-ink-muted"
                aria-hidden="true"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      )}
    </CornerCard>
  );
}

/**
 * Floating bottom orbital dock for switching between orbiting products without hunting in 3D space.
 * Uses high-contrast occultation pill selection and bare lunar-crescent brand accents.
 */
function OrbitalDock({
  asteroids,
  activeId,
  onSelect,
  shiftLeft,
}: {
  asteroids: AsteroidData[];
  activeId: string | null;
  onSelect: (id: string | null) => void;
  shiftLeft: boolean;
}) {
  if (asteroids.length === 0) return null;

  return (
    <motion.nav
      aria-label="Orbiting products"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`safe-area-bottom pointer-events-auto fixed bottom-5 z-40 max-w-[calc(100vw-2rem)] transition-all duration-350 ease-occult ${
        shiftLeft
          ? "left-1/2 -translate-x-1/2 md:left-[35%] md:-translate-x-1/2"
          : "left-1/2 -translate-x-1/2"
      }`}
    >
      <div className="hide-scrollbar-mobile flex items-center gap-1 overflow-x-auto rounded-lg border border-rm-border bg-[#0C0C0F]/92 p-1 shadow-elevated backdrop-blur-md">
        {activeId && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 font-display text-xs font-medium text-rm-ink-secondary transition-colors hover:bg-rm-hover hover:text-rm-ink"
          >
            <Icons.ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Overview</span>
          </button>
        )}

        {asteroids.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(isActive ? null : item.id)}
              aria-pressed={isActive}
              className={`group relative inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 font-display text-xs font-medium tracking-[-0.01em] transition-colors duration-200 ${
                isActive ? "text-rm-canvas" : "text-rm-ink-secondary hover:text-rm-ink"
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="orbital-dock-active"
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 rounded-md bg-rm-ink"
                  aria-hidden="true"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-md bg-rm-hover opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                />
              )}

              <svg
                aria-hidden="true"
                width="10"
                height="10"
                viewBox="0 0 100 100"
                className="relative z-10 shrink-0"
              >
                <path
                  d={CRESCENT_UNIT_PATH}
                  fill={item.visualAsset.color}
                />
              </svg>
              <span className="relative z-10 whitespace-nowrap">{item.name}</span>
            </button>
          );
        })}
      </div>
    </motion.nav>
  );
}

function useCompactViewport(): boolean {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setCompact(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return compact;
}

export default function HUD() {
  const activeAsteroid = useAppStore((state) => state.activeAsteroid);
  const asteroids = useAppStore((state) => state.asteroids);
  const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);
  const isOnboardingComplete = useAppStore((state) => state.isOnboardingComplete);
  const isCompanyModalOpen = useAppStore((state) => state.isCompanyModalOpen);
  const isMobile = useCompactViewport();

  const [activeTab, setActiveTab] = useState<InspectorTab>("overview");

  const data = useMemo(
    () => asteroids.find((a) => a.id === activeAsteroid) ?? null,
    [asteroids, activeAsteroid],
  );

  // Reset to overview tab when changing products
  useEffect(() => {
    setActiveTab("overview");
  }, [activeAsteroid]);

  // Escape closes product inspector when CompanyModal is closed
  useEffect(() => {
    if (!activeAsteroid || isCompanyModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveAsteroid(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeAsteroid, isCompanyModalOpen, setActiveAsteroid]);

  const hasFeatures = Boolean(data?.metadata.features && data.metadata.features.length > 0);
  const hasPricing = Boolean(data?.pricingPlans && data.pricingPlans.length > 0);

  const tabs = useMemo<OccultationTabItem<InspectorTab>[]>(() => {
    const list: OccultationTabItem<InspectorTab>[] = [{ id: "overview", label: "Overview" }];
    if (hasFeatures) list.push({ id: "features", label: "Features" });
    if (hasPricing) list.push({ id: "pricing", label: "Pricing" });
    return list;
  }, [hasFeatures, hasPricing]);

  const socialItems = useMemo(() => {
    if (!data) return [];
    const links = data.metadata.links;
    const out: { label: string; href: string; platform: string; external: boolean }[] = [];
    if (links.docsUrl) out.push({ label: "Docs", href: links.docsUrl, platform: "docs", external: true });
    if (links.githubUrl) out.push({ label: "GitHub", href: links.githubUrl, platform: "github", external: true });
    if (links.twitter) out.push({ label: "X", href: links.twitter, platform: "x", external: true });
    if (links.discord) out.push({ label: "Discord", href: links.discord, platform: "discord", external: true });
    if (links.supportEmail) out.push({ label: "Support", href: `mailto:${links.supportEmail}`, platform: "email", external: false });
    return out;
  }, [data]);

  return (
    <>
      {/* Persistent bottom orbital dock (hidden on mobile while sheet is open) */}
      <AnimatePresence>
        {isOnboardingComplete && !(isMobile && data) && (
          <OrbitalDock
            asteroids={asteroids}
            activeId={activeAsteroid}
            onSelect={setActiveAsteroid}
            shiftLeft={Boolean(data)}
          />
        )}
      </AnimatePresence>

      {/* Floating architectural product inspector (desktop) / bottom sheet (mobile) */}
      <AnimatePresence>
        {data && (
          <motion.div
            key="hud-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center md:inset-auto md:bottom-5 md:right-5 md:top-20 md:w-[440px] md:items-stretch lg:w-[468px]"
          >
            {/* Mobile backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveAsteroid(null)}
              className="pointer-events-auto absolute inset-0 bg-black/65 backdrop-blur-sm md:hidden"
            />

            {/* Floating Dossier Surface */}
            <motion.aside
              aria-label={`${data.name} details`}
              initial={isMobile ? { y: "100%", opacity: 0 } : { x: 28, opacity: 0 }}
              animate={isMobile ? { y: 0, opacity: 1 } : { x: 0, opacity: 1 }}
              exit={isMobile ? { y: "100%", opacity: 0 } : { x: 24, opacity: 0 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto relative flex max-h-[84vh] w-full flex-col overflow-hidden rounded-t-2xl border border-rm-border bg-[#0C0C0F]/95 shadow-panel backdrop-blur-md md:h-full md:max-h-full md:rounded-xl"
            >
              {/* Mobile drag indicator */}
              <div className="flex justify-center pt-2.5 md:hidden">
                <div className="drag-indicator" />
              </div>

              {/* Inspector Header */}
              <div className="relative px-5 pb-4 pt-4 md:px-6 md:pb-5 md:pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3.5">
                    {/* Bare product mark — zero tinted square box behind icon */}
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center">
                      <Image
                        src={data.visualAsset.logo}
                        alt={data.name}
                        width={36}
                        height={36}
                        className="h-8 w-8 object-contain"
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-rm-ink">
                          {data.name}
                        </h2>
                        <StatusIndicator status={data.status} />
                      </div>
                      <p className="mt-1 text-sm leading-snug text-rm-ink-secondary">
                        {data.tagline}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveAsteroid(null)}
                    aria-label="Close product details"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-rm-ink-muted transition-colors hover:bg-rm-hover hover:text-rm-ink"
                  >
                    <Icons.X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Conditional Occultation Tab Switcher (only when Features or Pricing exist) */}
                {tabs.length > 1 && (
                  <div className="mt-5">
                    <OccultationTabs
                      items={tabs.map((t) => ({ ...t, accentColor: data.visualAsset.color }))}
                      value={activeTab}
                      onChange={setActiveTab}
                      layoutId="hud-inspector-tab"
                      size="sm"
                      fullWidth
                      ariaLabel={`${data.name} sections`}
                    />
                  </div>
                )}
              </div>

              {/* Scrollable Body */}
              <div className="custom-scrollbar flex-1 overflow-y-auto px-5 pb-6 md:px-6">
                <AnimatePresence mode="wait">
                  {activeTab === "overview" && (
                    <motion.div
                      key={`${data.id}-overview`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-6"
                    >
                      <p className="text-[15px] leading-relaxed text-rm-ink-secondary">
                        {data.metadata.description}
                      </p>

                      {/* Tangence Public Roadmap Callout (earns a CornerCard) */}
                      {data.metadata.links.forgeDashboardUrl && (
                        <a
                          href={data.metadata.links.forgeDashboardUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block"
                        >
                          <CornerCard
                            interactive
                            accentColor={data.visualAsset.color}
                            className="flex items-center justify-between gap-4 p-4"
                          >
                            <div className="flex items-center gap-3">
                              <Image
                                src="/logos/tangence-mark.svg"
                                alt=""
                                width={22}
                                height={22}
                                className="h-5 w-5 shrink-0 object-contain"
                              />
                              <div>
                                <p className="font-display text-sm font-semibold text-rm-ink">
                                  Tangence Roadmap
                                </p>
                                <p className="text-xs text-rm-ink-muted">
                                  Follow public milestones and releases
                                </p>
                              </div>
                            </div>
                            <ArrowUpRightIcon
                              size={16}
                              className="text-rm-ink-muted transition-colors group-hover:text-rm-ink"
                            />
                          </CornerCard>
                        </a>
                      )}

                      {/* Tech Stack — bare monochrome icons, zero heavy pills or icon tiles */}
                      {data.metadata.techStack && data.metadata.techStack.length > 0 && (
                        <div>
                          <h3 className="font-display text-xs font-semibold text-rm-ink-muted">
                            Built with
                          </h3>
                          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2.5">
                            {data.metadata.techStack.map((tech) => (
                              <li
                                key={tech}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-rm-ink-secondary"
                              >
                                <TechIcon name={tech} size={14} className="text-rm-ink-muted" />
                                <span>{tech}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Social & Documentation Links — bare monochrome icons */}
                      {socialItems.length > 0 && (
                        <div>
                          <h3 className="font-display text-xs font-semibold text-rm-ink-muted">
                            Links
                          </h3>
                          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2.5">
                            {socialItems.map((link) => (
                              <li key={link.label}>
                                <a
                                  href={link.href}
                                  target={link.external ? "_blank" : undefined}
                                  rel={link.external ? "noopener noreferrer" : undefined}
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-rm-ink-secondary transition-colors hover:text-rm-ink"
                                >
                                  <SocialIcon platform={link.platform} size={14} />
                                  <span>{link.label}</span>
                                </a>
                              </li>
                            ))}
                          </ul>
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
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <ul className="space-y-5">
                        {data.metadata.features.map((feature, idx) => {
                          const IconComp = resolveFeatureIcon(feature.icon);
                          return (
                            <li key={idx} className="flex items-start gap-3">
                              <IconComp
                                className="mt-0.5 h-4 w-4 shrink-0 text-rm-ink-muted"
                                aria-hidden="true"
                              />
                              <div className="min-w-0">
                                <h4 className="font-display text-sm font-semibold text-rm-ink">
                                  {feature.name}
                                </h4>
                                <p className="mt-1 text-xs leading-relaxed text-rm-ink-secondary">
                                  {feature.description}
                                </p>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  )}

                  {activeTab === "pricing" && data.pricingPlans && (
                    <motion.div
                      key={`${data.id}-pricing`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-3"
                    >
                      {data.pricingPlans.map((plan, idx) => (
                        <PricingTierCard
                          key={idx}
                          plan={plan}
                          accentColor={data.visualAsset.color}
                        />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Sticky Footer Action */}
              {data.metadata.links.liveUrl && (
                <div className="safe-area-bottom border-t border-rm-border-subtle px-5 py-4 md:px-6">
                  <ButtonLink
                    href={data.metadata.links.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    size="lg"
                    className="w-full"
                  >
                    <span>{data.metadata.links.liveLabel || "Launch application"}</span>
                    <ArrowUpRightIcon size={16} />
                  </ButtonLink>
                </div>
              )}

              {/* Subtle lower-right corner occultation mark on the dossier shell */}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="pointer-events-none absolute bottom-0 right-0 h-6 w-6 opacity-45"
              >
                <path
                  d="M 24 14 A 10 10 0 0 0 14 24 L 24 24 Z"
                  fill={data.visualAsset.color}
                />
              </svg>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
