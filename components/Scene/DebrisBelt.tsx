"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { damp } from "maath/easing";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { createRng } from "@/utils/random";
import {
    PORTRAIT_DEBRIS_INNER_RADIUS,
    PORTRAIT_DEBRIS_OUTER_RADIUS,
    PORTRAIT_ORRERY_TILT_Z,
} from "./lib/portraitOrrery";
import { getRockGeometry } from "./lib/rockGeometry";
import { createRockMaterial } from "./lib/rockMaterial";

const DESKTOP_COUNT = 400;
const MOBILE_COUNT = 120;
const INNER_RADIUS = 6.2;
const OUTER_RADIUS = 16;

interface Fragment {
    angle: number;
    radius: number;
    height: number;
    speed: number;
    scale: THREE.Vector3;
    axis: THREE.Vector3;
    spin: number;
    phase: number;
    stagger: number;
}

/** A belt of tumbling fragments between the moon and the outer orbits, all in one draw call. */
export default function DebrisBelt() {
    const tiltGroupRef = useRef<THREE.Group>(null);
    const hasInitTiltRef = useRef(false);
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const isMobile = useIsMobile();
    const viewportSize = useThree((state) => state.size);
    const isPortraitMobile = isMobile && viewportSize.width < viewportSize.height;
    const count = isMobile ? MOBILE_COUNT : DESKTOP_COUNT;
    const innerRadius = isPortraitMobile ? PORTRAIT_DEBRIS_INNER_RADIUS : INNER_RADIUS;
    const outerRadius = isPortraitMobile ? PORTRAIT_DEBRIS_OUTER_RADIUS : OUTER_RADIUS;
    const clock = useRef(0);
    const swallowClock = useRef(0);

    useLayoutEffect(() => {
        if (hasInitTiltRef.current || !tiltGroupRef.current) return;
        const phase = useAppStore.getState().tsukuyomiPhase;
        const alignFlat = phase === "monologue" || phase === "aligning" || phase === "seal";
        tiltGroupRef.current.rotation.z = isPortraitMobile && !alignFlat ? PORTRAIT_ORRERY_TILT_Z : 0;
        hasInitTiltRef.current = true;
    }, [isPortraitMobile]);

    const geometry = useMemo(() => getRockGeometry("debris", isMobile ? 1 : 3), [isMobile]);
    // On mobile, use lightweight MeshStandardMaterial instead of the 27-tap triplanar rock shader
    const material = useMemo(() => {
        if (isMobile) {
            return new THREE.MeshStandardMaterial({
                color: "#8a7770",
                roughness: 0.9,
                metalness: 0.15,
            });
        }
        return createRockMaterial({ color: "#8a7770", detailScale: 0.3, bump: 0.02 }).material;
    }, [isMobile]);
    useEffect(() => () => material.dispose(), [material]);

    const fragments = useMemo<Fragment[]>(() => {
        const rng = createRng("belt");
        return Array.from({ length: count }, () => {
            // Dense near the inner edge, thinning outward
            const radius = innerRadius + (outerRadius - innerRadius) * rng() ** 2.2;
            const size = 0.018 + rng() ** 4 * 0.075;
            const radialFrac = (radius - innerRadius) / (outerRadius - innerRadius);
            const phase = rng() * Math.PI * 2;
            return {
                angle: rng() * Math.PI * 2,
                radius,
                height: (rng() + rng() + rng() - 1.5) * (0.35 + radius * 0.035),
                speed: 0.9 / Math.pow(radius, 1.1), // inner fragments overtake outer ones
                scale: new THREE.Vector3(size * (0.8 + rng() * 0.6), size * (0.75 + rng() * 0.45), size),
                axis: new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize(),
                spin: (0.3 + rng() * 1.6) * (rng() < 0.5 ? -1 : 1),
                phase,
                // Inner fragments get pulled into the crimson eye first
                stagger: radialFrac * 0.32 + rng() * 0.12,
            };
        });
    }, [count, innerRadius, outerRadius]);

    const scratch = useMemo(
        () => ({
            matrix: new THREE.Matrix4(),
            position: new THREE.Vector3(),
            rotation: new THREE.Quaternion(),
            scale: new THREE.Vector3(),
        }),
        [],
    );

    useFrame((_, delta) => {
        const mesh = meshRef.current;
        if (!mesh) return;
        const dt = Math.min(delta, 0.05);
        // Match CameraController's 0.25s step cap so debris absorption finishes cleanly before Beat 2 close-up
        const swallowStep = Math.min(Math.max(delta, 0), 0.25);
        const phase = useAppStore.getState().tsukuyomiPhase;

        if (tiltGroupRef.current) {
            const alignFlat = phase === "monologue" || phase === "aligning" || phase === "seal";
            const targetTiltZ = isPortraitMobile && !alignFlat ? PORTRAIT_ORRERY_TILT_Z : 0;
            damp(tiltGroupRef.current.rotation, "z", targetTiltZ, 0.45, dt);
        }

        const isSwallowing =
            phase === "awakening" ||
            phase === "diving" ||
            phase === "monologue" ||
            phase === "aligning" ||
            phase === "seal";
        if (isSwallowing) {
            swallowClock.current = Math.min(swallowClock.current + swallowStep, 1.65);
        } else if (swallowClock.current > 0) {
            swallowClock.current = Math.max(swallowClock.current - swallowStep * 1.5, 0);
        }

        // Hide completely once every fragment has been absorbed into the Moon
        const fullyAbsorbed = swallowClock.current >= 1.55;
        mesh.visible = !fullyAbsorbed;
        if (fullyAbsorbed) return;

        clock.current += dt * (phase !== "idle" ? 0.2 : activeAsteroid ? 0.15 : 1);
        const time = clock.current;
        const swallowT = swallowClock.current;
        const { matrix, position, rotation, scale } = scratch;

        for (let i = 0; i < count; i++) {
            const f = fragments[i];
            const u = swallowT > 0 ? THREE.MathUtils.clamp((swallowT - f.stagger) / 1.0, 0, 1) : 0;
            const fall = u > 0 ? Math.pow(u, 2.2) : 0;
            const r = f.radius * (1 - fall);
            const sMult = u > 0 ? THREE.MathUtils.smoothstep(r, 1.55, 3.2) : 1;

            // Spiral inward as gravity tightens around Redmoon
            const angle = f.angle - f.speed * time - fall * fall * 4.2;
            const y = (f.height + Math.sin(time * 0.3 + f.phase) * 0.06) * (1 - fall * 0.85);

            position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
            rotation.setFromAxisAngle(f.axis, f.phase + f.spin * (time + fall * 2.5));
            scale.copy(f.scale).multiplyScalar(sMult);
            mesh.setMatrixAt(i, matrix.compose(position, rotation, scale));
        }
        mesh.instanceMatrix.needsUpdate = true;
    });

    return (
        <group ref={tiltGroupRef}>
            <instancedMesh
                key={count}
                ref={meshRef}
                args={[geometry, material, count]}
                frustumCulled={false}
                raycast={() => null}
            />
        </group>
    );
}
