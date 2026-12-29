"use client";

import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { TRANSITION_MICRO, TRANSITION_PANEL } from "./motion";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  maxWidthClass?: string;
}

/**
 * Matte obsidian dialog shell — zero outer blur rings, zero rotating gradient borders,
 * zero backdrop particle noise.
 */
export function Dialog({
  open,
  onClose,
  ariaLabel,
  header,
  footer,
  children,
  maxWidthClass = "max-w-[500px]",
}: DialogProps) {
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
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, pointerEvents: "auto" }}
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={TRANSITION_MICRO}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-black/75 backdrop-blur-[4px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={TRANSITION_PANEL}
            className={`relative z-10 w-full ${maxWidthClass} bg-surface border border-line rounded-md overflow-hidden flex flex-col max-h-[85dvh]`}
          >
            <div className="px-6 pt-6 pb-4 sm:px-7 sm:pt-7 flex items-start justify-between gap-4 shrink-0">
              <div className="min-w-0 flex-1">{header}</div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="rm-focus -mr-1.5 -mt-1 p-2 rounded-sm text-ink-muted hover:text-ink hover:bg-white/[0.05] transition-colors duration-160 ease-optical shrink-0"
              >
                <X className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar px-6 pb-6 sm:px-7 sm:pb-7">
              {children}
            </div>

            {footer && (
              <div className="px-6 py-3.5 sm:px-7 border-t border-line shrink-0">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
