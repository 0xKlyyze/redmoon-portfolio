"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { damp } from "maath/easing";
import { AsteroidData } from "@/types";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import {
    PORTRAIT_ELLIPSE_SCALE_X,
    PORTRAIT_ELLIPSE_SCALE_Z,
    isPortraitMobileViewport,
} from "./lib/portraitOrbit";
import { resolveAsteroidSignature } from "./signatures";
import Asteroid from "./Asteroid";
import OrbitTrail, { type OrbitTrailHandle } from "./OrbitTrail";

interface OrbitGroupProps {
    data: AsteroidData;
    index: number;
    totalCount: number;
}

const TWO_PI = Math.PI * 2;

export default function OrbitGroup({ data, index, totalCount }: OrbitGroupProps) {
    const asteroidCarrierRef = useRef<THREE.Group>(null);
    const trailRef = useRef<OrbitTrailHandle>(null);
    const swallowClockRef = useRef(0);
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const tsukuyomiPhase = useAppStore((state) => state.tsukuyomiPhase);
    const size = useThree((state) => state.size);
    const isMobile = useIsMobile();
    const [hovered, setHovered] = useState(false);
    const isSelected = activeAsteroid === data.id;
    const isTsukuyomi = tsukuyomiPhase !== "idle";
    const isSealAligned = tsukuyomiPhase === "aligning" || tsukuyomiPhase === "seal";

    const signature = useMemo(() => resolveAsteroidSignature(data), [data]);

    // Distribute initially around the full orbit
    const initialAngle = (index / totalCount) * TWO_PI;
    const angleRef = useRef(initialAngle);

    // Portrait mobile uses vertical elliptical orbits in XZ (without scaling the asteroid rock mesh)
    const isInitialPortrait = isPortraitMobileViewport(isMobile, size.width, size.height);
    const initialScaleX = isInitialPortrait && !isSealAligned ? PORTRAIT_ELLIPSE_SCALE_X : 1;
    const initialScaleZ = isInitialPortrait && !isSealAligned ? PORTRAIT_ELLIPSE_SCALE_Z : 1;
    const rxScaleRef = useRef(initialScaleX);
    const rzScaleRef = useRef(initialScaleZ);

    // Rotating +Y carries the node from +X toward -Z, so "behind" is +Z (and the reverse).
    const trailTilt = data.orbitSpeed < 0 ? -Math.PI / 2 : Math.PI / 2;
    const headDirection = data.orbitSpeed < 0 ? 1 : -1;
    const initialHead = (((headDirection * initialAngle) / TWO_PI) % 1 + 1) % 1;

    // Inner asteroids are pulled in first; slight wave stagger across the system
    const swallowStagger = index * 0.065;
    const swallowDuration = 1.08;
    const verticalLiftSign = index % 2 === 0 ? 1 : -1;

    // Place the asteroid and lock the trail head synchronously before first paint (never via JSX
    // position/rotation props that would reset the live orbit on hover/selection re-renders).
    useLayoutEffect(() => {
        const angle = angleRef.current;
        const posX = Math.cos(angle) * data.orbitDistance * rxScaleRef.current;
        const posZ = -Math.sin(angle) * data.orbitDistance * rzScaleRef.current;
        if (asteroidCarrierRef.current) {
            asteroidCarrierRef.current.position.set(posX, 0, posZ);
            if (posX * posX + posZ * posZ > 1e-6) {
                asteroidCarrierRef.current.rotation.y = Math.atan2(-posZ, posX);
            }
        }
        trailRef.current?.setEllipse(rxScaleRef.current, rzScaleRef.current);
        trailRef.current?.setHead((headDirection * angle) / TWO_PI);
    }, [data.orbitDistance, headDirection]);

    useFrame((state, delta) => {
        const dt = Math.min(delta, 0.05);
        // Match CameraController's 0.25s step cap so swallow choreography stays synced even at low FPS
        const swallowStep = Math.min(Math.max(delta, 0), 0.25);
        const phase = useAppStore.getState().tsukuyomiPhase;

        // Smoothly damp ellipse -> circle during Infinite Tsukuyomi's zenith seal or landscape/desktop
        const isPortrait = isPortraitMobileViewport(isMobile, state.size.width, state.size.height);
        const forceCircular = phase === "aligning" || phase === "seal";
        const targetRxScale = isPortrait && !forceCircular ? PORTRAIT_ELLIPSE_SCALE_X : 1;
        const targetRzScale = isPortrait && !forceCircular ? PORTRAIT_ELLIPSE_SCALE_Z : 1;
        damp(rxScaleRef, "current", targetRxScale, 0.35, dt);
        damp(rzScaleRef, "current", targetRzScale, 0.35, dt);
        const rxScale = rxScaleRef.current;
        const rzScale = rzScaleRef.current;

        // Drive continuous swallow clock: advances 0 -> 1.65s during awakening/aligning/seal, reverses smoothly on waking/idle
        if (phase === "awakening" || phase === "aligning" || phase === "seal") {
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
        const currentRadius = data.orbitDistance * (1 - fall);
        const yArc = Math.sin(u * Math.PI) * 0.72 * verticalLiftSign * (1 - fall * 0.45);
        // Stay full size on approach, then shrink cleanly inside Redmoon's corona
        const scale = u <= 0.001 ? 1 : THREE.MathUtils.smoothstep(currentRadius, 1.5, 3.6);

        const speedMultiplier = phase !== "idle" ? 0.08 : activeAsteroid ? 0.05 : 1;
        angleRef.current += data.orbitSpeed * delta * speedMultiplier;

        // Keep the glowing trail head and elliptical spine locked to the live orbital angle
        if (trailRef.current) {
            trailRef.current.setEllipse(rxScale, rzScale);
            trailRef.current.setHead((headDirection * angleRef.current) / TWO_PI);
        }

        // Conservation of angular momentum: asteroids whip inward in a tight spiral as radius shrinks
        const spinDir = data.orbitSpeed < 0 ? -1 : 1;
        const totalAngle = angleRef.current + fall * fall * 3.9 * spinDir;
        const posX = Math.cos(totalAngle) * currentRadius * rxScale;
        const posZ = -Math.sin(totalAngle) * currentRadius * rzScale;

        if (asteroidCarrierRef.current) {
            asteroidCarrierRef.current.position.set(posX, yArc, posZ);
            // Keep local +X pointed radially outward from Redmoon so focused showcase orientation matches CameraController
            if (posX * posX + posZ * posZ > 1e-6) {
                asteroidCarrierRef.current.rotation.y = Math.atan2(-posZ, posX);
            }
            asteroidCarrierRef.current.scale.setScalar(scale);
            asteroidCarrierRef.current.visible = scale > 0.005;
        }
    });

    return (
        <group>
            {/* Fixed in world XZ; its shader spine & uHead track the asteroid's live elliptical position */}
            <group rotation={[trailTilt, 0, 0]}>
                <OrbitTrail
                    ref={trailRef}
                    radius={data.orbitDistance}
                    scaleX={initialScaleX}
                    scaleZ={initialScaleZ}
                    initialHead={initialHead}
                    color={isSealAligned ? "#ff2e2e" : signature.glowHex}
                    baseColor={isSealAligned ? "#ff2626" : "#6B7280"}
                    baseOpacity={isSealAligned ? 0.46 : 0.12}
                    intensity={isTsukuyomi ? 1.2 : isSelected ? 1.1 : hovered ? 1.6 : 0.9}
                    gap={isSealAligned ? 0 : data.visualAsset.size * 1.15}
                    dust={isMobile ? 40 : 90}
                />
            </group>
            {/* Undistorted spherical asteroid carrier moving along the elliptical path */}
            <group ref={asteroidCarrierRef}>
                <Asteroid data={data} hovered={hovered} onHoverChange={setHovered} />
            </group>
        </group>
    );
}
