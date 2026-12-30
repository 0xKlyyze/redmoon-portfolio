"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { motion, AnimatePresence, useDragControls, type PanInfo } from "framer-motion";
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
    SectionHeading,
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
    const dragControls = useDragControls();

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

    const indexLabel =
        activeIndex >= 0 && asteroids.length > 0
            ? `${String(activeIndex + 1).padStart(2, "0")} / ${String(asteroids.length).padStart(2, "0")}`
            : null;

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
                {/* Optional Hero Demo Video */}
                {heroVideo && (
                    <HudHeroVideo
                        video={heroVideo}
                        productName={data.name}
                        pausedByOverlay={lightbox !== null}
                        onExpand={() => setLightbox({ kind: "video" })}
                    />
                )}

                {/* Overview & Bare Monochrome Tech Stack */}
                <div>
                    <p className="text-sm leading-[1.68] text-chalk-muted">
                        {data.metadata.description}
                    </p>

                    {techStack.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                            {techStack.map((tech) => (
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

                {/* Capabilities with Optional Per-Feature Visuals (1 image or swipeable carousel per feature) */}
                {features.length > 0 && (
                    <div className="space-y-3.5">
                        <SectionHeading
                            size="compact"
                            title="Capabilities"
                            note={`${features.length} highlights`}
                        />
                        <ul
                            className={
                                hasFeatureMedia
                                    ? "divide-y divide-[var(--rm-rule-subtle)]"
                                    : "space-y-3.5"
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
                                            hasFeatureMedia ? "py-4 first:pt-0 last:pb-0" : ""
                                        }`}
                                    >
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
                    </div>
                )}

                {/* Optional Standalone Gallery (backward-compatible for legacy product-level screenshots) */}
                {gallery.length > 0 && (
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
                       - Floating inset (`inset-x-3 bottom-3`), never edge-to-edge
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
                                innerClassName={`relative flex flex-col ${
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

                                {/* Drag-enabled Header — `×` is strictly the top-rightmost corner element */}
                                <div
                                    onPointerDown={(e) => dragControls.start(e)}
                                    className="touch-none select-none px-4 pt-2.5 pb-3.5 border-b border-[var(--rm-rule)]"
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

                                {/* Scrollable Sheet Body */}
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={`${data.id}-${isMobileFull ? "full" : "std"}`}
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -4 }}
                                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                        className={`flex-1 overflow-y-auto custom-scrollbar px-4 ${
                                            isMobileFull ? "py-4 space-y-6" : "py-3.5 space-y-3"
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

                                {/* Sticky Action Footer: Launch + Details in Standard sheet; clean full-width Launch in Full-Screen */}
                                {(!isMobileFull || links?.liveUrl) && (
                                    <div className="px-4 py-3 border-t border-[var(--rm-rule)] bg-umbra/80 flex items-center gap-2.5">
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
                                                    {links.liveLabel || (isMobileFull ? "Launch application" : "Launch")}
                                                </span>
                                            </ActionLink>
                                        )}

                                        {!isMobileFull && (
                                            <ActionButton
                                                variant="secondary"
                                                size="sm"
                                                onClick={() => setIsMobileFull(true)}
                                                className={`${links?.liveUrl ? "shrink-0" : "w-full"} !py-3 !px-3.5 !text-xs`}
                                                aria-expanded={false}
                                            >
                                                Details
                                            </ActionButton>
                                        )}
                                    </div>
                                )}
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
                            innerClassName="flex flex-col h-full"
                        >
                            {/* Top Control Rail: `×` strictly isolated at top-right */}
                            <div className="px-6 pt-4 pb-4 border-b border-[var(--rm-rule)]">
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
                                    className="flex-1 overflow-y-auto custom-scrollbar px-6 py-5 space-y-6"
                                >
                                    {renderFullDetailsBody()}
                                </motion.div>
                            </AnimatePresence>

                            {/* Sticky Primary Action Footer */}
                            {links?.liveUrl && (
                                <div className="px-6 py-4 border-t border-[var(--rm-rule)] bg-obsidian/70">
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
