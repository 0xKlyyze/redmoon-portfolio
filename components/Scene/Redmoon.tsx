"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture, useCursor, Float } from "@react-three/drei";
import * as THREE from "three";
import { damp, damp3 } from "maath/easing";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { SCENE_ASSETS } from "@/lib/sceneAssets";
import { unlockTsukuyomiAudio } from "@/utils/tsukuyomiAudio";
import { createMoonMaterials, MOON_RADIUS } from "./lib/moonMaterial";
import { SEAL_MOON_SCALE } from "./lib/tsukuyomiLayout";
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
    dimmed = false,
    count = 4,
    logoScale = 0.6
}: {
    radius: number;
    speed: number;
    rotationAxis: 'x' | 'y' | 'z';
    logoTexture: THREE.Texture;
    hovered: boolean;
    dimmed?: boolean;
    count?: number;
    logoScale?: number;
}) {
    const groupRef = useRef<THREE.Group>(null);
    const opacityRef = useRef(0.55);

    useFrame((_, delta) => {
        const dt = Math.min(delta, 0.05);
        const targetOpacity = dimmed ? 0 : hovered ? 0.9 : 0.55;
        damp(opacityRef, "current", targetOpacity, dimmed ? 0.09 : 0.25, dt);

        if (groupRef.current) {
            groupRef.current.visible = opacityRef.current > 0.01;
            const rotSpeed = hovered ? speed * 1.5 : speed;
            if (rotationAxis === 'x') groupRef.current.rotation.x += dt * rotSpeed;
            if (rotationAxis === 'y') groupRef.current.rotation.y += dt * rotSpeed;
            if (rotationAxis === 'z') groupRef.current.rotation.z += dt * rotSpeed;

            groupRef.current.children.forEach((child) => {
                const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
                if (mat) mat.opacity = opacityRef.current;
            });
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
                        opacity={0.55}
                        side={THREE.DoubleSide}
                        depthWrite={false}
                    />
                </mesh>
            ))}
        </group>
    );
}

export default function Redmoon() {
    const registerMoonClick = useAppStore((state) => state.registerMoonClick);
    const tsukuyomiPhase = useAppStore((state) => state.tsukuyomiPhase);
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
    const spinVelocityRef = useRef(0);
    const awakeningClockRef = useRef(0);

    const isTsukuyomi = tsukuyomiPhase !== "idle";
    const isSeal = tsukuyomiPhase === "seal";

    const [hovered, setHover] = useState(false);
    useCursor(hovered && !isTsukuyomi);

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
        const appState = useAppStore.getState();

        // Decay resonance charge gently if the visitor pauses clicking
        if (appState.tsukuyomiPhase === "idle" && appState.tsukuyomiClicks > 0) {
            appState.decayMoonClicks();
        }

        const phase = appState.tsukuyomiPhase;
        const clicks = appState.tsukuyomiClicks;
        const activeTsukuyomi =
            phase === "awakening" ||
            phase === "diving" ||
            phase === "monologue" ||
            phase === "aligning" ||
            phase === "seal";

        if (phase === "awakening") {
            awakeningClockRef.current += Math.min(Math.max(delta, 0), 0.25);
        } else if (phase === "idle" || phase === "waking") {
            awakeningClockRef.current = 0;
        }
        // Subtle absorption swell as asteroids & debris plunge into the moon (~0.7s..1.45s)
        const absorbPulse =
            phase === "awakening"
                ? Math.exp(-Math.pow((awakeningClockRef.current - 1.18) / 0.32, 2))
                : 0;

        // Hovering stirs the surface; a click flares it; Tsukuyomi sustains intense energy
        const pulsing = Date.now() - appState.lastInteractionTime < 600;
        const { uTime, uEnergy, uTsukuyomi, uRevealRings, uEyeSpin, uSealView } = moon.uniforms;

        const targetSealView =
            phase === "monologue" || phase === "aligning" || phase === "seal" ? 1 : 0;
        damp(uSealView, "value", targetSealView, 0.35, dt);

        const targetEnergy = activeTsukuyomi
            ? phase === "awakening"
                ? 0.85 + absorbPulse * 0.65
                : phase === "diving"
                  ? 0.95
                  : 0.65
            : pulsing
              ? 2
              : hovered
                ? 1
                : clicks * 0.22;
        damp(uEnergy, "value", targetEnergy, 0.22, dt);
        uTime.value += dt * (1 + uEnergy.value * 1.4);

        // Progressive Rinne Sharingan reveal on clicks 1..4 -> full blazing eye on click 5
        let targetTsukuyomi = 0;
        let targetReveal = 0;
        if (activeTsukuyomi) {
            targetTsukuyomi = 1.0;
            targetReveal = 3.5;
        } else if (phase === "idle" && clicks > 0) {
            targetTsukuyomi = clicks === 1 ? 0.16 : clicks === 2 ? 0.32 : clicks === 3 ? 0.5 : 0.7;
            targetReveal = clicks === 1 ? 0.95 : clicks === 2 ? 1.5 : clicks === 3 ? 2.35 : 3.25;
        }
        damp(uTsukuyomi, "value", targetTsukuyomi, activeTsukuyomi ? 0.34 : 0.26, dt);
        damp(uRevealRings, "value", targetReveal, activeTsukuyomi ? 0.3 : 0.24, dt);

        // Spin velocity surges dramatically on awakening/dive then settles into hypnotic drift
        const targetSpinVel =
            phase === "awakening" || phase === "diving"
                ? 1.55
                : phase === "monologue" || phase === "aligning" || phase === "seal"
                  ? 0.28
                  : clicks > 0
                    ? 0.18 + clicks * 0.14
                    : 0;
        damp(spinVelocityRef, "current", targetSpinVel, phase === "awakening" || phase === "diving" ? 0.4 : 0.55, dt);
        uEyeSpin.value += dt * spinVelocityRef.current;

        if (lightRef.current) {
            const flicker = Math.sin(time * 0.8) * 0.04 + Math.sin(time * 2.3) * 0.02;
            const tsukuyomiBoost = uTsukuyomi.value * 0.55;
            lightRef.current.intensity = LIGHT_INTENSITY * (1 + flicker + uEnergy.value * 0.35 + tsukuyomiBoost);
        }

        if (coreRef.current) {
            const spinMult = activeTsukuyomi ? 0.25 : hovered ? 0.08 : 0.04;
            coreRef.current.rotation.y += dt * spinMult;
            coreRef.current.rotation.x = Math.sin(time * 0.15) * (activeTsukuyomi ? 0.015 : 0.05);
            coreRef.current.rotation.z = Math.cos(time * 0.1) * (activeTsukuyomi ? 0.01 : 0.03);
        }

        // Flatten the 3 inner rings smoothly into the XZ orbital plane during monologue & zenith alignment
        const alignRings = phase === "monologue" || phase === "aligning" || phase === "seal";
        if (ringRef1.current) {
            if (alignRings) {
                damp(ringRef1.current.rotation, "x", Math.PI / 2, 0.45, dt);
                damp(ringRef1.current.rotation, "y", 0, 0.45, dt);
                ringRef1.current.rotation.z += dt * 0.22;
            } else {
                damp(ringRef1.current.rotation, "x", Math.PI / 2 + Math.sin(time * 0.2) * 0.1, 0.45, dt);
                damp(ringRef1.current.rotation, "y", 0, 0.45, dt);
                ringRef1.current.rotation.z += dt * 0.15;
            }
        }
        if (ringRef2.current) {
            if (alignRings) {
                damp(ringRef2.current.rotation, "x", Math.PI / 2, 0.45, dt);
                damp(ringRef2.current.rotation, "y", 0, 0.45, dt);
                ringRef2.current.rotation.z -= dt * 0.14;
            } else {
                damp(ringRef2.current.rotation, "x", Math.PI / 3, 0.55, dt);
                ringRef2.current.rotation.y += dt * 0.05;
                ringRef2.current.rotation.z -= dt * 0.1;
            }
        }
        if (ringRef3.current) {
            if (alignRings) {
                damp(ringRef3.current.rotation, "x", Math.PI / 2, 0.45, dt);
                damp(ringRef3.current.rotation, "y", 0, 0.45, dt);
                ringRef3.current.rotation.z += dt * 0.1;
            } else {
                ringRef3.current.rotation.x += dt * 0.08;
                damp(ringRef3.current.rotation, "y", 0, 0.5, dt);
                ringRef3.current.rotation.z = Math.cos(time * 0.15) * 0.15;
            }
        }

        if (groupRef.current) {
            const targetScale =
                phase === "monologue" || phase === "aligning" || phase === "seal"
                    ? SEAL_MOON_SCALE
                    : activeTsukuyomi
                      ? 1.08 + absorbPulse * 0.08
                      : hovered
                        ? 1.05
                        : 1 + clicks * 0.012;
            damp3(groupRef.current.scale, targetScale, 0.16, dt);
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
                unlockTsukuyomiAudio();
                registerMoonClick();
            }}
        >
            {/* The moon is the system's sun: warm crimson bounce without crushing non-red rock hues. */}
            <pointLight ref={lightRef} color="#ff6a4f" intensity={LIGHT_INTENSITY} decay={2} />

            {/* Keep speed non-zero while zeroing floatIntensity so drei resets Float position cleanly to (0,0,0) */}
            <Float speed={1.5} rotationIntensity={isTsukuyomi ? 0 : 0.1} floatIntensity={isTsukuyomi ? 0 : 0.3}>
                <mesh ref={coreRef} material={moon.surface}>
                    <sphereGeometry args={[MOON_RADIUS, 96, 64]} />
                </mesh>
                <mesh material={moon.corona} raycast={() => null}>
                    <sphereGeometry args={[moon.coronaRadius, 48, 32]} />
                </mesh>
            </Float>

            {/* Rings (fade cleanly during Stage 4 seal so the 2D chakra seal frames the 3D Akatsuki moon unobstructed) */}
            <group ref={ringRef1} rotation={[Math.PI / 2, 0, 0]}>
                <OrbitTrail radius={3.28} tube={0.02} color="#ff2020" baseColor="#ff2020" baseOpacity={isSeal ? 0 : isTsukuyomi ? 0.65 : 0.38} length={0.8} intensity={isSeal ? 0 : isTsukuyomi ? 1.2 : hovered ? 0.9 : 0.4} spin={0.09} />
            </group>
            <group ref={ringRef2} rotation={[Math.PI / 3, Math.PI / 4, 0]}>
                <OrbitTrail radius={3.85} tube={0.016} color="#ff3030" baseColor="#ff3030" baseOpacity={isSeal ? 0 : isTsukuyomi ? 0.45 : 0.26} length={0.8} intensity={isSeal ? 0 : isTsukuyomi ? 1.0 : hovered ? 0.7 : 0.3} spin={-0.06} />
            </group>
            <group ref={ringRef3} rotation={[0, 0, Math.PI / 6]}>
                <OrbitTrail radius={4.24} tube={0.014} color="#ff4848" baseColor="#ff4040" baseOpacity={isSeal ? 0 : isTsukuyomi ? 0.32 : 0.18} length={0.8} intensity={isSeal ? 0 : isTsukuyomi ? 0.85 : hovered ? 0.6 : 0.25} spin={0.045} />
            </group>

            {/* Rings of logos orbiting at different speeds */}
            <OrbitingLogoRing
                radius={logoRadius1}
                speed={0.3}
                rotationAxis="y"
                logoTexture={logoTexture}
                hovered={hovered}
                dimmed={isTsukuyomi}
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
                    dimmed={isTsukuyomi}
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
                    dimmed={isTsukuyomi}
                    count={8}
                    logoScale={0.35}
                />
            </group>

            <Embers count={140} innerRadius={2.7} radius={5.5} size={0.07} color="#ff5a3c" opacity={isTsukuyomi ? 1.25 : hovered ? 1.1 : 0.7} speed={isTsukuyomi ? 0.45 : hovered ? 2 : 1} />
            <Embers count={60} innerRadius={5} radius={9} size={0.05} color="#ff7a5c" opacity={isTsukuyomi ? 0.75 : 0.45} speed={isTsukuyomi ? 0.4 : 1} />
        </group>
    );
}
