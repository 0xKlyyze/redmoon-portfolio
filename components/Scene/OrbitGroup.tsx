"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { damp } from "maath/easing";
import { AsteroidData } from "@/types";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { resolveAsteroidSignature } from "./signatures";
import Asteroid from "./Asteroid";
import OrbitTrail from "./OrbitTrail";

interface OrbitGroupProps {
    data: AsteroidData;
    index: number;
    totalCount: number;
    /** Optional remapped orbital distance (used by compact portrait orrery on mobile). */
    orbitDistance?: number;
    /** Optional per-orbit X inclination (radians) for subtle 3D armillary depth on portrait mobile. */
    orbitInclination?: number;
}

export default function OrbitGroup({
    data,
    index,
    totalCount,
    orbitDistance,
    orbitInclination = 0,
}: OrbitGroupProps) {
    const inclinationRef = useRef<THREE.Group>(null);
    const initializedInclinationRef = useRef(false);
    const groupRef = useRef<THREE.Group>(null);
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const isMobile = useIsMobile();
    const [hovered, setHovered] = useState(false);
    const isSelected = activeAsteroid === data.id;
    const effectiveOrbitDistance = orbitDistance ?? data.orbitDistance;

    const signature = useMemo(() => resolveAsteroidSignature(data), [data]);

    // Distribute initially
    const initialAngle = (index / totalCount) * Math.PI * 2;

    useFrame((_, delta) => {
        const dt = Math.min(delta, 0.05);

        if (inclinationRef.current) {
            if (!initializedInclinationRef.current) {
                inclinationRef.current.rotation.x = orbitInclination;
                initializedInclinationRef.current = true;
            } else {
                damp(inclinationRef.current.rotation, "x", orbitInclination, 0.45, dt);
            }
        }

        if (groupRef.current) {
            // Slow motion while an asteroid is selected
            const speedMultiplier = activeAsteroid ? 0.05 : 1;
            groupRef.current.rotation.y += data.orbitSpeed * delta * speedMultiplier;
        }
    });

    // Rotating +Y carries the node from +X toward -Z, so "behind" is +Z (and the reverse).
    const trailTilt = data.orbitSpeed < 0 ? -Math.PI / 2 : Math.PI / 2;

    return (
        <group ref={inclinationRef}>
            <group rotation={[0, initialAngle, 0]}>
                {/* Everything here turns together, which keeps the trail locked behind its asteroid. */}
                <group ref={groupRef}>
                    <group rotation={[trailTilt, 0, 0]}>
                        <OrbitTrail
                            radius={effectiveOrbitDistance}
                            color={signature.glowHex}
                            intensity={isSelected ? 1.1 : hovered ? 1.6 : 0.9}
                            gap={data.visualAsset.size * 1.15}
                            dust={isMobile ? 40 : 90}
                        />
                    </group>
                    <group position={[effectiveOrbitDistance, 0, 0]}>
                        <Asteroid data={data} hovered={hovered} onHoverChange={setHovered} />
                    </group>
                </group>
            </group>
        </group>
    );
}
