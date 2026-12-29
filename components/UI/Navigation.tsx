"use client";

import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import { BrandWordmark, Button } from "@/components/ds";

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
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="safe-area-top pointer-events-none fixed inset-x-0 top-0 z-50"
        >
          <div className="flex items-center justify-between px-5 py-4 md:px-8 md:py-5">
            {/* Brand wordmark with shared layoutId handoff from HeroOverlay */}
            <motion.button
              type="button"
              onClick={() => {
                setActiveAsteroid(null);
                triggerPulse();
              }}
              aria-label="Redmoon — return to orbital overview"
              className="pointer-events-auto rounded-md py-1 transition-opacity duration-200 hover:opacity-85"
              layoutId="redmoon-logo"
              transition={{
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
                layout: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
              }}
            >
              <BrandWordmark className="h-6 w-auto sm:h-7 md:h-[30px]" />
            </motion.button>

            {/* Restrained right-hand actions */}
            <nav
              aria-label="Orbital navigation"
              className="pointer-events-auto flex items-center gap-3 md:gap-5"
            >
              <a
                href="/?view=text"
                className="hidden text-xs font-medium text-rm-ink-secondary transition-colors hover:text-rm-ink sm:inline-flex"
              >
                Text view
              </a>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCompanyModalOpen(true)}
              >
                Studio
              </Button>
            </nav>
          </div>
        </motion.header>
      )}
    </AnimatePresence>
  );
}
