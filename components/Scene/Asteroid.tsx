"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, Ring, useCursor } from "@react-three/drei";
import * as THREE from "three";
import { damp, damp3 } from "maath/easing";
import { AsteroidProps } from "@/types";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { createRng } from "@/utils/random";
import { getRockGeometry } from "./lib/rockGeometry";
import { createRockMaterial } from "./lib/rockMaterial";
import { carveImpactCrater, consumeAsteroidImpacts } from "./lib/moonImpacts";
import AsteroidLabel from "./AsteroidLabel";
import Embers from "./Embers";

const ROCK_BASE = new THREE.Color("#3b393e");
const FLECK_BASE = new THREE.Color("#e8e4e0");

/** Builds a rich mineral rock albedo and metallic fleck tint from a product's brand color. */
function deriveAsteroidColors(brandHex: string) {
    const brand = new THREE.Color(brandHex);
    const hsl = { h: 0, s: 0, l: 0 };
    brand.getHSL(hsl);

    // Keep the brand's own hue prominent while preserving stone-like depth and value range.
    const mineral = new THREE.Color().setHSL(
        hsl.h,
        THREE.MathUtils.clamp(hsl.s * 0.85, 0.08, 0.88),
        THREE.MathUtils.clamp(hsl.l * 0.56 + 0.1, 0.18, 0.44),
    );
    const rockColor = ROCK_BASE.clone().lerp(mineral, 0.8);
    const fleckColor = FLECK_BASE.clone().lerp(brand, 0.48);
    return { rockColor, fleckColor };
}

interface InteractiveAsteroidProps extends AsteroidProps {
    hovered: boolean;
    onHoverChange: (hovered: boolean) => void;
}

export default function Asteroid({ data, hovered, onHoverChange }: InteractiveAsteroidProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const ringRef = useRef<THREE.Group>(null);
    const isMobile = useIsMobile();

    const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const isSelected = activeAsteroid === data.id;

    useCursor(hovered);

    const { size, color } = data.visualAsset;

    // Unique but stable motion per asteroid
    const motion = useMemo(() => {
        const rng = createRng(data.id);
        return {
            initialRotation: new THREE.Euler(rng() * 6, rng() * 6, rng() * 6),
            rotationSpeed: 0.05 + rng() * 0.05,
            floatSpeed: 0.8 + rng() * 0.6,
            floatIntensity: 0.15 + rng() * 0.1,
            ringTilt: (rng() - 0.5) * Math.PI * 0.4,
            ringRotationSpeed: 0.1 + rng() * 0.15,
            particleCount: Math.floor(12 + rng() * 8),
        };
    }, [data.id]);

    // Clone per asteroid so projectile impacts can carve craters without mutating the shared cache.
    const geometry = useMemo(() => getRockGeometry(data.id, isMobile ? 20 : 40).clone(), [data.id, isMobile]);
    useEffect(() => () => geometry.dispose(), [geometry]);

    const impactState = useMemo(
        () => ({
            localHit: new THREE.Vector3(),
            impulse: new THREE.Vector3(),
            parentQuat: new THREE.Quaternion(),
            recoilOffset: new THREE.Vector3(),
            spinKick: new THREE.Vector3(),
        }),
        [],
    );

    // Rich mineral rock anchored in the product's brand color so every asteroid reads distinctly.
    const rock = useMemo(() => {
        const { rockColor, fleckColor } = deriveAsteroidColors(color);
        return createRockMaterial({ color: rockColor, glowColor: color, fleckColor });
    }, [color]);
    useEffect(() => () => rock.material.dispose(), [rock]);

    const handleSelect = () => setActiveAsteroid(isSelected ? null : data.id);
    const handleHoverStart = () => onHoverChange(true);
    const handleHoverEnd = () => onHoverChange(false);

    useFrame((_, delta) => {
        const mesh = meshRef.current;
        if (!mesh) return;
        const dt = Math.min(delta, 0.05);

        // Apply any pending Redmoon projectile impacts: carve rock, flash, and recoil.
        const impacts = consumeAsteroidImpacts(data.id);
        if (impacts.length > 0) {
            mesh.updateWorldMatrix(true, false);
            for (let i = 0; i < impacts.length; i++) {
                const impact = impacts[i];
                impactState.localHit.copy(impact.worldPoint);
                mesh.worldToLocal(impactState.localHit).normalize();

                carveImpactCrater(geometry, impactState.localHit, {
                    radius: 0.48 + (impact.strength - 0.85) * 0.16,
                    depth: 0.26 * impact.strength,
                    seed: impact.time * 0.001,
                });

                rock.uniforms.uImpactFlash.value = Math.min(1.4, rock.uniforms.uImpactFlash.value + impact.strength);

                // Push the asteroid away along the projectile vector in its parent's local frame.
                impactState.impulse.copy(impact.worldDirection);
                if (mesh.parent) {
                    mesh.parent.getWorldQuaternion(impactState.parentQuat).invert();
                    impactState.impulse.applyQuaternion(impactState.parentQuat);
                }
                impactState.recoilOffset
                    .addScaledVector(impactState.impulse, 0.28 * impact.strength)
                    .clampLength(0, 0.48);

                // Off-center torque jolt for a tactile rocky wobble.
                impactState.spinKick.x += (impactState.localHit.z * 1.4 + 0.4) * impact.strength;
                impactState.spinKick.y += (-impactState.localHit.x * 1.6 + 0.6) * impact.strength;
                impactState.spinKick.z += (impactState.localHit.y * 1.1) * impact.strength;
            }
        }

        // Slow tumble + decaying impact wobble
        const spin = motion.rotationSpeed * (hovered ? 2 : 1) * dt;
        mesh.rotation.y += spin + impactState.spinKick.y * dt;
        mesh.rotation.x += spin * 0.4 + impactState.spinKick.x * dt;
        mesh.rotation.z += impactState.spinKick.z * dt;
        damp3(impactState.spinKick, 0, 0.22, dt);

        damp3(impactState.recoilOffset, 0, 0.16, dt);
        mesh.position.copy(impactState.recoilOffset);

        const targetScale = isSelected ? 1.25 : hovered ? 1.15 : 1;
        damp3(mesh.scale, targetScale, 0.12, dt);

        damp(rock.uniforms.uGlow, "value", isSelected ? 1.35 : hovered ? 1.05 : 0.45, 0.2, dt);
        damp(rock.uniforms.uImpactFlash, "value", 0, 0.22, dt);

        if (ringRef.current) {
            ringRef.current.rotation.z += dt * motion.ringRotationSpeed * (hovered ? 1.5 : 1);
        }
    });

    return (
        <group>
            <AsteroidLabel
                name={data.name}
                logo={data.visualAsset.logo}
                color={color}
                size={size}
                isHovered={hovered}
                isSelected={isSelected}
                onSelect={handleSelect}
                onHoverStart={handleHoverStart}
                onHoverEnd={handleHoverEnd}
            />

            {/* Floating wrapper for gentle bobbing */}
            <Float speed={motion.floatSpeed} rotationIntensity={0.05} floatIntensity={motion.floatIntensity}>
                {/* Pointer target: a plain sphere, so hover does not raycast the dense rock mesh. */}
                <mesh
                    visible={false}
                    onClick={(e) => {
                        e.stopPropagation();
                        handleSelect();
                    }}
                    onPointerOver={handleHoverStart}
                    onPointerOut={handleHoverEnd}
                >
                    <sphereGeometry args={[size * 1.3, 16, 12]} />
                </mesh>

                {/* The camera controller finds this mesh by name. */}
                <group scale={size}>
                    <mesh
                        ref={meshRef}
                        name={data.id}
                        geometry={geometry}
                        material={rock.material}
                        rotation={motion.initialRotation}
                        raycast={() => null}
                    />
                </group>

                {/* Brand-colored ring */}
                <group ref={ringRef} rotation={[motion.ringTilt, 0, 0]}>
                    <Ring args={[size * 1.62, size * 1.66, 96]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
                        <meshBasicMaterial
                            color={color}
                            transparent
                            opacity={isSelected ? 0.7 : hovered ? 0.55 : 0.22}
                            side={THREE.DoubleSide}
                            depthWrite={false}
                        />
                    </Ring>
                </group>

                <Embers
                    count={motion.particleCount}
                    innerRadius={size * 1.2}
                    radius={size * 2}
                    size={size * 0.06}
                    speed={hovered ? 2 : 1}
                    opacity={isSelected ? 0.9 : hovered ? 0.8 : 0.35}
                    color={color}
                />
            </Float>
        </group>
    );
}
