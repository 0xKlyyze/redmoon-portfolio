"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { damp } from "maath/easing";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { createRng } from "@/utils/random";
import { SOFT_POINT } from "./lib/glsl";

interface StarLayer {
    id: string;
    count: number;
    /** Shell the stars fill, in world units. */
    near: number;
    far: number;
    /** Sprite diameter range in CSS pixels, glow included. */
    size: [number, number];
    brightness: number;
    /** 0 stays put in the world (full parallax), 1 follows the camera (infinitely far). */
    follow: number;
    drift: number;
    /** Share of stars gathered into a tilted galactic band. */
    band: number;
}

const LAYERS: StarLayer[] = [
    { id: "deep", count: 4200, near: 260, far: 400, size: [2, 5], brightness: 0.95, follow: 0.9, drift: 0.0015, band: 0.6 },
    { id: "mid", count: 900, near: 110, far: 190, size: [2.6, 9], brightness: 1.1, follow: 0.45, drift: 0.003, band: 0.3 },
    { id: "near", count: 130, near: 48, far: 85, size: [3, 15], brightness: 1.1, follow: 0, drift: 0.005, band: 0 },
    // Motes between the camera and the asteroids: barely visible until the camera moves
    { id: "dust", count: 220, near: 7, far: 30, size: [2, 4.5], brightness: 0.16, follow: 0, drift: 0.012, band: 0 },
];

// Stellar temperatures, weighted toward neutral white, with a rare crimson giant for the brand.
const PALETTE: [weight: number, color: string][] = [
    [0.3, "#cfdcff"],
    [0.3, "#ffffff"],
    [0.16, "#9db8ff"],
    [0.14, "#ffe2bd"],
    [0.07, "#ffb27a"],
    [0.03, "#ff5a48"],
];

const VERTEX = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform float uWarp;
attribute vec3 aStar; // size, phase, twinkle rate
attribute vec3 aColor;
varying vec3 vColor;

void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aStar.x * uPixelRatio * (1.0 + uWarp * 0.45);
    float twinkle = 0.82 + 0.18 * sin(uTime * aStar.z + aStar.y);
    vColor = aColor * twinkle * (1.0 + uWarp);
}
`;

const FRAGMENT = /* glsl */ `
varying vec3 vColor;
${SOFT_POINT}
void main() {
    gl_FragColor = vec4(vColor * softPoint(gl_PointCoord), 1.0);
}
`;

function buildLayer(layer: StarLayer, count: number): THREE.BufferGeometry {
    const rng = createRng(`stars:${layer.id}`);
    const positions = new Float32Array(count * 3);
    const stars = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const direction = new THREE.Vector3();
    const color = new THREE.Color();
    const bandTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 0, 0.45));

    for (let i = 0; i < count; i++) {
        const angle = rng() * Math.PI * 2;
        const inBand = rng() < layer.band;
        const y = inBand ? (rng() + rng() + rng() + rng() - 2) * 0.22 : rng() * 2 - 1;
        const r = Math.sqrt(1 - y * y);
        direction.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
        if (inBand) direction.applyQuaternion(bandTilt);
        direction.multiplyScalar(THREE.MathUtils.lerp(layer.near, layer.far, rng()));
        direction.toArray(positions, i * 3);

        // A few bright stars, many faint ones
        const magnitude = rng() ** 6;
        stars[i * 3] = THREE.MathUtils.lerp(layer.size[0], layer.size[1], magnitude);
        stars[i * 3 + 1] = rng() * Math.PI * 2;
        stars[i * 3 + 2] = 0.4 + rng() * 1.8;

        let pick = rng();
        const hex = PALETTE.find(([weight]) => (pick -= weight) < 0)?.[1] ?? "#ffffff";
        color.set(hex).multiplyScalar(layer.brightness * THREE.MathUtils.lerp(0.25 + rng() * 0.45, 1, magnitude));
        color.toArray(colors, i * 3);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aStar", new THREE.BufferAttribute(stars, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    return geometry;
}

export default function Starfield() {
    const isMobile = useIsMobile();
    const layerRefs = useRef<(THREE.Object3D | null)[]>([]);

    const geometries = useMemo(
        () => LAYERS.map((layer) => buildLayer(layer, isMobile ? Math.round(layer.count * 0.5) : layer.count)),
        [isMobile],
    );
    useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries]);

    const material = useMemo(
        () =>
            new THREE.ShaderMaterial({
                uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 }, uWarp: { value: 0 } },
                vertexShader: VERTEX,
                fragmentShader: FRAGMENT,
                transparent: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
            }),
        [],
    );
    useEffect(() => () => material.dispose(), [material]);

    useFrame((state, delta) => {
        const dt = Math.min(delta, 0.05);
        const { uTime, uPixelRatio, uWarp } = material.uniforms;

        // Clicking the moon sends a pulse through the sky; Tsukuyomi holds a quiet trance
        const appState = useAppStore.getState();
        const pulsing = Date.now() - appState.lastInteractionTime < 700;
        const tsukPhase = appState.tsukuyomiPhase;
        const targetWarp =
            tsukPhase === "awakening" || tsukPhase === "diving"
                ? isMobile
                    ? 0.4
                    : 0.75
                : pulsing
                  ? isMobile
                      ? 0.5
                      : 1
                  : 0;
        damp(uWarp, "value", targetWarp, pulsing ? 0.12 : 0.6, dt);

        uTime.value = state.clock.elapsedTime;
        // Sizes are tuned at 900px tall; follow the window so small ones are not crowded
        uPixelRatio.value = state.viewport.dpr * THREE.MathUtils.clamp(state.size.height / 900, 0.75, 1.4);

        layerRefs.current.forEach((points, i) => {
            if (!points) return;
            points.position.copy(state.camera.position).multiplyScalar(LAYERS[i].follow);
            points.rotation.y += dt * LAYERS[i].drift * (1 + uWarp.value * 25);
        });
    });

    return (
        <>
            {LAYERS.map((layer, i) => (
                <points
                    key={layer.id}
                    ref={(points: THREE.Object3D | null) => {
                        layerRefs.current[i] = points;
                    }}
                    geometry={geometries[i]}
                    material={material}
                    frustumCulled={false}
                    raycast={() => null}
                />
            ))}
        </>
    );
}
