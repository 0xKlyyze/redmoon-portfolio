"use client";

import { useState, useEffect, useCallback } from "react";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import { RedmoonWordmark } from "@/components/ds/BrandMark";
import { ActionButton, ActionLink } from "@/components/ds/ActionButton";
import { ORG } from "@/lib/seo/entities";

type OnboardingPhase = "intro" | "ready" | "transitioning" | "complete";

const ONBOARDING_COMPLETE_KEY = "redmoon-onboarding-complete";
const EASE_SYZYGY: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
  const [phase, setPhase] = useState<OnboardingPhase>("intro");
  const [shouldShow, setShouldShow] = useState(true);

  const activeAsteroid = useAppStore((state) => state.activeAsteroid);
  const setOnboardingComplete = useAppStore((state) => state.setOnboardingComplete);

  useEffect(() => {
    if (hasCompletedOnboarding()) {
      setPhase("complete");
      setShouldShow(false);
      setOnboardingComplete(true);
    }
  }, [setOnboardingComplete]);

  const handleComplete = useCallback(() => {
    markOnboardingComplete();
    setPhase("transitioning");

    setTimeout(() => {
      setOnboardingComplete(true);
    }, 80);

    setTimeout(() => {
      setPhase("complete");
      setShouldShow(false);
    }, 780);
  }, [setOnboardingComplete]);

  useEffect(() => {
    if (activeAsteroid && phase !== "complete" && phase !== "transitioning") {
      handleComplete();
    }
  }, [activeAsteroid, phase, handleComplete]);

  useEffect(() => {
    if (phase !== "intro") return;
    const timer = setTimeout(() => setPhase("ready"), 450);
    return () => clearTimeout(timer);
  }, [phase]);

  if (!shouldShow) return null;

  return (
    <AnimatePresence>
      {phase !== "complete" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === "transitioning" ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: EASE_SYZYGY }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-rm-void"
        >
          {/* Architectural Meridian Grid — restrained celestial compass geometry */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[var(--rm-rule-subtle)]" />
            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[var(--rm-rule-subtle)]" />
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: phase === "transitioning" ? 0 : 1, scale: 1 }}
              transition={{ duration: 1.1, ease: EASE_SYZYGY }}
              className="absolute left-1/2 top-1/2 h-[min(74vw,540px)] w-[min(74vw,540px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--rm-rule-subtle)]"
            />
          </div>

          {/* Top Edge Register */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === "ready" ? 1 : 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8 safe-area-top"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-rm-ink-muted">
              Tokyo · Tallinn
            </span>
            <button
              type="button"
              onClick={handleComplete}
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-rm-ink-muted transition-colors hover:text-rm-ink"
            >
              Skip intro
            </button>
          </motion.div>

          {/* Center Monograph Cover */}
          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6 text-center">
            {/* Shared-element wordmark handoff into Navigation */}
            <motion.div
              layoutId="redmoon-logo"
              initial={{ opacity: 0, y: 12 }}
              animate={{
                opacity: phase === "transitioning" ? 0 : 1,
                y: 0,
              }}
              transition={{
                duration: 0.7,
                ease: EASE_SYZYGY,
                layout: { duration: 0.75, ease: EASE_SYZYGY },
              }}
              className="mb-10"
            >
              <RedmoonWordmark className="h-11 w-auto sm:h-14 md:h-16" />
            </motion.div>

            {/* Editorial Headline (h2 — SemanticLanding holds / h1) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{
                opacity: phase === "ready" ? 1 : 0,
                y: phase === "ready" ? 0 : 16,
              }}
              transition={{ duration: 0.65, ease: EASE_SYZYGY }}
              className="flex flex-col items-center"
            >
              <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-rm-ink sm:text-5xl md:text-[3.5rem]">
                Designing software for{" "}
                <span className="block sm:inline">
                  <span className="font-editorial font-normal italic text-rm-vermilion">
                    people
                  </span>{" "}
                  <span className="font-editorial font-normal italic text-rm-ink">
                    &amp; agents
                  </span>
                </span>
              </h2>

              <p className="mt-6 max-w-md text-sm leading-relaxed text-rm-ink-secondary sm:text-[15px]">
                An independent software studio building products where intelligence
                lives inside the interface. Explore our orbiting catalog in three dimensions.
              </p>

              {/* High-contrast tactile CTA group */}
              <div className="mt-10 flex flex-col items-center gap-5 sm:flex-row sm:gap-7">
                <ActionButton
                  variant="primary"
                  size="lg"
                  onClick={handleComplete}
                >
                  Enter Observatory
                </ActionButton>

                <ActionLink
                  href="/?view=text"
                  variant="link"
                  size="md"
                  className="text-rm-ink-secondary hover:text-rm-ink"
                >
                  Read text edition
                </ActionLink>
              </div>
            </motion.div>
          </div>

          {/* Bottom Edge Colophon */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === "ready" ? 1 : 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="relative z-10 flex flex-col items-center justify-between gap-2 px-6 pb-6 text-center sm:flex-row sm:px-10 sm:pb-8 sm:text-left safe-area-bottom"
          >
            <span className="font-mono text-[11px] tracking-[0.12em] text-rm-ink-muted">
              {ORG.legalName}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-rm-ink-muted">
              <span className="hidden sm:inline">Click any orbiting body to inspect</span>
              <span className="sm:hidden">Tap any orbiting body to inspect</span>
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
