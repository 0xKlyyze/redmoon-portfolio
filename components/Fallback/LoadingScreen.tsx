"use client";

import { motion } from "framer-motion";
import { BrandWordmark, CrimsonCrescent, TRANSITION_PANEL } from "@/components/ds";

export default function LoadingScreen() {
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ground px-6"
      role="status"
      aria-label="Loading Redmoon"
    >
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={TRANSITION_PANEL}
        className="flex flex-col items-center gap-4"
      >
        <CrimsonCrescent className="w-8 h-8" />
        <BrandWordmark className="h-7 opacity-90" priority />
      </motion.div>
    </div>
  );
}
