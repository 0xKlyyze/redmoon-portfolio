"use client";

import { useState, useEffect, useCallback } from "react";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import { ActionButton, RedmoonWordmark } from "@/components/ds";
import { ORG } from "@/lib/seo/entities";

type OnboardingPhase = "entrance" | "ready" | "transitioning" | "complete";

const ONBOARDING_COMPLETE_KEY = "redmoon-onboarding-complete";

const hasCompletedOnboarding = (): boolean => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(ONBOARDING_COMPLETE_KEY) === "true";
};

const markOnboardingComplete = (): void => {
    if (typeof window !== "undefined") {
        localStorage.setItem(ONBOARDING_COMPLETE_KEY, "true");
    }
};

export default function HeroOverlay() {
    const [phase, setPhase] = useState<OnboardingPhase>("entrance");
    const [shouldShow, setShouldShow] = useState(true);

    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const setOnboardingComplete = useAppStore((state) => state.setOnboardingComplete);

    // Respect prior completion immediately
    useEffect(() => {
        if (hasCompletedOnboarding()) {
            setPhase("complete");
            setShouldShow(false);
            setOnboardingComplete(true);
        }
    }, [setOnboardingComplete]);

    // Brief, decisive entrance (450ms) before full controls settle — never delays the visitor
    useEffect(() => {
        if (phase !== "entrance") return;
        const timer = setTimeout(() => setPhase("ready"), 450);
        return () => clearTimeout(timer);
    }, [phase]);

    const handleComplete = useCallback(() => {
        if (phase === "transitioning" || phase === "complete") return;
        markOnboardingComplete();
        setPhase("transitioning");

        setTimeout(() => {
            setOnboardingComplete(true);
        }, 80);

        setTimeout(() => {
            setPhase("complete");
            setShouldShow(false);
        }, 620);
    }, [phase, setOnboardingComplete]);

    // Auto-dismiss if an asteroid becomes active
    useEffect(() => {
        if (activeAsteroid && phase !== "complete" && phase !== "transitioning") {
            handleComplete();
        }
    }, [activeAsteroid, phase, handleComplete]);

    // Keyboard shortcut: Enter or Escape enters the orbital scene
    useEffect(() => {
        if (!shouldShow || phase === "transitioning" || phase === "complete") return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") handleComplete();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [shouldShow, phase, handleComplete]);

    if (!shouldShow) return null;

    return (
        <AnimatePresence>
            {phase !== "complete" && (
                <motion.div
                    key="hero-overlay"
                    initial={{ opacity: 1, pointerEvents: "auto" }}
                    animate={{
                        opacity: phase === "transitioning" ? 0 : 1,
                        pointerEvents: phase === "transitioning" ? "none" : "auto",
                    }}
                    exit={{ opacity: 0, pointerEvents: "none" }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 overflow-hidden"
                    style={{
                        background:
                            "radial-gradient(ellipse 68% 66% at 50% 50%, rgba(11, 10, 10, 0.84) 0%, rgba(11, 10, 10, 0.52) 55%, rgba(11, 10, 10, 0.72) 100%)",
                    }}
                >
                    {/* Subtle architectural meridian crosshair behind the central plate */}
                    <div
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                        aria-hidden="true"
                    >
                        <div className="h-[72vh] w-px bg-gradient-to-b from-transparent via-[var(--rm-rule-subtle)] to-transparent" />
                        <div className="absolute w-[min(78vw,780px)] h-px bg-gradient-to-r from-transparent via-[var(--rm-rule-subtle)] to-transparent" />
                    </div>

                    <div className="relative z-10 w-full max-w-xl text-center flex flex-col items-center">
                        {/* Shared-element logo handoff into Navigation */}
                        <motion.div
                            layoutId="redmoon-logo"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{
                                opacity: phase === "transitioning" ? 0 : 1,
                                y: 0,
                            }}
                            transition={{
                                duration: 0.6,
                                ease: [0.16, 1, 0.3, 1],
                                layout: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
                            }}
                            className="mb-8"
                        >
                            <RedmoonWordmark
                                className="h-12 sm:h-14 md:h-16 w-auto mx-auto"
                                label="Redmoon"
                            />
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 14 }}
                            animate={{
                                opacity: phase === "ready" ? 1 : 0,
                                y: phase === "ready" ? 0 : 10,
                            }}
                            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                            className="flex flex-col items-center"
                        >
                            {/* Kept strictly as <h2> so "/" preserves exact 1 <h1> in SemanticLanding */}
                            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold tracking-[-0.025em] text-chalk leading-[1.14] max-w-lg">
                                {ORG.tagline}
                            </h2>

                            <p className="mt-4 max-w-md text-sm sm:text-base leading-relaxed text-chalk-muted">
                                An independent studio building Yomimaru, Yomitabi, Tangence, and experimental
                                instruments where AI works inside the interface.
                            </p>

                            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
                                <ActionButton
                                    variant="primary"
                                    size="lg"
                                    trailingArrow
                                    onClick={handleComplete}
                                >
                                    Enter the orbit
                                </ActionButton>

                                <a
                                    href="/?view=text"
                                    className="rm-cta rm-cta-secondary px-5 py-3.5 text-sm md:text-[15px]"
                                >
                                    <span className="rm-cta-curtain" aria-hidden="true" />
                                    <span className="rm-cta-content">Read as text</span>
                                </a>
                            </div>

                            <p className="mt-8 text-xs text-chalk-quiet">
                                <span className="hidden sm:inline">
                                    Select any orbiting product or drag to look around
                                </span>
                                <span className="sm:hidden">
                                    Tap any orbiting product to inspect it
                                </span>
                            </p>
                        </motion.div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
