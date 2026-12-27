import * as THREE from "three";
import { SIMPLEX_3D } from "./glsl";

export const MOON_RADIUS = 2.5;
const CORONA_RADIUS = 5.2;

const MOON_VERTEX = /* glsl */ `
attribute float aRelief;
varying vec3 vObject;
varying vec3 vNormalView;
varying vec3 vSphereView;
varying vec3 vView;
varying float vRelief;

void main() {
    vObject = position;
    vRelief = aRelief;
    vNormalView = normalMatrix * normal;            // cratered, for relief shading
    vSphereView = normalMatrix * normalize(position); // smooth, for the rim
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
varying vec3 vSphereView;
varying vec3 vView;
varying float vRelief;
${SIMPLEX_3D}

// Domain-warped fBM: noise displaced by noise displaced by noise.
float turbulence(vec3 p, float t, out vec3 flow) {
    vec3 q = vec3(
        fbm(p + vec3(0.0, t, 0.0), WARP_OCTAVES),
        fbm(p + vec3(5.2, 1.3 - t, 2.8), WARP_OCTAVES),
        fbm(p + vec3(9.1, 4.7, 7.3 + t), WARP_OCTAVES));
    flow = vec3(
        fbm(p + 1.2 * q + vec3(1.7, 9.2, t * 1.4), WARP_OCTAVES),
        fbm(p + 1.2 * q + vec3(8.3 - t, 2.8, 5.5), WARP_OCTAVES),
        q.x);
    return fbm(p + 1.1 * flow, OCTAVES);
}

// Wordmark projected onto four sides. .x is the letterform, .y a blurred halo around it.
vec2 wordmark(vec3 p) {
    bool frontal = abs(p.z) > abs(p.x);
    float across = frontal ? p.x * sign(p.z) : -p.z * sign(p.x);
    float width = frontal ? 1.24 : 1.06;
    vec2 uv = vec2(across, p.y) / vec2(width, width / 2.45) + 0.5;
    // The source image has a stray stroke at its left edge
    vec2 inside = step(vec2(0.03, 0.0), uv) * step(uv, vec2(1.0));
    float mask = inside.x * inside.y;
    vec2 dx = dFdx(p.xy + p.z) / width;
    float lod = log2(max(length(dx) * 2344.0, 1.0)) - 0.5;
    return vec2(textureLod(uLogo, uv, lod).a, textureLod(uLogo, uv, max(lod, 6.0)).a) * mask;
}

void main() {
    vec3 sphere = normalize(vSphereView);
    vec3 normal = normalize(vNormalView);
    vec3 view = normalize(vView);
    float facing = saturate(dot(sphere, view));

    vec3 flow;
    float heat = turbulence(vObject * 1.7, uTime * 0.035, flow);
    // Magma pools in crater floors and along the warped seams
    float seams = pow(1.0 - saturate(abs(heat) * 3.0), 4.0);
    float molten = saturate(seams * (0.35 + flow.x * 1.8) - vRelief * 0.18 + heat * 0.12);
    molten *= molten;

    vec3 crust = mix(vec3(0.09, 0.006, 0.007), vec3(0.4, 0.024, 0.02), smoothstep(-0.7, 0.7, heat + flow.y * 0.3));
    crust *= max(1.0 + vRelief * 1.3, 0.15);

    // A fixed key from the upper left gives the craters their shape
    float key = saturate(dot(normal, normalize(vec3(-0.55, 0.6, 0.6))));
    vec3 color = crust * (0.1 + pow(key, 1.8) * 2.4);

    vec3 lava = mix(vec3(0.75, 0.02, 0.012), vec3(2.6, 0.42, 0.09), smoothstep(0.2, 0.85, molten));
    color += lava * molten * (0.9 + 0.5 * uEnergy);

    vec2 mark = wordmark(vObject) * smoothstep(0.15, 0.5, facing);
    color *= 1.0 - mark.y * 0.75;
    color = mix(color, vec3(0.98, 0.86, 0.82) * (0.8 + 0.5 * uEnergy), mark.x);

    // Fresnel atmosphere: a wide haze and a tight, blooming edge
    float fresnel = 1.0 - facing;
    color += vec3(0.8, 0.03, 0.022) * pow(fresnel, 2.8) * (0.8 + 0.4 * uEnergy);
    color += vec3(2.4, 0.26, 0.13) * pow(fresnel, 7.0) * (0.9 + 0.5 * uEnergy);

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

    float haze = pow(1.0 - t, 4.0) * (1.0 + streamers * 0.9);
    float limb = pow(1.0 - t, 22.0);
    vec3 color = vec3(0.3, 0.012, 0.01) * haze + vec3(1.1, 0.1, 0.05) * limb;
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
        defines: { OCTAVES: lowPower ? 4 : 6, WARP_OCTAVES: lowPower ? 1 : 2 },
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
