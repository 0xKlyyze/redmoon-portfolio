import * as THREE from "three";
import { getRockDetailTexture } from "@/utils/textureGenerator";

export interface RockUniforms {
    uDetail: { value: THREE.Texture };
    uDetailScale: { value: number };
    uBump: { value: number };
    uFleckColor: { value: THREE.Color };
    uGlowColor: { value: THREE.Color };
    /** Strength of the glowing mineral veins and brand-colored edge. Drives hover and selection. */
    uGlow: { value: number };
    uEdgeLight: { value: THREE.Color };
}

interface RockMaterialOptions {
    color: THREE.ColorRepresentation;
    glowColor?: THREE.ColorRepresentation;
    detailScale?: number;
    bump?: number;
}

/** Cool light arriving from outside the system, opposite the moon. */
const EDGE_LIGHT = new THREE.Color("#9db9ff").multiplyScalar(1.1);

const VERTEX_DECLARATIONS = /* glsl */ `
attribute float aCavity;
varying float vCavity;
varying vec3 vRockPosition;
varying vec3 vRockNormal;
varying vec3 vRockWorld;
`;

const VERTEX_MAIN = /* glsl */ `
#include <project_vertex>
vCavity = aCavity;
vRockPosition = position;
vRockNormal = normal;
vec4 rockWorld = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
    rockWorld = instanceMatrix * rockWorld;
#endif
vRockWorld = (modelMatrix * rockWorld).xyz;
`;

const FRAGMENT_DECLARATIONS = /* glsl */ `
uniform sampler2D uDetail;
uniform float uDetailScale;
uniform float uBump;
uniform vec3 uFleckColor;
uniform vec3 uGlowColor;
uniform float uGlow;
uniform vec3 uEdgeLight;
varying float vCavity;
varying vec3 vRockPosition;
varying vec3 vRockNormal;
varying vec3 vRockWorld;

// Triplanar projection: no UV seams, no pinching at the poles.
vec4 sampleRock(vec3 p, vec3 weights) {
    return texture2D(uDetail, p.yz) * weights.x
         + texture2D(uDetail, p.zx) * weights.y
         + texture2D(uDetail, p.xy) * weights.z;
}
float rockHeight(vec3 p, vec3 weights) {
    return sampleRock(p, weights).r * 0.7 + sampleRock(p * 3.1, weights).r * 0.3;
}
`;

const FRAGMENT_COLOR = /* glsl */ `
#include <color_fragment>
vec3 rockWeights = pow(abs(normalize(vRockNormal)), vec3(4.0));
rockWeights /= rockWeights.x + rockWeights.y + rockWeights.z;
vec3 rockUv = vRockPosition * uDetailScale;
vec4 rockCoarse = sampleRock(rockUv, rockWeights);
float rockFleck = smoothstep(0.42, 0.7, sampleRock(rockUv * 1.7, rockWeights).b);
float rockShade = rockHeight(rockUv, rockWeights);
diffuseColor.rgb *= mix(0.25, 1.75, rockShade) * mix(0.18, 1.1, vCavity);
diffuseColor.rgb = mix(diffuseColor.rgb, uFleckColor, rockFleck * 0.7);
`;

const FRAGMENT_ROUGHNESS = /* glsl */ `
#include <roughnessmap_fragment>
roughnessFactor = clamp(mix(0.78, 1.0, rockCoarse.g) - rockFleck * 0.45, 0.04, 1.0);
`;

const FRAGMENT_METALNESS = /* glsl */ `
#include <metalnessmap_fragment>
metalnessFactor = mix(metalnessFactor, 0.9, rockFleck);
`;

// Bump mapping from the triplanar height, using three's own surface-gradient method.
const FRAGMENT_NORMAL = /* glsl */ `
#include <normal_fragment_maps>
{
    vec3 dpdx = dFdx(-vViewPosition);
    vec3 dpdy = dFdy(-vViewPosition);
    float dhdx = (rockHeight(rockUv + dFdx(rockUv), rockWeights) - rockShade) * uBump;
    float dhdy = (rockHeight(rockUv + dFdy(rockUv), rockWeights) - rockShade) * uBump;
    vec3 r1 = cross(dpdy, normal);
    vec3 r2 = cross(normal, dpdx);
    float det = dot(dpdx, r1) * faceDirection;
    vec3 gradient = sign(det) * (dhdx * r1 + dhdy * r2);
    normal = normalize(abs(det) * normal - gradient);
}
`;

const FRAGMENT_EMISSIVE = /* glsl */ `
#include <emissivemap_fragment>
float rockVein = sampleRock(rockUv * 0.55, rockWeights).a * mix(1.0, 0.35, vCavity);
float rockFresnel = pow(1.0 - saturate(dot(nonPerturbedNormal, normalize(vViewPosition))), 4.0);
totalEmissiveRadiance += uGlowColor * uGlow * (rockVein * 2.4 + rockFresnel * 0.22);
`;

// The edge light points at the moon from outside each rock's own orbit, so it
// cannot be one DirectionalLight. Raised and swung sideways to rake the relief.
const FRAGMENT_LIGHTS = /* glsl */ `
#include <lights_fragment_begin>
{
    vec3 outward = normalize(vRockWorld);
    vec3 sideways = cross(vec3(0.0, 1.0, 0.0), outward);
    vec3 edgeDirection = normalize(outward + vec3(0.0, 0.7, 0.0) + sideways * 0.6);
    IncidentLight edgeLight;
    edgeLight.color = uEdgeLight;
    edgeLight.direction = normalize((viewMatrix * vec4(edgeDirection, 0.0)).xyz);
    edgeLight.visible = true;
    RE_Direct(edgeLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);

    // Faint fill on the outer half, so faces turned from both lights still read as rock
    float facingOut = 0.5 + 0.5 * dot(geometryNormal, normalize((viewMatrix * vec4(outward, 0.0)).xyz));
    reflectedLight.indirectDiffuse += uEdgeLight * material.diffuseColor * facingOut * 0.09;
}
`;

/** MeshStandardMaterial extended with triplanar rock detail. Needs the `aCavity` attribute from getRockGeometry. */
export function createRockMaterial({ color, glowColor = "#000000", detailScale = 0.8, bump = 0.045 }: RockMaterialOptions) {
    const uniforms: RockUniforms = {
        uDetail: { value: getRockDetailTexture() },
        uDetailScale: { value: detailScale },
        uBump: { value: bump },
        uFleckColor: { value: new THREE.Color("#c9b8a8") },
        uGlowColor: { value: new THREE.Color(glowColor) },
        uGlow: { value: 0 },
        uEdgeLight: { value: EDGE_LIGHT },
    };

    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0.05 });
    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = (VERTEX_DECLARATIONS + shader.vertexShader).replace("#include <project_vertex>", VERTEX_MAIN);
        shader.fragmentShader = (FRAGMENT_DECLARATIONS + shader.fragmentShader)
            .replace("#include <color_fragment>", FRAGMENT_COLOR)
            .replace("#include <roughnessmap_fragment>", FRAGMENT_ROUGHNESS)
            .replace("#include <metalnessmap_fragment>", FRAGMENT_METALNESS)
            .replace("#include <normal_fragment_maps>", FRAGMENT_NORMAL)
            .replace("#include <emissivemap_fragment>", FRAGMENT_EMISSIVE)
            .replace("#include <lights_fragment_begin>", FRAGMENT_LIGHTS);
    };

    return { material, uniforms };
}
