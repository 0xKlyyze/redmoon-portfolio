"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import {
  BrandWordmark,
  InlineLink,
  TRANSITION_LAYOUT,
  TRANSITION_MICRO,
  TRANSITION_PANEL,
} from "@/components/ds";

export default function Navigation() {
  const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);
  const setCompanyModalOpen = useAppStore((state) => state.setCompanyModalOpen);
  const triggerPulse = useAppStore((state) => state.triggerPulse);
  const isOnboardingComplete = useAppStore((state) => state.isOnboardingComplete);

  return (
    <AnimatePresence>
      {isOnboardingComplete && (
        <motion.header
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={TRANSITION_PANEL}
          className="fixed top-0 left-0 right-0 z-40 safe-area-top pointer-events-none"
        >
          <div className="px-6 py-5 sm:px-10 md:px-12 md:py-7 flex items-center justify-between gap-4">
            <motion.button
              type="button"
              layoutId="redmoon-wordmark"
              transition={{ layout: TRANSITION_LAYOUT }}
              onClick={() => {
                setActiveAsteroid(null);
                triggerPulse();
              }}
              aria-label="Reset orbital view"
              className="pointer-events-auto rm-focus inline-flex items-center opacity-95 hover:opacity-100 transition-opacity duration-160 ease-optical"
            >
              <BrandWordmark className="h-11 sm:h-12" priority />
            </motion.button>

            <motion.nav
              aria-label="Primary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ ...TRANSITION_MICRO, delay: 0.12 }}
              className="pointer-events-auto flex items-center gap-6 text-[13px] font-medium"
            >
              <button
                type="button"
                onClick={() => setCompanyModalOpen(true)}
                className="rm-inline-link rm-focus text-ink-secondary hover:text-ink"
              >
                About
              </button>

              <InlineLink href="/?view=text" tone="default">
                Text view
              </InlineLink>
            </motion.nav>
          </div>
        </motion.header>
      )}
    </AnimatePresence>
  );
}
