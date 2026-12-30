"use client";

import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import { RedmoonWordmark, LunarStatus } from "@/components/ds";

export default function Navigation() {
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const asteroids = useAppStore((state) => state.asteroids);
    const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);
    const setCompanyModalOpen = useAppStore((state) => state.setCompanyModalOpen);
    const triggerPulse = useAppStore((state) => state.triggerPulse);
    const isOnboardingComplete = useAppStore((state) => state.isOnboardingComplete);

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
                        className="fixed top-0 left-0 right-0 z-50 safe-area-top pointer-events-none"
                    >
                        <div className="mx-auto flex items-center justify-between px-5 md:px-10 py-4 md:py-5">
                            {/* Left: Crisp flat vector Redmoon wordmark */}
                            <motion.button
                                type="button"
                                onClick={() => {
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
                                className="pointer-events-auto group inline-flex items-center py-1 rounded-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion-ink"
                            >
                                <RedmoonWordmark className="h-6 sm:h-7 md:h-8 w-auto transition-opacity duration-200 group-hover:opacity-85" />
                            </motion.button>

                            {/* Right: Clean editorial links + Studio dossier trigger */}
                            <nav
                                aria-label="Orbital navigation"
                                className="pointer-events-auto flex items-center gap-3 md:gap-5"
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
                                    className="rm-cta rm-cta-secondary px-4 py-2 text-xs touch-target sm:min-h-0 sm:min-w-0"
                                >
                                    <span className="rm-cta-curtain" aria-hidden="true" />
                                    <span className="rm-cta-content">Studio</span>
                                </button>
                            </nav>
                        </div>
                    </motion.header>

                    {/* Floating Bottom Orbital Index Dock
                        - Overview: centered across the full viewport
                        - Focused (desktop): shifts cleanly into the open left stage beneath the
                          framed asteroid (`u = 0.34`), guaranteeing zero overlap with the right HUD
                        - Focused (mobile): hidden so the mobile bottom sheet stays unobstructed */}
                    <AnimatePresence>
                        {asteroids.length > 0 && (
                            <motion.nav
                                aria-label="Orbiting products"
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 14 }}
                                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                className={`fixed left-5 bottom-5 md:bottom-6 z-40 flex-col items-center gap-2.5 safe-area-bottom pointer-events-none transition-[right] duration-300 ease-eclipse ${
                                    activeAsteroid
                                        ? "hidden md:flex md:right-[456px] xl:right-[492px]"
                                        : "flex right-5"
                                }`}
                            >
                                {!activeAsteroid && (
                                    <p className="hidden md:block text-xs text-chalk-quiet">
                                        Drag to orbit, or select a product below
                                    </p>
                                )}

                                <div className="pointer-events-auto p-[1px] bg-[var(--rm-rule-strong)] rm-chamfer-sm max-w-full">
                                    <div className="bg-[#0F0D0D]/90 backdrop-blur-glass-heavy rm-chamfer-sm-inner px-1.5 py-1.5 flex items-center gap-1 overflow-x-auto hide-scrollbar-mobile">
                                        {asteroids.map((item) => {
                                            const selected = activeAsteroid === item.id;
                                            return (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => setActiveAsteroid(selected ? null : item.id)}
                                                    aria-current={selected ? "true" : undefined}
                                                    className={`relative group inline-flex items-center gap-2 px-3 py-1.5 rounded-[3px] text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 ${
                                                        selected
                                                            ? "text-obsidian"
                                                            : "text-chalk-muted hover:text-chalk hover:bg-penumbra"
                                                    }`}
                                                >
                                                    {selected && (
                                                        <motion.span
                                                            layoutId="orbital-dock-active"
                                                            className="absolute inset-0 rounded-[3px] bg-chalk"
                                                            transition={{ type: "spring", stiffness: 460, damping: 36 }}
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                    <span
                                                        className={`relative z-10 font-display font-semibold tracking-[-0.01em] ${
                                                            selected ? "text-obsidian" : "text-chalk group-hover:text-white"
                                                        }`}
                                                    >
                                                        {item.name}
                                                    </span>
                                                    {!activeAsteroid && (
                                                        <span className="relative z-10 hidden sm:inline-flex">
                                                            <LunarStatus status={item.status} className="opacity-85" />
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
                </>
            )}
        </AnimatePresence>
    );
}
