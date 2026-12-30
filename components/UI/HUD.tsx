"use client";

import React, { useCallback, useEffect, useMemo } from "react";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
    ActionCard,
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
 * Floating Right Architectural Folio — floats with breathing room off the right
 * viewport edge on desktop (`top-20 right-5 bottom-5`) while CameraController
 * frames the focused 3D asteroid cleanly in the open left stage (`u = 0.34, v = 0.50`).
 * On mobile, adapts into a compact bottom sheet leaving the upper sky clear.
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

    const indexLabel =
        activeIndex >= 0 && asteroids.length > 0
            ? `${String(activeIndex + 1).padStart(2, "0")} / ${String(asteroids.length).padStart(2, "0")}`
            : null;

    return (
        <AnimatePresence>
            {data && (
                <>
                    {/* Mobile backdrop scrim — desktop keeps the entire left 3D stage interactive */}
                    <motion.div
                        key="hud-mobile-scrim"
                        initial={{ opacity: 0, pointerEvents: "none" }}
                        animate={{ opacity: 1, pointerEvents: "auto" }}
                        exit={{ opacity: 0, pointerEvents: "none" }}
                        transition={{ duration: 0.25 }}
                        onClick={() => setActiveAsteroid(null)}
                        className="fixed inset-0 z-40 bg-obsidian/55 md:hidden"
                        aria-hidden="true"
                    />

                    {/* Floating Right Folio (desktop) / Bottom Architectural Sheet (mobile) */}
                    <motion.aside
                        key="hud-floating-folio"
                        role="dialog"
                        aria-label={`${data.name} product folio`}
                        initial={{ opacity: 0, x: 24, pointerEvents: "none" }}
                        animate={{ opacity: 1, x: 0, pointerEvents: "auto" }}
                        exit={{ opacity: 0, x: 18, pointerEvents: "none" }}
                        transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-x-0 bottom-0 md:inset-x-auto md:top-[76px] md:right-5 md:bottom-5 z-50 w-full md:w-[416px] xl:w-[452px] md:max-w-[calc(100vw-2.5rem)]"
                    >
                        <FolioPlate
                            chamfer="lg"
                            surface="scrim"
                            className="h-full shadow-folio"
                            innerClassName="flex flex-col max-h-[68vh] md:max-h-none md:h-full"
                        >
                            {/* Top Control Rail */}
                            <div className="px-5 md:px-6 pt-4 pb-4 border-b border-[var(--rm-rule)]">
                                <div className="flex items-center justify-between gap-2 mb-3.5">
                                    <div className="flex items-center gap-1.5">
                                        {asteroids.length > 1 && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => handleStep(-1)}
                                                    aria-label="Previous orbiting product"
                                                    className="inline-flex items-center justify-center w-7 h-7 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                                                >
                                                    <Icons.ArrowLeft className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleStep(1)}
                                                    aria-label="Next orbiting product"
                                                    className="inline-flex items-center justify-center w-7 h-7 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                                                >
                                                    <Icons.ArrowRight className="w-3.5 h-3.5" />
                                                </button>
                                            </>
                                        )}
                                        {indexLabel && (
                                            <span className="ml-1.5 font-mono text-[11px] tabular-data text-chalk-quiet">
                                                {indexLabel}
                                            </span>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setActiveAsteroid(null)}
                                        aria-label="Close product folio"
                                        className="inline-flex items-center justify-center w-8 h-8 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                                    >
                                        <Icons.X className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Product Identity Header */}
                                <div className="flex items-start gap-3.5 min-w-0">
                                    {/* Bare product emblem — zero square tile */}
                                    <Image
                                        src={data.visualAsset.logo}
                                        alt=""
                                        width={30}
                                        height={30}
                                        className="w-[30px] h-[30px] object-contain shrink-0 mt-0.5"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2.5 flex-wrap">
                                            {/* Kept strictly as <h2> so "/" preserves exact 1 <h1> in SemanticLanding */}
                                            <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-chalk leading-tight">
                                                {data.name}
                                            </h2>
                                            <LunarStatus status={data.status} />
                                        </div>
                                        <p className="text-sm text-chalk-muted mt-1 leading-snug">
                                            {data.tagline}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Scrollable Floating Folio Body */}
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={data.id}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -4 }}
                                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                    className="flex-1 overflow-y-auto custom-scrollbar px-5 md:px-6 py-5 space-y-6"
                                >
                                    {/* Overview & Bare Monochrome Tech Stack */}
                                    <div>
                                        <p className="text-sm leading-[1.68] text-chalk-muted">
                                            {data.metadata.description}
                                        </p>

                                        {(data.metadata.techStack ?? []).length > 0 && (
                                            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                                                {(data.metadata.techStack ?? []).map((tech) => (
                                                    <SpecTag key={tech} name={tech} />
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Tangence Public Roadmap — Card A + B Hybrid (Chamfer + Bevel + Eclipse Wipe) */}
                                    {links?.forgeDashboardUrl && (
                                        <ActionCard
                                            href={links.forgeDashboardUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Tangence Roadmap"
                                            subtitle="View the public roadmap"
                                            variant="invert"
                                            chamfer="sm"
                                            external
                                            icon={
                                                <Image
                                                    src="/logos/tangence-mark.svg"
                                                    alt=""
                                                    width={20}
                                                    height={20}
                                                    className="w-5 h-5"
                                                />
                                            }
                                        />
                                    )}

                                    {/* Capabilities (Clean Typographic Sub-Heading — Zero Crescent) */}
                                    {features.length > 0 && (
                                        <div className="space-y-3.5">
                                            <SectionHeading
                                                size="compact"
                                                title="Capabilities"
                                                note={`${features.length} highlights`}
                                            />
                                            <ul className="space-y-3.5">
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

                                    {/* Pricing Plans */}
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

                                    {/* External & Social Links */}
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
                                </motion.div>
                            </AnimatePresence>

                            {/* Sticky Primary Action Footer */}
                            {links?.liveUrl && (
                                <div className="px-5 md:px-6 py-4 border-t border-[var(--rm-rule)] bg-obsidian/70 safe-area-bottom">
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
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
}
