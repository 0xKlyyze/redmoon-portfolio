"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createRng } from "@/utils/random";
import { getArchetypeRockGeometry } from "../lib/rockGeometry";
import { createRockMaterial } from "../lib/rockMaterial";
import { createGeodeCoreMaterial } from "../lib/geodeCoreMaterial";
import { getKanjiRibbonTexture, getKanaSparkAtlasTexture } from "../lib/kanjiTextures";
import { deriveSignatureColors, type AsteroidSignature } from "./index";

interface AsteroidOrbitalRigProps {
    signature: AsteroidSignature;
    size: number;
    morphRef: MutableRefObject<number>;
    ringTilt: number;
    ringSpeed: number;
    isMobile: boolean;
}

const RING_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const RING_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uSecondary;
uniform float uOpacity;
uniform float uTime;
uniform float uKind; // 0=standard, 1=enso, 2=compass, 3=dashed, 4=saturn-band

varying vec2 vUv;

void main() {
    float ang = vUv.x * 6.2831853;
    float rad = vUv.y;
    float radialSoft = smoothstep(0.0, 0.25, rad) * (1.0 - smoothstep(0.75, 1.0, rad));
    float alpha = radialSoft;
    vec3 col = uColor * 1.25;

    if (abs(uKind - 1.0) < 0.2) {
        // Yomimaru tapered Enso brush glow
        float brush = pow(0.5 + 0.5 * sin(ang - uTime * 0.62), 1.35);
        alpha *= mix(0.16, 1.28, brush);
        col = mix(uColor, uSecondary, brush * 0.48) * 1.35;
    } else if (abs(uKind - 2.0) < 0.2) {
        // Yomitabi compass-bearing ticks
        float baseLine = smoothstep(0.32, 0.48, rad) * (1.0 - smoothstep(0.52, 0.68, rad));
        float fineTick = smoothstep(0.88, 0.96, cos(ang * 24.0)) * radialSoft;
        float cardTick = smoothstep(0.96, 0.995, cos(ang * 4.0));
        alpha = clamp(baseLine * 0.85 + fineTick * 0.68 + cardTick * 1.25, 0.0, 1.2);
        col = mix(uColor, uSecondary, cardTick * 0.65) * 1.35;
    } else if (abs(uKind - 3.0) < 0.2) {
        // Tangence segmented dashed telemetry ring
        float seg = smoothstep(0.15, 0.35, sin(ang * 7.0 + uTime * 0.4));
        float fine = smoothstep(0.25, 0.45, rad) * (1.0 - smoothstep(0.55, 0.75, rad));
        alpha = fine * mix(0.22, 1.15, seg);
        col = mix(uColor, uSecondary, seg * 0.42) * 1.38;
    } else if (abs(uKind - 4.0) < 0.2) {
        // Orbit sweeping Saturn band with dark division gap
        float gap = 1.0 - smoothstep(0.28, 0.36, rad) * (1.0 - smoothstep(0.46, 0.54, rad)) * 0.82;
        float band = smoothstep(0.02, 0.14, rad) * (1.0 - smoothstep(0.86, 0.98, rad));
        float sweep = 0.72 + 0.28 * cos(ang * 2.0 - 0.8);
        alpha = band * gap * sweep;
        col = mix(uColor, uSecondary, (1.0 - rad) * 0.42) * 1.35;
    }

    gl_FragColor = vec4(col, alpha * uOpacity);
}
`;

const RIBBON_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const RIBBON_FRAGMENT = /* glsl */ `
uniform sampler2D uTex;
uniform vec2 uUvOffset;
uniform vec3 uTint;
uniform float uOpacity;
uniform float uBackFade;
varying vec2 vUv;

void main() {
    vec4 t = texture2D(uTex, vUv + uUvOffset);
    if (t.a < 0.02) discard;
    float side = gl_FrontFacing ? 1.0 : uBackFade;
    gl_FragColor = vec4(t.rgb * uTint * mix(0.65, 1.28, side), t.a * uOpacity * side);
}
`;

const KANA_SPARKS_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uScale;
uniform float uDrift;
attribute vec4 aSeed;
varying float vAlpha;
varying float vHue;
varying float vCell;

void main() {
    vec3 drift = sin(uTime * (0.35 + aSeed.xyz * 0.7) + aSeed.yzx * 6.2831853) * uDrift;
    vec4 mv = modelViewMatrix * vec4(position + drift, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = max(uSize * (0.68 + aSeed.w * 0.72) * uScale / max(-mv.z, 0.5), 2.0);
    vAlpha = 0.52 + 0.48 * sin(uTime * (0.9 + aSeed.w * 1.6) + aSeed.x * 6.2831853);
    vHue = aSeed.w;
    vCell = floor(aSeed.x * 4.0);
}
`;

const KANA_SPARKS_FRAGMENT = /* glsl */ `
uniform sampler2D uSprite;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uOpacity;
varying float vAlpha;
varying float vHue;
varying float vCell;

void main() {
    float colIdx = mod(vCell, 2.0);
    float rowIdx = floor(vCell / 2.0);
    vec2 uv = (gl_PointCoord + vec2(colIdx, rowIdx)) * 0.5;
    float a = texture2D(uSprite, uv).a;
    if (a < 0.08) discard;
    vec3 col = mix(uColorA, uColorB, vHue);
    gl_FragColor = vec4(col * 1.45, a * vAlpha * uOpacity);
}
`;

/** Builds an annular XZ-plane ribbon whose UVs run (angle 0..1, radius 0..1). */
function createAnnularRingGeometry(innerR: number, outerR: number, segments = 128): THREE.BufferGeometry {
    const positions = new Float32Array((segments + 1) * 2 * 3);
    const uvs = new Float32Array((segments + 1) * 2 * 2);
    const indices: number[] = [];

    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const a = t * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const vIdx = i * 2;

        positions[vIdx * 3] = ca * innerR;
        positions[vIdx * 3 + 1] = 0;
        positions[vIdx * 3 + 2] = sa * innerR;

        positions[(vIdx + 1) * 3] = ca * outerR;
        positions[(vIdx + 1) * 3 + 1] = 0;
        positions[(vIdx + 1) * 3 + 2] = sa * outerR;

        uvs[vIdx * 2] = t;
        uvs[vIdx * 2 + 1] = 0;
        uvs[(vIdx + 1) * 2] = t;
        uvs[(vIdx + 1) * 2 + 1] = 1;

        if (i < segments) {
            indices.push(vIdx, vIdx + 1, vIdx + 2, vIdx + 1, vIdx + 3, vIdx + 2);
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    return geometry;
}

function createRingShaderMaterial(
    color: THREE.ColorRepresentation,
    secondary: THREE.ColorRepresentation,
    kind: number,
) {
    const uniforms = {
        uColor: { value: new THREE.Color(color) },
        uSecondary: { value: new THREE.Color(secondary) },
        uOpacity: { value: 0.28 },
        uTime: { value: 0 },
        uKind: { value: kind },
    };

    const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: RING_VERTEX,
        fragmentShader: RING_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
    });

    return { material, uniforms };
}

/**
 * Builds a gently undulating 3D cylindrical reading ribbon whose outer front surface
 * always reads left-to-right from every outside camera azimuth around 360°.
 */
function createReadingRibbonGeometry(radius: number, halfHeight: number, segments = 96): THREE.BufferGeometry {
    const positions = new Float32Array((segments + 1) * 2 * 3);
    const uvs = new Float32Array((segments + 1) * 2 * 2);
    const indices: number[] = [];

    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const a = t * Math.PI * 2;
        const x = Math.sin(a) * radius;
        const z = Math.cos(a) * radius;
        const wave = Math.sin(a * 2) * halfHeight * 0.28;
        const vIdx = i * 2;

        positions[vIdx * 3] = x;
        positions[vIdx * 3 + 1] = -halfHeight + wave;
        positions[vIdx * 3 + 2] = z;

        positions[(vIdx + 1) * 3] = x;
        positions[(vIdx + 1) * 3 + 1] = halfHeight + wave;
        positions[(vIdx + 1) * 3 + 2] = z;

        uvs[vIdx * 2] = t * 2;
        uvs[vIdx * 2 + 1] = 0;
        uvs[(vIdx + 1) * 2] = t * 2;
        uvs[(vIdx + 1) * 2 + 1] = 1;

        if (i < segments) {
            // Winding produces outward-pointing front faces on the exterior of the cylinder.
            indices.push(vIdx, vIdx + 2, vIdx + 1, vIdx + 1, vIdx + 2, vIdx + 3);
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    return geometry;
}

function createKanaSparkGeometry(count: number, innerR: number, outerR: number): THREE.BufferGeometry {
    const rng = createRng(`yomimaru-kana-sparks:${count}`);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
        const y = (rng() * 2 - 1) * 0.78;
        const angle = rng() * Math.PI * 2;
        const flat = Math.sqrt(Math.max(0.05, 1 - y * y));
        const r = THREE.MathUtils.lerp(innerR, outerR, Math.sqrt(rng()));
        positions.set([Math.cos(angle) * flat * r, y * r, Math.sin(angle) * flat * r], i * 3);
        seeds.set([rng(), rng(), rng(), rng()], i * 4);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    return geometry;
}

/**
 * Bespoke flagship orbital hardware (or refined standard ring for non-flagship products)
 * that stays calm in the orbital overview and awakens smoothly with `morphRef` on hover/focus.
 */
export default function AsteroidOrbitalRig({
    signature,
    size,
    morphRef,
    ringTilt,
    ringSpeed,
    isMobile,
}: AsteroidOrbitalRigProps) {
    const primaryGroupRef = useRef<THREE.Group>(null);
    const secondaryGroupRef = useRef<THREE.Group>(null);
    const ribbonRef = useRef<THREE.Mesh>(null);
    const moonletRef = useRef<THREE.Mesh>(null);
    const nodeOrbitRef = useRef<THREE.Group>(null);
    const nodeSpheresRef = useRef<(THREE.Mesh | null)[]>([]);

    const kind = signature.ringStyle;
    const { rockColor, fleckColor, glowColor, secondaryColor } = useMemo(
        () => deriveSignatureColors(signature),
        [signature],
    );

    const resources = useMemo(() => {
        const segs = isMobile ? 72 : 128;

        if (kind === "yomimaru") {
            const innerGeo = createAnnularRingGeometry(size * 1.50, size * 1.59, segs);
            const innerMat = createRingShaderMaterial(glowColor, secondaryColor, 1);

            const ribbonGeo = createReadingRibbonGeometry(size * 1.54, size * 0.23, isMobile ? 64 : 96);
            const ribbonTex = getKanjiRibbonTexture();
            const ribbonUniforms = {
                uTex: { value: ribbonTex },
                uUvOffset: { value: new THREE.Vector2(0.14, 0) },
                uTint: { value: new THREE.Color("#fff3df") },
                uOpacity: { value: 0 },
                uBackFade: { value: 0.18 },
            };
            const ribbonMat = new THREE.ShaderMaterial({
                uniforms: ribbonUniforms,
                vertexShader: RIBBON_VERTEX,
                fragmentShader: RIBBON_FRAGMENT,
                transparent: true,
                depthWrite: false,
                blending: THREE.NormalBlending,
                side: THREE.DoubleSide,
                toneMapped: false,
            });

            const kanaGeo = createKanaSparkGeometry(isMobile ? 14 : 20, size * 1.16, size * 1.78);
            const kanaTex = getKanaSparkAtlasTexture();
            const kanaUniforms = {
                uSprite: { value: kanaTex },
                uTime: { value: 0 },
                uSize: { value: size * 0.24 },
                uScale: { value: 1 },
                uDrift: { value: size * 0.18 },
                uColorA: { value: glowColor.clone() },
                uColorB: { value: secondaryColor.clone() },
                uOpacity: { value: 0.10 },
            };
            const kanaMat = new THREE.ShaderMaterial({
                uniforms: kanaUniforms,
                vertexShader: KANA_SPARKS_VERTEX,
                fragmentShader: KANA_SPARKS_FRAGMENT,
                transparent: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                toneMapped: false,
            });

            return {
                kind,
                innerGeo,
                innerMat,
                ribbonGeo,
                ribbonMat,
                ribbonUniforms,
                hasRibbonTex: Boolean(ribbonTex),
                kanaGeo,
                kanaMat,
                kanaUniforms,
                hasKanaTex: Boolean(kanaTex),
            } as const;
        }

        if (kind === "yomitabi") {
            const ringGeo = createAnnularRingGeometry(size * 1.52, size * 1.70, segs);
            const ringMat = createRingShaderMaterial(glowColor, secondaryColor, 2);
            const moonletGeo = getArchetypeRockGeometry("yomitabi-moonlet", isMobile ? 2 : 3, "sandstone");
            const moonletRock = createRockMaterial({
                color: rockColor,
                glowColor,
                fleckColor,
                detailScale: 0.65,
                bump: 0.035,
            });
            return { kind, ringGeo, ringMat, moonletGeo, moonletRock } as const;
        }

        if (kind === "tangence") {
            const ringGeo = createAnnularRingGeometry(size * 1.56, size * 1.63, segs);
            const ringMat = createRingShaderMaterial(glowColor, secondaryColor, 3);

            // 7 orbiting AI-agent satellite nodes echoing Tangence's 7-node constellation mark
            const r = size * 1.64;
            const nodePositions: [number, number, number][] = [];
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2;
                nodePositions.push([Math.cos(a) * r, (i % 2 === 0 ? 0.24 : -0.22) * size, Math.sin(a) * r]);
            }
            nodePositions.push([0.36 * size, 0.9 * size, 1.32 * size]);

            const chordPairs: [number, number][] = [
                [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
                [0, 6], [1, 6], [2, 6], [4, 6], [0, 2], [3, 5],
            ];
            const lineVerts = new Float32Array(chordPairs.length * 2 * 3);
            for (let i = 0; i < chordPairs.length; i++) {
                const [a, b] = chordPairs[i];
                lineVerts.set(nodePositions[a], i * 6);
                lineVerts.set(nodePositions[b], i * 6 + 3);
            }
            const chordGeo = new THREE.BufferGeometry();
            chordGeo.setAttribute("position", new THREE.BufferAttribute(lineVerts, 3));
            const chordMat = new THREE.LineBasicMaterial({
                color: secondaryColor,
                transparent: true,
                opacity: 0,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                toneMapped: false,
            });

            const nodeGeo = getArchetypeRockGeometry("tangence-agent-orb", 2, "crystal");
            const nodeCore = createGeodeCoreMaterial(glowColor, secondaryColor);
            return { kind, ringGeo, ringMat, nodePositions, chordGeo, chordMat, nodeGeo, nodeCore } as const;
        }

        if (kind === "orbit") {
            const bandGeo = createAnnularRingGeometry(size * 1.44, size * 1.72, segs);
            const outerGeo = createAnnularRingGeometry(size * 1.76, size * 1.85, segs);
            const bandMat = createRingShaderMaterial(glowColor, secondaryColor, 4);
            const outerMat = createRingShaderMaterial(secondaryColor, glowColor, 2);
            return { kind, bandGeo, outerGeo, bandMat, outerMat } as const;
        }

        const ringGeo = createAnnularRingGeometry(size * 1.58, size * 1.65, segs);
        const ringMat = createRingShaderMaterial(glowColor, secondaryColor, 0);
        return { kind: "standard" as const, ringGeo, ringMat };
    }, [kind, size, isMobile, rockColor, fleckColor, glowColor, secondaryColor]);

    useEffect(() => {
        return () => {
            if (resources.kind === "yomimaru") {
                resources.innerGeo.dispose();
                resources.innerMat.material.dispose();
                resources.ribbonGeo.dispose();
                resources.ribbonMat.dispose();
                resources.kanaGeo.dispose();
                resources.kanaMat.dispose();
            } else if (resources.kind === "yomitabi") {
                resources.ringGeo.dispose();
                resources.ringMat.material.dispose();
                resources.moonletRock.material.dispose();
            } else if (resources.kind === "tangence") {
                resources.ringGeo.dispose();
                resources.ringMat.material.dispose();
                resources.chordGeo.dispose();
                resources.chordMat.dispose();
                resources.nodeCore.material.dispose();
            } else if (resources.kind === "orbit") {
                resources.bandGeo.dispose();
                resources.outerGeo.dispose();
                resources.bandMat.material.dispose();
                resources.outerMat.material.dispose();
            } else {
                resources.ringGeo.dispose();
                resources.ringMat.material.dispose();
            }
        };
    }, [resources]);

    useFrame((state, delta) => {
        const dt = Math.min(delta, 0.05);
        const time = state.clock.elapsedTime;
        const m = morphRef.current;
        const spinBoost = 1 + m * 0.45;

        if (resources.kind === "yomimaru") {
            resources.innerMat.uniforms.uTime.value = time;
            resources.innerMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.28, 0.65, m);
            if (primaryGroupRef.current) primaryGroupRef.current.rotation.y += dt * 0.22 * spinBoost;

            const ribbonMesh = ribbonRef.current;
            if (ribbonMesh && resources.hasRibbonTex) {
                const ribOpacity = THREE.MathUtils.smoothstep(m, 0.08, 0.90) * 0.96;
                ribbonMesh.visible = ribOpacity > 0.01;
                if (ribbonMesh.visible) {
                    resources.ribbonUniforms.uOpacity.value = ribOpacity;
                    resources.ribbonUniforms.uUvOffset.value.x = time * 0.055 + 0.14;
                    const sxz = THREE.MathUtils.lerp(0.88, 1.03, m);
                    const sy = THREE.MathUtils.lerp(0.5, 1.0, m);
                    ribbonMesh.scale.set(sxz, sy, sxz);
                }
            }

            if (resources.hasKanaTex) {
                resources.kanaUniforms.uTime.value = time;
                resources.kanaUniforms.uScale.value =
                    (state.size.height * state.viewport.dpr * state.camera.projectionMatrix.elements[5]) / 2;
                resources.kanaUniforms.uOpacity.value = THREE.MathUtils.lerp(0.10, 0.92, m);
            }
        } else if (resources.kind === "yomitabi") {
            resources.ringMat.uniforms.uTime.value = time;
            resources.ringMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.24, 0.86, m);
            resources.moonletRock.uniforms.uGlow.value = THREE.MathUtils.lerp(0.35, 1.15, m);
            if (primaryGroupRef.current) primaryGroupRef.current.rotation.y += dt * 0.14 * spinBoost;
            if (moonletRef.current) {
                const ang = time * 0.56 + 0.55;
                const r = size * 1.61;
                moonletRef.current.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
                moonletRef.current.rotation.y += dt * 1.25;
                moonletRef.current.rotation.x += dt * 0.55;
            }
        } else if (resources.kind === "tangence") {
            resources.ringMat.uniforms.uTime.value = time;
            resources.ringMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.24, 0.86, m);
            resources.chordMat.opacity = THREE.MathUtils.smoothstep(m, 0.12, 0.95) * 0.45;
            resources.nodeCore.uniforms.uTime.value = time;
            resources.nodeCore.uniforms.uFocus.value = THREE.MathUtils.lerp(0.25, 0.95, m);
            if (primaryGroupRef.current) primaryGroupRef.current.rotation.y += dt * 0.2 * spinBoost;
            if (nodeOrbitRef.current) nodeOrbitRef.current.rotation.y += dt * 0.26 * spinBoost;
            const nodeScale = size * THREE.MathUtils.lerp(0.044, 0.082, m);
            for (let i = 0; i < nodeSpheresRef.current.length; i++) {
                const orb = nodeSpheresRef.current[i];
                if (orb) orb.scale.setScalar(nodeScale);
            }
        } else if (resources.kind === "orbit") {
            resources.bandMat.uniforms.uTime.value = time;
            resources.outerMat.uniforms.uTime.value = time;
            resources.bandMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.26, 0.86, m);
            resources.outerMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.06, 0.7, m);
            if (primaryGroupRef.current) primaryGroupRef.current.rotation.y += dt * 0.24 * spinBoost;
            if (secondaryGroupRef.current) secondaryGroupRef.current.rotation.y -= dt * 0.32 * spinBoost;
        } else {
            resources.ringMat.uniforms.uTime.value = time;
            resources.ringMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.22, 0.76, m);
            if (primaryGroupRef.current) primaryGroupRef.current.rotation.y += dt * ringSpeed * spinBoost;
        }
    });

    if (resources.kind === "yomimaru") {
        return (
            <group>
                {/* Resting tapered gold enso ring (angled cleanly for radial +X elevated focus camera) */}
                <group rotation={[0.28, 0, -0.16]}>
                    <group ref={primaryGroupRef}>
                        <mesh geometry={resources.innerGeo} material={resources.innerMat.material} raycast={() => null} />
                    </group>
                </group>
                {/* Focus-reactive curved 3D Kanji + Furigana reading ribbon */}
                {resources.hasRibbonTex && (
                    <group rotation={[0.24, 0, -0.14]}>
                        <mesh
                            ref={ribbonRef}
                            visible={false}
                            geometry={resources.ribbonGeo}
                            material={resources.ribbonMat}
                            renderOrder={3}
                            raycast={() => null}
                        />
                    </group>
                )}
                {/* Drifting luminous kana / kanji sparks (読 あ 丸 言) */}
                {resources.hasKanaTex && (
                    <points
                        geometry={resources.kanaGeo}
                        material={resources.kanaMat}
                        renderOrder={4}
                        raycast={() => null}
                    />
                )}
            </group>
        );
    }

    if (resources.kind === "yomitabi") {
        return (
            <group rotation={[0.36, 0, -0.18]}>
                <group ref={primaryGroupRef}>
                    <mesh geometry={resources.ringGeo} material={resources.ringMat.material} raycast={() => null} />
                </group>
                <mesh
                    ref={moonletRef}
                    geometry={resources.moonletGeo}
                    material={resources.moonletRock.material}
                    scale={size * 0.19}
                    raycast={() => null}
                />
            </group>
        );
    }

    if (resources.kind === "tangence") {
        return (
            <group>
                <group rotation={[0.30, 0, -0.22]}>
                    <group ref={primaryGroupRef}>
                        <mesh geometry={resources.ringGeo} material={resources.ringMat.material} raycast={() => null} />
                    </group>
                </group>
                <group rotation={[0.28, 0, -0.18]}>
                    <group ref={nodeOrbitRef}>
                        <lineSegments geometry={resources.chordGeo} material={resources.chordMat} raycast={() => null} />
                        {resources.nodePositions.map((pos, idx) => (
                            <mesh
                                key={idx}
                                ref={(el) => {
                                    nodeSpheresRef.current[idx] = el;
                                }}
                                position={pos}
                                geometry={resources.nodeGeo}
                                material={resources.nodeCore.material}
                                scale={size * 0.044}
                                raycast={() => null}
                            />
                        ))}
                    </group>
                </group>
            </group>
        );
    }

    if (resources.kind === "orbit") {
        return (
            <group>
                <group rotation={[0.46, 0, -0.34]}>
                    <group ref={primaryGroupRef}>
                        <mesh geometry={resources.bandGeo} material={resources.bandMat.material} raycast={() => null} />
                    </group>
                </group>
                <group rotation={[-0.54, 0, 0.36]}>
                    <group ref={secondaryGroupRef}>
                        <mesh geometry={resources.outerGeo} material={resources.outerMat.material} raycast={() => null} />
                    </group>
                </group>
            </group>
        );
    }

    return (
        <group rotation={[ringTilt, 0, 0]}>
            <group ref={primaryGroupRef}>
                <mesh geometry={resources.ringGeo} material={resources.ringMat.material} raycast={() => null} />
            </group>
        </group>
    );
}
