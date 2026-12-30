import * as THREE from "three";
import { getRockDetailTexture } from "@/utils/textureGenerator";
import type { RockArchetype } from "@/types";
import { getEmptyLogoMaskTexture } from "./logoTexture";
import { getEmptyKanjiTexture } from "./kanjiTextures";

export interface RockUniforms {
    uDetail: { value: THREE.Texture };
    uDetailScale: { value: number };
    uBump: { value: number };
    uFleckColor: { value: THREE.Color };
    uGlowColor: { value: THREE.Color };
    /** Strength of the glowing mineral veins and brand-colored edge. Drives hover and selection. */
    uGlow: { value: number };
    /** Brief molten flash when struck by a Redmoon projectile (0 at rest, 1 on impact). */
    uImpactFlash: { value: number };
    uEdgeLight: { value: THREE.Color };
    /** Morphing geode + carved logo uniforms (only sampled when enableMorph is true). */
    uLogo: { value: THREE.Texture };
    /** Optional spherical carved-kanji relief atlas (R=stroke, G=bevel, B/A=tangent slopes). */
    uKanji: { value: THREE.Texture };
    /** 0 = disabled, 1 = full stone-carved kanji relief (Yomimaru flagship). */
    uKanjiStrength: { value: number };
    uSecondaryColor: { value: THREE.Color };
    uInlayDetailColor: { value: THREE.Color };
    /** 0 = At Rest (Style 1 carved), ~0.34 = Hover (ignite), 1 = Focused (Style 3 geode). */
    uMorph: { value: number };
    /** Radial plate displacement driven by smoothstep(0.32, 1.0, uMorph) * 0.27. */
    uPlateSpread: { value: number };
    /** Rock geology archetype index (0=standard, 1=kintsugi, 2=sandstone, 3=crystal, 4=metallic). */
    uArchetype: { value: number };
    uTime: { value: number };
}

interface RockMaterialOptions {
    color: THREE.ColorRepresentation;
    glowColor?: THREE.ColorRepresentation;
    secondaryColor?: THREE.ColorRepresentation;
    inlayDetailColor?: THREE.ColorRepresentation;
    fleckColor?: THREE.ColorRepresentation;
    detailScale?: number;
    bump?: number;
    enableMorph?: boolean;
    archetype?: RockArchetype;
    logoTexture?: THREE.Texture;
    kanjiTexture?: THREE.Texture;
    kanjiStrength?: number;
}

const ARCHETYPE_INDEX: Record<RockArchetype, number> = {
    standard: 0,
    kintsugi: 1,
    sandstone: 2,
    crystal: 3,
    metallic: 4,
};

/** Crisp cool-neutral starlight arriving from outside the system, opposite the moon. */
const EDGE_LIGHT = new THREE.Color("#dbe6ff").multiplyScalar(1.15);

const VERTEX_DECLARATIONS = /* glsl */ `
attribute float aCavity;
varying float vCavity;
varying vec3 vRockPosition;
varying vec3 vRockNormal;
varying vec3 vRockWorld;
`;

const MORPH_VERTEX_DECLARATIONS = /* glsl */ `
attribute vec3 aPlateDir;
attribute float aCrackEdge;
uniform float uPlateSpread;
varying float vCrackEdge;
varying vec3 vKanjiT;
varying vec3 vKanjiB;
`;

const MORPH_VERTEX_BEGIN = /* glsl */ `
#include <begin_vertex>
transformed += aPlateDir * uPlateSpread;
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

const MORPH_VERTEX_MAIN = /* glsl */ `
${VERTEX_MAIN}
vCrackEdge = aCrackEdge;
{
    vec3 kDir = normalize(position);
    vec3 kLon = normalize(vec3(kDir.z, 0.0, -kDir.x) + vec3(1e-5, 0.0, 0.0));
    vec3 kLat = normalize(cross(kDir, kLon));
    vKanjiT = normalize(normalMatrix * kLon);
    vKanjiB = normalize(normalMatrix * kLat);
}
`;

const FRAGMENT_DECLARATIONS = /* glsl */ `
uniform sampler2D uDetail;
uniform float uDetailScale;
uniform float uBump;
uniform vec3 uFleckColor;
uniform vec3 uGlowColor;
uniform float uGlow;
uniform float uImpactFlash;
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

const MORPH_FRAGMENT_DECLARATIONS = /* glsl */ `
uniform sampler2D uLogo;
uniform sampler2D uKanji;
uniform float uKanjiStrength;
uniform vec3 uSecondaryColor;
uniform vec3 uInlayDetailColor;
uniform float uMorph;
uniform float uArchetype;
uniform float uTime;
varying float vCrackEdge;
varying vec3 vKanjiT;
varying vec3 vKanjiB;
`;

const FRAGMENT_COLOR = /* glsl */ `
#include <color_fragment>
vec3 rockWeights = pow(abs(normalize(vRockNormal)), vec3(4.0));
rockWeights /= rockWeights.x + rockWeights.y + rockWeights.z;
vec3 rockUv = vRockPosition * uDetailScale;
vec4 rockCoarse = sampleRock(rockUv, rockWeights);
float rockFleck = smoothstep(0.42, 0.7, sampleRock(rockUv * 1.7, rockWeights).b);
float rockShade = rockHeight(rockUv, rockWeights);
diffuseColor.rgb *= mix(0.42, 1.55, rockShade) * mix(0.32, 1.15, vCavity);
diffuseColor.rgb = mix(diffuseColor.rgb, uFleckColor, rockFleck * 0.52);
`;

const MORPH_FRAGMENT_COLOR = /* glsl */ `
#include <color_fragment>
vec3 rockWeights = pow(abs(normalize(vRockNormal)), vec3(4.0));
rockWeights /= rockWeights.x + rockWeights.y + rockWeights.z;
vec3 rockUv = vRockPosition * uDetailScale;
vec4 rockCoarse = sampleRock(rockUv, rockWeights);
float rockFleck = smoothstep(0.42, 0.7, sampleRock(rockUv * 1.7, rockWeights).b);
float rockShade = rockHeight(rockUv, rockWeights);
float rockVeinRaw = sampleRock(rockUv * 0.55, rockWeights).a;
float rockVein = pow(max(rockVeinRaw, 1e-4), 0.62) * smoothstep(0.005, 0.03, rockVeinRaw) * mix(1.0, 0.4, vCavity);
diffuseColor.rgb *= mix(0.44, 1.54, rockShade) * mix(0.35, 1.16, vCavity);

// Sandstone stratified layers (uArchetype == 2.0)
if (abs(uArchetype - 2.0) < 0.2) {
    float strata = 0.5 + 0.5 * sin(vRockPosition.y * 15.0 + rockCoarse.r * 2.4);
    diffuseColor.rgb *= mix(0.68, 1.32, strata);
}

float fleckWeight = abs(uArchetype - 4.0) < 0.2 ? 0.68 : 0.46;
diffuseColor.rgb = mix(diffuseColor.rgb, uFleckColor, rockFleck * fleckWeight);

// Metallic gold kintsugi lacquer inlaid directly into mineral cracks (uArchetype == 1.0)
float kintsugiGoldVein = 0.0;
if (abs(uArchetype - 1.0) < 0.2) {
    kintsugiGoldVein = clamp(rockVein * 1.85, 0.0, 0.86);
    vec3 goldLacquer = mix(uGlowColor, uSecondaryColor, 0.34) * 1.18;
    diffuseColor.rgb = mix(diffuseColor.rgb, goldLacquer, kintsugiGoldVein);
}

// Planar carved logo mask on the +Z cleavage facet (exterior front-facing shell only)
float isOuterRockFace = (gl_FrontFacing ? 1.0 : 0.0) * (1.0 - smoothstep(0.85, 1.0, vCrackEdge));
vec3 nLocalRock = normalize(vRockNormal);
float logoFaceMask = smoothstep(0.40, 0.76, nLocalRock.z) * smoothstep(0.20, 0.48, vRockPosition.z) * isOuterRockFace;
vec2 logoUv = vRockPosition.xy / 1.04 + 0.5;
float logoInBox = step(0.01, logoUv.x) * step(logoUv.x, 0.99) * step(0.01, logoUv.y) * step(logoUv.y, 0.99);
vec4 logoSample = texture2D(uLogo, clamp(logoUv, 0.0, 1.0)) * logoInBox * logoFaceMask;
float logoPrim = logoSample.r;
float logoDet = logoSample.g;
float logoBevel = logoSample.b;

float logoRecessFade = 1.0 - smoothstep(0.55, 1.0, uMorph) * 0.55;
float logoRecess = clamp(logoPrim * 0.90 + logoBevel * 0.26, 0.0, 1.0) * logoRecessFade;
diffuseColor.rgb *= mix(1.0, 0.22, logoRecess);
diffuseColor.rgb = mix(diffuseColor.rgb, uInlayDetailColor * 0.60, logoDet * 0.72 * (1.0 - smoothstep(0.55, 1.0, uMorph) * 0.75));

// Chiseled Japanese calligraphy kanji around the stone flanks & shoulders (Yomimaru flagship)
float kanjiStroke = 0.0;
float kanjiBevel = 0.0;
float kanjiGoldRim = 0.0;
vec2 kanjiSlope = vec2(0.0);
float kanjiMask = 0.0;
if (uKanjiStrength > 0.001) {
    vec3 kDir = normalize(vRockPosition);
    float kPoleFade = smoothstep(0.92, 0.74, abs(kDir.y));
    // Protect a tight circular sanctuary around the +Z carved tanuki mascot without clipping shoulder kanji
    float mascotDisc = smoothstep(0.47, 0.34, length(logoUv - 0.5)) * smoothstep(0.24, 0.56, nLocalRock.z) * smoothstep(0.18, 0.42, vRockPosition.z);
    float kMascotClear = 1.0 - mascotDisc;
    kanjiMask = uKanjiStrength * isOuterRockFace * kPoleFade * kMascotClear;
    if (kanjiMask > 0.001) {
        vec2 kUv = vec2(atan(kDir.x, kDir.z) / 6.2831853 + 0.5, asin(clamp(kDir.y, -1.0, 1.0)) / 3.14159265 + 0.5);
        vec4 kSamp = texture2D(uKanji, kUv);
        kanjiStroke = kSamp.r * kanjiMask;
        kanjiBevel = kSamp.g * kanjiMask;
        kanjiSlope = (kSamp.ba * 2.0 - 1.0) * kanjiMask;

        float kRecess = clamp(kanjiStroke * 0.88 + kanjiBevel * 0.24, 0.0, 1.0);
        diffuseColor.rgb *= mix(1.0, 0.24, kRecess);
        kanjiGoldRim = smoothstep(0.10, 0.52, kanjiBevel) * (1.0 - smoothstep(0.56, 0.90, kanjiStroke));
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(uGlowColor, uSecondaryColor, 0.36) * 1.12, kanjiGoldRim * 0.50);
    }
}

// Darken fracture seam lips slightly as geode plates wake up
float crackSeamMask = smoothstep(0.28, 0.95, vCrackEdge);
float crackSeamWake = smoothstep(0.14, 0.92, uMorph);
diffuseColor.rgb *= mix(1.0, 0.20, crackSeamMask * crackSeamWake * 0.68);
`;

const FRAGMENT_ROUGHNESS = /* glsl */ `
#include <roughnessmap_fragment>
roughnessFactor = clamp(mix(0.78, 1.0, rockCoarse.g) - rockFleck * 0.45, 0.04, 1.0);
`;

const MORPH_FRAGMENT_ROUGHNESS = /* glsl */ `
#include <roughnessmap_fragment>
float archRough = mix(0.76, 0.98, rockCoarse.g);
if (abs(uArchetype - 1.0) < 0.2) {
    archRough = mix(0.62, 0.90, rockCoarse.g); // kintsugi inkstone
    archRough = mix(archRough, 0.16, clamp(kintsugiGoldVein * 1.15, 0.0, 0.92));
} else if (abs(uArchetype - 2.0) < 0.2) {
    archRough = mix(0.82, 0.99, rockCoarse.g); // matte sandstone
} else if (abs(uArchetype - 3.0) < 0.2) {
    archRough = mix(0.26, 0.54, rockCoarse.g); // glossy crystal obsidian
} else if (abs(uArchetype - 4.0) < 0.2) {
    archRough = mix(0.28, 0.58, rockCoarse.g); // machined iron-nickel
}
float combinedRecess = max(logoRecess, kanjiStroke * 0.85);
roughnessFactor = clamp(mix(archRough, 0.95, combinedRecess * 0.65) - rockFleck * 0.42, 0.06, 1.0);
roughnessFactor = mix(roughnessFactor, 0.24, kanjiGoldRim * 0.62);
`;

const FRAGMENT_METALNESS = /* glsl */ `
#include <metalnessmap_fragment>
metalnessFactor = mix(metalnessFactor, 0.9, rockFleck);
`;

const MORPH_FRAGMENT_METALNESS = /* glsl */ `
#include <metalnessmap_fragment>
float archMetal = 0.06;
if (abs(uArchetype - 1.0) < 0.2) archMetal = 0.10;
else if (abs(uArchetype - 3.0) < 0.2) archMetal = 0.28;
else if (abs(uArchetype - 4.0) < 0.2) archMetal = 0.72;
metalnessFactor = clamp(mix(archMetal, 0.92, rockFleck), 0.0, 1.0);
if (abs(uArchetype - 1.0) < 0.2) {
    metalnessFactor = mix(metalnessFactor, 0.95, clamp(kintsugiGoldVein * 1.15, 0.0, 0.92));
}
metalnessFactor = mix(metalnessFactor, 0.72, kanjiGoldRim * 0.68);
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

const MORPH_FRAGMENT_NORMAL = /* glsl */ `
#include <normal_fragment_maps>
{
    vec3 dpdx = dFdx(-vViewPosition);
    vec3 dpdy = dFdy(-vViewPosition);
    float archBump = abs(uArchetype - 3.0) < 0.2 ? uBump * 0.62 : uBump;
    float dhdx = (rockHeight(rockUv + dFdx(rockUv), rockWeights) - rockShade) * archBump;
    float dhdy = (rockHeight(rockUv + dFdy(rockUv), rockWeights) - rockShade) * archBump;
    vec3 r1 = cross(dpdy, normal);
    vec3 r2 = cross(normal, dpdx);
    float det = dot(dpdx, r1) * faceDirection;
    if (abs(det) > 1e-6) {
        vec3 gradient = sign(det) * (dhdx * r1 + dhdy * r2);
        normal = normalize(abs(det) * normal - gradient);

        // Chiseled bevel relief normal for the carved emblem on the +Z cleavage facet
        if (logoFaceMask > 0.001) {
            float carveH = (logoBevel * 0.72 + logoPrim * 0.44 - logoDet * 0.25) * logoRecessFade;
            float cdx = dFdx(carveH) * 0.16;
            float cdy = dFdy(carveH) * 0.16;
            vec3 cGrad = sign(det) * (cdx * r1 + cdy * r2);
            normal = normalize(mix(normal, normalize(abs(det) * normal + cGrad), logoFaceMask * 0.92));
        }
    }

    // Pre-baked tangent-space normal relief for carved Japanese calligraphy kanji
    if (kanjiMask > 0.001 && (abs(kanjiSlope.x) + abs(kanjiSlope.y)) > 0.002) {
        vec3 kT = normalize(vKanjiT);
        vec3 kB = normalize(vKanjiB);
        normal = normalize(normal + (kT * kanjiSlope.x + kB * kanjiSlope.y) * 1.45);
    }
}
`;

const FRAGMENT_EMISSIVE = /* glsl */ `
#include <emissivemap_fragment>
float rockVeinRaw = sampleRock(rockUv * 0.55, rockWeights).a;
float rockVein = pow(max(rockVeinRaw, 1e-4), 0.62) * smoothstep(0.005, 0.03, rockVeinRaw) * mix(1.0, 0.4, vCavity);
float rockFresnel = pow(max(1.0 - saturate(dot(nonPerturbedNormal, normalize(vViewPosition))), 1e-4), 3.0);
float mineralSheen = (0.02 + 0.03 * (1.0 - vCavity));
totalEmissiveRadiance += uGlowColor * uGlow * (rockVein * 2.1 + rockFresnel * 0.36 + mineralSheen);
if (uImpactFlash > 0.001) {
    totalEmissiveRadiance += mix(vec3(1.6, 0.3, 0.1), uGlowColor * 1.2 + vec3(0.7, 0.22, 0.08), 0.35) * uImpactFlash * (0.14 + rockFresnel * 0.75 + (1.0 - vCavity) * 0.55);
}
`;

const MORPH_FRAGMENT_EMISSIVE = /* glsl */ `
#include <emissivemap_fragment>
float rockFresnel = pow(max(1.0 - saturate(dot(nonPerturbedNormal, normalize(vViewPosition))), 1e-4), 3.0);
float mineralSheen = (0.02 + 0.03 * (1.0 - vCavity));
float veinBoost = abs(uArchetype - 1.0) < 0.2 ? 1.28 : abs(uArchetype - 3.0) < 0.2 ? 1.20 : 1.05;
totalEmissiveRadiance += uGlowColor * uGlow * (rockVein * 1.85 * veinBoost + rockFresnel * 0.34 + mineralSheen);

// Style 1 carved emblem seam glow: understated at rest -> ignites hot on hover -> cools as geode opens
if (logoFaceMask > 0.001) {
    float restFade = 1.0 - smoothstep(0.42, 0.84, uMorph);
    float hoverIgnite = smoothstep(0.0, 0.30, uMorph) * restFade;
    float seamAmt = 0.36 * restFade + hoverIgnite * 1.75;
    float contourEdge = smoothstep(0.09, 0.46, logoBevel) * (1.0 - smoothstep(0.58, 0.92, logoPrim));
    float grooveCore = logoPrim * (0.26 + 0.52 * (1.0 - rockShade));
    float carvePulse = 0.93 + 0.07 * sin(uTime * 2.4 + vRockPosition.y * 4.0);
    totalEmissiveRadiance += mix(uGlowColor, uSecondaryColor, 0.30) * seamAmt * carvePulse * (contourEdge * 1.55 + grooveCore * 0.28);
    totalEmissiveRadiance += mix(uSecondaryColor, vec3(1.0, 0.96, 0.90), 0.45) * (0.14 * restFade + hoverIgnite * 0.72) * logoDet;
}

// Chiseled stone kanji antique gold-lacquer seam glow: subtle at rest -> ignites on hover -> lingers on parted shards
if (kanjiMask > 0.001) {
    float kRestFade = 1.0 - smoothstep(0.45, 0.88, uMorph);
    float kHover = smoothstep(0.0, 0.30, uMorph) * kRestFade;
    float kFocus = smoothstep(0.40, 0.95, uMorph);
    float kSeamAmt = 0.32 * kRestFade + kHover * 1.25 + kFocus * 0.44;
    float kGroove = kanjiStroke * (0.28 + 0.48 * (1.0 - rockShade));
    float kPulse = 0.94 + 0.06 * sin(uTime * 2.0 + vRockPosition.x * 3.5);
    totalEmissiveRadiance += mix(uGlowColor, uSecondaryColor, 0.36) * kSeamAmt * kPulse * (kanjiGoldRim * 1.38 + kGroove * 0.34);
}

// Style 3 crystal fracture seams & tucked inner walls: dormant at rest -> glow richly as plates part
float innerCrackWall = smoothstep(0.98, 1.40, vCrackEdge);
vec3 fractureHotColor = mix(uGlowColor * 0.90, mix(uGlowColor, uSecondaryColor, 0.25), innerCrackWall * crackSeamWake);
totalEmissiveRadiance += fractureHotColor * crackSeamMask * crackSeamWake * (0.64 + innerCrackWall * 0.58);

if (uImpactFlash > 0.001) {
    totalEmissiveRadiance += mix(vec3(1.6, 0.3, 0.1), uGlowColor * 1.2 + vec3(0.7, 0.22, 0.08), 0.35) * uImpactFlash * (0.14 + rockFresnel * 0.75 + (1.0 - vCavity) * 0.55);
}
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

    // Neutral-cool ambient fill so each rock's own mineral hue stays readable from every angle
    float facingOut = 0.5 + 0.5 * dot(geometryNormal, normalize((viewMatrix * vec4(outward, 0.0)).xyz));
    reflectedLight.indirectDiffuse += uEdgeLight * material.diffuseColor * (0.08 + facingOut * 0.13);
}
`;

/**
 * MeshStandardMaterial extended with triplanar rock detail.
 * When `enableMorph` is true, adds the Style 1 carved emblem -> Style 3 cracked geode pipeline.
 */
export function createRockMaterial({
    color,
    glowColor = "#000000",
    secondaryColor,
    inlayDetailColor = "#ffffff",
    fleckColor = "#c9b8a8",
    detailScale = 0.8,
    bump = 0.045,
    enableMorph = false,
    archetype = "standard",
    logoTexture,
    kanjiTexture,
    kanjiStrength = 0,
}: RockMaterialOptions) {
    const glow = new THREE.Color(glowColor);
    const secondary = secondaryColor ? new THREE.Color(secondaryColor) : glow.clone().lerp(new THREE.Color("#ffffff"), 0.4);

    const uniforms: RockUniforms = {
        uDetail: { value: getRockDetailTexture() },
        uDetailScale: { value: detailScale },
        uBump: { value: bump },
        uFleckColor: { value: new THREE.Color(fleckColor) },
        uGlowColor: { value: glow },
        uGlow: { value: 0 },
        uImpactFlash: { value: 0 },
        uEdgeLight: { value: EDGE_LIGHT },
        uLogo: { value: logoTexture ?? getEmptyLogoMaskTexture() },
        uKanji: { value: kanjiTexture ?? getEmptyKanjiTexture() },
        uKanjiStrength: { value: kanjiStrength },
        uSecondaryColor: { value: secondary },
        uInlayDetailColor: { value: new THREE.Color(inlayDetailColor) },
        uMorph: { value: 0 },
        uPlateSpread: { value: 0 },
        uArchetype: { value: ARCHETYPE_INDEX[archetype] },
        uTime: { value: 0 },
    };

    const material = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.95,
        metalness: 0.05,
        side: enableMorph ? THREE.DoubleSide : THREE.FrontSide,
    });

    material.customProgramCacheKey = () => (enableMorph ? "redmoon-rock-morph-v2" : "redmoon-rock-base-v1");

    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms);
        if (enableMorph) {
            shader.vertexShader = (VERTEX_DECLARATIONS + MORPH_VERTEX_DECLARATIONS + shader.vertexShader)
                .replace("#include <begin_vertex>", MORPH_VERTEX_BEGIN)
                .replace("#include <project_vertex>", MORPH_VERTEX_MAIN);
            shader.fragmentShader = (FRAGMENT_DECLARATIONS + MORPH_FRAGMENT_DECLARATIONS + shader.fragmentShader)
                .replace("#include <color_fragment>", MORPH_FRAGMENT_COLOR)
                .replace("#include <roughnessmap_fragment>", MORPH_FRAGMENT_ROUGHNESS)
                .replace("#include <metalnessmap_fragment>", MORPH_FRAGMENT_METALNESS)
                .replace("#include <normal_fragment_maps>", MORPH_FRAGMENT_NORMAL)
                .replace("#include <emissivemap_fragment>", MORPH_FRAGMENT_EMISSIVE)
                .replace("#include <lights_fragment_begin>", FRAGMENT_LIGHTS);
        } else {
            shader.vertexShader = (VERTEX_DECLARATIONS + shader.vertexShader).replace("#include <project_vertex>", VERTEX_MAIN);
            shader.fragmentShader = (FRAGMENT_DECLARATIONS + shader.fragmentShader)
                .replace("#include <color_fragment>", FRAGMENT_COLOR)
                .replace("#include <roughnessmap_fragment>", FRAGMENT_ROUGHNESS)
                .replace("#include <metalnessmap_fragment>", FRAGMENT_METALNESS)
                .replace("#include <normal_fragment_maps>", FRAGMENT_NORMAL)
                .replace("#include <emissivemap_fragment>", FRAGMENT_EMISSIVE)
                .replace("#include <lights_fragment_begin>", FRAGMENT_LIGHTS);
        }
    };

    return { material, uniforms };
}
