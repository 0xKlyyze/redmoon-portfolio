"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import * as Icons from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import type { AsteroidData } from "@/types";
import {
  ButtonLink,
  CornerCard,
  Kbd,
  SocialIcon,
  StatusTag,
  TechIcon,
  type SocialKind,
} from "@/components/ds";
import { OccultationSwitcher } from "@/components/ds/OccultationSwitcher";

type InspectorTab = "overview" | "features" | "plans";

const LUCIDE_MAP = Icons as unknown as Record<
  string,
  React.ComponentType<{ className?: string }>
>;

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
      return "once";
    case "free":
      return "forever";
    default:
      return "";
  }
};

function FeatureRow({
  feature,
}: {
  feature: NonNullable<AsteroidData["metadata"]["features"]>[number];
}) {
  const IconComponent = LUCIDE_MAP[feature.icon] ?? Icons.Layers;

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 text-ink-primary">
        <IconComponent className="h-3.5 w-3.5 shrink-0 text-ink-secondary" />
        <h3 className="text-[13.5px] font-medium leading-snug tracking-[-0.01em]">
          {feature.name}
        </h3>
      </div>
      <p className="pl-[22px] text-[12.5px] leading-[1.6] text-ink-secondary">
        {feature.description}
      </p>
    </div>
  );
}

function PricingTier({
  plan,
}: {
  plan: NonNullable<AsteroidData["pricingPlans"]>[number];
}) {
  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        plan.highlighted
          ? "border-white/[0.16] bg-elevated"
          : "border-white/[0.06] bg-ground/70"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-[14px] font-medium tracking-[-0.01em] text-ink-primary">
              {plan.name}
            </h3>
            {plan.highlighted && (
              <span className="rounded-[4px] bg-vermilion px-1.5 py-[2px] font-mono text-[10px] font-medium leading-none text-white">
                Popular
              </span>
            )}
          </div>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">
            {plan.description}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <div className="font-mono text-[18px] font-medium leading-none tracking-[-0.02em] text-ink-primary tabular-nums">
            {plan.price === 0 ? "Free" : formatPrice(plan.price, plan.currency)}
          </div>
          {getBillingLabel(plan.billingCycle) && (
            <div className="mt-1 font-mono text-[10.5px] text-ink-tertiary">
              {getBillingLabel(plan.billingCycle)}
            </div>
          )}
        </div>
      </div>

      {plan.features && plan.features.length > 0 && (
        <ul className="mt-3.5 space-y-1.5 border-t border-white/[0.06] pt-3">
          {plan.features.slice(0, 3).map((feature, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-[12px] leading-relaxed text-ink-secondary"
            >
              <Icons.Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-tertiary" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function HUD() {
  const activeAsteroid = useAppStore((state) => state.activeAsteroid);
  const asteroids = useAppStore((state) => state.asteroids);
  const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);
  const isOnboardingComplete = useAppStore((state) => state.isOnboardingComplete);
  const isCompanyModalOpen = useAppStore((state) => state.isCompanyModalOpen);
  const setCompanyModalOpen = useAppStore((state) => state.setCompanyModalOpen);

  const isMobile = useIsMobile();

  const [activeTab, setActiveTab] = useState<InspectorTab>("overview");
  const [isTaglineExpanded, setIsTaglineExpanded] = useState(false);
  const [isTaglineTruncated, setIsTaglineTruncated] = useState(false);
  const taglineRef = useRef<HTMLParagraphElement>(null);

  const activeIndex = useMemo(
    () => asteroids.findIndex((a) => a.id === activeAsteroid),
    [asteroids, activeAsteroid],
  );
  const data = activeIndex >= 0 ? asteroids[activeIndex] : undefined;

  const hasFeatures = Boolean(data?.metadata.features && data.metadata.features.length > 0);
  const hasPlans = Boolean(data?.pricingPlans && data.pricingPlans.length > 0);

  const tabOptions = useMemo(() => {
    const opts: { id: InspectorTab; label: string }[] = [{ id: "overview", label: "Overview" }];
    if (hasFeatures) opts.push({ id: "features", label: "Features" });
    if (hasPlans) opts.push({ id: "plans", label: "Pricing" });
    return opts;
  }, [hasFeatures, hasPlans]);

  // Reset inspector tab when switching asteroids
  useEffect(() => {
    setActiveTab("overview");
    setIsTaglineExpanded(false);
  }, [activeAsteroid]);

  // Truncation detection for longer taglines
  useEffect(() => {
    const check = () => {
      if (taglineRef.current) {
        setIsTaglineTruncated(taglineRef.current.scrollHeight > taglineRef.current.clientHeight + 1);
      }
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [data?.tagline]);

  const stepProduct = useCallback(
    (delta: number) => {
      if (asteroids.length === 0) return;
      if (activeIndex < 0) {
        setActiveAsteroid(asteroids[0].id);
        return;
      }
      const next = (activeIndex + delta + asteroids.length) % asteroids.length;
      setActiveAsteroid(asteroids[next].id);
    },
    [asteroids, activeIndex, setActiveAsteroid],
  );

  // Linear-style keyboard shortcuts across the 3D scene
  useEffect(() => {
    if (!isOnboardingComplete) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "Escape") {
        if (isCompanyModalOpen) {
          setCompanyModalOpen(false);
        } else if (activeAsteroid) {
          setActiveAsteroid(null);
        }
        return;
      }

      if (isCompanyModalOpen) return;

      if (e.key === "i" || e.key === "I") {
        e.preventDefault();
        setCompanyModalOpen(true);
        return;
      }

      if (e.key === "ArrowRight" && activeAsteroid) {
        e.preventDefault();
        stepProduct(1);
        return;
      }

      if (e.key === "ArrowLeft" && activeAsteroid) {
        e.preventDefault();
        stepProduct(-1);
        return;
      }

      const digit = Number(e.key);
      if (digit >= 1 && digit <= asteroids.length) {
        e.preventDefault();
        const picked = asteroids[digit - 1];
        if (picked) {
          setActiveAsteroid(picked.id === activeAsteroid ? null : picked.id);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isOnboardingComplete,
    isCompanyModalOpen,
    activeAsteroid,
    asteroids,
    setActiveAsteroid,
    setCompanyModalOpen,
    stepProduct,
  ]);

  const socialItems = useMemo(() => {
    if (!data) return [];
    const links = data.metadata.links;
    const out: { label: string; href: string; kind: SocialKind; external: boolean }[] = [];
    if (links.twitter) out.push({ label: "X", href: links.twitter, kind: "x", external: true });
    if (links.githubUrl) out.push({ label: "GitHub", href: links.githubUrl, kind: "github", external: true });
    if (links.discord) out.push({ label: "Discord", href: links.discord, kind: "discord", external: true });
    if (links.supportEmail)
      out.push({ label: "Email", href: `mailto:${links.supportEmail}`, kind: "email", external: false });
    if (links.docsUrl) out.push({ label: "Docs", href: links.docsUrl, kind: "docs", external: true });
    return out;
  }, [data]);

  const showDock = isOnboardingComplete && asteroids.length > 0 && !(isMobile && Boolean(data));

  return (
    <>
      {/* Bottom Floating Product Command Dock */}
      <AnimatePresence>
        {showDock && (
          <motion.nav
            aria-label="Product switcher"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed bottom-4 z-40 max-w-[calc(100vw-24px)] safe-area-bottom pointer-events-auto transition-[left,transform] duration-500 ease-instrument ${
              data && !isMobile
                ? "left-[33%] -translate-x-1/2"
                : "left-1/2 -translate-x-1/2"
            }`}
          >
            <div className="flex items-center gap-0.5 overflow-x-auto hide-scrollbar-mobile rounded-xl border border-white/[0.09] bg-plane/95 p-1 shadow-dock backdrop-blur-xl">
              {asteroids.map((item, idx) => {
                const isSelected = item.id === activeAsteroid;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveAsteroid(isSelected ? null : item.id)}
                    aria-pressed={isSelected}
                    className={`relative flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium tracking-[-0.01em] transition-colors ${
                      isSelected
                        ? "text-ink-primary"
                        : "rm-occult-item text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="dock-active-pill"
                        transition={{ type: "spring", stiffness: 460, damping: 36 }}
                        className="absolute inset-0 overflow-hidden rounded-lg bg-elevated shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ring-1 ring-white/[0.1]"
                      >
                        <svg
                          viewBox="0 0 14 14"
                          fill="none"
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-0 right-0 h-3.5 w-3.5"
                        >
                          <path d="M13.5 4.5A9 9 0 0 1 4.5 13.5" stroke="#E4191C" strokeWidth="1.5" />
                        </svg>
                      </motion.span>
                    )}

                    <img
                      src={item.visualAsset.logo}
                      alt=""
                      className="relative z-10 h-3.5 w-3.5 shrink-0 object-contain"
                    />
                    <span className="relative z-10 whitespace-nowrap">{item.name}</span>
                    {idx < 9 && (
                      <Kbd className="relative z-10 hidden h-[15px] min-w-[15px] border-white/[0.08] bg-black/35 text-[9.5px] md:inline-flex">
                        {idx + 1}
                      </Kbd>
                    )}
                  </button>
                );
              })}

              {data && (
                <button
                  type="button"
                  onClick={() => setActiveAsteroid(null)}
                  title="Return to overview (Esc)"
                  className="ml-0.5 flex h-7 shrink-0 items-center gap-1 rounded-lg px-2 text-[11.5px] text-ink-tertiary transition-colors hover:bg-surface-hover hover:text-ink-primary"
                >
                  <Icons.X className="h-3.5 w-3.5" />
                  <Kbd className="hidden h-[15px] border-white/[0.08] bg-black/35 text-[9px] md:inline-flex">
                    Esc
                  </Kbd>
                </button>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Floating Right-Hand Inspector (Desktop) / Sheet (Mobile) */}
      <AnimatePresence>
        {data && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-end justify-center pointer-events-none md:inset-auto md:bottom-5 md:right-5 md:top-[72px] md:w-[440px] lg:w-[464px]"
          >
            {/* Mobile backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveAsteroid(null)}
              className="pointer-events-auto absolute inset-0 bg-black/65 backdrop-blur-sm md:hidden"
            />

            {/* Matte inspector surface */}
            <motion.aside
              aria-label={`${data.name} details`}
              initial={isMobile ? { y: "100%", opacity: 0.9 } : { x: 28, opacity: 0 }}
              animate={isMobile ? { y: 0, opacity: 1 } : { x: 0, opacity: 1 }}
              exit={isMobile ? { y: "100%", opacity: 0.9 } : { x: 24, opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              className="pointer-events-auto relative flex max-h-[76vh] w-full flex-col overflow-hidden rounded-t-2xl border border-white/[0.09] bg-plane/95 shadow-inspector backdrop-blur-xl md:h-full md:max-h-full md:rounded-2xl"
            >
              {/* Mobile sheet drag handle */}
              <div className="flex justify-center pt-2.5 md:hidden">
                <div className="drag-indicator" />
              </div>

              {/* Compact inspector utility bar */}
              <div className="flex items-center justify-between px-5 pt-3.5 pb-2 md:px-6 md:pt-4">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepProduct(-1)}
                    aria-label="Previous product"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-ink-tertiary transition-colors hover:bg-surface-hover hover:text-ink-primary"
                  >
                    <Icons.ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepProduct(1)}
                    aria-label="Next product"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-ink-tertiary transition-colors hover:bg-surface-hover hover:text-ink-primary"
                  >
                    <Icons.ChevronRight className="h-4 w-4" />
                  </button>
                  <span className="ml-1 font-mono text-[11px] text-ink-tertiary tabular-nums">
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {String(asteroids.length).padStart(2, "0")}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveAsteroid(null)}
                  aria-label="Close inspector"
                  className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-ink-tertiary transition-colors hover:bg-surface-hover hover:text-ink-primary"
                >
                  <Kbd className="hidden border-white/[0.1] bg-elevated text-[9.5px] md:inline-flex">
                    Esc
                  </Kbd>
                  <Icons.X className="h-4 w-4" />
                </button>
              </div>

              {/* Identity header — bare logo, crisp Geist title, restrained inline status */}
              <div className="px-5 pt-2 pb-4 md:px-6">
                <div className="flex items-start gap-3.5">
                  <Image
                    src={data.visualAsset.logo}
                    alt={data.name}
                    width={36}
                    height={36}
                    className="mt-0.5 h-9 w-9 shrink-0 object-contain"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-[22px] font-medium leading-tight tracking-[-0.03em] text-ink-primary">
                        {data.name}
                      </h2>
                      <StatusTag status={data.status} />
                    </div>
                    <p
                      ref={taglineRef}
                      className={`mt-1 text-[13.5px] leading-relaxed text-ink-secondary ${
                        !isTaglineExpanded ? "line-clamp-2" : ""
                      }`}
                    >
                      {data.tagline}
                    </p>
                    {isTaglineTruncated && (
                      <button
                        type="button"
                        onClick={() => setIsTaglineExpanded((v) => !v)}
                        className="mt-1 inline-flex items-center gap-0.5 text-[11.5px] font-medium text-ink-tertiary transition-colors hover:text-ink-primary"
                      >
                        {isTaglineExpanded ? "Show less" : "Show more"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Occultation tab switcher when features or pricing exist */}
                {tabOptions.length > 1 && (
                  <div className="mt-4">
                    <OccultationSwitcher
                      options={tabOptions}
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

              {/* Scrollable body */}
              <div className="custom-scrollbar hide-scrollbar-mobile flex-1 overflow-y-auto px-5 pb-6 md:px-6">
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
                      {/* Description */}
                      <p className="text-[14px] leading-[1.68] text-ink-secondary">
                        {data.metadata.description}
                      </p>

                      {/* Tangence Public Roadmap callout (CornerCard) */}
                      {data.metadata.links.forgeDashboardUrl && (
                        <CornerCard>
                          <a
                            href={data.metadata.links.forgeDashboardUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-3 p-4 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <Image
                                src="/logos/tangence-mark.svg"
                                alt=""
                                width={20}
                                height={20}
                                className="h-5 w-5 shrink-0 object-contain"
                              />
                              <div>
                                <div className="text-[13.5px] font-medium text-ink-primary">
                                  Tangence Roadmap
                                </div>
                                <div className="text-[12px] text-ink-tertiary">
                                  Public milestones and progress
                                </div>
                              </div>
                            </div>
                            <Icons.ArrowUpRight className="h-4 w-4 shrink-0 text-ink-tertiary transition-colors group-hover/card:text-ink-primary" />
                          </a>
                        </CornerCard>
                      )}

                      {/* Tech stack with bare monochrome framework icons */}
                      {data.metadata.techStack && data.metadata.techStack.length > 0 && (
                        <div className="space-y-2.5">
                          <h3 className="text-[12px] font-medium text-ink-tertiary">Built with</h3>
                          <div className="flex flex-wrap gap-2">
                            {data.metadata.techStack.map((tech) => (
                              <span
                                key={tech}
                                className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.07] bg-elevated px-2.5 py-1 text-[12px] text-ink-secondary"
                              >
                                <TechIcon name={tech} size={13} className="text-ink-tertiary" />
                                <span>{tech}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Bare monochrome connect links */}
                      {socialItems.length > 0 && (
                        <div className="space-y-2.5">
                          <h3 className="text-[12px] font-medium text-ink-tertiary">Links</h3>
                          <div className="flex flex-wrap gap-x-4 gap-y-2">
                            {socialItems.map((item) => (
                              <a
                                key={item.label}
                                href={item.href}
                                target={item.external ? "_blank" : undefined}
                                rel={item.external ? "noopener noreferrer" : undefined}
                                className="inline-flex items-center gap-1.5 text-[13px] text-ink-secondary transition-colors hover:text-ink-primary"
                              >
                                <SocialIcon kind={item.kind} size={14} />
                                <span>{item.label}</span>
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
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      {data.metadata.features.map((feature, idx) => (
                        <FeatureRow key={idx} feature={feature} />
                      ))}
                    </motion.div>
                  )}

                  {activeTab === "plans" && data.pricingPlans && (
                    <motion.div
                      key={`${data.id}-plans`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-3"
                    >
                      {data.pricingPlans.map((plan, idx) => (
                        <PricingTier key={idx} plan={plan} />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Crisp solid action footer */}
              {data.metadata.links.liveUrl && (
                <div className="border-t border-white/[0.06] bg-plane px-5 py-4 safe-area-bottom md:px-6">
                  <ButtonLink
                    href={data.metadata.links.liveUrl}
                    external
                    variant="primary"
                    size="lg"
                    className="w-full"
                  >
                    <span>{data.metadata.links.liveLabel || "Launch Application"}</span>
                    <Icons.ArrowUpRight className="h-4 w-4" />
                  </ButtonLink>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
