"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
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
}

export default function OrbitGroup({ data, index, totalCount }: OrbitGroupProps) {
    const groupRef = useRef<THREE.Group>(null);
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const isMobile = useIsMobile();
    const [hovered, setHovered] = useState(false);
    const isSelected = activeAsteroid === data.id;

    const signature = useMemo(() => resolveAsteroidSignature(data), [data]);

    // Distribute initially
    const initialAngle = (index / totalCount) * Math.PI * 2;

    useFrame((_, delta) => {
        if (groupRef.current) {
            // Slow motion while an asteroid is selected
            const speedMultiplier = activeAsteroid ? 0.05 : 1;
            groupRef.current.rotation.y += data.orbitSpeed * delta * speedMultiplier;
        }
    });

    // Rotating +Y carries the node from +X toward -Z, so "behind" is +Z (and the reverse).
    const trailTilt = data.orbitSpeed < 0 ? -Math.PI / 2 : Math.PI / 2;

    return (
        <group rotation={[0, initialAngle, 0]}>
            {/* Everything here turns together, which keeps the trail locked behind its asteroid. */}
            <group ref={groupRef}>
                <group rotation={[trailTilt, 0, 0]}>
                    <OrbitTrail
                        radius={data.orbitDistance}
                        color={signature.glowHex}
                        intensity={isSelected ? 1.1 : hovered ? 1.6 : 0.9}
                        gap={data.visualAsset.size * 1.15}
                        dust={isMobile ? 40 : 90}
                    />
                </group>
                <group position={[data.orbitDistance, 0, 0]}>
                    <Asteroid data={data} hovered={hovered} onHoverChange={setHovered} />
                </group>
            </group>
        </group>
    );
}
