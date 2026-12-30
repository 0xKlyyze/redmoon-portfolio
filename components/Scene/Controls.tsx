"use client";

import { useRef, useEffect } from "react";
import { OrbitControls } from "@react-three/drei";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

export default function Controls() {
    const controlsRef = useRef<OrbitControlsImpl>(null);
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const isTransitioning = useAppStore((state) => state.isTransitioning);
    const tsukuyomiPhase = useAppStore((state) => state.tsukuyomiPhase);
    const isMobile = useIsMobile();

    const controlsDisabled = isTransitioning || tsukuyomiPhase !== "idle";

    // Effect: Disable user orbit controls during camera transitions or Infinite Tsukuyomi
    useEffect(() => {
        if (controlsRef.current) {
            controlsRef.current.enabled = !controlsDisabled;
        }
    }, [controlsDisabled]);

    return (
        <OrbitControls
            ref={controlsRef}
            enablePan={false}        // Panning breaks the "center of universe" feel
            enableZoom={true}
            enableRotate={true}
            enableDamping={true}
            dampingFactor={0.08}
            rotateSpeed={isMobile ? 0.65 : 0.85}
            zoomSpeed={isMobile ? 0.8 : 1}
            minDistance={activeAsteroid || isTransitioning ? (isMobile ? 4 : 3) : (isMobile ? 7 : 5)}
            maxDistance={isMobile ? 64 : 50}
            maxPolarAngle={Math.PI * 0.9}
            minPolarAngle={Math.PI * 0.1}
            makeDefault
        />
    );
}