"use client";

import { motion } from "framer-motion";
import { RedmoonMonogram, RedmoonWordmark } from "@/components/ds";

export default function LoadingScreen() {
    return (
        <div
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-obsidian px-6"
            role="status"
            aria-live="polite"
        >
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center text-center"
            >
                <motion.div
                    animate={{ opacity: [0.55, 1, 0.55] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                    className="mb-7"
                >
                    <RedmoonMonogram className="h-9 w-auto" />
                </motion.div>

                <RedmoonWordmark
                    className="h-8 md:h-9 w-auto"
                    label="Redmoon"
                />

                {/* Quiet linear eclipse progress track — no spinning circles or bouncing dots */}
                <div className="mt-7 h-px w-36 overflow-hidden bg-[var(--rm-rule)]">
                    <motion.div
                        className="h-full w-1/2 bg-vermilion"
                        animate={{ x: ["-100%", "200%"] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: [0.16, 1, 0.3, 1] }}
                    />
                </div>

                <p className="mt-4 text-xs text-chalk-quiet tracking-[0.04em]">
                    Preparing the orbital view
                </p>
            </motion.div>
        </div>
    );
}
