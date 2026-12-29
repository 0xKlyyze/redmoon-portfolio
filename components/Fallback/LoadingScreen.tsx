"use client";

import { motion } from "framer-motion";
import { RedmoonCrescent, RedmoonWordmark } from "@/components/ds";

export default function LoadingScreen() {
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ground px-6"
      role="status"
      aria-live="polite"
    >
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center"
      >
        {/* Minimal crescent emblem with quiet eclipse breath */}
        <motion.div
          animate={{ opacity: [0.75, 1, 0.75] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="mb-6"
        >
          <RedmoonCrescent className="h-8 w-8" />
        </motion.div>

        {/* Crisp flat wordmark (never an <h1>, preserving single-h1 SEO rule) */}
        <RedmoonWordmark className="h-6 w-auto sm:h-7" />

        {/* Hairline loading track */}
        <div className="mt-7 h-px w-36 overflow-hidden bg-white/[0.1]">
          <motion.div
            className="h-full w-1/3 bg-vermilion"
            animate={{ x: ["-100%", "320%"] }}
            transition={{ duration: 1.35, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <p className="mt-4 font-mono text-[11px] tracking-[0.04em] text-ink-tertiary">
          Preparing orbital view
        </p>
      </motion.div>
    </div>
  );
}
