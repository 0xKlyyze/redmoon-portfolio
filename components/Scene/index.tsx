"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useMemo, useState } from "react";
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

export default function Scene() {
    const isMobile = useIsMobile();
    const asteroids = useAppStore((state) => state.asteroids);
    const [isLive, setIsLive] = useState(false);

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
                frameloop={isLive ? "always" : "never"} // Held until Warmup has compiled the shaders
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
                    <Warmup onCompiled={() => setIsLive(true)} />
                </Suspense>
            </Canvas>
        </div>
    );
}