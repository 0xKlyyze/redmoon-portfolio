"use client";

import React, { useCallback, useEffect, useMemo } from "react";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
    ActionLink,
    FolioPlate,
    LunarStatus,
    PricingTier,
    SectionHeading,
    SocialGlyph,
    SpecTag,
} from "@/components/ds";

/**
 * Resolves a Lucide icon name from Firestore safely without ever rendering Sparkles.
 * Bare monochrome rendering only (zero tinted square tiles).
 */
function resolveFeatureIcon(iconName?: string): LucideIcon {
    if (!iconName || iconName.toLowerCase() === "sparkles") {
        return Icons.Compass;
    }
    const candidate = (Icons as unknown as Record<string, unknown>)[iconName];
    if (typeof candidate === "function" || (typeof candidate === "object" && candidate !== null)) {
        return candidate as LucideIcon;
    }
    return Icons.Layers;
}

/**
 * Horizon Specimen Folio — our architectural alternative to a generic full-height
 * right-side sidebar. Composes cleanly along the lower horizon beneath the focused
 * 3D asteroid (`desktop: { u: 0.5, v: 0.27 }`, `mobile: { u: 0.5, v: 0.21 }`) so
 * the orbital sculpture and product specification read as one cohesive plate.
 */
export default function HUD() {
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const asteroids = useAppStore((state) => state.asteroids);
    const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);

    const activeIndex = useMemo(
        () => asteroids.findIndex((a) => a.id === activeAsteroid),
        [asteroids, activeAsteroid],
    );
    const data = activeIndex >= 0 ? asteroids[activeIndex] : undefined;

    const handleStep = useCallback(
        (delta: -1 | 1) => {
            if (asteroids.length < 2 || activeIndex < 0) return;
            const nextIndex = (activeIndex + delta + asteroids.length) % asteroids.length;
            setActiveAsteroid(asteroids[nextIndex].id);
        },
        [asteroids, activeIndex, setActiveAsteroid],
    );

    // Keyboard navigation while a product folio is open: Esc closes, Left/Right steps orbits
    useEffect(() => {
        if (!data) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setActiveAsteroid(null);
            } else if (e.key === "ArrowRight") {
                handleStep(1);
            } else if (e.key === "ArrowLeft") {
                handleStep(-1);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [data, handleStep, setActiveAsteroid]);

    const features = data?.metadata.features ?? [];
    const pricingPlans = data?.pricingPlans ?? [];
    const links = data?.metadata.links;

    const socialEntries = useMemo(() => {
        if (!links) return [];
        const entries: { key: string; label: string; href: string; platform: string; external?: boolean }[] = [];
        if (links.twitter) entries.push({ key: "x", label: "X", href: links.twitter, platform: "x", external: true });
        if (links.githubUrl) entries.push({ key: "github", label: "GitHub", href: links.githubUrl, platform: "github", external: true });
        if (links.discord) entries.push({ key: "discord", label: "Discord", href: links.discord, platform: "discord", external: true });
        if (links.docsUrl) entries.push({ key: "docs", label: "Docs", href: links.docsUrl, platform: "docs", external: true });
        if (links.supportEmail) {
            entries.push({
                key: "email",
                label: "Support",
                href: `mailto:${links.supportEmail}`,
                platform: "email",
                external: false,
            });
        }
        return entries;
    }, [links]);

    const hasRightColumnExtras = Boolean(
        links?.forgeDashboardUrl || pricingPlans.length > 0 || socialEntries.length > 0 || links?.liveUrl,
    );

    return (
        <AnimatePresence>
            {data && (
                <div className="fixed inset-x-0 bottom-0 md:bottom-5 z-50 flex justify-center md:px-6 pointer-events-none">
                    {/* Mobile scrim only — desktop keeps upper 3D canvas fully interactive */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onClick={() => setActiveAsteroid(null)}
                        className="fixed inset-0 bg-obsidian/55 md:hidden pointer-events-auto"
                        aria-hidden="true"
                    />

                    <motion.section
                        aria-label={`${data.name} product folio`}
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 24 }}
                        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                        className="relative z-10 w-full md:max-w-[1040px] pointer-events-auto"
                    >
                        <FolioPlate
                            chamfer="lg"
                            surface="scrim"
                            className="shadow-folio"
                            innerClassName="flex flex-col max-h-[64vh] md:max-h-[48vh]"
                        >
                            {/* Top Specimen Rail: Identity + Inline Orbital Product Switcher + Close */}
                            <div className="flex flex-wrap items-center justify-between gap-3 px-5 md:px-7 py-4 border-b border-[var(--rm-rule)]">
                                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                    {/* Bare product emblem — zero square tile */}
                                    <Image
                                        src={data.visualAsset.logo}
                                        alt=""
                                        width={28}
                                        height={28}
                                        className="w-7 h-7 object-contain shrink-0"
                                    />

                                    <div className="min-w-0">
                                        <div className="flex items-center gap-3 flex-wrap">
                                            {/* Uses <h2> so "/" maintains exact 1 <h1> in SemanticLanding */}
                                            <h2 className="font-display text-lg md:text-xl font-semibold tracking-[-0.02em] text-chalk truncate">
                                                {data.name}
                                            </h2>
                                            <LunarStatus status={data.status} />
                                        </div>
                                        <p className="text-xs md:text-sm text-chalk-muted truncate mt-0.5">
                                            {data.tagline}
                                        </p>
                                    </div>
                                </div>

                                {/* Expressive Orbital Switcher + Close */}
                                <div className="flex items-center gap-2 shrink-0">
                                    {asteroids.length > 1 && (
                                        <div className="hidden lg:flex items-center gap-1 p-1 rounded-[4px] bg-obsidian border border-[var(--rm-rule)]">
                                            {asteroids.map((item) => {
                                                const selected = item.id === data.id;
                                                return (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onClick={() => setActiveAsteroid(item.id)}
                                                        aria-current={selected ? "true" : undefined}
                                                        className={`relative px-2.5 py-1 rounded-[3px] text-xs font-medium transition-colors duration-200 ${
                                                            selected
                                                                ? "text-obsidian"
                                                                : "text-chalk-muted hover:text-chalk"
                                                        }`}
                                                    >
                                                        {selected && (
                                                            <motion.span
                                                                layoutId="hud-orbit-switcher"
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
                                    )}

                                    {asteroids.length > 1 && (
                                        <div className="flex lg:hidden items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => handleStep(-1)}
                                                aria-label="Previous orbiting product"
                                                className="inline-flex items-center justify-center w-9 h-9 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                                            >
                                                <Icons.ArrowLeft className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleStep(1)}
                                                aria-label="Next orbiting product"
                                                className="inline-flex items-center justify-center w-9 h-9 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                                            >
                                                <Icons.ArrowRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => setActiveAsteroid(null)}
                                        aria-label="Close product folio"
                                        className="inline-flex items-center justify-center w-9 h-9 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                                    >
                                        <Icons.X className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Two-Zone Horizontal Folio Body */}
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={data.id}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -4 }}
                                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                    className="flex-1 overflow-y-auto custom-scrollbar px-5 md:px-7 py-5 md:py-6"
                                >
                                    <div
                                        className={`grid grid-cols-1 ${
                                            hasRightColumnExtras ? "lg:grid-cols-[1.22fr_0.78fr]" : ""
                                        } gap-6 lg:gap-8 items-start`}
                                    >
                                        {/* Left Zone: Overview, Tech Stack, Capabilities */}
                                        <div className="space-y-6 min-w-0">
                                            <div>
                                                <p className="text-sm md:text-[15px] leading-[1.65] text-chalk-muted max-w-[65ch]">
                                                    {data.metadata.description}
                                                </p>

                                                {(data.metadata.techStack ?? []).length > 0 && (
                                                    <div className="mt-4 flex flex-wrap gap-2">
                                                        {(data.metadata.techStack ?? []).map((tech) => (
                                                            <SpecTag key={tech} name={tech} />
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            {features.length > 0 && (
                                                <div className="space-y-3.5">
                                                    <SectionHeading
                                                        size="compact"
                                                        title="Capabilities"
                                                        note={`${features.length} highlights`}
                                                    />
                                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                                                        {features.map((feature, idx) => {
                                                            const FeatureIcon = resolveFeatureIcon(feature.icon);
                                                            return (
                                                                <li key={idx} className="min-w-0">
                                                                    <div className="flex items-center gap-2 text-chalk">
                                                                        <FeatureIcon
                                                                            className="w-3.5 h-3.5 text-chalk-quiet shrink-0"
                                                                            aria-hidden="true"
                                                                        />
                                                                        <h4 className="font-display text-xs font-semibold tracking-[-0.01em] truncate">
                                                                            {feature.name}
                                                                        </h4>
                                                                    </div>
                                                                    <p className="mt-1 text-xs leading-relaxed text-chalk-muted">
                                                                        {feature.description}
                                                                    </p>
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>

                                        {/* Right Zone: Roadmap, Pricing, Connect, Solid Primary CTA */}
                                        {hasRightColumnExtras && (
                                            <div className="space-y-5 min-w-0 lg:border-l lg:border-[var(--rm-rule-subtle)] lg:pl-7">
                                                {/* Tangence public roadmap strip (preserves Firestore field name) */}
                                                {links?.forgeDashboardUrl && (
                                                    <a
                                                        href={links.forgeDashboardUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="group flex items-center justify-between gap-3 py-3 px-3.5 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] hover:border-[var(--rm-rule-strong)] transition-colors"
                                                    >
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <Image
                                                                src="/logos/tangence-mark.svg"
                                                                alt=""
                                                                width={20}
                                                                height={20}
                                                                className="w-5 h-5 shrink-0"
                                                            />
                                                            <div className="min-w-0">
                                                                <p className="font-display text-xs font-semibold text-chalk truncate">
                                                                    Tangence Roadmap
                                                                </p>
                                                                <p className="text-xs text-chalk-quiet truncate">
                                                                    View the public roadmap
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <Icons.ArrowUpRight className="w-4 h-4 text-chalk-quiet group-hover:text-chalk transition-colors shrink-0" />
                                                    </a>
                                                )}

                                                {pricingPlans.length > 0 && (
                                                    <div className="space-y-2.5">
                                                        <SectionHeading
                                                            size="compact"
                                                            title="Plans"
                                                            note={`${pricingPlans.length} ${pricingPlans.length === 1 ? "tier" : "tiers"}`}
                                                        />
                                                        <div className="space-y-2.5">
                                                            {pricingPlans.map((plan, idx) => (
                                                                <PricingTier
                                                                    key={idx}
                                                                    plan={plan}
                                                                    accentColor={data.visualAsset.color}
                                                                    compact
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {socialEntries.length > 0 && (
                                                    <div className="space-y-2">
                                                        <SectionHeading size="compact" title="Links" />
                                                        <div className="flex flex-wrap gap-x-5 gap-y-2">
                                                            {socialEntries.map((entry) => (
                                                                <a
                                                                    key={entry.key}
                                                                    href={entry.href}
                                                                    target={entry.external ? "_blank" : undefined}
                                                                    rel={entry.external ? "noopener noreferrer" : undefined}
                                                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-chalk-muted hover:text-chalk transition-colors py-1"
                                                                >
                                                                    <SocialGlyph
                                                                        platform={entry.platform}
                                                                        className="w-3.5 h-3.5 text-chalk-quiet"
                                                                    />
                                                                    <span>{entry.label}</span>
                                                                </a>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Primary CTA (desktop inline inside right column) */}
                                                {links?.liveUrl && (
                                                    <div className="hidden md:block pt-1">
                                                        <ActionLink
                                                            href={links.liveUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            variant="product"
                                                            productColor={data.visualAsset.color}
                                                            size="md"
                                                            external
                                                            trailingArrow
                                                            className="w-full"
                                                        >
                                                            {links.liveLabel || "Launch application"}
                                                        </ActionLink>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            </AnimatePresence>

                            {/* Mobile Sticky Action Footer */}
                            {links?.liveUrl && (
                                <div className="md:hidden px-5 py-3.5 border-t border-[var(--rm-rule)] bg-obsidian safe-area-bottom">
                                    <ActionLink
                                        href={links.liveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        variant="product"
                                        productColor={data.visualAsset.color}
                                        size="md"
                                        external
                                        trailingArrow
                                        className="w-full"
                                    >
                                        {links.liveLabel || "Launch application"}
                                    </ActionLink>
                                </div>
                            )}
                        </FolioPlate>
                    </motion.section>
                </div>
            )}
        </AnimatePresence>
    );
}
