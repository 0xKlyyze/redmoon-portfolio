"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { TRANSITION_PANEL, TRANSITION_MICRO } from "./motion";

function useIsCompactViewport(): boolean {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return compact;
}

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Responsive Lunar Monograph sheet: right-anchored panel on desktop,
 * bottom sheet on compact viewports. Uses M1 Optical Precision motion.
 */
export function Drawer({ open, onClose, ariaLabel, header, footer, children }: DrawerProps) {
  const isCompact = useIsCompactViewport();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 md:inset-auto md:right-0 md:top-0 md:h-full md:w-[440px] lg:w-[490px] z-50 flex items-end md:items-stretch justify-end pointer-events-none">
          {/* Mobile backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, pointerEvents: "auto" }}
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={TRANSITION_MICRO}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-black/65 backdrop-blur-[2px] md:hidden"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            initial={isCompact ? { y: "100%", opacity: 0.9 } : { x: 40, opacity: 0 }}
            animate={
              isCompact
                ? { y: 0, opacity: 1, pointerEvents: "auto" }
                : { x: 0, opacity: 1, pointerEvents: "auto" }
            }
            exit={
              isCompact
                ? { y: "100%", opacity: 0.9, pointerEvents: "none" }
                : { x: 32, opacity: 0, pointerEvents: "none" }
            }
            transition={TRANSITION_PANEL}
            className="relative z-10 w-full h-[88dvh] md:h-full bg-surface/95 backdrop-blur-md border-t md:border-t-0 md:border-l border-line rounded-t-lg md:rounded-none flex flex-col overflow-hidden"
          >
            {/* Header — clean spacing, single subtle close trigger */}
            <div className="px-6 pt-6 pb-4 md:px-8 md:pt-8 md:pb-5 flex items-start justify-between gap-4 shrink-0">
              <div className="min-w-0 flex-1">{header}</div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="rm-focus -mr-1.5 -mt-1 p-2 rounded-sm text-ink-muted hover:text-ink hover:bg-white/[0.05] transition-colors duration-160 ease-optical shrink-0"
              >
                <X className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>

            {/* Scrollable body — breathing room over horizontal divider clutter */}
            <div className="flex-1 overflow-y-auto custom-scrollbar hide-scrollbar-mobile px-6 pb-8 md:px-8 md:pb-10">
              {children}
            </div>

            {/* Optional sticky action footer — sole interior structural seam */}
            {footer && (
              <div className="px-6 py-4 md:px-8 md:py-5 border-t border-line bg-surface/95 shrink-0 safe-area-bottom">
                {footer}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
