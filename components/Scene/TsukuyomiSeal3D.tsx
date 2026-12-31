"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { damp } from "maath/easing";
import { useAppStore } from "@/store/useAppStore";
import {
    SEAL_INNER_RADIUS,
    SEAL_MID_RADIUS,
    SEAL_OUTER_RADIUS,
    SEAL_SPOKE_DIAG,
    SEAL_SPOKE_HORIZ,
    SEAL_SPOKE_VERT,
} from "./lib/tsukuyomiLayout";

const SEAL_VERTEX = /* glsl */ `
varying vec2 vPos;
void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/**
 * Procedural 3D chakra seal rendered on the XZ orbital plane as the camera rises
 * toward zenith. Combines 3 concentric crackling rings and 8 radial spokes (4 longer
 * cardinal axes + 4 diagonals) matching the Soul-Body Separation seal geometry so
 * the 3D orbits collapse seamlessly into the 2D seal takeover.
 */
const SEAL_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uProgress;
uniform float uFade;
varying vec2 vPos;

float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

float noise1d(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash21(vec2(i, 1.7)), hash21(vec2(i + 1.0, 1.7)), u);
}

// Organic chakra-flame jitter along radial or circular paths
float crackle(float s, float t) {
    float n1 = noise1d(s * 6.0 + t * 2.4) - 0.5;
    float n2 = noise1d(s * 17.0 - t * 4.2) - 0.5;
    return n1 * 0.24 + n2 * 0.11;
}

void main() {
    if (uFade <= 0.002) discard;

    float r = length(vPos);
    float angle = atan(vPos.y, vPos.x);

    // Three concentric seal circles matching tsukuyomiLayout.ts identically
    float rInner = ${SEAL_INNER_RADIUS.toFixed(2)};
    float rMid = ${SEAL_MID_RADIUS.toFixed(2)};
    float rOuter = ${SEAL_OUTER_RADIUS.toFixed(2)};

    float j1 = crackle(angle * 4.0, uTime) * 0.22;
    float j2 = crackle(angle * 9.0 + 3.1, uTime * 1.15) * 0.34;
    float j3 = crackle(angle * 13.0 + 7.4, uTime * 0.95) * 0.42;

    float revealInner = smoothstep(0.0, 0.38, uProgress);
    float revealMid = smoothstep(0.18, 0.65, uProgress);
    float revealOuter = smoothstep(0.35, 0.88, uProgress);

    float dR1 = abs(r - (rInner + j1));
    float dR2 = abs(r - (rMid + j2));
    float dR3 = abs(r - (rOuter + j3));

    float ring1 = (exp(-dR1 * 9.5) + exp(-dR1 * 2.8) * 0.38) * revealInner;
    float ring2 = (exp(-dR2 * 7.0) + exp(-dR2 * 2.2) * 0.35) * revealMid;
    float ring3 = (exp(-dR3 * 6.0) + exp(-dR3 * 1.9) * 0.35) * revealOuter;

    // 8 radial spokes every 45 deg (PI/4), starting from the inner ring outward
    const float SECTOR = 0.78539816; // PI / 4
    float spokeIdx = floor((angle + SECTOR * 0.5) / SECTOR);
    float nearestAngle = spokeIdx * SECTOR;
    float dAng = abs(angle - nearestAngle);
    // Distance perpendicular to the nearest spoke ray
    float perp = abs(sin(dAng)) * r;

    // Horizontal spokes (0, +-PI) extend furthest like Image 1; ratios match 2D seal 1:1
    float absIdx = abs(spokeIdx);
    float isHorizontal = step(absIdx, 0.5) + step(3.5, absIdx);
    float isVertical = step(1.5, absIdx) * step(absIdx, 2.5);
    float maxSpokeR = isHorizontal > 0.5 ? ${SEAL_SPOKE_HORIZ.toFixed(2)} : (isVertical > 0.5 ? ${SEAL_SPOKE_VERT.toFixed(2)} : ${SEAL_SPOKE_DIAG.toFixed(2)});
    float spokeReach = mix(rInner, maxSpokeR, smoothstep(0.12, 0.95, uProgress));

    float spokeJitter = crackle(r * 0.48 + spokeIdx * 5.3, uTime * 1.2) * 0.28;
    float dSpoke = abs(perp + spokeJitter * smoothstep(rInner, rInner + 2.0, r));
    float spokeMask =
        smoothstep(rInner - 0.3, rInner + 0.4, r) *
        smoothstep(spokeReach + 0.9, spokeReach - 0.6, r);
    float spokes = (exp(-dSpoke * 8.5) + exp(-dSpoke * 2.5) * 0.36) * spokeMask;

    // Faint inner cross connecting the moon center to the inner ring
    float coreCrossMask = smoothstep(2.3, 2.7, r) * smoothstep(rInner + 0.4, rInner - 0.2, r);
    float coreCross = exp(-dSpoke * 9.0) * coreCrossMask * revealInner * 0.7;

    float intensity = max(max(ring1, ring2), max(ring3, max(spokes, coreCross)));
    // Subtle organic chakra flicker along the lines
    float shimmer = 0.84 + 0.24 * noise1d(r * 1.8 + angle * 5.0 - uTime * 3.0);
    intensity *= shimmer * uFade;

    if (intensity < 0.008) discard;

    // Hot salmon-white filament core fading to vivid crimson bloom halo
    vec3 crimson = vec3(1.15, 0.08, 0.06);
    vec3 hotCore = vec3(1.85, 0.72, 0.56);
    vec3 color = mix(crimson, hotCore, smoothstep(0.55, 1.25, intensity));

    gl_FragColor = vec4(color * intensity * 1.25, clamp(intensity, 0.0, 1.0));
}
`;

export default function TsukuyomiSeal3D() {
    const meshRef = useRef<THREE.Mesh>(null);
    const progressRef = useRef(0);
    const fadeRef = useRef(0);

    const material = useMemo(
        () =>
            new THREE.ShaderMaterial({
                uniforms: {
                    uTime: { value: 0 },
                    uProgress: { value: 0 },
                    uFade: { value: 0 },
                },
                vertexShader: SEAL_VERTEX,
                fragmentShader: SEAL_FRAGMENT,
                transparent: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide,
            }),
        [],
    );

    useEffect(() => () => material.dispose(), [material]);

    useFrame((state, delta) => {
        const dt = Math.min(delta, 0.05);
        const phase = useAppStore.getState().tsukuyomiPhase;

        const targetProgress =
            phase === "aligning" || phase === "seal"
                ? 1
                : phase === "awakening"
                  ? 0.22
                  : phase === "monologue"
                    ? 0.14
                    : 0;
        const targetFade =
            phase === "aligning"
                ? 1
                : phase === "awakening"
                  ? 0.18
                  : 0;

        damp(progressRef, "current", targetProgress, phase === "aligning" ? 0.42 : 0.32, dt);
        damp(
            fadeRef,
            "current",
            targetFade,
            phase === "seal" || phase === "waking" || phase === "diving" ? 0.2 : 0.34,
            dt,
        );

        material.uniforms.uTime.value = state.clock.elapsedTime;
        material.uniforms.uProgress.value = progressRef.current;
        material.uniforms.uFade.value = fadeRef.current;

        if (meshRef.current) {
            meshRef.current.visible = fadeRef.current > 0.004;
            // Keep the 8 radial spokes cleanly axis-aligned so 3D zenith locks onto the 2D seal cross
            meshRef.current.rotation.z = 0;
        }
    });

    return (
        <mesh
            ref={meshRef}
            visible={false}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.02, 0]}
            material={material}
            raycast={() => null}
        >
            <planeGeometry args={[52, 52, 1, 1]} />
        </mesh>
    );
}
