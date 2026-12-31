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
    const [isBodyScrolled, setIsBodyScrolled] = useState(false);
    const [hasBodyScrollOverflow, setHasBodyScrollOverflow] = useState(false);
    const dragControls = useDragControls();

    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const scrollContentRef = useRef<HTMLDivElement | null>(null);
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
        setIsBodyScrolled(false);
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = 0;
        }
    }, [data?.id, isMobileFull, isMobile]);

    // Observe whether the body scroll container actually overflows (for conditional mobile footer hairline)
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) {
            setHasBodyScrollOverflow(false);
            return;
        }

        const measure = () => {
            const overflows = container.scrollHeight > container.clientHeight + 2;
            setHasBodyScrollOverflow((prev) => (prev === overflows ? prev : overflows));
        };

        measure();
        const rafId = window.requestAnimationFrame(measure);
        const timerId = window.setTimeout(measure, 260);

        if (typeof ResizeObserver === "undefined") {
            return () => {
                window.cancelAnimationFrame(rafId);
                window.clearTimeout(timerId);
            };
        }

        const observer = new ResizeObserver(measure);
        observer.observe(container);
        if (scrollContentRef.current) {
            observer.observe(scrollContentRef.current);
        }

        return () => {
            window.cancelAnimationFrame(rafId);
            window.clearTimeout(timerId);
            observer.disconnect();
        };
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
            ? `${String(activeIndex + 1).padStart(2, "0")}/${String(asteroids.length).padStart(2, "0")}`
            : null;

    const handleBodyScroll = useCallback(() => {
        const container = scrollContainerRef.current;
        if (!container) return;
        const containerTop = container.getBoundingClientRect().top;

        const nextScrolled = container.scrollTop > 2;
        setIsBodyScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));

        const nextOverflow = container.scrollHeight > container.clientHeight + 2;
        setHasBodyScrollOverflow((prev) => (prev === nextOverflow ? prev : nextOverflow));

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
                        <p className="w-full mt-4 text-left text-[13.5px] leading-[1.68] text-chalk-muted">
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
                    <div ref={detailsAnchorRef} className="mt-11 scroll-mt-4 space-y-11">
                        {/* 1. Capabilities with Optional Per-Feature Visuals */}
                        {features.length > 0 && (
                            <section className="space-y-5">
                                <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-chalk text-center">
                                    Capabilities
                                </h3>
                                <ul className={hasFeatureMedia ? "space-y-7" : "space-y-4"}>
                                    {features.map((feature, idx) => {
                                        const FeatureIcon = resolveFeatureIcon(feature.icon);
                                        const featureImages = feature.images ?? [];
                                        const baseOffset = featureImageOffsets[idx] ?? 0;
                                        return (
                                            <li key={idx} className="min-w-0">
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
                            <section>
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
                            <section className="space-y-4">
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
                            <section>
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
                            <section className="space-y-4">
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
                            <section className="space-y-4">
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
                       MOBILE HUD (Floating Standard Sheet + True Full-Screen Details)
                       - Standard (`!isMobileFull`): floating chamfered sheet (`inset-x-4`),
                         zero upper-sky scrim so the 3D asteroid stays bright & orbitable
                       - Full-Screen (`isMobileFull`): genuinely full-screen (`fixed inset-0`)
                         edge-to-edge editorial view with swipe-down dismissal & top-right `×`
                       ================================================================ */
                    <motion.aside
                        key="hud-mobile-floating-sheet"
                        role="dialog"
                        aria-modal={isMobileFull || undefined}
                        aria-label={`${data.name} product folio`}
                        initial={{ opacity: 0, y: 36, pointerEvents: "none" }}
                        animate={{ opacity: 1, y: 0, pointerEvents: "auto" }}
                        exit={{ opacity: 0, y: 32, pointerEvents: "none" }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        drag="y"
                        dragControls={dragControls}
                        dragListener={false}
                        dragConstraints={{ top: 0, bottom: 0 }}
                        dragElastic={{ top: 0.03, bottom: 0.5 }}
                        onDragEnd={handleMobileDragEnd}
                        className={
                            isMobileFull
                                ? "fixed inset-0 z-50 bg-umbra flex flex-col overflow-hidden pointer-events-auto"
                                : "fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 pointer-events-auto"
                        }
                    >
                            {isMobileFull ? (
                                <>
                                    {/* True Full-Screen Drag-Enabled Top Bar */}
                                    <div
                                        onPointerDown={(e) => dragControls.start(e)}
                                        className={`touch-none select-none shrink-0 relative px-14 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 border-b transition-colors duration-200 ${
                                            showCompactHeader
                                                ? "border-[var(--rm-rule)]"
                                                : "border-transparent"
                                        }`}
                                    >
                                        <div className="flex justify-center mb-1">
                                            <span
                                                className="w-9 h-[3px] rounded-full bg-chalk/30"
                                                aria-hidden="true"
                                            />
                                        </div>

                                        <div className="flex items-center justify-center h-9">
                                            <motion.div
                                                initial={false}
                                                animate={{
                                                    opacity: showCompactHeader ? 1 : 0,
                                                    y: showCompactHeader ? 0 : 6,
                                                }}
                                                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                                aria-hidden={!showCompactHeader}
                                                className="min-w-0 flex items-center justify-center gap-2 pointer-events-none"
                                            >
                                                <span className="font-display text-sm font-semibold text-chalk truncate">
                                                    {data.name}
                                                </span>
                                                <LunarStatus status={data.status} className="shrink-0" />
                                            </motion.div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setActiveAsteroid(null)}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            aria-label="Close product folio"
                                            className="absolute top-[max(0.5rem,env(safe-area-inset-top))] right-2 z-20 inline-flex items-center justify-center w-11 h-11 rounded-[3px] text-chalk-muted hover:text-chalk active:bg-penumbra transition-colors"
                                        >
                                            <Icons.X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* Full-Screen Scrollable Editorial Body */}
                                    <div
                                        ref={scrollContainerRef}
                                        onScroll={handleBodyScroll}
                                        className="flex-1 min-h-0 overflow-y-auto custom-scrollbar"
                                    >
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                ref={scrollContentRef}
                                                key={`${data.id}-full`}
                                                initial={{ opacity: 0, y: 5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -4 }}
                                                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                                className={`px-5 pt-2 ${
                                                    hasAnyBelowHeroSection && links?.liveUrl
                                                        ? "pb-[calc(6rem+env(safe-area-inset-bottom))]"
                                                        : "pb-[max(2rem,env(safe-area-inset-bottom))]"
                                                }`}
                                            >
                                                {renderFullDetailsBody()}
                                            </motion.div>
                                        </AnimatePresence>
                                    </div>

                                    {/* Full-Screen Scroll-Revealed Sticky CTA (unified umbra surface; hairline only when scrollable) */}
                                    <AnimatePresence>
                                        {showStickyCta && links?.liveUrl && (
                                            <motion.div
                                                key="hud-mobile-sticky-cta"
                                                initial={{ opacity: 0, y: 16 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: 16 }}
                                                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                                className={`absolute inset-x-0 bottom-0 z-20 px-5 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-umbra/95 backdrop-blur-md border-t ${
                                                    hasBodyScrollOverflow
                                                        ? "border-[var(--rm-rule)]"
                                                        : "border-transparent"
                                                }`}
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
                                </>
                            ) : (
                                <FolioPlate
                                    chamfer="md"
                                    surface="elevated"
                                    borderStrength="strong"
                                    className="shadow-[0_24px_64px_-12px_rgba(0,0,0,0.92),0_0_0_1px_rgba(0,0,0,0.65)]"
                                    innerClassName="relative flex flex-col overflow-hidden max-h-[48dvh]"
                                >
                                    {/* Signature 45° product-hue chamfer bevel tick to anchor the floating sheet */}
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-0 right-0 z-10 w-[16px] h-[16px] opacity-85"
                                        style={{
                                            background: `linear-gradient(225deg, ${data.visualAsset.color} 0%, ${data.visualAsset.color} 52%, transparent 52%)`,
                                        }}
                                    />

                                    {/* Drag-enabled Compact Header: seamless with sheet; hairline appears only when scrolled */}
                                    <div
                                        onPointerDown={(e) => dragControls.start(e)}
                                        className={`touch-none select-none shrink-0 relative pl-4 pr-14 pt-2.5 pb-2.5 border-b transition-colors duration-200 ${
                                            isBodyScrolled
                                                ? "border-[var(--rm-rule)]"
                                                : "border-transparent"
                                        }`}
                                    >
                                        <div className="flex justify-center mb-2 pl-10">
                                            <span
                                                className="w-9 h-[3px] rounded-full bg-chalk/35"
                                                aria-hidden="true"
                                            />
                                        </div>

                                        {/* Compact Prev/Next stepper rail for touring products in mobile focus mode */}
                                        {(asteroids.length > 1 || indexLabel) && (
                                            <div className="flex items-center gap-1.5 mb-2.5">
                                                {asteroids.length > 1 && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleStep(-1)}
                                                            onPointerDown={(e) => e.stopPropagation()}
                                                            aria-label="Previous orbiting product"
                                                            className="inline-flex items-center justify-center w-7 h-7 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk active:bg-obsidian transition-colors"
                                                        >
                                                            <Icons.ArrowLeft className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleStep(1)}
                                                            onPointerDown={(e) => e.stopPropagation()}
                                                            aria-label="Next orbiting product"
                                                            className="inline-flex items-center justify-center w-7 h-7 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk active:bg-obsidian transition-colors"
                                                        >
                                                            <Icons.ArrowRight className="w-3.5 h-3.5" />
                                                        </button>
                                                    </>
                                                )}
                                                {indexLabel && (
                                                    <span className="ml-1 font-mono text-[11px] tabular-data text-chalk-quiet">
                                                        {indexLabel}
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        <div className="flex items-start gap-3 min-w-0 pt-0.5">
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

                                        {/* Concentric 45° chamfered close button nested cleanly inside the outer md chamfer */}
                                        <button
                                            type="button"
                                            onClick={() => setActiveAsteroid(null)}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            aria-label="Close product folio"
                                            className="group absolute top-0 right-0 z-20 inline-flex items-start justify-end w-12 h-12 pt-2 pr-2 focus-visible:outline-none"
                                        >
                                            <span className="p-[1px] bg-[var(--rm-rule-strong)] group-hover:bg-chalk/45 group-active:bg-chalk/60 rm-chamfer-sm transition-colors">
                                                <span className="w-8 h-8 bg-basalt/90 group-active:bg-basalt rm-chamfer-sm-inner inline-flex items-center justify-center text-chalk-muted group-hover:text-chalk transition-colors">
                                                    <Icons.X className="w-3.5 h-3.5 -translate-x-[1px] translate-y-[1px]" />
                                                </span>
                                            </span>
                                        </button>
                                    </div>

                                    {/* Scrollable Compact Sheet Body */}
                                    <div
                                        ref={scrollContainerRef}
                                        onScroll={handleBodyScroll}
                                        className="flex-1 min-h-0 overflow-y-auto custom-scrollbar"
                                    >
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                ref={scrollContentRef}
                                                key={`${data.id}-std`}
                                                initial={{ opacity: 0, y: 5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -4 }}
                                                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                                className="px-4 pt-1.5 pb-3.5 space-y-3"
                                            >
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
                                            </motion.div>
                                        </AnimatePresence>
                                    </div>

                                    {/* Standard Sheet Footer: unified sheet surface; hairline ONLY if body scrolls */}
                                    <div
                                        className={`shrink-0 px-4 py-3 flex items-center gap-2.5 border-t transition-colors duration-200 ${
                                            hasBodyScrollOverflow
                                                ? "border-[var(--rm-rule)]"
                                                : "border-transparent"
                                        }`}
                                    >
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
                                </FolioPlate>
                            )}
                    </motion.aside>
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
                            {/* Slim Top Control Rail (54px): stepper tucked left, truly centered scroll-revealed identity, concentric chamfered `×` nested in top-right */}
                            <div
                                className={`relative pl-3 pr-14 h-[54px] shrink-0 flex items-center border-b transition-colors duration-200 ${
                                    showCompactHeader
                                        ? "border-[var(--rm-rule)]"
                                        : "border-transparent"
                                }`}
                            >
                                <div className="relative z-10 flex items-center gap-1 shrink-0">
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

                                <div className="pointer-events-none absolute inset-x-[116px] inset-y-0 flex items-center justify-center">
                                    <motion.div
                                        initial={false}
                                        animate={{
                                            opacity: showCompactHeader ? 1 : 0,
                                            y: showCompactHeader ? 0 : 6,
                                        }}
                                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                        aria-hidden={!showCompactHeader}
                                        className="min-w-0 max-w-full flex items-center justify-center gap-2"
                                    >
                                        <span className="font-display text-sm font-semibold text-chalk truncate">
                                            {data.name}
                                        </span>
                                        <LunarStatus status={data.status} className="shrink-0" />
                                    </motion.div>
                                </div>

                                {/* Concentric 45° chamfered close plate matching the outer 22px lg chamfer */}
                                <button
                                    type="button"
                                    onClick={() => setActiveAsteroid(null)}
                                    aria-label="Close product folio"
                                    className="group absolute top-2 right-2 z-20 p-[1px] bg-[var(--rm-rule)] hover:bg-[var(--rm-rule-strong)] rm-chamfer-md transition-colors duration-200 focus-visible:outline-none focus-visible:bg-vermilion-ink"
                                >
                                    <span className="w-9 h-9 bg-penumbra group-hover:bg-basalt rm-chamfer-md-inner inline-flex items-center justify-center text-chalk-muted group-hover:text-chalk transition-colors duration-200">
                                        <Icons.X className="w-3.5 h-3.5 -translate-x-[1.5px] translate-y-[1.5px]" />
                                    </span>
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
                                        ref={scrollContentRef}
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
