"use client";

import { motion } from "framer-motion";
import { BrandWordmark, CRESCENT_UNIT_PATH } from "@/components/ds";

export default function LoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-rm-canvas px-6"
    >
      {/* Twin lunar occultation phase mark — calm, deliberate architectural motion */}
      <div className="mb-8 flex items-center gap-3" aria-hidden="true">
        {[0, 1].map((index) => (
          <motion.svg
            key={index}
            width="28"
            height="28"
            viewBox="0 0 100 100"
            fill="none"
            initial={{ opacity: 0.25, scale: 0.94 }}
            animate={{ opacity: [0.25, 1, 0.25], scale: [0.94, 1, 0.94] }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              delay: index * 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <path d={CRESCENT_UNIT_PATH} fill="#E4191C" />
          </motion.svg>
        ))}
      </div>

      {/* Flat vector wordmark (intentionally not an h1) */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center"
      >
        <BrandWordmark className="h-7 w-auto sm:h-8" />
        <p className="mt-4 text-xs text-rm-ink-muted">
          Preparing orbital view
        </p>
      </motion.div>
    </div>
  );
}
