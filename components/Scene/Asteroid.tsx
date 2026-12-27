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
import AsteroidLabel from "./AsteroidLabel";
import Embers from "./Embers";

const ROCK_COLOR = new THREE.Color("#8d7f78");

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

    const geometry = useMemo(() => getRockGeometry(data.id, isMobile ? 20 : 40), [data.id, isMobile]);

    // Mostly bare rock, tinted just enough toward the brand color to tell products apart.
    const rock = useMemo(
        () => createRockMaterial({ color: ROCK_COLOR.clone().lerp(new THREE.Color(color), 0.22), glowColor: color }),
        [color],
    );
    useEffect(() => () => rock.material.dispose(), [rock]);

    const handleSelect = () => setActiveAsteroid(isSelected ? null : data.id);
    const handleHoverStart = () => onHoverChange(true);
    const handleHoverEnd = () => onHoverChange(false);

    useFrame((_, delta) => {
        if (!meshRef.current) return;
        const dt = Math.min(delta, 0.05);

        // Slow tumble
        const spin = motion.rotationSpeed * (hovered ? 2 : 1) * dt;
        meshRef.current.rotation.y += spin;
        meshRef.current.rotation.x += spin * 0.4;

        const targetScale = isSelected ? 1.25 : hovered ? 1.15 : 1;
        damp3(meshRef.current.scale, targetScale, 0.12, dt);

        damp(rock.uniforms.uGlow, "value", isSelected ? 1.3 : hovered ? 1 : 0.3, 0.2, dt);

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
