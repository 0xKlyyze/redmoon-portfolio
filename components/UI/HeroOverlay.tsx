"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Button, ButtonLink, Kbd, RedmoonWordmark } from "@/components/ds";

type OnboardingPhase = "reveal" | "invitation" | "transitioning" | "complete";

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

  const handleComplete = useCallback(() => {
    markOnboardingComplete();
    setPhase("transitioning");

    setTimeout(() => {
      setOnboardingComplete(true);
    }, 80);

    setTimeout(() => {
      setPhase("complete");
      setShouldShow(false);
    }, 820);
  }, [setOnboardingComplete]);

  // Skip immediately for returning visitors
  useEffect(() => {
    if (hasCompletedOnboarding()) {
      setPhase("complete");
      setShouldShow(false);
      setOnboardingComplete(true);
    }
  }, [setOnboardingComplete]);

  // Auto-dismiss if an asteroid becomes active
  useEffect(() => {
    if (activeAsteroid && phase !== "complete" && phase !== "transitioning") {
      handleComplete();
    }
  }, [activeAsteroid, phase, handleComplete]);

  // Crisp, fast two-beat reveal -> invitation
  useEffect(() => {
    if (phase !== "reveal") return;
    const timer = setTimeout(() => setPhase("invitation"), 560);
    return () => clearTimeout(timer);
  }, [phase]);

  // Keyboard-native entry with Enter / Space
  useEffect(() => {
    if (!shouldShow || phase !== "invitation") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "A" || tag === "BUTTON" || tag === "INPUT" || tag === "TEXTAREA") return;
        e.preventDefault();
        handleComplete();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shouldShow, phase, handleComplete]);

  if (!shouldShow) return null;

  return (
    <AnimatePresence>
      {phase !== "complete" && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: phase === "transitioning" ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-ground px-6"
        >
          {/* Quiet architectural lunar arc hairline watermark — no glow, no blur */}
          <svg
            viewBox="0 0 800 800"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[min(92vw,760px)] w-[min(92vw,760px)] -translate-x-1/2 -translate-y-1/2"
          >
            <circle cx="400" cy="400" r="320" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
            <circle cx="520" cy="480" r="306" stroke="rgba(255,255,255,0.025)" strokeWidth="1" />
            <path
              d="M388 719.8 A320 320 0 1 1 688.8 263.5"
              stroke="rgba(228,25,28,0.16)"
              strokeWidth="1"
            />
          </svg>

          <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center text-center">
            {/* Shared-element wordmark handoff into Navigation */}
            <motion.div
              layoutId="redmoon-logo"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: phase === "transitioning" ? 0 : 1, y: 0 }}
              transition={{
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
                layout: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
              }}
            >
              <RedmoonWordmark className="h-9 w-auto sm:h-11 md:h-12" />
            </motion.div>

            {/* Centered editorial invitation (uses <h2> to preserve SemanticLanding's single <h1>) */}
            <AnimatePresence>
              {phase === "invitation" && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-8 flex flex-col items-center"
                >
                  <h2 className="text-[28px] font-medium leading-[1.1] tracking-[-0.035em] text-ink-primary sm:text-[38px] md:text-[42px]">
                    Software for people and agents.
                  </h2>

                  <p className="mt-4 max-w-md text-[15px] leading-[1.65] text-ink-secondary sm:text-base">
                    An independent studio crafting interfaces where AI works inside the tool, not beside it.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <Button variant="primary" size="lg" onClick={handleComplete}>
                      <span>Enter orbital view</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>

                    <ButtonLink href="/?view=text" variant="secondary" size="lg">
                      Read as text
                    </ButtonLink>
                  </div>

                  <div className="mt-10 flex items-center gap-2 text-xs text-ink-tertiary">
                    <span className="hidden items-center gap-1.5 sm:inline-flex">
                      Press <Kbd>Enter</Kbd> or click any orbiting body to inspect
                    </span>
                    <span className="sm:hidden">Tap any orbiting product to inspect</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
