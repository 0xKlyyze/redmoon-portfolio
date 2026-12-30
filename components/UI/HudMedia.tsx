"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import useEmblaCarousel from "embla-carousel-react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ChevronLeft,
    ChevronRight,
    ImageOff,
    Maximize2,
    Pause,
    Play,
    X,
} from "lucide-react";
import type { ProductGalleryImage, ProductHeroVideo } from "@/types";

export interface HudLightboxImage extends ProductGalleryImage {
    featureName?: string;
}

export type HudLightboxState =
    | { kind: "image"; index: number }
    | { kind: "video" }
    | null;

interface HudHeroVideoProps {
    video: ProductHeroVideo;
    productName: string;
    pausedByOverlay?: boolean;
    onExpand: () => void;
}

/**
 * Clean, zero-chrome hero demo video slot for the top of the HUD body.
 * Muted loop autoplay (respecting prefers-reduced-motion), click anywhere to
 * play/pause, razor-thin bottom progress hairline, and quiet hover-only expand.
 */
export function HudHeroVideo({
    video,
    productName,
    pausedByOverlay = false,
    onExpand,
}: HudHeroVideoProps) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const userPausedRef = useRef(false);
    const pausedByOverlayRef = useRef(pausedByOverlay);
    pausedByOverlayRef.current = pausedByOverlay;
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        setHasError(false);
        setProgress(0);
        userPausedRef.current = false;

        const el = videoRef.current;
        if (!el) return;

        const prefersReducedMotion =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (prefersReducedMotion || pausedByOverlayRef.current) {
            el.pause();
            setIsPlaying(false);
            return;
        }

        const attempt = el.play();
        if (attempt && typeof attempt.catch === "function") {
            attempt.catch(() => {
                setIsPlaying(false);
            });
        }
    }, [video.url]);

    useEffect(() => {
        const el = videoRef.current;
        if (!el || hasError) return;

        if (pausedByOverlay) {
            el.pause();
        } else if (!userPausedRef.current) {
            const prefersReducedMotion =
                typeof window !== "undefined" &&
                window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (!prefersReducedMotion) {
                const attempt = el.play();
                if (attempt && typeof attempt.catch === "function") {
                    attempt.catch(() => {});
                }
            }
        }
    }, [pausedByOverlay, hasError]);

    const togglePlay = useCallback(() => {
        const el = videoRef.current;
        if (!el) return;
        if (el.paused) {
            userPausedRef.current = false;
            const attempt = el.play();
            if (attempt && typeof attempt.catch === "function") {
                attempt.catch(() => setIsPlaying(false));
            }
        } else {
            userPausedRef.current = true;
            el.pause();
        }
    }, []);

    const handleTimeUpdate = useCallback(() => {
        const el = videoRef.current;
        if (!el || !el.duration || !Number.isFinite(el.duration)) return;
        setProgress(Math.min(1, Math.max(0, el.currentTime / el.duration)));
    }, []);

    if (hasError) {
        if (!video.poster) return null;
        return (
            <div>
                <div className="relative aspect-video w-full overflow-hidden rounded-[3px] border border-[var(--rm-rule)] bg-obsidian">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={video.poster}
                        alt={video.caption || `${productName} preview`}
                        className="w-full h-full object-cover"
                    />
                </div>
                {video.caption && (
                    <p className="mt-2 text-xs leading-relaxed text-chalk-quiet">
                        {video.caption}
                    </p>
                )}
            </div>
        );
    }

    return (
        <div>
            <div className="group relative aspect-video w-full overflow-hidden rounded-[3px] border border-[var(--rm-rule)] bg-obsidian">
                <video
                    ref={videoRef}
                    key={video.url}
                    src={video.url}
                    poster={video.poster}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onTimeUpdate={handleTimeUpdate}
                    onError={() => setHasError(true)}
                    aria-label={video.caption || `${productName} demo video`}
                    className="w-full h-full object-cover"
                />

                {/* Full-surface play/pause toggle — zero visual clutter while playing */}
                <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? `Pause ${productName} demo` : `Play ${productName} demo`}
                    className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-vermilion-ink"
                >
                    {!isPlaying && (
                        <span className="inline-flex items-center justify-center w-11 h-11 rounded-[3px] bg-obsidian/80 border border-[var(--rm-rule-strong)] text-chalk transition-colors hover:bg-penumbra">
                            <Play className="w-4 h-4 translate-x-[1px] fill-current" aria-hidden="true" />
                        </span>
                    )}
                </button>

                {/* Quiet controls: hover-only Play/Pause + Expand on desktop; single discreet Expand on touch */}
                <div className="absolute right-2 bottom-2.5 z-20 flex items-center gap-1.5 opacity-75 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity duration-200">
                    <button
                        type="button"
                        onClick={togglePlay}
                        aria-label={isPlaying ? "Pause demo video" : "Play demo video"}
                        className="hidden md:inline-flex items-center justify-center w-7 h-7 rounded-[3px] bg-obsidian/85 border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                    >
                        {isPlaying ? (
                            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                            <Play className="w-3.5 h-3.5 translate-x-[0.5px]" aria-hidden="true" />
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={onExpand}
                        aria-label={`Expand ${productName} demo video`}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-[3px] bg-obsidian/75 md:bg-obsidian/85 border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                    >
                        <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                </div>

                {/* Hairline playback progress along bottom edge */}
                <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-[var(--rm-rule-subtle)]"
                    aria-hidden="true"
                >
                    <div
                        className="h-full w-full bg-chalk/60 origin-left transition-transform duration-150 ease-linear"
                        style={{ transform: `scaleX(${progress})` }}
                    />
                </div>
            </div>

            {video.caption && (
                <p className="mt-2 text-xs leading-relaxed text-chalk-quiet">
                    {video.caption}
                </p>
            )}
        </div>
    );
}

interface GallerySlideImageProps {
    image: ProductGalleryImage;
    fallbackAlt: string;
    priority: boolean;
}

function GallerySlideImage({ image, fallbackAlt, priority }: GallerySlideImageProps) {
    const [fitMode, setFitMode] = useState<"cover" | "contain">("cover");
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
        setFitMode("cover");
    }, [image.url]);

    if (failed) {
        return (
            <div className="w-full h-full flex items-center justify-center text-chalk-quiet">
                <ImageOff className="w-5 h-5 opacity-60" aria-hidden="true" />
            </div>
        );
    }

    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={image.url}
            alt={image.alt || image.caption || fallbackAlt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
            onLoad={(e) => {
                const { naturalWidth, naturalHeight } = e.currentTarget;
                if (naturalWidth > 0 && naturalHeight > 0) {
                    setFitMode(naturalWidth / naturalHeight < 1.15 ? "contain" : "cover");
                }
            }}
            onError={() => setFailed(true)}
            className={
                fitMode === "contain"
                    ? "w-full h-full object-contain p-2 select-none"
                    : "w-full h-full object-cover select-none"
            }
        />
    );
}

interface HudFeatureMediaProps {
    images: ProductGalleryImage[];
    featureName: string;
    productName: string;
    onOpenLightbox: (localIndex: number) => void;
}

/**
 * Inline visual slot attached directly to a single Capability/Feature.
 * - 1 image: renders a single crisp 16:10 plate with zero carousel chrome.
 * - 2+ images: renders a swipeable Embla carousel with a compact hairline
 *   index rail + inline mono counter & prev/next controls directly beneath.
 */
export function HudFeatureMedia({
    images,
    featureName,
    productName,
    onOpenLightbox,
}: HudFeatureMediaProps) {
    const [emblaRef, emblaApi] = useEmblaCarousel({
        loop: images.length > 1,
        align: "start",
        dragFree: false,
    });
    const [selectedIndex, setSelectedIndex] = useState(0);
    const pointerStartXRef = useRef<number | null>(null);
    const didDragRef = useRef(false);

    const imageSignature = images.map((img) => img.url).join("|");

    useEffect(() => {
        setSelectedIndex(0);
        if (emblaApi) {
            emblaApi.reInit();
            emblaApi.scrollTo(0, true);
        }
    }, [emblaApi, imageSignature]);

    useEffect(() => {
        if (!emblaApi) return;
        const onSelect = () => {
            setSelectedIndex(emblaApi.selectedScrollSnap());
        };
        onSelect();
        emblaApi.on("select", onSelect);
        emblaApi.on("reInit", onSelect);
        return () => {
            emblaApi.off("select", onSelect);
            emblaApi.off("reInit", onSelect);
        };
    }, [emblaApi]);

    if (images.length === 0) return null;

    // Single attached screenshot: clean frameless visual with zero extra chrome
    if (images.length === 1) {
        const single = images[0];
        return (
            <div className="mt-3">
                <button
                    type="button"
                    onClick={() => onOpenLightbox(0)}
                    aria-label={`Inspect ${single.caption || `${featureName} screenshot`}`}
                    className="group relative block w-full aspect-[16/10] overflow-hidden rounded-[3px] border border-[var(--rm-rule)] bg-obsidian text-left cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-vermilion-ink"
                >
                    <GallerySlideImage
                        image={single}
                        fallbackAlt={`${productName} — ${featureName}`}
                        priority={false}
                    />
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center justify-center w-7 h-7 rounded-[3px] bg-obsidian/80 border border-[var(--rm-rule)] text-chalk opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200"
                    >
                        <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                </button>
                {single.caption && (
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-chalk-quiet">
                        {single.caption}
                    </p>
                )}
            </div>
        );
    }

    const safeIndex = Math.min(selectedIndex, images.length - 1);
    const activeSlide = images[safeIndex];
    const counterLabel = `${String(safeIndex + 1).padStart(2, "0")} / ${String(images.length).padStart(2, "0")}`;

    return (
        <div className="mt-3">
            {/* Swipeable Carousel Viewport with Hover-Only Inside Arrows */}
            <div className="group/carousel relative">
                <div
                    ref={emblaRef}
                    role="region"
                    aria-roledescription="carousel"
                    aria-label={`${featureName} screenshots`}
                    onPointerDown={(e) => {
                        pointerStartXRef.current = e.clientX;
                        didDragRef.current = false;
                    }}
                    onPointerMove={(e) => {
                        if (
                            pointerStartXRef.current !== null &&
                            Math.abs(e.clientX - pointerStartXRef.current) > 8
                        ) {
                            didDragRef.current = true;
                        }
                    }}
                    onPointerUp={() => {
                        pointerStartXRef.current = null;
                    }}
                    onPointerCancel={() => {
                        pointerStartXRef.current = null;
                    }}
                    className="overflow-hidden rounded-[3px] border border-[var(--rm-rule)] bg-obsidian touch-pan-y"
                >
                    <div className="flex">
                        {images.map((image, idx) => (
                            <div key={`${image.url}-${idx}`} className="min-w-0 flex-[0_0_100%]">
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (didDragRef.current) {
                                            didDragRef.current = false;
                                            return;
                                        }
                                        onOpenLightbox(idx);
                                    }}
                                    aria-label={`Inspect ${image.caption || `${featureName} screenshot ${idx + 1}`}`}
                                    className="group relative block w-full aspect-[16/10] bg-obsidian overflow-hidden text-left cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-vermilion-ink"
                                >
                                    <GallerySlideImage
                                        image={image}
                                        fallbackAlt={`${productName} — ${featureName} (${idx + 1})`}
                                        priority={idx === 0}
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center justify-center w-7 h-7 rounded-[3px] bg-obsidian/80 border border-[var(--rm-rule)] text-chalk opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200"
                                    >
                                        <Maximize2 className="w-3.5 h-3.5" />
                                    </span>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Hover-Revealed Prev/Next Arrows Inside the Frame */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        emblaApi?.scrollPrev();
                    }}
                    aria-label={`Previous ${featureName} screenshot`}
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-8 h-8 rounded-[3px] bg-obsidian/75 backdrop-blur-sm border border-[var(--rm-rule-strong)] text-chalk-muted hover:text-chalk hover:bg-obsidian/90 opacity-0 group-hover/carousel:opacity-100 group-focus-within/carousel:opacity-100 focus-visible:opacity-100 transition-all duration-200"
                >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        emblaApi?.scrollNext();
                    }}
                    aria-label={`Next ${featureName} screenshot`}
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-8 h-8 rounded-[3px] bg-obsidian/75 backdrop-blur-sm border border-[var(--rm-rule-strong)] text-chalk-muted hover:text-chalk hover:bg-obsidian/90 opacity-0 group-hover/carousel:opacity-100 group-focus-within/carousel:opacity-100 focus-visible:opacity-100 transition-all duration-200"
                >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
            </div>

            {/* Minimal Hairline Index Rail + Quiet Mono Counter (no arrows below) */}
            <div className="mt-2 flex items-center gap-3">
                <div
                    className="flex-1 flex items-center gap-1.5"
                    role="tablist"
                    aria-label={`Choose ${featureName} screenshot`}
                >
                    {images.map((image, idx) => {
                        const isActive = idx === safeIndex;
                        return (
                            <button
                                key={`${image.url}-rail-${idx}`}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                aria-label={`Show ${featureName} image ${idx + 1} of ${images.length}`}
                                onClick={() => emblaApi?.scrollTo(idx)}
                                className="group flex-1 py-1.5 focus-visible:outline-none"
                            >
                                <span
                                    className={`block h-[2px] w-full transition-colors duration-200 ${
                                        isActive
                                            ? "bg-chalk"
                                            : "bg-[var(--rm-rule)] group-hover:bg-[var(--rm-rule-strong)]"
                                    }`}
                                />
                            </button>
                        );
                    })}
                </div>

                <span className="font-mono text-[10.5px] tabular-data text-chalk-quiet shrink-0">
                    {counterLabel}
                </span>
            </div>

            {activeSlide?.caption && (
                <p className="mt-1 text-[11.5px] leading-relaxed text-chalk-quiet">
                    {activeSlide.caption}
                </p>
            )}
        </div>
    );
}

interface HudMediaGalleryProps {
    images: ProductGalleryImage[];
    productName: string;
    onOpenLightbox: (index: number) => void;
}

/**
 * Standalone product screenshot carousel (used as backward-compatible fallback
 * when a product has top-level `gallery`/`screenshots` not tied to a feature).
 */
export function HudMediaGallery({
    images,
    productName,
    onOpenLightbox,
}: HudMediaGalleryProps) {
    const [emblaRef, emblaApi] = useEmblaCarousel({
        loop: images.length > 1,
        align: "start",
        dragFree: false,
    });
    const [selectedIndex, setSelectedIndex] = useState(0);
    const pointerStartXRef = useRef<number | null>(null);
    const didDragRef = useRef(false);

    const imageSignature = images.map((img) => img.url).join("|");

    useEffect(() => {
        setSelectedIndex(0);
        if (emblaApi) {
            emblaApi.reInit();
            emblaApi.scrollTo(0, true);
        }
    }, [emblaApi, imageSignature]);

    useEffect(() => {
        if (!emblaApi) return;
        const onSelect = () => {
            setSelectedIndex(emblaApi.selectedScrollSnap());
        };
        onSelect();
        emblaApi.on("select", onSelect);
        emblaApi.on("reInit", onSelect);
        return () => {
            emblaApi.off("select", onSelect);
            emblaApi.off("reInit", onSelect);
        };
    }, [emblaApi]);

    if (images.length === 0) return null;

    const safeIndex = Math.min(selectedIndex, images.length - 1);
    const activeSlide = images[safeIndex];
    const hasMultiple = images.length > 1;
    const counterLabel = `${String(safeIndex + 1).padStart(2, "0")} / ${String(images.length).padStart(2, "0")}`;

    return (
        <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-chalk text-center">
                {hasMultiple ? "Gallery" : "Preview"}
            </h3>

            <div>
                <div className="group/carousel relative">
                    <div
                        ref={emblaRef}
                        role="region"
                        aria-roledescription="carousel"
                        aria-label={`${productName} screenshots`}
                        onPointerDown={(e) => {
                            pointerStartXRef.current = e.clientX;
                            didDragRef.current = false;
                        }}
                        onPointerMove={(e) => {
                            if (
                                pointerStartXRef.current !== null &&
                                Math.abs(e.clientX - pointerStartXRef.current) > 8
                            ) {
                                didDragRef.current = true;
                            }
                        }}
                        onPointerUp={() => {
                            pointerStartXRef.current = null;
                        }}
                        onPointerCancel={() => {
                            pointerStartXRef.current = null;
                        }}
                        className="overflow-hidden rounded-[3px] border border-[var(--rm-rule)] bg-obsidian touch-pan-y"
                    >
                        <div className="flex">
                            {images.map((image, idx) => (
                                <div key={`${image.url}-${idx}`} className="min-w-0 flex-[0_0_100%]">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (didDragRef.current) {
                                                didDragRef.current = false;
                                                return;
                                            }
                                            onOpenLightbox(idx);
                                        }}
                                        aria-label={`Inspect ${image.caption || `${productName} screenshot ${idx + 1}`}`}
                                        className="group relative block w-full aspect-[16/10] bg-obsidian overflow-hidden text-left cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-vermilion-ink"
                                    >
                                        <GallerySlideImage
                                            image={image}
                                            fallbackAlt={`${productName} screenshot ${idx + 1}`}
                                            priority={idx === 0}
                                        />

                                        <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center justify-center w-7 h-7 rounded-[3px] bg-obsidian/80 border border-[var(--rm-rule)] text-chalk opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200"
                                        >
                                            <Maximize2 className="w-3.5 h-3.5" />
                                        </span>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {hasMultiple && (
                        <>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    emblaApi?.scrollPrev();
                                }}
                                aria-label="Previous screenshot"
                                className="absolute left-2 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-8 h-8 rounded-[3px] bg-obsidian/75 backdrop-blur-sm border border-[var(--rm-rule-strong)] text-chalk-muted hover:text-chalk hover:bg-obsidian/90 opacity-0 group-hover/carousel:opacity-100 group-focus-within/carousel:opacity-100 focus-visible:opacity-100 transition-all duration-200"
                            >
                                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    emblaApi?.scrollNext();
                                }}
                                aria-label="Next screenshot"
                                className="absolute right-2 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-8 h-8 rounded-[3px] bg-obsidian/75 backdrop-blur-sm border border-[var(--rm-rule-strong)] text-chalk-muted hover:text-chalk hover:bg-obsidian/90 opacity-0 group-hover/carousel:opacity-100 group-focus-within/carousel:opacity-100 focus-visible:opacity-100 transition-all duration-200"
                            >
                                <ChevronRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                        </>
                    )}
                </div>

                {hasMultiple && (
                    <div className="mt-2 flex items-center gap-3">
                        <div
                            className="flex-1 flex items-center gap-1.5"
                            role="tablist"
                            aria-label="Choose screenshot"
                        >
                            {images.map((image, idx) => {
                                const isActive = idx === safeIndex;
                                return (
                                    <button
                                        key={`${image.url}-rail-${idx}`}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        aria-label={`Show screenshot ${idx + 1} of ${images.length}`}
                                        onClick={() => emblaApi?.scrollTo(idx)}
                                        className="group flex-1 py-1.5 focus-visible:outline-none"
                                    >
                                        <span
                                            className={`block h-[2px] w-full transition-colors duration-200 ${
                                                isActive
                                                    ? "bg-chalk"
                                                    : "bg-[var(--rm-rule)] group-hover:bg-[var(--rm-rule-strong)]"
                                            }`}
                                        />
                                    </button>
                                );
                            })}
                        </div>

                        <span className="font-mono text-[10.5px] tabular-data text-chalk-quiet shrink-0">
                            {counterLabel}
                        </span>
                    </div>
                )}

                {activeSlide?.caption && (
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-chalk-quiet">
                        {activeSlide.caption}
                    </p>
                )}
            </div>
        </div>
    );
}

interface HudMediaLightboxProps {
    state: HudLightboxState;
    productName: string;
    heroVideo: ProductHeroVideo | null;
    images: HudLightboxImage[];
    onChange: (next: HudLightboxState) => void;
    onClose: () => void;
}

/**
 * Fullscreen portal lightbox for inspecting feature screenshots at full resolution
 * or watching the hero demo video with native scrubber & audio controls.
 */
export function HudMediaLightbox({
    state,
    productName,
    heroVideo,
    images,
    onChange,
    onClose,
}: HudMediaLightboxProps) {
    const [mounted, setMounted] = useState(false);
    const touchStartXRef = useRef<number | null>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    const stepImage = useCallback(
        (delta: -1 | 1) => {
            if (!state || state.kind !== "image" || images.length < 2) return;
            const nextIndex = (state.index + delta + images.length) % images.length;
            onChange({ kind: "image", index: nextIndex });
        },
        [state, images.length, onChange],
    );

    useEffect(() => {
        if (!state) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault();
                e.stopImmediatePropagation();
                onClose();
            } else if (e.key === "ArrowLeft" && state.kind === "image") {
                e.preventDefault();
                e.stopImmediatePropagation();
                stepImage(-1);
            } else if (e.key === "ArrowRight" && state.kind === "image") {
                e.preventDefault();
                e.stopImmediatePropagation();
                stepImage(1);
            }
        };
        window.addEventListener("keydown", onKeyDown, { capture: true });
        return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
    }, [state, onClose, stepImage]);

    if (!mounted) return null;

    const activeImage =
        state?.kind === "image" && images.length > 0
            ? images[Math.min(state.index, images.length - 1)]
            : null;
    const hasMultipleImages = state?.kind === "image" && images.length > 1;
    const activeCaption =
        state?.kind === "video" ? heroVideo?.caption : activeImage?.caption;

    return createPortal(
        <AnimatePresence>
            {state && (
                <motion.div
                    key="hud-media-lightbox"
                    role="dialog"
                    aria-modal="true"
                    aria-label={
                        state.kind === "video"
                            ? `${productName} demo video`
                            : `${productName} gallery preview`
                    }
                    initial={{ opacity: 0, pointerEvents: "none" }}
                    animate={{ opacity: 1, pointerEvents: "auto" }}
                    exit={{ opacity: 0, pointerEvents: "none" }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) onClose();
                    }}
                    className="fixed inset-0 z-[90] flex flex-col bg-obsidian/[0.94] backdrop-blur-md p-4 sm:p-6 md:p-8 safe-area-top safe-area-bottom pointer-events-auto"
                >
                    {/* Top Bar */}
                    <div
                        className="flex items-center justify-between gap-4 max-w-5xl w-full mx-auto pb-3"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-baseline gap-2.5 min-w-0">
                            <span className="font-display text-sm font-semibold text-chalk shrink-0">
                                {productName}
                            </span>
                            {activeImage?.featureName && (
                                <>
                                    <span className="text-chalk-quiet/60 text-xs" aria-hidden="true">
                                        ·
                                    </span>
                                    <span className="text-xs sm:text-sm text-chalk-muted truncate">
                                        {activeImage.featureName}
                                    </span>
                                </>
                            )}
                            {hasMultipleImages && state.kind === "image" && (
                                <span className="ml-1 font-mono text-xs tabular-data text-chalk-quiet shrink-0">
                                    {String(state.index + 1).padStart(2, "0")} /{" "}
                                    {String(images.length).padStart(2, "0")}
                                </span>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close media preview"
                            className="inline-flex items-center justify-center w-10 h-10 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors shrink-0"
                        >
                            <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                    </div>

                    {/* Center Stage */}
                    <div
                        className="relative flex-1 min-h-0 flex items-center justify-center max-w-5xl w-full mx-auto"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) onClose();
                        }}
                        onTouchStart={(e) => {
                            touchStartXRef.current = e.touches[0]?.clientX ?? null;
                        }}
                        onTouchEnd={(e) => {
                            if (touchStartXRef.current === null || !hasMultipleImages) return;
                            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
                            const delta = endX - touchStartXRef.current;
                            touchStartXRef.current = null;
                            if (Math.abs(delta) > 48) {
                                stepImage(delta < 0 ? 1 : -1);
                            }
                        }}
                    >
                        {hasMultipleImages && (
                            <button
                                type="button"
                                onClick={() => stepImage(-1)}
                                aria-label="Previous screenshot"
                                className="hidden sm:inline-flex items-center justify-center w-10 h-10 mr-4 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors shrink-0"
                            >
                                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                            </button>
                        )}

                        <motion.div
                            key={state.kind === "video" ? "lightbox-video" : `lightbox-img-${state.index}`}
                            initial={{ opacity: 0, scale: 0.985 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            className="relative max-w-full max-h-full flex items-center justify-center"
                        >
                            {state.kind === "video" && heroVideo ? (
                                <video
                                    src={heroVideo.url}
                                    poster={heroVideo.poster}
                                    controls
                                    autoPlay
                                    playsInline
                                    className="max-h-[76dvh] max-w-full rounded-[3px] border border-[var(--rm-rule)] bg-obsidian shadow-folio"
                                />
                            ) : activeImage ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={activeImage.url}
                                    alt={
                                        activeImage.alt ||
                                        activeImage.caption ||
                                        `${productName} screenshot ${(state.kind === "image" ? state.index : 0) + 1}`
                                    }
                                    className="max-h-[76dvh] max-w-full object-contain rounded-[3px] border border-[var(--rm-rule)] bg-obsidian shadow-folio"
                                />
                            ) : null}
                        </motion.div>

                        {hasMultipleImages && (
                            <button
                                type="button"
                                onClick={() => stepImage(1)}
                                aria-label="Next screenshot"
                                className="hidden sm:inline-flex items-center justify-center w-10 h-10 ml-4 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors shrink-0"
                            >
                                <ChevronRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    {/* Footer: Mobile Prev/Next + Caption */}
                    <div
                        className="max-w-5xl w-full mx-auto pt-3 flex flex-col items-center gap-2.5 min-h-[2.5rem]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {activeCaption && (
                            <p className="text-xs sm:text-sm text-center text-chalk-muted max-w-2xl leading-relaxed">
                                {activeCaption}
                            </p>
                        )}

                        {hasMultipleImages && (
                            <div className="flex sm:hidden items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => stepImage(-1)}
                                    aria-label="Previous screenshot"
                                    className="inline-flex items-center justify-center w-10 h-10 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted active:bg-basalt"
                                >
                                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => stepImage(1)}
                                    aria-label="Next screenshot"
                                    className="inline-flex items-center justify-center w-10 h-10 rounded-[3px] bg-penumbra border border-[var(--rm-rule)] text-chalk-muted active:bg-basalt"
                                >
                                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                                </button>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body,
    );
}
