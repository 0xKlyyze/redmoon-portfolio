"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { Kbd, RedmoonWordmark } from "@/components/ds";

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
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 top-0 z-50 pointer-events-none safe-area-top"
        >
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 md:px-7">
            {/* Brand mark — resets orbital camera focus and pulses Redmoon */}
            <motion.button
              type="button"
              onClick={() => {
                setActiveAsteroid(null);
                triggerPulse();
              }}
              aria-label="Redmoon overview"
              layoutId="redmoon-logo"
              transition={{
                duration: 0.72,
                ease: [0.22, 1, 0.36, 1],
                layout: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
              }}
              className="pointer-events-auto inline-flex items-center rounded-lg py-1.5 pr-2 transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink-primary"
            >
              <RedmoonWordmark className="h-[22px] w-auto sm:h-6" />
            </motion.button>

            {/* Minimal instrument controls */}
            <div className="pointer-events-auto flex items-center gap-2">
              <a
                href="/?view=text"
                className="hidden h-8 items-center rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-secondary transition-colors hover:bg-plane/90 hover:text-ink-primary sm:inline-flex"
              >
                Text view
              </a>

              <button
                type="button"
                onClick={() => setCompanyModalOpen(true)}
                className="rm-cta rm-cta-secondary h-8 rounded-[7px] px-3 text-[12.5px]"
              >
                <span>Studio</span>
                <Kbd className="hidden border-white/15 bg-black/30 text-current opacity-70 sm:inline-flex">
                  I
                </Kbd>
              </button>
            </div>
          </div>
        </motion.header>
      )}
    </AnimatePresence>
  );
}
