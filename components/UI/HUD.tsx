"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { animate, motion, AnimatePresence, useDragControls, type PanInfo } from "framer-motion";
import Image from "next/image";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
    ActionButton,
    ActionCard,
    ActionLink,
    FolioPlate,
    LunarStatus,
    PricingTier,
    SocialGlyph,
    SpecTag,
} from "@/components/ds";
import { normalizeFeatures, normalizeGallery, normalizeHeroVideo } from "@/lib/media";
import {
    HudFeatureMedia,
    HudHeroVideo,
    HudMediaGallery,
    HudMediaLightbox,
    type HudLightboxImage,
    type HudLightboxState,
} from "./HudMedia";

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
 * Adaptive Architectural Product HUD:
 * - Desktop (`>= 768px`): Floating right folio (`top-[76px] right-5 bottom-5`)
 *   while CameraController frames the focused 3D asteroid cleanly in the open
 *   left stage (`u = 0.34, v = 0.50`).
 * - Mobile (`< 768px`): Floating inset Standard sheet (`inset-x-3 bottom-3`,
 *   NOT edge-to-edge, NO upper-sky scrim so the focused asteroid stays bright
 *   and touch-orbitable at `v = 0.27`), with swipe-down dismissal, `×` strictly
 *   at top-right, and a dedicated "Details" button expanding into the full-screen
 *   floating HUD.
 */
export default function HUD() {
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const asteroids = useAppStore((state) => state.asteroids);
    const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);
    const isMobile = useIsMobile();

    const [isMobileFull, setIsMobileFull] = useState(false);
    const [lightbox, setLightbox] = useState<HudLightboxState>(null);
    const [showCompactHeader, setShowCompactHeader] = useState(false);
    const [showStickyCta, setShowStickyCta] = useState(false);
    const dragControls = useDragControls();

    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const heroTitleRef = useRef<HTMLHeadingElement | null>(null);
    const heroCtaRef = useRef<HTMLDivElement | null>(null);
    const detailsAnchorRef = useRef<HTMLDivElement | null>(null);
    const scrollAnimRef = useRef<{ stop: () => void } | null>(null);

    const activeIndex = useMemo(
        () => asteroids.findIndex((a) => a.id === activeAsteroid),
        [asteroids, activeAsteroid],
    );
    const data = activeIndex >= 0 ? asteroids[activeIndex] : undefined;

    // Reset mobile expanded & lightbox state whenever the selected asteroid changes or clears
    useEffect(() => {
        setIsMobileFull(false);
        setLightbox(null);
    }, [activeAsteroid]);

    // Reset scroll-derived chrome whenever product or mobile expansion mode changes
    useEffect(() => {
        scrollAnimRef.current?.stop();
        scrollAnimRef.current = null;
        setShowCompactHeader(false);
        setShowStickyCta(false);
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = 0;
        }
    }, [data?.id, isMobileFull, isMobile]);

    // Stop any in-flight smooth scroll on unmount
    useEffect(() => {
        return () => {
            scrollAnimRef.current?.stop();
        };
    }, []);

    const handleStep = useCallback(
        (delta: -1 | 1) => {
            if (asteroids.length < 2 || activeIndex < 0) return;
            const nextIndex = (activeIndex + delta + asteroids.length) % asteroids.length;
            setActiveAsteroid(asteroids[nextIndex].id);
        },
        [asteroids, activeIndex, setActiveAsteroid],
    );

    // Keyboard navigation while a product folio is open: Esc collapses/closes, Left/Right steps orbits
    useEffect(() => {
        if (!data || lightbox) return;
        const onKeyDown = (e: KeyboardEvent) => {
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
                if (isMobileFull) {
                    setIsMobileFull(false);
                } else {
                    setActiveAsteroid(null);
                }
            } else if (e.key === "ArrowRight") {
                handleStep(1);
            } else if (e.key === "ArrowLeft") {
                handleStep(-1);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [data, lightbox, handleStep, isMobileFull, setActiveAsteroid]);

    const features = useMemo(() => normalizeFeatures(data?.metadata.features), [data]);
    const pricingPlans = data?.pricingPlans ?? [];
    const links = data?.metadata.links;
    const techStack = data?.metadata.techStack ?? [];
    const heroVideo = useMemo(() => normalizeHeroVideo(data), [data]);
    const gallery = useMemo(() => normalizeGallery(data), [data]);

    const { lightboxImages, featureImageOffsets, standaloneGalleryOffset, hasFeatureMedia } = useMemo(() => {
        const items: HudLightboxImage[] = [];
        const offsets: number[] = [];
        let anyFeatureImg = false;

        for (const feature of features) {
            offsets.push(items.length);
            const imgs = feature.images ?? [];
            if (imgs.length > 0) {
                anyFeatureImg = true;
                for (const img of imgs) {
                    items.push({
                        ...img,
                        featureName: feature.name,
                        caption: img.caption || feature.description,
                    });
                }
            }
        }

        const galleryStart = items.length;
        for (const img of gallery) {
            items.push(img);
        }

        return {
            lightboxImages: items,
            featureImageOffsets: offsets,
            standaloneGalleryOffset: galleryStart,
            hasFeatureMedia: anyFeatureImg,
        };
    }, [features, gallery]);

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

    const hasBelowHeroContent =
        features.length > 0 ||
        pricingPlans.length > 0 ||
        gallery.length > 0 ||
        Boolean(links?.forgeDashboardUrl);

    const hasAnyBelowHeroSection =
        hasBelowHeroContent || techStack.length > 0 || socialEntries.length > 0;

    const indexLabel =
        activeIndex >= 0 && asteroids.length > 0
            ? `${String(activeIndex + 1).padStart(2, "0")} / ${String(asteroids.length).padStart(2, "0")}`
            : null;

    const handleBodyScroll = useCallback(() => {
        const container = scrollContainerRef.current;
        if (!container) return;
        const containerTop = container.getBoundingClientRect().top;

        if (heroTitleRef.current) {
            const titleBottom = heroTitleRef.current.getBoundingClientRect().bottom;
            const nextCompact = titleBottom < containerTop + 8;
            setShowCompactHeader((prev) => (prev === nextCompact ? prev : nextCompact));
        } else {
            setShowCompactHeader((prev) => (prev ? false : prev));
        }

        if (links?.liveUrl && heroCtaRef.current) {
            const ctaBottom = heroCtaRef.current.getBoundingClientRect().bottom;
            const nextSticky = ctaBottom < containerTop + 8;
            setShowStickyCta((prev) => (prev === nextSticky ? prev : nextSticky));
        } else {
            setShowStickyCta((prev) => (prev ? false : prev));
        }
    }, [links?.liveUrl]);

    const handleScrollToDetails = useCallback(() => {
        const container = scrollContainerRef.current;
        const anchor = detailsAnchorRef.current;
        if (!container || !anchor) return;

        scrollAnimRef.current?.stop();

        const containerRect = container.getBoundingClientRect();
        const anchorRect = anchor.getBoundingClientRect();
        const maxScrollTop = Math.max(0, container.scrollHeight - container.clientHeight);
        const targetTop = Math.min(
            maxScrollTop,
            Math.max(0, container.scrollTop + (anchorRect.top - containerRect.top) + 1),
        );

        const prefersReducedMotion =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (prefersReducedMotion || Math.abs(targetTop - container.scrollTop) < 2) {
            container.scrollTop = targetTop;
            handleBodyScroll();
            return;
        }

        const stopOnUserInput = () => {
            scrollAnimRef.current?.stop();
            scrollAnimRef.current = null;
        };
        const cleanupListeners = () => {
            container.removeEventListener("wheel", stopOnUserInput);
            container.removeEventListener("touchstart", stopOnUserInput);
        };
        container.addEventListener("wheel", stopOnUserInput, { passive: true, once: true });
        container.addEventListener("touchstart", stopOnUserInput, { passive: true, once: true });

        const controls = animate(container.scrollTop, targetTop, {
            duration: 0.48,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (latest) => {
                container.scrollTop = latest;
            },
            onComplete: () => {
                cleanupListeners();
                scrollAnimRef.current = null;
                handleBodyScroll();
            },
            onStop: cleanupListeners,
        });
        scrollAnimRef.current = controls;
    }, [handleBodyScroll]);

    const handleMobileDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        if (isMobileFull) {
            // Fast/deep downward swipe dismisses completely; standard downward swipe returns to Standard sheet
            if (info.offset.y > 165 || info.velocity.y > 720) {
                setIsMobileFull(false);
                setActiveAsteroid(null);
            } else if (info.offset.y > 65 || info.velocity.y > 320) {
                setIsMobileFull(false);
            }
        } else if (info.offset.y > 68 || info.velocity.y > 360) {
            setActiveAsteroid(null);
        }
    };

    const renderFullDetailsBody = () => {
        if (!data) return null;
        return (
            <>
                {/* Centered Editorial Hero */}
                <div className="text-center flex flex-col items-center pt-2">
                    <Image
                        src={data.visualAsset.logo}
                        alt=""
                        width={36}
                        height={36}
                        className="w-9 h-9 object-contain"
                    />

                    {/* Kept strictly as <h2> so "/" preserves exact 1 <h1> in SemanticLanding */}
                    <h2
                        ref={heroTitleRef}
                        className="mt-3.5 font-display text-[26px] md:text-[28px] xl:text-[30px] font-semibold tracking-[-0.03em] text-chalk leading-[1.1] max-w-full break-words"
                    >
                        {data.name}
                    </h2>

                    <LunarStatus status={data.status} className="mt-2" />

                    {data.tagline && (
                        <p className="mt-2 text-sm text-chalk-muted leading-snug max-w-[34ch]">
                            {data.tagline}
                        </p>
                    )}

                    {data.metadata.description && (
                        <p className="mt-3.5 text-[13.5px] leading-[1.68] text-chalk-muted max-w-[38ch]">
                            {data.metadata.description}
                        </p>
                    )}

                    {/* Optional Hero Demo Video */}
                    {heroVideo && (
                        <div className="w-full mt-5 text-left">
                            <HudHeroVideo
                                video={heroVideo}
                                productName={data.name}
                                pausedByOverlay={lightbox !== null}
                                onExpand={() => setLightbox({ kind: "video" })}
                            />
                        </div>
                    )}

                    {/* Inline Hero CTAs */}
                    {(links?.liveUrl || hasBelowHeroContent) && (
                        <div
                            ref={heroCtaRef}
                            className="w-full mt-5 flex flex-col items-center gap-2"
                        >
                            {links?.liveUrl && (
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
                            )}

                            {hasBelowHeroContent && (
                                <button
                                    type="button"
                                    onClick={handleScrollToDetails}
                                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-chalk-muted hover:text-chalk transition-colors"
                                >
                                    <span>Learn more</span>
                                    <Icons.ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Below-Hero Editorial Sections: Capabilities → Gallery → Plans → Roadmap → Stack → Links */}
                {hasAnyBelowHeroSection && (
                    <div ref={detailsAnchorRef} className="mt-8 scroll-mt-4 space-y-9">
                        {/* 1. Capabilities with Optional Per-Feature Visuals */}
                        {features.length > 0 && (
                            <section className="pt-8 border-t border-[var(--rm-rule-subtle)] space-y-5">
                                <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-chalk text-center">
                                    Capabilities
                                </h3>
                                <ul
                                    className={
                                        hasFeatureMedia
                                            ? "divide-y divide-[var(--rm-rule-subtle)]"
                                            : "space-y-4"
                                    }
                                >
                                    {features.map((feature, idx) => {
                                        const FeatureIcon = resolveFeatureIcon(feature.icon);
                                        const featureImages = feature.images ?? [];
                                        const baseOffset = featureImageOffsets[idx] ?? 0;
                                        return (
                                            <li
                                                key={idx}
                                                className={`min-w-0 ${
                                                    hasFeatureMedia ? "py-5 first:pt-0 last:pb-0" : ""
                                                }`}
                                            >
                                                <div className="flex items-center gap-2 text-chalk">
                                                    <FeatureIcon
                                                        className="w-3.5 h-3.5 text-chalk-quiet shrink-0"
                                                        aria-hidden="true"
                                                    />
                                                    <h4 className="font-display text-[13px] font-semibold tracking-[-0.01em] text-chalk truncate">
                                                        {feature.name}
                                                    </h4>
                                                </div>
                                                <p className="mt-1.5 text-xs leading-relaxed text-chalk-muted">
                                                    {feature.description}
                                                </p>
                                                {featureImages.length > 0 && (
                                                    <HudFeatureMedia
                                                        images={featureImages}
                                                        featureName={feature.name}
                                                        productName={data.name}
                                                        onOpenLightbox={(localIdx) =>
                                                            setLightbox({
                                                                kind: "image",
                                                                index: baseOffset + localIdx,
                                                            })
                                                        }
                                                    />
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        )}

                        {/* 2. Optional Standalone Gallery (backward-compat fallback) */}
                        {gallery.length > 0 && (
                            <section className="pt-8 border-t border-[var(--rm-rule-subtle)]">
                                <HudMediaGallery
                                    images={gallery}
                                    productName={data.name}
                                    onOpenLightbox={(localIdx) =>
                                        setLightbox({
                                            kind: "image",
                                            index: standaloneGalleryOffset + localIdx,
                                        })
                                    }
                                />
                            </section>
                        )}

                        {/* 3. Pricing Plans */}
                        {pricingPlans.length > 0 && (
                            <section className="pt-8 border-t border-[var(--rm-rule-subtle)] space-y-4">
                                <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-chalk text-center">
                                    Plans
                                </h3>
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
                            </section>
                        )}

                        {/* 4. Tangence Public Roadmap */}
                        {links?.forgeDashboardUrl && (
                            <section className="pt-8 border-t border-[var(--rm-rule-subtle)]">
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
                            </section>
                        )}

                        {/* 5. Stack (bare monochrome SpecTags, last before Links) */}
                        {techStack.length > 0 && (
                            <section className="pt-8 border-t border-[var(--rm-rule-subtle)] space-y-4">
                                <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-chalk text-center">
                                    Stack
                                </h3>
                                <div className="flex flex-wrap justify-center gap-x-4 gap-y-2.5">
                                    {techStack.map((tech) => (
                                        <SpecTag key={tech} name={tech} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* 6. External & Social Links */}
                        {socialEntries.length > 0 && (
                            <section className="pt-8 border-t border-[var(--rm-rule-subtle)] space-y-4">
                                <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-chalk text-center">
                                    Links
                                </h3>
                                <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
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
                            </section>
                        )}
                    </div>
                )}
            </>
        );
    };

    return (
        <>
            <AnimatePresence>
                {data && (
                    isMobile ? (
                    /* ================================================================
                       MOBILE FLOATING SHEET (Standard by default + Full-Screen Details)
                       - Floating inset (`inset-x-4`), never edge-to-edge
                       - Zero upper-sky scrim in Standard mode so the 3D asteroid stays
                         bright and directly touch-orbitable above the sheet
                       - Swipe-down handle/header to close
                       - `×` strictly isolated as the top-rightmost element
                       ================================================================ */
                    <>
                        <AnimatePresence>
                            {isMobileFull && (
                                <motion.div
                                    key="hud-mobile-full-scrim"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.22 }}
                                    onClick={() => setIsMobileFull(false)}
                                    className="fixed inset-0 z-40 bg-obsidian/50 backdrop-blur-[3px]"
                                    aria-hidden="true"
                                />
                            )}
                        </AnimatePresence>

                        <motion.aside
                            key="hud-mobile-floating-sheet"
                            role="dialog"
                            aria-modal={isMobileFull || undefined}
                            aria-label={`${data.name} product folio`}
                            initial={{ opacity: 0, y: 36 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 32 }}
                            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                            drag="y"
                            dragControls={dragControls}
                            dragListener={false}
                            dragConstraints={{ top: 0, bottom: 0 }}
                            dragElastic={{ top: 0.04, bottom: 0.5 }}
                            onDragEnd={handleMobileDragEnd}
                            className={`fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 ${
                                isMobileFull ? "top-[max(1.25rem,env(safe-area-inset-top))]" : ""
                            }`}
                        >
                            <FolioPlate
                                chamfer="md"
                                surface="elevated"
                                borderStrength="strong"
                                className={`shadow-[0_24px_64px_-12px_rgba(0,0,0,0.92),0_0_0_1px_rgba(0,0,0,0.65)] ${isMobileFull ? "h-full" : ""}`}
                                innerClassName={`relative flex flex-col overflow-hidden ${
                                    isMobileFull ? "h-full" : "max-h-[48dvh]"
                                }`}
                            >
                                {/* Signature 45° product-hue chamfer bevel tick to anchor the floating plate */}
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-0 right-0 z-10 w-[16px] h-[16px] opacity-85"
                                    style={{
                                        background: `linear-gradient(225deg, ${data.visualAsset.color} 0%, ${data.visualAsset.color} 52%, transparent 52%)`,
                                    }}
                                />

                                {/* Drag-enabled Header: slim bar in Full-Screen; compact identity header in Standard */}
                                {isMobileFull ? (
                                    <div
                                        onPointerDown={(e) => dragControls.start(e)}
                                        className={`touch-none select-none shrink-0 px-4 pt-2 pb-1.5 border-b transition-colors duration-200 ${
                                            showCompactHeader
                                                ? "border-[var(--rm-rule)]"
                                                : "border-transparent"
                                        }`}
                                    >
                                        <div className="flex justify-center mb-1">
                                            <span
                                                className="w-9 h-[3px] rounded-full bg-chalk/35"
                                                aria-hidden="true"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between gap-2 h-9">
                                            <div className="w-9 shrink-0" aria-hidden="true" />

                                            <motion.div
                                                initial={false}
                                                animate={{
                                                    opacity: showCompactHeader ? 1 : 0,
                                                    y: showCompactHeader ? 0 : 6,
                                                }}
                                                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                                aria-hidden={!showCompactHeader}
                                                className="min-w-0 flex-1 flex items-center justify-center gap-2 pointer-events-none"
                                            >
                                                <span className="font-display text-sm font-semibold text-chalk truncate">
                                                    {data.name}
                                                </span>
                                                <LunarStatus status={data.status} className="shrink-0" />
                                            </motion.div>

                                            <button
                                                type="button"
                                                onClick={() => setActiveAsteroid(null)}
                                                onPointerDown={(e) => e.stopPropagation()}
                                                aria-label="Close product folio"
                                                className="inline-flex items-center justify-center w-11 h-11 -mr-1.5 -my-1 rounded-[3px] text-chalk-muted hover:text-chalk active:bg-penumbra transition-colors shrink-0"
                                            >
                                                <Icons.X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div
                                        onPointerDown={(e) => dragControls.start(e)}
                                        className="touch-none select-none shrink-0 px-4 pt-2.5 pb-3.5 border-b border-[var(--rm-rule)]"
                                    >
                                        <div className="flex justify-center mb-2">
                                            <span
                                                className="w-9 h-[3px] rounded-full bg-chalk/35"
                                                aria-hidden="true"
                                            />
                                        </div>

                                        <div className="flex items-start justify-between gap-2.5">
                                            <div className="flex items-start gap-3 min-w-0 flex-1 pt-0.5">
                                                <Image
                                                    src={data.visualAsset.logo}
                                                    alt=""
                                                    width={28}
                                                    height={28}
                                                    className="w-7 h-7 object-contain shrink-0 mt-0.5"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-chalk leading-tight">
                                                            {data.name}
                                                        </h2>
                                                        <LunarStatus status={data.status} />
                                                    </div>
                                                    <p className="text-xs text-chalk-muted mt-1 leading-snug line-clamp-2">
                                                        {data.tagline}
                                                    </p>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => setActiveAsteroid(null)}
                                                onPointerDown={(e) => e.stopPropagation()}
                                                aria-label="Close product folio"
                                                className="inline-flex items-center justify-center w-11 h-11 -mr-1.5 -mt-1.5 rounded-[3px] text-chalk-muted hover:text-chalk active:bg-penumbra transition-colors shrink-0"
                                            >
                                                <Icons.X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Scrollable Sheet Body */}
                                <div
                                    ref={scrollContainerRef}
                                    onScroll={handleBodyScroll}
                                    className="flex-1 min-h-0 overflow-y-auto custom-scrollbar"
                                >
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={`${data.id}-${isMobileFull ? "full" : "std"}`}
                                            initial={{ opacity: 0, y: 5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -4 }}
                                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                            className={`px-4 ${
                                                isMobileFull
                                                    ? `pt-1 ${hasAnyBelowHeroSection && links?.liveUrl ? "pb-24" : "pb-8"}`
                                                    : "py-3.5 space-y-3"
                                            }`}
                                        >
                                            {isMobileFull ? (
                                                renderFullDetailsBody()
                                            ) : (
                                                <>
                                                    <p className="text-[13px] leading-[1.62] text-chalk-muted line-clamp-3">
                                                        {data.metadata.description}
                                                    </p>

                                                    {techStack.length > 0 && (
                                                        <div className="flex flex-wrap gap-x-3.5 gap-y-1.5">
                                                            {techStack.slice(0, 4).map((tech) => (
                                                                <SpecTag key={tech} name={tech} />
                                                            ))}
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </motion.div>
                                    </AnimatePresence>
                                </div>

                                {/* Standard Sheet Sticky Footer: Launch ↗ + Details */}
                                {!isMobileFull && (
                                    <div className="shrink-0 px-4 py-3 border-t border-[var(--rm-rule)] bg-umbra/80 flex items-center gap-2.5">
                                        {links?.liveUrl && (
                                            <ActionLink
                                                href={links.liveUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                variant="product"
                                                productColor={data.visualAsset.color}
                                                size="sm"
                                                external
                                                trailingArrow
                                                className="flex-1 min-w-0 !py-3 !text-xs"
                                            >
                                                <span className="truncate">
                                                    {links.liveLabel || "Launch"}
                                                </span>
                                            </ActionLink>
                                        )}

                                        <ActionButton
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => setIsMobileFull(true)}
                                            className={`${links?.liveUrl ? "shrink-0" : "w-full"} !py-3 !px-3.5 !text-xs`}
                                            aria-expanded={false}
                                        >
                                            Details
                                        </ActionButton>
                                    </div>
                                )}

                                {/* Full-Screen Scroll-Revealed Sticky CTA (hidden at scroll 0) */}
                                <AnimatePresence>
                                    {isMobileFull && showStickyCta && links?.liveUrl && (
                                        <motion.div
                                            key="hud-mobile-sticky-cta"
                                            initial={{ opacity: 0, y: 16 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 16 }}
                                            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                            className="absolute inset-x-0 bottom-0 z-20 px-4 py-3 border-t border-[var(--rm-rule)] bg-umbra/90 backdrop-blur-md"
                                        >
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
                                                <span className="truncate">
                                                    {links.liveLabel || "Launch application"}
                                                </span>
                                            </ActionLink>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </FolioPlate>
                        </motion.aside>
                    </>
                ) : (
                    /* ================================================================
                       DESKTOP FLOATING RIGHT ARCHITECTURAL FOLIO
                       ================================================================ */
                    <motion.aside
                        key="hud-desktop-floating-folio"
                        role="dialog"
                        aria-label={`${data.name} product folio`}
                        initial={{ opacity: 0, x: 24, pointerEvents: "none" }}
                        animate={{ opacity: 1, x: 0, pointerEvents: "auto" }}
                        exit={{ opacity: 0, x: 18, pointerEvents: "none" }}
                        transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed top-[76px] right-5 bottom-5 z-50 w-[416px] xl:w-[452px] max-w-[calc(100vw-2.5rem)]"
                    >
                        <FolioPlate
                            chamfer="lg"
                            surface="scrim"
                            className="h-full shadow-folio"
                            innerClassName="relative flex flex-col h-full overflow-hidden"
                        >
                            {/* Slim Top Control Rail (~48px): stepper left, scroll-revealed identity center, `×` right */}
                            <div
                                className={`px-6 h-12 shrink-0 flex items-center justify-between gap-2.5 border-b transition-colors duration-200 ${
                                    showCompactHeader
                                        ? "border-[var(--rm-rule)]"
                                        : "border-transparent"
                                }`}
                            >
                                <div className="flex items-center gap-1.5 shrink-0">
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

                                <motion.div
                                    initial={false}
                                    animate={{
                                        opacity: showCompactHeader ? 1 : 0,
                                        y: showCompactHeader ? 0 : 6,
                                    }}
                                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                    aria-hidden={!showCompactHeader}
                                    className="min-w-0 flex-1 flex items-center justify-center gap-2 pointer-events-none"
                                >
                                    <span className="font-display text-sm font-semibold text-chalk truncate">
                                        {data.name}
                                    </span>
                                    <LunarStatus status={data.status} className="shrink-0" />
                                </motion.div>

                                <button
                                    type="button"
                                    onClick={() => setActiveAsteroid(null)}
                                    aria-label="Close product folio"
                                    className="inline-flex items-center justify-center w-8 h-8 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors shrink-0"
                                >
                                    <Icons.X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Scrollable Floating Folio Body */}
                            <div
                                ref={scrollContainerRef}
                                onScroll={handleBodyScroll}
                                className="flex-1 min-h-0 overflow-y-auto custom-scrollbar"
                            >
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={data.id}
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -4 }}
                                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                        className={`px-6 pt-3 ${
                                            hasAnyBelowHeroSection && links?.liveUrl ? "pb-24" : "pb-8"
                                        }`}
                                    >
                                        {renderFullDetailsBody()}
                                    </motion.div>
                                </AnimatePresence>
                            </div>

                            {/* Scroll-Revealed Sticky Primary Action Footer (hidden at scroll 0) */}
                            <AnimatePresence>
                                {showStickyCta && links?.liveUrl && (
                                    <motion.div
                                        key="hud-desktop-sticky-cta"
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 16 }}
                                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                        className="absolute inset-x-0 bottom-0 z-20 px-6 py-3.5 border-t border-[var(--rm-rule)] bg-obsidian/85 backdrop-blur-md"
                                    >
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
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </FolioPlate>
                    </motion.aside>
                )
            )}
            </AnimatePresence>

            {data && (
                <HudMediaLightbox
                    state={lightbox}
                    productName={data.name}
                    heroVideo={heroVideo}
                    images={lightboxImages}
                    onChange={setLightbox}
                    onClose={() => setLightbox(null)}
                />
            )}
        </>
    );
}
