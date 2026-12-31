"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture, useCursor, Float } from "@react-three/drei";
import * as THREE from "three";
import { damp, damp3 } from "maath/easing";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { SCENE_ASSETS } from "@/lib/sceneAssets";
import { createMoonMaterials, MOON_RADIUS } from "./lib/moonMaterial";
import { DESKTOP_LOGO_RING_RADII, PORTRAIT_LOGO_RING_RADII } from "./lib/portraitOrrery";
import Embers from "./Embers";
import OrbitTrail from "./OrbitTrail";

const LIGHT_INTENSITY = 210;

// Orbiting logo ring component
function OrbitingLogoRing({
    radius,
    speed,
    rotationAxis,
    logoTexture,
    hovered,
    count = 4,
    logoScale = 0.6
}: {
    radius: number;
    speed: number;
    rotationAxis: 'x' | 'y' | 'z';
    logoTexture: THREE.Texture;
    hovered: boolean;
    count?: number;
    logoScale?: number;
}) {
    const groupRef = useRef<THREE.Group>(null);

    useFrame((state, delta) => {
        if (groupRef.current) {
            const rotSpeed = hovered ? speed * 1.5 : speed;
            if (rotationAxis === 'x') groupRef.current.rotation.x += delta * rotSpeed;
            if (rotationAxis === 'y') groupRef.current.rotation.y += delta * rotSpeed;
            if (rotationAxis === 'z') groupRef.current.rotation.z += delta * rotSpeed;
        }
    });

    const positions = useMemo(() => {
        return Array.from({ length: count }, (_, i) => {
            const angle = (i / count) * Math.PI * 2;
            return new THREE.Vector3(
                Math.cos(angle) * radius,
                0,
                Math.sin(angle) * radius
            );
        });
    }, [count, radius]);

    return (
        <group ref={groupRef}>
            {positions.map((pos, i) => (
                <mesh key={i} position={pos} rotation={[0, -Math.atan2(pos.z, pos.x) + Math.PI / 2, 0]}>
                    <planeGeometry args={[logoScale * 2.2, logoScale * 0.55]} />
                    <meshBasicMaterial
                        map={logoTexture}
                        color="#ff6a5a"
                        transparent={true}
                        opacity={hovered ? 0.9 : 0.55}
                        side={THREE.DoubleSide}
                        depthWrite={false}
                    />
                </mesh>
            ))}
        </group>
    );
}

export default function Redmoon() {
    const triggerPulse = useAppStore((state) => state.triggerPulse);
    const isMobile = useIsMobile();
    const size = useThree((state) => state.size);
    const isPortraitMobile = isMobile && size.width < size.height;
    const [logoRadius1, logoRadius2, logoRadius3] = isPortraitMobile
        ? PORTRAIT_LOGO_RING_RADII
        : DESKTOP_LOGO_RING_RADII;
    const coreRef = useRef<THREE.Mesh>(null);
    const groupRef = useRef<THREE.Group>(null);
    const lightRef = useRef<THREE.PointLight>(null);
    const ringRef1 = useRef<THREE.Group>(null);
    const ringRef2 = useRef<THREE.Group>(null);
    const ringRef3 = useRef<THREE.Group>(null);

    const [hovered, setHover] = useState(false);
    useCursor(hovered);

    const logoTexture = useTexture(SCENE_ASSETS.logo);
    logoTexture.anisotropy = 16;

    const moon = useMemo(() => createMoonMaterials(logoTexture, isMobile), [logoTexture, isMobile]);
    useEffect(
        () => () => {
            moon.surface.dispose();
            moon.corona.dispose();
        },
        [moon],
    );

    useFrame((state, delta) => {
        const dt = Math.min(delta, 0.05);
        const time = state.clock.elapsedTime;

        // Hovering stirs the surface; a click flares it
        const pulsing = Date.now() - useAppStore.getState().lastInteractionTime < 600;
        const { uTime, uEnergy } = moon.uniforms;
        damp(uEnergy, "value", pulsing ? 2 : hovered ? 1 : 0, 0.2, dt);
        uTime.value += dt * (1 + uEnergy.value * 1.5);

        if (lightRef.current) {
            const flicker = Math.sin(time * 0.8) * 0.04 + Math.sin(time * 2.3) * 0.02;
            lightRef.current.intensity = LIGHT_INTENSITY * (1 + flicker + uEnergy.value * 0.35);
        }

        if (coreRef.current) {
            coreRef.current.rotation.y += dt * (hovered ? 0.08 : 0.04);
            coreRef.current.rotation.x = Math.sin(time * 0.15) * 0.05;
            coreRef.current.rotation.z = Math.cos(time * 0.1) * 0.03;
        }

        // Orbital rings - different speeds and directions
        if (ringRef1.current) {
            ringRef1.current.rotation.z += dt * 0.15;
            ringRef1.current.rotation.x = Math.sin(time * 0.2) * 0.1;
        }
        if (ringRef2.current) {
            ringRef2.current.rotation.z -= dt * 0.1;
            ringRef2.current.rotation.y += dt * 0.05;
        }
        if (ringRef3.current) {
            ringRef3.current.rotation.x += dt * 0.08;
            ringRef3.current.rotation.z = Math.cos(time * 0.15) * 0.15;
        }

        if (groupRef.current) {
            damp3(groupRef.current.scale, hovered ? 1.05 : 1, 0.15, dt);
        }
    });

    return (
        <group
            ref={groupRef}
            onPointerOver={(e) => {
                if (e.pointerType !== "mouse") return;
                setHover(true);
            }}
            onPointerOut={(e) => {
                if (e.pointerType !== "mouse") return;
                setHover(false);
            }}
            onClick={(e) => {
                if (e.delta > 10) return;
                e.stopPropagation();
                triggerPulse();
            }}
        >
            {/* The moon is the system's sun: warm crimson bounce without crushing non-red rock hues. */}
            <pointLight ref={lightRef} color="#ff6a4f" intensity={LIGHT_INTENSITY} decay={2} />

            <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.3}>
                <mesh ref={coreRef} material={moon.surface}>
                    <sphereGeometry args={[MOON_RADIUS, 96, 64]} />
                </mesh>
                <mesh material={moon.corona} raycast={() => null}>
                    <sphereGeometry args={[moon.coronaRadius, 48, 32]} />
                </mesh>
            </Float>

            {/* Rings */}
            <group ref={ringRef1} rotation={[Math.PI / 2, 0, 0]}>
                <OrbitTrail radius={3.28} tube={0.02} color="#ff2020" baseColor="#ff2020" baseOpacity={0.38} length={0.8} intensity={hovered ? 0.9 : 0.4} spin={0.09} />
            </group>
            <group ref={ringRef2} rotation={[Math.PI / 3, Math.PI / 4, 0]}>
                <OrbitTrail radius={3.85} tube={0.016} color="#ff3030" baseColor="#ff3030" baseOpacity={0.26} length={0.8} intensity={hovered ? 0.7 : 0.3} spin={-0.06} />
            </group>
            <group ref={ringRef3} rotation={[0, 0, Math.PI / 6]}>
                <OrbitTrail radius={4.24} tube={0.014} color="#ff4848" baseColor="#ff4040" baseOpacity={0.18} length={0.8} intensity={hovered ? 0.6 : 0.25} spin={0.045} />
            </group>

            {/* Rings of logos orbiting at different speeds */}
            <OrbitingLogoRing
                radius={logoRadius1}
                speed={0.3}
                rotationAxis="y"
                logoTexture={logoTexture}
                hovered={hovered}
                count={6}
                logoScale={0.5}
            />

            <group rotation={[Math.PI / 3, 0, 0]}>
                <OrbitingLogoRing
                    radius={logoRadius2}
                    speed={-0.2}
                    rotationAxis="y"
                    logoTexture={logoTexture}
                    hovered={hovered}
                    count={4}
                    logoScale={0.4}
                />
            </group>

            <group rotation={[0, 0, Math.PI / 4]}>
                <OrbitingLogoRing
                    radius={logoRadius3}
                    speed={0.15}
                    rotationAxis="y"
                    logoTexture={logoTexture}
                    hovered={hovered}
                    count={8}
                    logoScale={0.35}
                />
            </group>

            <Embers count={140} innerRadius={2.7} radius={5.5} size={0.07} color="#ff5a3c" opacity={hovered ? 1.1 : 0.7} speed={hovered ? 2 : 1} />
            <Embers count={60} innerRadius={5} radius={9} size={0.05} color="#ff7a5c" opacity={0.45} />
        </group>
    );
}
