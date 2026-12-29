"use client";

import { motion } from "framer-motion";
import { RedmoonWordmark } from "@/components/ds/BrandMark";

const EASE_SYZYGY: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function LoadingScreen() {
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-rm-void px-6"
      role="status"
      aria-live="polite"
      aria-label="Initializing Redmoon Observatory"
    >
      {/* Animated Syzygy Eclipse — twin vermilion discs carved into the logo's twin crescents */}
      <div className="mb-10 flex items-center justify-center">
        <svg
          width="116"
          height="56"
          viewBox="0 0 116 56"
          fill="none"
          aria-hidden="true"
          className="overflow-visible"
        >
          {/* Twin solid vermilion lunar bodies */}
          <circle cx="30" cy="28" r="22" fill="#DB1A1C" />
          <circle cx="78" cy="28" r="22" fill="#DB1A1C" />

          {/* Obsidian eclipse shadows gliding into exact syzygy alignment */}
          <motion.circle
            cy="39.5"
            r="21.6"
            fill="#08080A"
            initial={{ cx: 68 }}
            animate={{ cx: [68, 47.9, 47.9, 68] }}
            transition={{
              duration: 2.6,
              times: [0, 0.42, 0.72, 1],
              repeat: Infinity,
              ease: EASE_SYZYGY,
            }}
          />
          <motion.circle
            cy="39.5"
            r="21.6"
            fill="#08080A"
            initial={{ cx: 116 }}
            animate={{ cx: [116, 95.9, 95.9, 116] }}
            transition={{
              duration: 2.6,
              times: [0, 0.42, 0.72, 1],
              repeat: Infinity,
              ease: EASE_SYZYGY,
              delay: 0.08,
            }}
          />
        </svg>
      </div>

      {/* Crisp flat vector wordmark */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EASE_SYZYGY }}
        className="flex flex-col items-center"
      >
        <RedmoonWordmark className="h-7 w-auto sm:h-8" />

        {/* Architectural vernier progress rail */}
        <div className="relative mt-8 h-px w-44 overflow-hidden bg-[var(--rm-rule)]">
          <motion.div
            className="absolute inset-y-0 left-0 w-16 bg-rm-vermilion"
            initial={{ x: "-100%" }}
            animate={{ x: "320%" }}
            transition={{
              duration: 1.55,
              repeat: Infinity,
              ease: EASE_SYZYGY,
            }}
          />
        </div>

        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.22em] text-rm-ink-muted">
          Observatory · Initializing
        </p>
      </motion.div>
    </div>
  );
}
