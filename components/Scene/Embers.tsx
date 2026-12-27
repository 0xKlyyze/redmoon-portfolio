"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { damp } from "maath/easing";
import { createRng } from "@/utils/random";
import { SOFT_POINT } from "./lib/glsl";

interface EmbersProps {
    count: number;
    /** Radius of the cloud. */
    radius: number;
    /** Inner radius left empty, for clouds that surround something solid. */
    innerRadius?: number;
    /** Particle diameter in world units, glow included. */
    size: number;
    color: string;
    opacity: number;
    speed?: number;
}

const VERTEX = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uScale;
attribute vec4 aSeed;
varying float vAlpha;

void main() {
    vec3 drift = sin(uTime * (0.3 + aSeed.xyz * 0.7) + aSeed.yzx * 6.2831853);
    vec4 mv = modelViewMatrix * vec4(position + drift * uSize * 2.5, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = max(uSize * (0.5 + aSeed.w) * uScale / -mv.z, 1.5);
    vAlpha = 0.55 + 0.45 * sin(uTime * (0.8 + aSeed.w * 1.6) + aSeed.x * 6.2831853);
}
`;

const FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying float vAlpha;
${SOFT_POINT}
void main() {
    gl_FragColor = vec4(uColor * softPoint(gl_PointCoord) * vAlpha * uOpacity, 1.0);
}
`;

/**
 * Drifting sparks. Used instead of drei's Sparkles, whose shader divides by the
 * distance to the sprite's center: when that lands on a pixel center the result
 * is infinite, and bloom then spreads it into an all-black frame.
 */
export default function Embers({ count, radius, innerRadius = 0, size, color, opacity, speed = 1 }: EmbersProps) {
    const geometry = useMemo(() => {
        const rng = createRng(`embers:${count}:${radius}:${color}`);
        const positions = new Float32Array(count * 3);
        const seeds = new Float32Array(count * 4);
        for (let i = 0; i < count; i++) {
            const y = rng() * 2 - 1;
            const angle = rng() * Math.PI * 2;
            const flat = Math.sqrt(1 - y * y);
            const distance = THREE.MathUtils.lerp(innerRadius, radius, Math.sqrt(rng()));
            positions.set([Math.cos(angle) * flat * distance, y * distance, Math.sin(angle) * flat * distance], i * 3);
            seeds.set([rng(), rng(), rng(), rng()], i * 4);
        }
        const buffer = new THREE.BufferGeometry();
        buffer.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        buffer.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
        return buffer;
    }, [count, radius, innerRadius, color]);
    useEffect(() => () => geometry.dispose(), [geometry]);

    const material = useMemo(
        () =>
            new THREE.ShaderMaterial({
                uniforms: {
                    uTime: { value: 0 },
                    uSize: { value: size },
                    uScale: { value: 1 },
                    uColor: { value: new THREE.Color(color) },
                    uOpacity: { value: 0 },
                },
                vertexShader: VERTEX,
                fragmentShader: FRAGMENT,
                transparent: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
            }),
        [size, color],
    );
    useEffect(() => () => material.dispose(), [material]);

    useFrame((state, delta) => {
        const dt = Math.min(delta, 0.05);
        const { uTime, uScale, uOpacity } = material.uniforms;
        uTime.value += dt * speed;
        // World size to device pixels at unit distance
        uScale.value = (state.size.height * state.viewport.dpr * state.camera.projectionMatrix.elements[5]) / 2;
        damp(uOpacity, "value", opacity, 0.2, dt);
    });

    return <points geometry={geometry} material={material} raycast={() => null} />;
}
