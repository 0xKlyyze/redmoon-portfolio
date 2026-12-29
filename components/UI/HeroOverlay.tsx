"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import {
  BrandWordmark,
  Button,
  InlineLink,
  TRANSITION_LAYOUT,
  TRANSITION_PANEL,
  TRANSITION_VEIL,
} from "@/components/ds";
import { ORG } from "@/lib/seo/entities";

const ONBOARDING_COMPLETE_KEY = "redmoon-onboarding-complete";

function hasCompletedOnboarding(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(ONBOARDING_COMPLETE_KEY) === "true";
  } catch {
    return false;
  }
}

function markOnboardingComplete(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ONBOARDING_COMPLETE_KEY, "true");
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

/**
 * O1 · Live-Scene Veil onboarding.
 * The real 3D Redmoon scene is visible immediately through a calm smoked veil —
 * zero artificial timers, zero fake 2D rings or particles, zero typewriter.
 */
export default function HeroOverlay() {
  const [visible, setVisible] = useState(false);

  const activeAsteroid = useAppStore((state) => state.activeAsteroid);
  const setOnboardingComplete = useAppStore((state) => state.setOnboardingComplete);
  const triggerPulse = useAppStore((state) => state.triggerPulse);

  useEffect(() => {
    if (hasCompletedOnboarding()) {
      setOnboardingComplete(true);
      setVisible(false);
    } else {
      setVisible(true);
    }
  }, [setOnboardingComplete]);

  const handleEnter = useCallback(() => {
    markOnboardingComplete();
    setVisible(false);
    setOnboardingComplete(true);
    triggerPulse();
  }, [setOnboardingComplete, triggerPulse]);

  // Clicking an asteroid or pressing Enter/Escape dismisses cleanly.
  useEffect(() => {
    if (activeAsteroid && visible) {
      handleEnter();
    }
  }, [activeAsteroid, visible, handleEnter]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === "Escape") {
        handleEnter();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, handleEnter]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, pointerEvents: "auto" }}
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={TRANSITION_VEIL}
          onClick={handleEnter}
          className="fixed inset-0 z-50 flex flex-col justify-end safe-area-bottom"
          style={{
            background:
              "linear-gradient(180deg, rgba(11,11,13,0.46) 0%, rgba(11,11,13,0.24) 44%, rgba(11,11,13,0.88) 100%)",
            backdropFilter: "blur(3px)",
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={TRANSITION_PANEL}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl px-6 pb-10 sm:px-10 sm:pb-14 md:px-14 md:pb-16"
          >
            <motion.div
              layoutId="redmoon-wordmark"
              transition={{ layout: TRANSITION_LAYOUT }}
              className="mb-4 inline-flex"
            >
              <BrandWordmark className="h-12 sm:h-14" priority />
            </motion.div>

            <h2 className="font-display text-2xl sm:text-3xl md:text-[2.25rem] font-medium tracking-[-0.025em] leading-[1.15] text-ink max-w-lg">
              {ORG.tagline}.
            </h2>

            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-ink-secondary max-w-md">
              Independent software studio behind Yomimaru, Yomitabi, and Tangence.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-6">
              <Button
                variant="primary"
                size="lg"
                arrow="right"
                onClick={handleEnter}
              >
                Enter orbital map
              </Button>

              <InlineLink href="/?view=text" tone="muted" className="text-[13px]">
                Read as text
              </InlineLink>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
