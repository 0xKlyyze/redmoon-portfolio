"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { damp } from "maath/easing";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import {
    PORTRAIT_ORRERY_TILT_Z,
    getOrbitDistanceBounds,
    getPortraitOrbitInclination,
    remapPortraitOrbitDistance,
} from "./lib/portraitOrrery";
import OrbitGroup from "./OrbitGroup";

export default function OrbitalSystem() {
    // Grab data from store
    const asteroids = useAppStore((state) => state.asteroids);
    const isMobile = useIsMobile();
    const size = useThree((state) => state.size);
    const isPortraitMobile = isMobile && size.width < size.height;

    const tiltGroupRef = useRef<THREE.Group>(null);
    const hasInitTiltRef = useRef(false);

    const bounds = useMemo(() => getOrbitDistanceBounds(asteroids), [asteroids]);

    useLayoutEffect(() => {
        if (hasInitTiltRef.current || !tiltGroupRef.current) return;
        const phase = useAppStore.getState().tsukuyomiPhase;
        const alignFlat = phase === "monologue" || phase === "aligning" || phase === "seal";
        tiltGroupRef.current.rotation.z = isPortraitMobile && !alignFlat ? PORTRAIT_ORRERY_TILT_Z : 0;
        hasInitTiltRef.current = true;
    }, [isPortraitMobile]);

    useFrame((_, delta) => {
        if (!tiltGroupRef.current) return;
        const dt = Math.min(delta, 0.05);
        const phase = useAppStore.getState().tsukuyomiPhase;
        const alignFlat = phase === "monologue" || phase === "aligning" || phase === "seal";
        const targetTiltZ = isPortraitMobile && !alignFlat ? PORTRAIT_ORRERY_TILT_Z : 0;
        damp(tiltGroupRef.current.rotation, "z", targetTiltZ, 0.45, dt);
    });

    return (
        <group ref={tiltGroupRef}>
            {asteroids.map((asteroid, index) => {
                const orbitDistance = isPortraitMobile
                    ? remapPortraitOrbitDistance(asteroid.orbitDistance, bounds.min, bounds.max)
                    : asteroid.orbitDistance;
                const orbitInclination = isPortraitMobile
                    ? getPortraitOrbitInclination(index, asteroids.length)
                    : 0;

                return (
                    <OrbitGroup
                        key={asteroid.id}
                        data={asteroid}
                        index={index}
                        totalCount={asteroids.length}
                        orbitDistance={orbitDistance}
                        orbitInclination={orbitInclination}
                    />
                );
            })}
        </group>
    );
}