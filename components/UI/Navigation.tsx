"use client";

import { useAppStore } from "@/store/useAppStore";
import { motion, AnimatePresence } from "framer-motion";
import { RedmoonWordmark, RedmoonSyzygyMark } from "@/components/ds/BrandMark";
import { OrbitalProductSwitcher } from "@/components/ds/SegmentedTabs";

const EASE_SYZYGY: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function Navigation() {
  const activeAsteroid = useAppStore((state) => state.activeAsteroid);
  const asteroids = useAppStore((state) => state.asteroids);
  const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);
  const setCompanyModalOpen = useAppStore((state) => state.setCompanyModalOpen);
  const triggerPulse = useAppStore((state) => state.triggerPulse);
  const isOnboardingComplete = useAppStore((state) => state.isOnboardingComplete);

  const switcherItems = asteroids.map((a) => ({
    id: a.id,
    name: a.name,
    color: a.visualAsset.color,
  }));

  return (
    <AnimatePresence>
      {isOnboardingComplete && (
        <>
          {/* Minimal Floating Top Anchors — zero opaque curtain blocking the cosmos */}
          <motion.header
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease: EASE_SYZYGY }}
            className="pointer-events-none fixed inset-x-0 top-0 z-50 safe-area-top"
          >
            <div className="flex items-center justify-between px-5 py-4 md:px-10 md:py-6">
              {/* Left: Shared-element flat vector wordmark (resets orbit + pulses Redmoon) */}
              <motion.button
                type="button"
                onClick={() => {
                  setActiveAsteroid(null);
                  triggerPulse();
                }}
                aria-label="Reset observatory view"
                layoutId="redmoon-logo"
                transition={{
                  duration: 0.7,
                  ease: EASE_SYZYGY,
                  layout: { duration: 0.75, ease: EASE_SYZYGY },
                }}
                className="pointer-events-auto group flex items-center py-1 transition-opacity duration-200 hover:opacity-85 active:scale-[0.98]"
              >
                <RedmoonWordmark className="h-6 w-auto sm:h-7 md:h-8" />
              </motion.button>

              {/* Right: Clean editorial links + solid architectural Studio trigger */}
              <div className="pointer-events-auto flex items-center gap-3 md:gap-5">
                <a
                  href="/?view=text"
                  className="hidden sm:inline-flex items-center font-mono text-[11px] uppercase tracking-[0.16em] text-rm-ink-secondary transition-colors duration-200 hover:text-rm-ink"
                >
                  Text edition
                </a>

                <button
                  type="button"
                  onClick={() => setCompanyModalOpen(true)}
                  className="rm-cta rm-cta-secondary px-4 py-2 text-xs tracking-[0.02em] touch-target"
                >
                  <RedmoonSyzygyMark color="currentColor" className="hidden h-2.5 w-auto sm:block" />
                  <span>Studio</span>
                </button>
              </div>
            </div>
          </motion.header>

          {/* Bottom Orbital Horizon Dock — appears when orbiting freely (no asteroid focused) */}
          <AnimatePresence>
            {!activeAsteroid && switcherItems.length > 0 && (
              <motion.nav
                aria-label="Orbital product index"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.4, ease: EASE_SYZYGY }}
                className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex flex-col items-center px-4 md:bottom-7 safe-area-bottom"
              >
                <p className="mb-2.5 hidden font-mono text-[10px] uppercase tracking-[0.22em] text-rm-ink-muted md:block">
                  Orbital Index · Select a body to inspect
                </p>
                <div className="pointer-events-auto max-w-full rounded-[2px] border border-[var(--rm-rule-strong)] bg-rm-surface/92 px-2 py-1.5 shadow-plate backdrop-blur-md">
                  <OrbitalProductSwitcher
                    items={switcherItems}
                    activeId={null}
                    onSelect={(id) => setActiveAsteroid(id)}
                    layoutId="idle-orbital-dock"
                  />
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
}
