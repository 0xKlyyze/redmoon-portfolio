"use client";

import { useState, useEffect, useCallback } from "react";
import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ActionButton, ActionLink, BrandWordmark } from "@/components/ds";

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
    if (phase === "transitioning" || phase === "complete") return;
    markOnboardingComplete();
    setPhase("transitioning");

    // Trigger Navigation mount for smooth layoutId brand handoff
    setTimeout(() => {
      setOnboardingComplete(true);
    }, 80);

    setTimeout(() => {
      setPhase("complete");
      setShouldShow(false);
    }, 700);
  }, [phase, setOnboardingComplete]);

  // Auto-dismiss if an asteroid becomes active
  useEffect(() => {
    if (activeAsteroid && phase !== "complete" && phase !== "transitioning") {
      handleComplete();
    }
  }, [activeAsteroid, phase, handleComplete]);

  // Brief, authoritative arrival into ready state
  useEffect(() => {
    if (phase !== "reveal") return;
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
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-void px-6"
        >
          <div className="w-full max-w-xl text-center">
            {/* Brand Wordmark with shared layoutId handoff to Navigation */}
            <motion.div
              layoutId="redmoon-logo"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: phase === "transitioning" ? 0 : 1, y: 0 }}
              transition={{
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
                layout: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
              }}
              className="flex justify-center"
            >
              <BrandWordmark className="h-9 sm:h-11 md:h-12 w-auto" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{
                opacity: phase === "ready" ? 1 : 0,
                y: phase === "ready" ? 0 : 10,
              }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10"
            >
              {/* Keep as h2: SemanticLanding holds the page's sole h1 */}
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-[-0.03em] leading-[1.12] text-white">
                Designing software for people and agents.
              </h2>

              <p className="mt-4 mx-auto max-w-md text-sm sm:text-base leading-relaxed text-ink-secondary">
                Inspect each product orbiting Redmoon in 3D, or read the studio index in plain text.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
                <ActionButton
                  variant="primary"
                  size="lg"
                  onClick={handleComplete}
                  iconRight={<ArrowRight className="w-4 h-4" />}
                  className="w-full sm:w-auto"
                >
                  Enter 3D studio
                </ActionButton>

                <ActionLink
                  href="/?view=text"
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Read as text
                </ActionLink>
              </div>

              <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                <span className="hidden sm:inline">Select any orbiting body to inspect</span>
                <span className="sm:hidden">Tap any orbiting body to inspect</span>
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
