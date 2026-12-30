"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence, useDragControls, type PanInfo } from "framer-motion";
import Image from "next/image";
import { X } from "lucide-react";
import { FolioPlate, RedmoonWordmark, LunarStatus } from "@/components/ds";

export default function Navigation() {
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const asteroids = useAppStore((state) => state.asteroids);
    const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);
    const setCompanyModalOpen = useAppStore((state) => state.setCompanyModalOpen);
    const triggerPulse = useAppStore((state) => state.triggerPulse);
    const isOnboardingComplete = useAppStore((state) => state.isOnboardingComplete);

    const [isAllSheetOpen, setAllSheetOpen] = useState(false);
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const sheetDragControls = useDragControls();

    // Clear desktop dock hover pill whenever selection shifts the dock position
    useEffect(() => {
        setHoveredId(null);
    }, [activeAsteroid]);

    // Close the mobile "+K" All Products sheet if an asteroid becomes active
    useEffect(() => {
        if (activeAsteroid && isAllSheetOpen) {
            setAllSheetOpen(false);
        }
    }, [activeAsteroid, isAllSheetOpen]);

    useEffect(() => {
        if (!isAllSheetOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setAllSheetOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isAllSheetOpen]);

    // S1 Two-Row Ephemeris Plate partitioning:
    // - Up to 6 products: balanced 2 rows (5 -> 3 + 2, 6 -> 3 + 3, 4 -> 2 + 2)
    // - More than 6 products: 3 top + 2 bottom + a "+K" tile opening the full sheet
    const hasOverflow = asteroids.length > 6;
    const topCount = hasOverflow ? 3 : Math.ceil(asteroids.length / 2);
    const topRow = asteroids.slice(0, topCount);
    const bottomRow = hasOverflow ? asteroids.slice(3, 5) : asteroids.slice(topCount);
    const overflowCount = hasOverflow ? asteroids.length - 5 : 0;

    const handleAllSheetDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        if (info.offset.y > 68 || info.velocity.y > 380) {
            setAllSheetOpen(false);
        }
    };

    return (
        <AnimatePresence>
            {isOnboardingComplete && (
                <>
                    {/* Quiet architectural top rail */}
                    <motion.header
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed top-0 left-0 right-0 z-40 safe-area-top pointer-events-none"
                    >
                        <div className="mx-auto flex items-center justify-between gap-3 px-4 sm:px-5 md:px-10 py-3.5 md:py-5">
                            {/* Left: Crisp flat vector Redmoon wordmark */}
                            <motion.button
                                type="button"
                                onClick={() => {
                                    setAllSheetOpen(false);
                                    setActiveAsteroid(null);
                                    triggerPulse();
                                }}
                                aria-label="Redmoon: return to orbital overview"
                                layoutId="redmoon-logo"
                                transition={{
                                    duration: 0.7,
                                    ease: [0.16, 1, 0.3, 1],
                                    layout: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
                                }}
                                className="pointer-events-auto group inline-flex items-center py-1 rounded-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-ink shrink-0"
                            >
                                <RedmoonWordmark className="h-5 sm:h-7 md:h-8 w-auto transition-opacity duration-200 group-hover:opacity-85" />
                            </motion.button>

                            {/* Right: Clean editorial links + About Redmoon trigger */}
                            <nav
                                aria-label="Orbital navigation"
                                className="pointer-events-auto flex items-center gap-3 md:gap-5 shrink-0"
                            >
                                <a
                                    href="/?view=text"
                                    className="hidden sm:inline-flex items-center text-xs font-medium text-chalk-muted hover:text-chalk transition-colors duration-200 py-2 px-1"
                                >
                                    Read as text
                                </a>

                                <button
                                    type="button"
                                    onClick={() => setCompanyModalOpen(true)}
                                    className="rm-cta rm-cta-secondary px-3.5 sm:px-4 py-2 text-xs touch-target sm:min-h-0 sm:min-w-0"
                                >
                                    <span className="rm-cta-curtain" aria-hidden="true" />
                                    <span className="rm-cta-content">About</span>
                                </button>
                            </nav>
                        </div>
                    </motion.header>

                    {/* DESKTOP Floating Bottom Orbital Index Dock
                        - Overview: centered across the full viewport
                        - Focused: shifts cleanly into the open left stage beneath the framed
                          asteroid (u = 0.34), guaranteeing zero overlap with the right HUD */}
                    <AnimatePresence>
                        {asteroids.length > 0 && (
                            <motion.nav
                                key="desktop-orbital-dock"
                                aria-label="Orbiting products"
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 14 }}
                                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                className={`hidden md:flex fixed left-5 bottom-6 z-40 flex-col items-center gap-2.5 safe-area-bottom pointer-events-none transition-[right] duration-300 ease-eclipse ${
                                    activeAsteroid
                                        ? "md:right-[456px] xl:right-[492px]"
                                        : "right-5"
                                }`}
                            >
                                {!activeAsteroid && (
                                    <p className="text-xs text-chalk-quiet">
                                        Drag to orbit, or select a product below
                                    </p>
                                )}

                                <div className="pointer-events-auto p-[1px] bg-[var(--rm-rule-strong)] rm-chamfer-sm shadow-folio max-w-full">
                                    <div
                                        onMouseLeave={() => setHoveredId(null)}
                                        className="bg-obsidian rm-chamfer-sm-inner px-1.5 py-1.5 flex items-center gap-1"
                                    >
                                        {asteroids.map((item) => {
                                            const selected = activeAsteroid === item.id;
                                            const isHovered = hoveredId === item.id && !selected;
                                            return (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => setActiveAsteroid(selected ? null : item.id)}
                                                    onMouseEnter={() => setHoveredId(item.id)}
                                                    aria-current={selected ? "true" : undefined}
                                                    className={`relative group inline-flex items-center gap-2 px-3 py-1.5 rounded-[3px] text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-ink ${
                                                        selected
                                                            ? "text-obsidian"
                                                            : "text-chalk-muted hover:text-chalk focus-visible:bg-basalt"
                                                    }`}
                                                >
                                                    {isHovered && (
                                                        <motion.span
                                                            layoutId="orbital-dock-hover"
                                                            initial={{ opacity: 0 }}
                                                            animate={{ opacity: 1 }}
                                                            className="absolute inset-0 rounded-[3px] bg-basalt ring-1 ring-inset ring-[var(--rm-rule-strong)]"
                                                            transition={{
                                                                layout: { type: "spring", stiffness: 520, damping: 38 },
                                                                opacity: { duration: 0.14 },
                                                            }}
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                    {selected && (
                                                        <motion.span
                                                            layoutId="orbital-dock-active"
                                                            className="absolute inset-0 rounded-[3px] bg-chalk"
                                                            transition={{ type: "spring", stiffness: 460, damping: 36 }}
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                    <span
                                                        className={`relative z-10 font-display font-semibold tracking-[-0.01em] transition-colors duration-150 ${
                                                            selected
                                                                ? "text-obsidian"
                                                                : activeAsteroid
                                                                    ? "text-chalk-muted group-hover:text-chalk"
                                                                    : "text-chalk/85 group-hover:text-white"
                                                        }`}
                                                    >
                                                        {item.name}
                                                    </span>
                                                    {!activeAsteroid && (
                                                        <span className="relative z-10 inline-flex">
                                                            <LunarStatus
                                                                status={item.status}
                                                                className="opacity-75 group-hover:opacity-100 transition-opacity duration-150"
                                                            />
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </motion.nav>
                        )}
                    </AnimatePresence>

                    {/* MOBILE S1 Two-Row Chamfered Ephemeris Plate
                        Zero horizontal scroll, >=44px touch targets, 45° product-hue corner ticks,
                        and automatic "+K" overflow tile when more than 6 products exist. */}
                    <AnimatePresence>
                        {asteroids.length > 0 && !activeAsteroid && !isAllSheetOpen && (
                            <motion.nav
                                key="mobile-s1-ephemeris"
                                aria-label="Orbiting products"
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 16 }}
                                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                                className="md:hidden fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 pointer-events-none"
                            >
                                <div className="pointer-events-auto p-[1px] bg-[var(--rm-rule-strong)] rm-chamfer-sm shadow-folio">
                                    <div className="bg-[#121010]/[0.96] rm-chamfer-sm-inner overflow-hidden">
                                        {/* Top Row */}
                                        <div
                                            className="grid gap-[1px] bg-[var(--rm-rule)]"
                                            style={{
                                                gridTemplateColumns: `repeat(${topRow.length}, minmax(0, 1fr))`,
                                            }}
                                        >
                                            {topRow.map((item, idx) => {
                                                const isOuterChamferCorner = idx === topRow.length - 1;
                                                return (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => setActiveAsteroid(item.id)}
                                                    className="relative min-h-[48px] bg-[#121010] active:bg-basalt px-2.5 py-2 text-left flex flex-col justify-between transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-vermilion-ink"
                                                >
                                                    <span
                                                        aria-hidden="true"
                                                        className={`absolute top-0 right-0 pointer-events-none opacity-80 ${
                                                            isOuterChamferCorner ? "w-[14px] h-[14px]" : "w-[9px] h-[9px]"
                                                        }`}
                                                        style={{
                                                            background: `linear-gradient(225deg, ${item.visualAsset.color} 0%, ${item.visualAsset.color} 52%, transparent 52%)`,
                                                        }}
                                                    />
                                                    <span className="font-mono text-[9.5px] leading-none tabular-data text-chalk-quiet">
                                                        {String(idx + 1).padStart(2, "0")}
                                                    </span>
                                                    <span className="mt-1.5 font-display text-[12px] font-semibold tracking-[-0.01em] text-chalk truncate w-full">
                                                        {item.name}
                                                    </span>
                                                </button>
                                                );
                                            })}
                                        </div>

                                        {/* Bottom Row */}
                                        {(bottomRow.length > 0 || hasOverflow) && (
                                            <div
                                                className="grid gap-[1px] bg-[var(--rm-rule)] border-t border-[var(--rm-rule)]"
                                                style={{
                                                    gridTemplateColumns: `repeat(${bottomRow.length + (hasOverflow ? 1 : 0)}, minmax(0, 1fr))`,
                                                }}
                                            >
                                                {bottomRow.map((item, idx) => {
                                                    const ordinal = topRow.length + idx + 1;
                                                    return (
                                                        <button
                                                            key={item.id}
                                                            type="button"
                                                            onClick={() => setActiveAsteroid(item.id)}
                                                            className="relative min-h-[48px] bg-[#121010] active:bg-basalt px-2.5 py-2 text-left flex flex-col justify-between transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-vermilion-ink"
                                                        >
                                                            <span
                                                                aria-hidden="true"
                                                                className="absolute top-0 right-0 w-[9px] h-[9px] pointer-events-none opacity-80"
                                                                style={{
                                                                    background: `linear-gradient(225deg, ${item.visualAsset.color} 0%, ${item.visualAsset.color} 52%, transparent 52%)`,
                                                                }}
                                                            />
                                                            <span className="font-mono text-[9.5px] leading-none tabular-data text-chalk-quiet">
                                                                {String(ordinal).padStart(2, "0")}
                                                            </span>
                                                            <span className="mt-1.5 font-display text-[12px] font-semibold tracking-[-0.01em] text-chalk truncate w-full">
                                                                {item.name}
                                                            </span>
                                                        </button>
                                                    );
                                                })}

                                                {hasOverflow && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setAllSheetOpen(true)}
                                                        aria-label={`View all ${asteroids.length} products`}
                                                        className="relative min-h-[48px] bg-penumbra active:bg-basalt px-2.5 py-2 text-left flex flex-col justify-between transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-vermilion-ink"
                                                    >
                                                        <span
                                                            aria-hidden="true"
                                                            className="absolute top-0 right-0 w-[9px] h-[9px] pointer-events-none"
                                                            style={{
                                                                background:
                                                                    "linear-gradient(225deg, var(--rm-vermilion) 0%, var(--rm-vermilion) 52%, transparent 52%)",
                                                            }}
                                                        />
                                                        <span className="font-mono text-[10px] leading-none tabular-data text-vermilion-ink font-medium">
                                                            +{overflowCount}
                                                        </span>
                                                        <span className="mt-1.5 font-display text-[12px] font-semibold tracking-[-0.01em] text-chalk truncate w-full">
                                                            All {asteroids.length}
                                                        </span>
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.nav>
                        )}
                    </AnimatePresence>

                    {/* MOBILE "+K" Floating All-Products Sheet (triggered when > 6 products) */}
                    <AnimatePresence>
                        {isAllSheetOpen && !activeAsteroid && (
                            <>
                                <motion.div
                                    key="mobile-all-products-scrim"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    onClick={() => setAllSheetOpen(false)}
                                    className="md:hidden fixed inset-0 z-40 bg-obsidian/65"
                                    aria-hidden="true"
                                />

                                <motion.div
                                    key="mobile-all-products-sheet"
                                    role="dialog"
                                    aria-modal="true"
                                    aria-label="All orbiting products"
                                    initial={{ opacity: 0, y: 28 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 24 }}
                                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                                    drag="y"
                                    dragControls={sheetDragControls}
                                    dragListener={false}
                                    dragConstraints={{ top: 0, bottom: 0 }}
                                    dragElastic={{ top: 0.05, bottom: 0.5 }}
                                    onDragEnd={handleAllSheetDragEnd}
                                    className="md:hidden fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50"
                                >
                                    <FolioPlate
                                        chamfer="md"
                                        surface="scrim"
                                        className="shadow-folio"
                                        innerClassName="flex flex-col max-h-[68dvh]"
                                    >
                                        {/* Drag handle + pure header with X strictly top-right */}
                                        <div
                                            onPointerDown={(e) => sheetDragControls.start(e)}
                                            className="touch-none select-none px-4 pt-2.5 pb-3 border-b border-[var(--rm-rule)]"
                                        >
                                            <div className="flex justify-center mb-2">
                                                <span
                                                    className="w-9 h-[3px] rounded-full bg-[var(--rm-rule-strong)]"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="flex items-baseline gap-2.5 min-w-0">
                                                    <h2 className="font-display text-base font-semibold text-chalk truncate">
                                                        All products
                                                    </h2>
                                                    <span className="font-mono text-xs tabular-data text-chalk-quiet">
                                                        {String(asteroids.length).padStart(2, "0")}
                                                    </span>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => setAllSheetOpen(false)}
                                                    onPointerDown={(e) => e.stopPropagation()}
                                                    aria-label="Close all products list"
                                                    className="inline-flex items-center justify-center w-11 h-11 -mr-1.5 -my-1.5 rounded-[3px] text-chalk-muted hover:text-chalk active:bg-penumbra transition-colors shrink-0"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Scrollable list of all orbiting products */}
                                        <ul className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-[var(--rm-rule-subtle)] px-2 py-1.5">
                                            {asteroids.map((item, idx) => (
                                                <li key={item.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setAllSheetOpen(false);
                                                            setActiveAsteroid(item.id);
                                                        }}
                                                        className="w-full min-h-[52px] px-2.5 py-2.5 flex items-center gap-3 text-left rounded-[3px] active:bg-penumbra transition-colors"
                                                    >
                                                        <span className="font-mono text-[11px] tabular-data text-chalk-quiet w-5 shrink-0">
                                                            {String(idx + 1).padStart(2, "0")}
                                                        </span>
                                                        <Image
                                                            src={item.visualAsset.logo}
                                                            alt=""
                                                            width={22}
                                                            height={22}
                                                            className="w-[22px] h-[22px] object-contain shrink-0"
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <p className="font-display text-sm font-semibold text-chalk truncate">
                                                                {item.name}
                                                            </p>
                                                            <p className="text-xs text-chalk-muted truncate">
                                                                {item.tagline}
                                                            </p>
                                                        </div>
                                                        <LunarStatus status={item.status} className="shrink-0" />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </FolioPlate>
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>
                </>
            )}
        </AnimatePresence>
    );
}
