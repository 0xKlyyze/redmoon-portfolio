"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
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
    const hasInitInclinationRef = useRef(false);
    const groupRef = useRef<THREE.Group>(null);
    const vortexPivotRef = useRef<THREE.Group>(null);
    const asteroidCarrierRef = useRef<THREE.Group>(null);
    const swallowClockRef = useRef(0);
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const tsukuyomiPhase = useAppStore((state) => state.tsukuyomiPhase);
    const isMobile = useIsMobile();
    const [hovered, setHovered] = useState(false);
    const isSelected = activeAsteroid === data.id;
    const effectiveOrbitDistance = orbitDistance ?? data.orbitDistance;
    const isTsukuyomi = tsukuyomiPhase !== "idle";
    const isSealAligned =
        tsukuyomiPhase === "monologue" || tsukuyomiPhase === "aligning" || tsukuyomiPhase === "seal";

    const signature = useMemo(() => resolveAsteroidSignature(data), [data]);

    useLayoutEffect(() => {
        if (hasInitInclinationRef.current || !inclinationRef.current) return;
        const phase = useAppStore.getState().tsukuyomiPhase;
        const alignFlat = phase === "monologue" || phase === "aligning" || phase === "seal";
        inclinationRef.current.rotation.x = alignFlat ? 0 : orbitInclination;
        hasInitInclinationRef.current = true;
    }, [orbitInclination]);

    // Distribute initially
    const initialAngle = (index / totalCount) * Math.PI * 2;
    // Inner asteroids are pulled in first; slight wave stagger across the system
    const swallowStagger = index * 0.065;
    const swallowDuration = 1.08;
    const verticalLiftSign = index % 2 === 0 ? 1 : -1;

    useFrame((_, delta) => {
        const dt = Math.min(delta, 0.05);
        // Match CameraController's 0.25s step cap so swallow choreography stays synced even at low FPS
        const swallowStep = Math.min(Math.max(delta, 0), 0.25);
        const phase = useAppStore.getState().tsukuyomiPhase;

        if (inclinationRef.current) {
            const alignFlat = phase === "monologue" || phase === "aligning" || phase === "seal";
            const targetInclination = alignFlat ? 0 : orbitInclination;
            damp(inclinationRef.current.rotation, "x", targetInclination, 0.45, dt);
        }

        // Drive continuous swallow clock: advances 0 -> 1.65s across active phases, reverses smoothly on waking/idle
        if (
            phase === "awakening" ||
            phase === "diving" ||
            phase === "monologue" ||
            phase === "aligning" ||
            phase === "seal"
        ) {
            swallowClockRef.current = Math.min(swallowClockRef.current + swallowStep, 1.65);
        } else if (swallowClockRef.current > 0) {
            swallowClockRef.current = Math.max(swallowClockRef.current - swallowStep * 1.45, 0);
        }

        const u = THREE.MathUtils.clamp(
            (swallowClockRef.current - swallowStagger) / swallowDuration,
            0,
            1,
        );
        // Accelerating gravitational fall into the Redmoon eye
        const fall = Math.pow(u, 2.25);
        const currentRadius = effectiveOrbitDistance * (1 - fall);
        const yArc = Math.sin(u * Math.PI) * 0.72 * verticalLiftSign * (1 - fall * 0.45);
        // Stay full size on approach, then shrink cleanly inside Redmoon's corona
        const scale = u <= 0.001 ? 1 : THREE.MathUtils.smoothstep(currentRadius, 1.5, 3.6);

        if (groupRef.current) {
            const speedMultiplier =
                phase !== "idle" ? 0.08 : activeAsteroid ? 0.05 : 1;
            groupRef.current.rotation.y += data.orbitSpeed * delta * speedMultiplier;
        }

        // Conservation of angular momentum: asteroids whip inward in a tight spiral as radius shrinks
        if (vortexPivotRef.current) {
            const spinDir = data.orbitSpeed < 0 ? -1 : 1;
            vortexPivotRef.current.rotation.y = fall * fall * 3.9 * spinDir;
        }

        if (asteroidCarrierRef.current) {
            asteroidCarrierRef.current.position.set(currentRadius, yArc, 0);
            asteroidCarrierRef.current.scale.setScalar(scale);
            asteroidCarrierRef.current.visible = scale > 0.005;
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
                            color={isSealAligned ? "#ff2e2e" : signature.glowHex}
                            baseColor={isSealAligned ? "#ff2626" : "#6B7280"}
                            baseOpacity={isSealAligned ? 0.46 : 0.12}
                            intensity={isTsukuyomi ? 1.2 : isSelected ? 1.1 : hovered ? 1.6 : 0.9}
                            gap={isSealAligned ? 0 : data.visualAsset.size * 1.15}
                            dust={isMobile ? 40 : 90}
                        />
                    </group>
                    <group ref={vortexPivotRef}>
                        <group ref={asteroidCarrierRef} position={[effectiveOrbitDistance, 0, 0]}>
                            <Asteroid data={data} hovered={hovered} onHoverChange={setHovered} />
                        </group>
                    </group>
                </group>
            </group>
        </group>
    );
}
