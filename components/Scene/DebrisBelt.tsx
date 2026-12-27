"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { createRng } from "@/utils/random";
import { getRockGeometry } from "./lib/rockGeometry";
import { createRockMaterial } from "./lib/rockMaterial";

const COUNT = 400;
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
}

/** A belt of tumbling fragments between the moon and the outer orbits, all in one draw call. */
export default function DebrisBelt() {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const isMobile = useIsMobile();
    const clock = useRef(0);

    const geometry = useMemo(() => getRockGeometry("debris", isMobile ? 1 : 3), [isMobile]);
    const { material } = useMemo(() => createRockMaterial({ color: "#8a7770", detailScale: 0.3, bump: 0.02 }), []);
    useEffect(() => () => material.dispose(), [material]);

    const fragments = useMemo<Fragment[]>(() => {
        const rng = createRng("belt");
        return Array.from({ length: COUNT }, () => {
            // Dense near the inner edge, thinning outward
            const radius = INNER_RADIUS + (OUTER_RADIUS - INNER_RADIUS) * rng() ** 2.2;
            const size = 0.018 + rng() ** 4 * 0.075;
            return {
                angle: rng() * Math.PI * 2,
                radius,
                height: (rng() + rng() + rng() - 1.5) * (0.35 + radius * 0.035),
                speed: 0.9 / Math.pow(radius, 1.1), // inner fragments overtake outer ones
                scale: new THREE.Vector3(size * (0.8 + rng() * 0.6), size * (0.75 + rng() * 0.45), size),
                axis: new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize(),
                spin: (0.3 + rng() * 1.6) * (rng() < 0.5 ? -1 : 1),
                phase: rng() * Math.PI * 2,
            };
        });
    }, []);

    const scratch = useMemo(
        () => ({ matrix: new THREE.Matrix4(), position: new THREE.Vector3(), rotation: new THREE.Quaternion() }),
        [],
    );

    useFrame((_, delta) => {
        const mesh = meshRef.current;
        if (!mesh) return;
        // Match the slow motion the asteroids use while one is selected
        clock.current += Math.min(delta, 0.05) * (activeAsteroid ? 0.15 : 1);
        const time = clock.current;
        const { matrix, position, rotation } = scratch;

        for (let i = 0; i < COUNT; i++) {
            const f = fragments[i];
            const angle = f.angle - f.speed * time;
            position.set(
                Math.cos(angle) * f.radius,
                f.height + Math.sin(time * 0.3 + f.phase) * 0.06,
                Math.sin(angle) * f.radius,
            );
            rotation.setFromAxisAngle(f.axis, f.phase + f.spin * time);
            mesh.setMatrixAt(i, matrix.compose(position, rotation, f.scale));
        }
        mesh.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh
            ref={meshRef}
            args={[geometry, material, COUNT]}
            frustumCulled={false}
            raycast={() => null}
        />
    );
}
