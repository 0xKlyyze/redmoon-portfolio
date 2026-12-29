import * as THREE from "three";
import { SIMPLEX_3D } from "./glsl";

export const MOON_RADIUS = 2.5;
const CORONA_RADIUS = 5.2;

const MOON_VERTEX = /* glsl */ `
varying vec3 vObject;
varying vec3 vNormalView;
varying vec3 vView;

void main() {
    vObject = normalize(position);
    vNormalView = normalMatrix * normal;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
}
`;

const MOON_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uEnergy;
uniform sampler2D uLogo;
varying vec3 vObject;
varying vec3 vNormalView;
varying vec3 vView;
${SIMPLEX_3D}

// Domain-warped fBM, kept broad and slow: a drift inside the glow, not a texture on it.
float drift(vec3 p, float t) {
    vec3 warp = vec3(
        fbm(p + vec3(0.0, t, 0.0), 2),
        fbm(p + vec3(5.2, 1.3 - t, 2.8), 2),
        fbm(p + vec3(9.1, 4.7, 7.3 + t), 2));
    return fbm(p + 1.1 * warp, OCTAVES);
}

float highlight(vec3 normal, vec3 view, vec3 light, float sharpness) {
    return pow(saturate(dot(normal, normalize(normalize(light) + view))), sharpness);
}

// Wordmark projected onto four sides. .x is the letterform, .y a blurred halo around it.
// Matches public/redmoon-logo.png (1120x224, exact 5:1 transparent RGBA).
vec2 wordmark(vec3 p) {
    bool frontal = abs(p.z) > abs(p.x);
    float across = frontal ? p.x * sign(p.z) : -p.z * sign(p.x);
    float width = frontal ? 1.48 : 1.28;
    vec2 uv = vec2(across, p.y) / vec2(width, width / 5.0) + 0.5;
    vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
    float mask = inside.x * inside.y;
    vec2 dx = dFdx(p.xy + p.z) / width;
    float lod = log2(max(length(dx) * 1120.0, 1.0)) - 0.5;
    return vec2(textureLod(uLogo, uv, lod).a, textureLod(uLogo, uv, max(lod, 6.0)).a) * mask;
}

void main() {
    vec3 normal = normalize(vNormalView);
    vec3 view = normalize(vView);
    float facing = saturate(dot(normal, view));

    // Pure red, lit from within. Below 1.0 so the ball stays solid and only its edge blooms.
    float glow = 0.36 + 0.42 * smoothstep(0.0, 0.85, facing);
    glow *= 0.92 + 0.26 * dot(normal, normalize(vec3(0.4, 0.8, 0.45)));
    glow *= 1.0 + 0.16 * drift(vObject * 1.1, uTime * 0.04);
    glow *= 1.0 + 0.22 * uEnergy;
    vec3 color = vec3(1.0, 0.007, 0.012) * glow;

    // Polished surface: a white key at the upper right, a cool glint at the lower left
    vec3 key = vec3(0.62, 0.62, 0.5);
    color += vec3(1.0, 0.72, 0.68) * (highlight(normal, view, key, 700.0) * 0.85 + highlight(normal, view, key, 24.0) * 0.05);
    color += vec3(0.5, 0.25, 1.0) * highlight(normal, view, vec3(-0.85, -0.7, -0.25), 320.0) * 0.4;

    vec2 mark = wordmark(vObject) * smoothstep(0.15, 0.5, facing);
    color *= 1.0 - mark.y * 0.3;
    color = mix(color, vec3(1.0, 0.94, 0.92) * (1.0 + 0.5 * uEnergy), mark.x);

    // Fresnel rim, thin enough to read as an edge light
    color += vec3(0.95, 0.015, 0.02) * pow(1.0 - facing, 4.5) * (0.8 + 0.5 * uEnergy);

    gl_FragColor = vec4(color, 1.0);
}
`;

const CORONA_VERTEX = /* glsl */ `
varying vec3 vWorld;
varying vec3 vCenter;
varying float vScale;

void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vCenter = modelMatrix[3].xyz;
    vScale = length(modelMatrix[0].xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const CORONA_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uEnergy;
varying vec3 vWorld;
varying vec3 vCenter;
varying float vScale;
${SIMPLEX_3D}

void main() {
    // How close this pixel's view ray passes to the moon's center, so the glow
    // hugs the limb exactly at any distance or angle.
    vec3 ray = normalize(vWorld - cameraPosition);
    vec3 toCenter = vCenter - cameraPosition;
    vec3 nearest = ray * dot(ray, toCenter) - toCenter;
    float miss = length(nearest) / vScale;

    float t = saturate((miss - MOON_RADIUS) / (CORONA_RADIUS - MOON_RADIUS));
    vec3 direction = normalize(nearest);
    float streamers = fbm(direction * 2.4 + vec3(0.0, uTime * 0.05, t * 0.8 - uTime * 0.09), 3);

    float haze = pow(1.0 - t, 4.0) * (1.0 + streamers * 0.35);
    float limb = pow(1.0 - t, 22.0);
    vec3 color = vec3(0.3, 0.012, 0.01) * haze + vec3(1.0, 0.03, 0.03) * limb;
    gl_FragColor = vec4(color * (0.6 + 0.35 * uEnergy), 1.0);
}
`;

export interface MoonUniforms {
    [name: string]: THREE.IUniform;
    uTime: { value: number };
    /** 0 at rest, 1 while hovered or pulsing. */
    uEnergy: { value: number };
}

export function createMoonMaterials(logo: THREE.Texture, lowPower: boolean) {
    const uniforms: MoonUniforms = { uTime: { value: 0 }, uEnergy: { value: 0 }, uLogo: { value: logo } };

    const surface = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: MOON_VERTEX,
        fragmentShader: `#include <common>\n${MOON_FRAGMENT}`,
        defines: { OCTAVES: lowPower ? 2 : 3 },
    });

    const corona = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: CORONA_VERTEX,
        fragmentShader: `#include <common>\n${CORONA_FRAGMENT}`,
        defines: { MOON_RADIUS: MOON_RADIUS.toFixed(2), CORONA_RADIUS: CORONA_RADIUS.toFixed(2) },
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
    });

    return { uniforms, surface, corona, coronaRadius: CORONA_RADIUS };
}
