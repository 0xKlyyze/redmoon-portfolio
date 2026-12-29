"use client";

import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import { ActionButton, BrandWordmark } from "@/components/ds";

export default function Navigation() {
  const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);
  const setCompanyModalOpen = useAppStore((state) => state.setCompanyModalOpen);
  const triggerPulse = useAppStore((state) => state.triggerPulse);
  const isOnboardingComplete = useAppStore((state) => state.isOnboardingComplete);

  return (
    <AnimatePresence>
      {isOnboardingComplete && (
        <motion.header
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed top-0 left-0 right-0 z-50 safe-area-top pointer-events-none"
        >
          <div className="px-5 md:px-8 py-4 md:py-5 flex items-center justify-between gap-4">
            {/* Brand Wordmark (resets focus and triggers subtle Redmoon pulse) */}
            <motion.button
              type="button"
              onClick={() => {
                setActiveAsteroid(null);
                triggerPulse();
              }}
              layoutId="redmoon-logo"
              aria-label="Redmoon overview"
              transition={{
                layout: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
              }}
              className="pointer-events-auto inline-flex items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson focus-visible:outline-offset-4 rounded-[2px]"
            >
              <BrandWordmark showTrademark={false} className="h-6 sm:h-7 w-auto" />
            </motion.button>

            {/* Minimal Studio Actions */}
            <div className="pointer-events-auto flex items-center gap-4 md:gap-5">
              <a
                href="/?view=text"
                className="hidden sm:inline-flex items-center text-xs font-mono uppercase tracking-[0.12em] text-ink-secondary hover:text-white transition-colors py-2"
              >
                Text view
              </a>

              <ActionButton
                variant="secondary"
                size="sm"
                onClick={() => setCompanyModalOpen(true)}
              >
                Studio
              </ActionButton>
            </div>
          </div>
        </motion.header>
      )}
    </AnimatePresence>
  );
}
