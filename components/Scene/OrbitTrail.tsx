"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { damp } from "maath/easing";
import { createRng } from "@/utils/random";
import { SOFT_POINT } from "./lib/glsl";

export interface OrbitTrailHandle {
    /** Sets the live normalized head position in `[0, 1)` around the orbit. */
    setHead: (head: number) => void;
    /** Sets live elliptical axis scale multipliers (defaults to `1, 1` = circular). */
    setEllipse: (scaleX: number, scaleZ: number) => void;
}

interface OrbitTrailProps {
    radius: number;
    color: string;
    /** Color of the ring where the trail has fully faded. */
    baseColor?: string;
    baseOpacity?: number;
    tube?: number;
    /** Fraction of the orbit the trail covers. */
    length?: number;
    /** Brightness at the node. Above 1 it blooms. */
    intensity?: number;
    /** World-space distance to leave dark at the head, so the trail starts at the node's surface. */
    gap?: number;
    /** Revolutions per second of the bright head, for rings that carry no node. */
    spin?: number;
    /** Dust grains shed along the trail. */
    dust?: number;
    /** Optional elliptical X radius multiplier (defaults to 1 = circular). */
    scaleX?: number;
    /** Optional elliptical Z radius multiplier (maps to local Y before X-tilt; defaults to 1 = circular). */
    scaleZ?: number;
    /** Optional initial normalized head position in `[0, 1)`. */
    initialHead?: number;
}

const RING_VERTEX = /* glsl */ `
uniform float uHead;
uniform float uLength;
uniform float uRadius;
uniform float uScaleX;
uniform float uScaleZ;
varying float vBehind;
varying float vDepth;

void main() {
    // uv.x runs once around the ring, starting at the node and heading behind it.
    vBehind = uv.x;
    float behind = fract(uv.x - uHead);
    float trail = pow(max(1.0 - behind / uLength, 0.0), 2.0);

    // Swell the tube toward the node so the trail tapers as well as fades,
    // while keeping the tube cross-section uniform around elliptical orbits.
    float angle = uv.x * 6.28318530718;
    float c = cos(angle);
    float s = sin(angle);
    vec3 circleSpine = vec3(c, s, 0.0) * uRadius;
    vec3 localOffset = position - circleSpine;
    float radialComp = dot(localOffset.xy, vec2(c, s));
    float swell = mix(0.55, 1.8, trail);
    vec2 ellipseNormal = normalize(vec2(uScaleZ * c, uScaleX * s));
    vec3 ellipseSpine = vec3(c * uRadius * uScaleX, s * uRadius * uScaleZ, 0.0);
    vec3 swollen = ellipseSpine + vec3(ellipseNormal * (radialComp * swell), localOffset.z * swell);
    vec4 mv = modelViewMatrix * vec4(swollen, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
}
`;

const RING_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uBaseColor;
uniform float uBaseOpacity;
uniform float uIntensity;
uniform float uHead;
uniform float uLength;
uniform float uGap;
varying float vBehind;
varying float vDepth;

void main() {
    // Recomputed per pixel: interpolating it would smear the head across a segment.
    float behind = fract(vBehind - uHead);
    float trail = pow(max(1.0 - behind / uLength, 0.0), 2.0);
    trail *= smoothstep(uGap * 0.7, uGap * 1.3 + 0.0005, behind);
    vec3 color = uBaseColor * uBaseOpacity + uColor * trail * uIntensity;
    // While an asteroid is focused the camera sits next to outer orbits: without
    // this they cross the view as a thick slab.
    gl_FragColor = vec4(color * smoothstep(2.0, 6.0, vDepth), 1.0);
}
`;

const DUST_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform float uHead;
uniform float uRadius;
uniform float uScaleX;
uniform float uScaleZ;
attribute vec4 aSeed;
varying float vAlpha;

void main() {
    float life = position.x; // 0 at the node, 1 at the tail
    float angle = uHead * 6.28318530718 + aSeed.x;
    float c = cos(angle);
    float s = sin(angle);
    float radialJitter = aSeed.y - uRadius;
    vec2 ellipseNormal = normalize(vec2(uScaleZ * c, uScaleX * s));
    vec2 xy = vec2(c * uRadius * uScaleX, s * uRadius * uScaleZ) + ellipseNormal * radialJitter;
    vec3 p = vec3(xy, 0.0);
    float wander = 0.05 + life * 0.35;
    p.xy *= 1.0 + sin(uTime * 0.6 + aSeed.w) * wander * 0.03;
    p.z += aSeed.z * wander + sin(uTime * 0.8 + aSeed.w * 3.0) * wander * 0.25;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp((55.0 - life * 25.0) / -mv.z, 1.5, 12.0) * uPixelRatio;
    vAlpha = pow(1.0 - life, 1.6) * (0.65 + 0.35 * sin(uTime * 2.0 + aSeed.w * 7.0));
}
`;

const DUST_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
varying float vAlpha;
${SOFT_POINT}
void main() {
    gl_FragColor = vec4(uColor * softPoint(gl_PointCoord) * vAlpha * uIntensity, 1.0);
}
`;

/**
 * An orbit line that burns bright at its node and fades behind it. The node
 * sits at `uHead` (default `+X` when `uHead = 0`); the ring lies in the local XY
 * plane and the trail runs toward increasing angle behind the head.
 */
const OrbitTrail = forwardRef<OrbitTrailHandle, OrbitTrailProps>(function OrbitTrail(
    {
        radius,
        color,
        baseColor = "#6B7280",
        baseOpacity = 0.12,
        tube = 0.02,
        length = 0.4,
        intensity = 0.8,
        gap = 0,
        spin = 0,
        dust = 0,
        scaleX = 1,
        scaleZ = 1,
        initialHead = 0,
    },
    ref,
) {
    const hasImperativeEllipseRef = useRef(false);
    const geometry = useMemo(() => new THREE.TorusGeometry(radius, tube, 6, 256), [radius, tube]);

    const dustGeometry = useMemo(() => {
        if (dust === 0) return null;
        const rng = createRng(`dust:${radius}:${color}`);
        const life = new Float32Array(dust * 3);
        const seeds = new Float32Array(dust * 4);
        for (let i = 0; i < dust; i++) {
            const t = rng() ** 1.5;
            life[i * 3] = t;
            seeds[i * 4] = t * length * 0.7 * Math.PI * 2; // angle behind the node
            seeds[i * 4 + 1] = radius + (rng() - 0.5) * (0.1 + t * 0.5);
            seeds[i * 4 + 2] = (rng() - 0.5) * 2;
            seeds[i * 4 + 3] = rng() * Math.PI * 2;
        }
        const buffer = new THREE.BufferGeometry();
        buffer.setAttribute("position", new THREE.BufferAttribute(life, 3));
        buffer.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
        return buffer;
    }, [dust, radius, length, color]);

    const targetColor = useMemo(() => new THREE.Color(color), [color]);
    const targetBaseColor = useMemo(() => new THREE.Color(baseColor), [baseColor]);

    const targetGap = gap / (Math.PI * 2 * radius);

    const uniforms = useMemo(
        () => ({
            uColor: { value: new THREE.Color(color) },
            uBaseColor: { value: new THREE.Color(baseColor) },
            uBaseOpacity: { value: baseOpacity },
            uIntensity: { value: 0 },
            uHead: { value: ((initialHead % 1) + 1) % 1 },
            uLength: { value: length },
            uRadius: { value: radius },
            uScaleX: { value: scaleX },
            uScaleZ: { value: scaleZ },
            uGap: { value: targetGap },
            uTime: { value: 0 },
            uPixelRatio: { value: 1 },
        }),
        // Keep shader uniforms stable across color/opacity/gap/ellipse shifts so trails transition smoothly without recompiling
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [length, radius],
    );

    useImperativeHandle(
        ref,
        () => ({
            setHead: (head: number) => {
                uniforms.uHead.value = ((head % 1) + 1) % 1;
            },
            setEllipse: (sx: number, sz: number) => {
                hasImperativeEllipseRef.current = true;
                uniforms.uScaleX.value = sx;
                uniforms.uScaleZ.value = sz;
            },
        }),
        [uniforms],
    );

    useEffect(() => () => geometry.dispose(), [geometry]);
    useEffect(() => () => dustGeometry?.dispose(), [dustGeometry]);

    useFrame((state, delta) => {
        const dt = Math.min(delta, 0.05);
        const lerpAlpha = 1 - Math.exp(-5 * dt);
        uniforms.uColor.value.lerp(targetColor, lerpAlpha);
        uniforms.uBaseColor.value.lerp(targetBaseColor, lerpAlpha);
        damp(uniforms.uBaseOpacity, "value", baseOpacity, 0.25, dt);
        damp(uniforms.uGap, "value", targetGap, 0.25, dt);
        damp(uniforms.uIntensity, "value", intensity, 0.2, dt);
        if (spin !== 0) {
            uniforms.uHead.value = (((uniforms.uHead.value - spin * dt) % 1) + 1) % 1;
        }
        if (!hasImperativeEllipseRef.current) {
            damp(uniforms.uScaleX, "value", scaleX, 0.25, dt);
            damp(uniforms.uScaleZ, "value", scaleZ, 0.25, dt);
        }
        uniforms.uTime.value = state.clock.elapsedTime;
        uniforms.uPixelRatio.value = state.viewport.dpr;
    });

    return (
        <group>
            <mesh geometry={geometry} raycast={() => null} frustumCulled={false}>
                <shaderMaterial
                    key={`ring-${radius}-${length}`}
                    uniforms={uniforms}
                    vertexShader={RING_VERTEX}
                    fragmentShader={RING_FRAGMENT}
                    transparent
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                />
            </mesh>
            {dustGeometry && (
                <points geometry={dustGeometry} raycast={() => null} frustumCulled={false}>
                    <shaderMaterial
                        key={`dust-${radius}-${length}`}
                        uniforms={uniforms}
                        vertexShader={DUST_VERTEX}
                        fragmentShader={DUST_FRAGMENT}
                        transparent
                        depthWrite={false}
                        blending={THREE.AdditiveBlending}
                    />
                </points>
            )}
        </group>
    );
});

export default OrbitTrail;
