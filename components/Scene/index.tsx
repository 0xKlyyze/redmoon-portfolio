"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { ACESFilmicToneMapping } from "three";
import { useIsMobile } from "@/hooks/useIsMobile";
import SceneContent from "./SceneContent";
import { SCENE_BLACK } from "./Environment";

export default function Scene() {
    const isMobile = useIsMobile();

    // Mobile-optimized camera settings - further back to see more
    const cameraPosition: [number, number, number] = isMobile ? [0, 8, 28] : [0, 5, 20];
    const cameraFov = isMobile ? 55 : 50; // Slightly wider FOV on mobile to see more

    return (
        <div className="canvas-container bg-rm-canvas">
            <Canvas
                camera={{
                    position: cameraPosition,
                    fov: cameraFov,
                    near: 0.1,
                    far: 1000,
                }}
                gl={{
                    antialias: false,           // Effects renders into its own multisampled target
                    toneMapping: ACESFilmicToneMapping, // Applied by the OutputPass in Effects
                    toneMappingExposure: 1.15,
                    alpha: false,               // Disable alpha for better mobile performance
                    powerPreference: isMobile ? "default" : "high-performance",
                    stencil: false,             // Disable stencil buffer for performance
                    depth: true,
                    failIfMajorPerformanceCaveat: false, // Don't fail on low-end devices
                }}
                dpr={isMobile ? [1, 1.5] : [1, 2]}  // Lower pixel ratio on mobile
                shadows={false}         // Disabled for performance (MVP)
                className="h-full w-full"
                frameloop="always"      // Use "always" instead of "demand" for consistent rendering
            >
                {/* Tone maps to the page's #08080A, so the canvas and the UI over it share one obsidian ground */}
                <color attach="background" args={[SCENE_BLACK]} />
                <Suspense fallback={null}>
                    <SceneContent />
                </Suspense>
            </Canvas>
        </div>
    );
}