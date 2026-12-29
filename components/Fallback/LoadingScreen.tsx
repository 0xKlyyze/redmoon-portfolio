"use client";

import { motion } from "framer-motion";
import { BrandWordmark, CrescentMark } from "@/components/ds";

export default function LoadingScreen() {
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-void px-6"
      role="status"
      aria-live="polite"
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center"
      >
        <BrandWordmark className="h-8 sm:h-10 w-auto" />

        {/* Single-line lunar occultation progress track */}
        <div className="relative mt-8 h-px w-48 overflow-hidden bg-white/[0.12]">
          <motion.div
            className="absolute inset-y-0 w-16 bg-crimson"
            initial={{ x: "-100%" }}
            animate={{ x: "320%" }}
            transition={{
              duration: 1.35,
              repeat: Infinity,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        </div>

        <div className="mt-4 flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-ink-muted">
          <CrescentMark className="h-3 w-3 shrink-0" />
          <span>Loading orbital scene</span>
        </div>
      </motion.div>
    </div>
  );
}
