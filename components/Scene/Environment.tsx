"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useIsMobile } from "@/hooks/useIsMobile";
import Starfield from "./Starfield";

/** Background and fog color, before tone mapping (ACESFilmic maps this to obsidian #0B0A0A). */
export const SCENE_BLACK = "#1b1919";

/**
 * Sky and ambient light. The two lights that shape the asteroids live
 * elsewhere: the crimson PointLight in Redmoon, and the cool edge light in
 * lib/rockMaterial, which has to face each rock from outside its own orbit.
 */
export default function SpaceEnvironment() {
    const isMobile = useIsMobile();

    return (
        <>
            <fog attach="fog" args={[SCENE_BLACK, isMobile ? 34 : 24, isMobile ? 115 : 90]} />

            {/* Dim generated reflections, just enough for the metallic flecks to catch */}
            <Environment resolution={64} frames={1} environmentIntensity={0.35}>
                <Lightformer form="rect" intensity={1.6} color="#6f9dff" position={[-8, 5, -8]} scale={[8, 3, 1]} />
                <Lightformer form="rect" intensity={0.8} color="#8fb0ff" position={[9, 3, 6]} scale={[5, 2, 1]} />
                <Lightformer form="circle" intensity={0.7} color="#ff5a3c" position={[0, -8, 0]} scale={6} />
            </Environment>

            <Starfield />
        </>
    );
}
