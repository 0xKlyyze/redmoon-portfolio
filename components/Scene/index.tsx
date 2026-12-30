"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { ACESFilmicToneMapping } from "three";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useAppStore } from "@/store/useAppStore";
import SceneContent from "./SceneContent";
import { SCENE_BLACK } from "./Environment";
import { getOverviewCameraPreset } from "./lib/cameraFraming";

export default function Scene() {
    const isMobile = useIsMobile();

    // Hero-First closer portrait overview on mobile (matching CameraController with zero mount jump);
    // desktop stays strictly at [0, 5, 20] and 50° FOV.
    const initialAspect =
        typeof window !== "undefined" && window.innerHeight > 0
            ? window.innerWidth / window.innerHeight
            : 0.5;
    const { position: cameraPosition, fov: cameraFov } = getOverviewCameraPreset(
        isMobile,
        initialAspect,
    );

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