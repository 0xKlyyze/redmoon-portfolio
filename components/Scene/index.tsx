"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ACESFilmicToneMapping } from "three";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useAppStore } from "@/store/useAppStore";
import SceneContent from "./SceneContent";
import Warmup from "./Warmup";
import { SCENE_BLACK } from "./Environment";
import {
    computePortraitOverviewCamera,
    getPortraitMaxOrbitRadius,
} from "./lib/portraitOrrery";

/**
 * Preserves Three.js `clock.elapsedTime` across R3F `always <-> demand`
 * frameloop transitions (R3F's `setFrameloop` resets `elapsedTime = 0`),
 * preventing elapsedTime-driven orbits, ribbons, and shaders from snapping.
 */
function ClockPreserver({ isLive, paused }: { isLive: boolean; paused: boolean }) {
    const clock = useThree((state) => state.clock);
    const savedElapsedRef = useRef(0);

    useFrame((state) => {
        if (!paused) {
            savedElapsedRef.current = state.clock.elapsedTime;
        }
    });

    useLayoutEffect(() => {
        if (!isLive) return;
        if (savedElapsedRef.current > 0) {
            clock.elapsedTime = savedElapsedRef.current;
        }
    }, [isLive, paused, clock]);

    return null;
}

export default function Scene() {
    const isMobile = useIsMobile();
    const asteroids = useAppStore((state) => state.asteroids);
    const isCompanyModalOpen = useAppStore((state) => state.isCompanyModalOpen);
    const [isLive, setIsLive] = useState(false);
    const handleCompiled = useCallback(() => setIsLive(true), []);

    // Match CameraController's exact initial portrait camera so there is zero jump on mount
    const { cameraPosition, cameraFov } = useMemo(() => {
        if (!isMobile) {
            return {
                cameraPosition: [0, 5, 20] as [number, number, number],
                cameraFov: 50,
            };
        }
        const aspect =
            typeof window !== "undefined" && window.innerHeight > 0
                ? window.innerWidth / window.innerHeight
                : 390 / 844;
        if (aspect < 1) {
            const portraitCam = computePortraitOverviewCamera(
                aspect,
                getPortraitMaxOrbitRadius(asteroids),
            );
            return {
                cameraPosition: portraitCam.position,
                cameraFov: portraitCam.fov,
            };
        }
        return {
            cameraPosition: [0, 14, 34] as [number, number, number],
            cameraFov: 50,
        };
    }, [isMobile, asteroids]);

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
                // Held at "never" until Warmup compiles all shaders (late = 0),
                // and paused to "demand" while the scrim-backed About modal covers the viewport.
                frameloop={!isLive ? "never" : isCompanyModalOpen ? "demand" : "always"}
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
                    <ClockPreserver isLive={isLive} paused={isCompanyModalOpen} />
                    <Warmup onCompiled={handleCompiled} />
                </Suspense>
            </Canvas>
        </div>
    );
}