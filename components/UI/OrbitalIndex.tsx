"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { TRANSITION_MICRO, TRANSITION_PANEL } from "@/components/ds";

/**
 * Quiet bottom-edge index of orbiting products so visitors can inspect any
 * product directly without hunting moving asteroids. Zero chips, zero dots.
 */
export default function OrbitalIndex() {
  const asteroids = useAppStore((state) => state.asteroids);
  const activeAsteroid = useAppStore((state) => state.activeAsteroid);
  const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);
  const isOnboardingComplete = useAppStore((state) => state.isOnboardingComplete);

  if (!asteroids.length) return null;

  return (
    <AnimatePresence>
      {isOnboardingComplete && (
        <motion.nav
          aria-label="Orbiting products"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ ...TRANSITION_PANEL, delay: 0.14 }}
          className={`fixed bottom-0 left-0 right-0 z-30 safe-area-bottom pointer-events-none ${
            activeAsteroid ? "hidden md:block" : "block"
          }`}
        >
          <div className="px-6 pb-6 sm:px-10 md:px-12 md:pb-8 flex items-end justify-between gap-6">
            <ul className="pointer-events-auto flex items-center gap-5 sm:gap-7 overflow-x-auto hide-scrollbar-mobile py-1">
              {asteroids.map((item) => {
                const isActive = item.id === activeAsteroid;
                return (
                  <li key={item.id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveAsteroid(isActive ? null : item.id)}
                      aria-pressed={isActive}
                      className={`rm-focus relative pb-1.5 text-[13px] font-medium transition-colors duration-160 ease-optical ${
                        isActive ? "text-ink" : "text-ink-muted hover:text-ink-secondary"
                      }`}
                    >
                      {item.name}
                      {isActive && (
                        <motion.span
                          layoutId="orbital-index-underline"
                          transition={TRANSITION_MICRO}
                          className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-crimson"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            {!activeAsteroid && (
              <p className="hidden lg:block font-mono text-[11px] text-ink-muted shrink-0 select-none">
                Drag to orbit
              </p>
            )}
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
