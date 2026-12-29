"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { BrandWordmark, Button, ButtonLink, ArrowRightIcon } from "@/components/ds";

type OnboardingPhase = "reveal" | "ready" | "transitioning" | "complete";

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
  const [phase, setPhase] = useState<OnboardingPhase>("reveal");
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
    }, 680);
  }, [setOnboardingComplete]);

  // Auto-dismiss when an asteroid is selected programmatically or early
  useEffect(() => {
    if (activeAsteroid && phase !== "complete" && phase !== "transitioning") {
      handleComplete();
    }
  }, [activeAsteroid, phase, handleComplete]);

  // Short, crisp arrival beat into interactive ready state
  useEffect(() => {
    if (phase !== "reveal") return;
    const timer = setTimeout(() => setPhase("ready"), 520);
    return () => clearTimeout(timer);
  }, [phase]);

  if (!shouldShow) return null;

  const isLeaving = phase === "transitioning";

  return (
    <AnimatePresence>
      {phase !== "complete" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isLeaving ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-rm-canvas px-6"
        >
          {/* Quiet top-right skip affordance */}
          <div className="safe-area-top fixed right-6 top-6">
            <button
              type="button"
              onClick={handleComplete}
              className="text-xs font-medium text-rm-ink-muted transition-colors hover:text-rm-ink"
            >
              Skip
            </button>
          </div>

          <div className="mx-auto flex w-full max-w-xl flex-col items-center text-center">
            {/* Shared-element wordmark handoff into Navigation */}
            <motion.div
              layoutId="redmoon-logo"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: isLeaving ? 0 : 1, y: 0 }}
              transition={{
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
                layout: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
              }}
              className="mb-10"
            >
              <BrandWordmark className="h-10 w-auto sm:h-12 md:h-14" />
            </motion.div>

            {/* Primary invitation (h2 strictly preserved so SemanticLanding owns the page's single h1) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{
                opacity: phase === "ready" ? 1 : 0,
                y: phase === "ready" ? 0 : 12,
              }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-rm-ink sm:text-3xl md:text-4xl">
                Software for people and agents
              </h2>

              <p className="mt-4 max-w-[44ch] text-sm leading-relaxed text-rm-ink-secondary sm:text-base">
                Explore Redmoon&apos;s products in orbit around the studio, or browse the full catalog as text.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <Button variant="primary" size="lg" onClick={handleComplete}>
                  <span>Enter orbital view</span>
                  <ArrowRightIcon size={16} />
                </Button>

                <ButtonLink href="/?view=text" variant="secondary" size="lg">
                  Read as text
                </ButtonLink>
              </div>

              <p className="mt-8 text-xs text-rm-ink-muted">
                <span className="hidden sm:inline">Select any orbiting product to inspect it.</span>
                <span className="sm:hidden">Tap any orbiting product to inspect it.</span>
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
