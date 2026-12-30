"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { ACESFilmicToneMapping } from "three";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useAppStore } from "@/store/useAppStore";
import SceneContent from "./SceneContent";
import { SCENE_BLACK } from "./Environment";
import {
    DEFAULT_MAX_ORBIT_RADIUS,
    computePortraitOverviewCamera,
    isPortraitMobileViewport,
} from "./lib/portraitOrbit";

export default function Scene() {
    const isMobile = useIsMobile();
    const asteroids = useAppStore((state) => state.asteroids);

    // Match CameraController's high-angle portrait observatory camera on mount (desktop stays [0, 5, 20] @ 50 deg)
    const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 0;
    const viewportHeight = typeof window !== "undefined" ? window.innerHeight : 0;
    const isPortraitMobile = isPortraitMobileViewport(isMobile, viewportWidth, viewportHeight);
    const maxOrbitRadius = asteroids.reduce(
        (max, asteroid) => Math.max(max, asteroid.orbitDistance),
        DEFAULT_MAX_ORBIT_RADIUS,
    );
    const portraitCamera = isPortraitMobile
        ? computePortraitOverviewCamera(viewportWidth, viewportHeight, maxOrbitRadius)
        : null;

    const cameraPosition: [number, number, number] = portraitCamera
        ? [0, portraitCamera.y, portraitCamera.z]
        : isMobile
            ? [0, 14, 34]
            : [0, 5, 20];
    const cameraFov = portraitCamera ? portraitCamera.fov : 50;

    return (
        <div className="canvas-container bg-deep-void">
            <Canvas
                camera={{
                    position: cameraPosition,
                    fov: cameraFov,
                    near: 0.1,
                    far: 1000,
                }}
                gl={{
                    antialias: false,           // Effects renders into its own target
                    toneMapping: ACESFilmicToneMapping, // Applied by the OutputPass in Effects
                    toneMappingExposure: 1.15,
                    alpha: false,               // Disable alpha for better mobile performance
                    powerPreference: isMobile ? "default" : "high-performance",
                    stencil: false,             // Disable stencil buffer for performance
                    depth: true,
                    failIfMajorPerformanceCaveat: false, // Don't fail on low-end devices
                }}
                dpr={isMobile ? [1, 1.25] : [1, 2]}  // Cap mobile fill-rate budget cleanly
                shadows={false}         // Disabled for performance (MVP)
                className="h-full w-full"
                frameloop="always"      // Use "always" instead of "demand" for consistent rendering
                onPointerMissed={(e) => {
                    if (e.type !== "click") return;
                    const { activeAsteroid, setActiveAsteroid } = useAppStore.getState();
                    if (activeAsteroid) setActiveAsteroid(null);
                }}
            >
                {/* Tone maps to the page's #0A0A0A, so the canvas and the UI over it share one black */}
                <color attach="background" args={[SCENE_BLACK]} />
                <Suspense fallback={null}>
                    <SceneContent />
                </Suspense>
            </Canvas>
        </div>
    );
}