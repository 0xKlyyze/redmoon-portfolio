"use client";

import { useEffect, useState } from "react";

const COMPACT_VIEWPORT_QUERY = "(max-width: 767px)";
const COARSE_POINTER_QUERY = "(pointer: coarse)";

function detectCompactViewport(): boolean {
    if (typeof window === "undefined") return false;
    return window.matchMedia(COMPACT_VIEWPORT_QUERY).matches;
}

function detectCoarsePointer(): boolean {
    if (typeof window === "undefined") return false;
    return (
        window.matchMedia(COARSE_POINTER_QUERY).matches ||
        window.matchMedia(COMPACT_VIEWPORT_QUERY).matches
    );
}

/**
 * True strictly on compact/mobile viewports (`< 768px`, matching Tailwind's `md:`
 * breakpoint). Prevents touchscreen laptops and landscape tablets from receiving
 * mobile HUD framing or reduced desktop quality. Read synchronously on first
 * client render so geometry and render targets are not built twice on phones.
 */
export function useIsMobile(): boolean {
    const [isCompact, setIsCompact] = useState(detectCompactViewport);

    useEffect(() => {
        const mql = window.matchMedia(COMPACT_VIEWPORT_QUERY);
        const update = () => setIsCompact(mql.matches);
        update();
        mql.addEventListener("change", update);
        return () => mql.removeEventListener("change", update);
    }, []);

    return isCompact;
}

/**
 * True when the primary input is coarse touch (phones/tablets) or the viewport is
 * compact. Used to size 3D tap hit-spheres generously and suppress sticky touch hover.
 */
export function useIsCoarsePointer(): boolean {
    const [isCoarse, setIsCoarse] = useState(detectCoarsePointer);

    useEffect(() => {
        const coarseMql = window.matchMedia(COARSE_POINTER_QUERY);
        const compactMql = window.matchMedia(COMPACT_VIEWPORT_QUERY);
        const update = () => setIsCoarse(coarseMql.matches || compactMql.matches);
        update();
        coarseMql.addEventListener("change", update);
        compactMql.addEventListener("change", update);
        return () => {
            coarseMql.removeEventListener("change", update);
            compactMql.removeEventListener("change", update);
        };
    }, []);

    return isCoarse;
}
