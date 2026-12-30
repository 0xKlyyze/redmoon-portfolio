import * as THREE from "three";
import { getEmptyLogoMaskTexture } from "./logoTexture";

const CORE_VERTEX = /* glsl */ `
varying vec3 vNormalView;
varying vec3 vViewDir;

void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
}
`;

const CORE_FRAGMENT = /* glsl */ `
uniform vec3 uGlowColor;
uniform vec3 uSecondaryColor;
uniform float uFocus;
uniform float uTime;

varying vec3 vNormalView;
varying vec3 vViewDir;

void main() {
    vec3 N = normalize(vNormalView);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vViewDir);
    float ndv = max(dot(N, V), 0.0);
    float pulse = 0.94 + 0.06 * sin(uTime * 2.6);

    // Deep dark smoked-obsidian crystal heart with a blazing luminous Fresnel rim so the logo pops cleanly.
    vec3 deepHeart = uGlowColor * 0.035 + vec3(0.006, 0.005, 0.009);
    vec3 midCrystal = uGlowColor * 0.24;
    vec3 rimGlow = mix(uGlowColor * 1.45, uSecondaryColor * 1.55, 0.35);
    vec3 col = mix(midCrystal, deepHeart, smoothstep(0.10, 0.72, ndv));

    float rim = pow(1.0 - ndv, 2.6);
    vec3 L = normalize(vec3(-0.6, 0.7, 0.6));
    float spec = pow(max(dot(N, normalize(L + V)), 0.0), 36.0) * 0.35;

    vec3 outCol = (col + rimGlow * rim * 1.55 + uSecondaryColor * spec) * mix(0.25, 1.05, uFocus) * pulse;
    gl_FragColor = vec4(outCol, 1.0);
}
`;

const EMBLEM_VERTEX = /* glsl */ `
varying vec2 vUv;

void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const EMBLEM_FRAGMENT = /* glsl */ `
uniform sampler2D uLogo;
uniform vec3 uGlowColor;
uniform vec3 uSecondaryColor;
uniform float uOpacity;

varying vec2 vUv;

void main() {
    vec4 s = texture2D(uLogo, vUv);
    float prim = s.r;
    float det = s.g;
    float bev = s.b;
    float anyMask = clamp(prim + det, 0.0, 1.0);
    float halo = smoothstep(0.06, 0.50, bev);
    if (anyMask < 0.02 && halo < 0.04) discard;

    float rimEdge = smoothstep(0.10, 0.46, bev) * (1.0 - smoothstep(0.55, 0.90, anyMask));
    vec3 primCol = mix(uGlowColor * 1.25, uSecondaryColor * 1.12, 0.26);
    vec3 detCol = vec3(1.0, 0.97, 0.92) * 1.48;
    vec3 col = mix(uGlowColor * 0.72, primCol, clamp(prim, 0.0, 1.0));
    col = mix(col, detCol, clamp(det, 0.0, 1.0));
    col += uSecondaryColor * rimEdge * 0.55;

    float alpha = clamp(anyMask * 0.99 + rimEdge * 0.50 + halo * 0.12, 0.0, 1.0) * uOpacity;
    gl_FragColor = vec4(col, alpha);
}
`;

/** Dark smoked-crystal inner core pearl revealed when the asteroid cracks open on focus. */
export function createGeodeCoreMaterial(
    glowColor: THREE.ColorRepresentation,
    secondaryColor: THREE.ColorRepresentation,
) {
    const uniforms = {
        uGlowColor: { value: new THREE.Color(glowColor) },
        uSecondaryColor: { value: new THREE.Color(secondaryColor) },
        uFocus: { value: 0 },
        uTime: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: CORE_VERTEX,
        fragmentShader: CORE_FRAGMENT,
        toneMapped: false,
    });

    return { material, uniforms };
}

/** Crisp luminous logo emblem suspended in front of the dark crystal core pearl. */
export function createGeodeEmblemMaterial(
    glowColor: THREE.ColorRepresentation,
    secondaryColor: THREE.ColorRepresentation,
    logoTexture?: THREE.Texture,
) {
    const uniforms = {
        uLogo: { value: logoTexture ?? getEmptyLogoMaskTexture() },
        uGlowColor: { value: new THREE.Color(glowColor) },
        uSecondaryColor: { value: new THREE.Color(secondaryColor) },
        uOpacity: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: EMBLEM_VERTEX,
        fragmentShader: EMBLEM_FRAGMENT,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
    });

    return { material, uniforms };
}
