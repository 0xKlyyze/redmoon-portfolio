"use client";

import { useEffect, useState } from "react";

function detectMobile(): boolean {
    if (typeof window === "undefined") return false;
    const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    return isTouchDevice || window.innerWidth < 768;
}

/**
 * True on touch devices and small screens. The scene uses it to pick its
 * lower-cost quality tier. Read synchronously on first render so geometry and
 * render targets are not built twice on phones.
 */
export function useIsMobile(): boolean {
    const [isMobile, setIsMobile] = useState(detectMobile);

    useEffect(() => {
        const update = () => setIsMobile(detectMobile());
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, []);

    return isMobile;
}
