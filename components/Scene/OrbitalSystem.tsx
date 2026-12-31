"use client";

import { useMemo, useRef } from "react";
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
    const initializedRef = useRef(false);

    const bounds = useMemo(() => getOrbitDistanceBounds(asteroids), [asteroids]);

    useFrame((_, delta) => {
        const group = tiltGroupRef.current;
        if (!group) return;
        const targetTiltZ = isPortraitMobile ? PORTRAIT_ORRERY_TILT_Z : 0;
        if (!initializedRef.current) {
            group.rotation.z = targetTiltZ;
            initializedRef.current = true;
            return;
        }
        damp(group.rotation, "z", targetTiltZ, 0.45, Math.min(delta, 0.05));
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