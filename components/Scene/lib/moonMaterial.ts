import * as THREE from "three";
import { SIMPLEX_3D } from "./glsl";
import { MOON_BASE_RADIUS } from "./tsukuyomiLayout";

export const MOON_RADIUS = MOON_BASE_RADIUS;
const CORONA_RADIUS = 5.2;

const MOON_VERTEX = /* glsl */ `
varying vec3 vObject;
varying vec3 vNormalView;
varying vec3 vView;
varying vec3 vCenterToCamView;

void main() {
    vObject = normalize(position);
    vNormalView = normalMatrix * normal;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    vec3 centerView = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vCenterToCamView = -centerView;
    gl_Position = projectionMatrix * mv;
}
`;

const MOON_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uEnergy;
uniform float uTsukuyomi;
uniform float uRevealRings;
uniform float uEyeSpin;
uniform float uSealView;
uniform sampler2D uLogo;
varying vec3 vObject;
varying vec3 vNormalView;
varying vec3 vView;
varying vec3 vCenterToCamView;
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
// Matches public/redmoon-logo.png (1024x256, aspect 4.0).
vec2 wordmark(vec3 p) {
    bool frontal = abs(p.z) > abs(p.x);
    float across = frontal ? p.x * sign(p.z) : -p.z * sign(p.x);
    float width = frontal ? 1.38 : 1.18;
    vec2 uv = vec2(across, p.y) / vec2(width, width / 4.0) + 0.5;
    vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
    float mask = inside.x * inside.y;
    vec2 dx = dFdx(p.xy + p.z) / width;
    float lod = log2(max(length(dx) * 1024.0, 1.0)) - 0.5;
    return vec2(textureLod(uLogo, uv, lod).a, textureLod(uLogo, uv, max(lod, 5.0)).a) * mask;
}

// Exact analytical magatama / tomoe signed distance in local coordinates.
// Head bulb sits at (0, 0) with radius s; curved tapered tail sweeps clockwise & outward.
float sdTomoe(vec2 local, float s) {
    // Tilt slightly so the tail curls smoothly off the head along the ring
    float ca = 0.935;  // cos(-0.36)
    float sa = -0.354; // sin(-0.36)
    vec2 q = vec2(local.x * ca - local.y * sa, local.x * sa + local.y * ca);

    float arcR = 1.28 * s;
    float maxAng = 1.58;
    float ang = atan(q.x, arcR - q.y);
    float clampedAng = clamp(ang, 0.0, maxAng);
    vec2 closest = vec2(arcR * sin(clampedAng), arcR * (1.0 - cos(clampedAng)));
    float t = clampedAng / maxAng;
    float width = s * pow(max(1.0 - t, 0.0), 1.32);
    return length(q - closest) - width;
}

// Evaluates 3 evenly spaced tomoe along a concentric ring at radius rRing.
float sdTomoeTriplet(vec2 p, float phi, float rRing, float ringAngle, float headR) {
    const float SECTOR = 2.0943951; // 2 * PI / 3
    float idx = floor((phi - ringAngle) / SECTOR + 0.5);
    float centerAngle = ringAngle + idx * SECTOR;
    float c = cos(centerAngle);
    float s = sin(centerAngle);
    vec2 rel = p - vec2(c, s) * rRing;
    // x = clockwise tangent along ring, y = radial outward
    vec2 local = vec2(rel.x * s - rel.y * c, rel.x * c + rel.y * s);
    return sdTomoe(local, headR);
}

// Procedural Rinne Sharingan projected cleanly onto the camera-facing lunar disc.
// Uses orthographic disk radius (sin(theta)) so all 3 concentric rings and all 9 tomoe
// sit squarely inside the visible silhouette at every camera distance.
// Returns .x = crisp sigil mask, .y = subtle soft crimson-dark edge halo.
vec2 rinneSharingan(vec3 surfDir, vec3 toCam, float reveal, float spin, float sealView) {
    if (reveal <= 0.001) return vec2(0.0);

    vec3 f = normalize(toCam);
    vec3 upRef = abs(f.y) > 0.98 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
    vec3 rAxis = normalize(cross(upRef, f));
    vec3 uAxis = cross(f, rAxis);

    // Only draw on the camera-facing hemisphere
    float front = dot(surfDir, f);
    if (front <= 0.05) return vec2(0.0);

    // Planar visual-disc coordinates normalized cleanly inside the visible limb (~0.90 at close-up).
    // At zenith seal scale, open slightly to 0.92 so all 3 rings & 9 tomoe breathe cleanly when compact.
    float diskScale = mix(0.88, 0.92, sealView);
    vec2 p = vec2(dot(surfDir, rAxis), dot(surfDir, uAxis)) / diskScale;
    float rDisk = length(p);
    if (rDisk > 1.04) return vec2(0.0);

    float phi = atan(p.y, p.x);
    float aa = max(fwidth(rDisk) * 1.35, 0.0045);

    // Progressive reveal gates per ring (clicks 1 -> 4 -> full awakening)
    float mPupil = smoothstep(0.0, 0.55, reveal);
    float mRing1 = smoothstep(0.18, 1.1, reveal);
    float mRing2 = smoothstep(1.15, 2.1, reveal);
    float mRing3 = smoothstep(2.15, 3.1, reveal);

    // Subtle stroke & tomoe reinforcement when viewed from zenith seal distance
    float ringBoost = 0.0085 * sealView;
    float tomoeScale = mix(1.0, 1.16, sealView);

    // Central pupil
    float dPupil = rDisk - mix(0.105, 0.122, sealView);
    float pupilMask = smoothstep(aa, -aa, dPupil) * mPupil;
    float pupilHalo = smoothstep(0.04, -0.008, dPupil) * mPupil;

    // 3 concentric rings squarely matching Image 2's proportions inside the crimson lunar disc
    float dRing1 = abs(rDisk - 0.275) - (0.0145 + ringBoost);
    float dRing2 = abs(rDisk - 0.525) - (0.0165 + ringBoost);
    float dRing3 = abs(rDisk - 0.775) - (0.0185 + ringBoost);

    // 9 tomoe (3 per ring, middle ring staggered by 60 deg)
    float a1 = 1.5707963 - spin;
    float a2 = 2.6179939 - spin;
    float a3 = 1.5707963 - spin;

    float dTomoe1 = sdTomoeTriplet(p, phi, 0.275, a1, 0.053 * tomoeScale);
    float dTomoe2 = sdTomoeTriplet(p, phi, 0.525, a2, 0.062 * tomoeScale);
    float dTomoe3 = sdTomoeTriplet(p, phi, 0.775, a3, 0.069 * tomoeScale);

    // Tomoe emerge smoothly right behind their ring
    float mT1 = smoothstep(0.55, 1.35, reveal);
    float mT2 = smoothstep(1.55, 2.35, reveal);
    float mT3 = smoothstep(2.45, 3.2, reveal);

    float r1Mask = max(smoothstep(aa, -aa, dRing1) * mRing1, smoothstep(aa, -aa, dTomoe1) * mT1);
    float r2Mask = max(smoothstep(aa, -aa, dRing2) * mRing2, smoothstep(aa, -aa, dTomoe2) * mT2);
    float r3Mask = max(smoothstep(aa, -aa, dRing3) * mRing3, smoothstep(aa, -aa, dTomoe3) * mT3);

    float r1Halo = max(smoothstep(0.036, -0.008, dRing1) * mRing1, smoothstep(0.04, -0.008, dTomoe1) * mT1);
    float r2Halo = max(smoothstep(0.038, -0.008, dRing2) * mRing2, smoothstep(0.044, -0.008, dTomoe2) * mT2);
    float r3Halo = max(smoothstep(0.04, -0.008, dRing3) * mRing3, smoothstep(0.046, -0.008, dTomoe3) * mT3);

    float limbFade = smoothstep(1.01, 0.92, rDisk);
    float sigil = max(max(pupilMask, r1Mask), max(r2Mask, r3Mask)) * limbFade;
    float halo = max(max(pupilHalo, r1Halo), max(r2Halo, r3Halo)) * limbFade;
    return vec2(sigil, halo);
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
    vec3 baseColor = vec3(1.0, 0.007, 0.012) * glow;

    // Polished surface: a white key at the upper right, a cool glint at the lower left
    vec3 key = vec3(0.62, 0.62, 0.5);
    baseColor += vec3(1.0, 0.72, 0.68) * (highlight(normal, view, key, 700.0) * 0.85 + highlight(normal, view, key, 24.0) * 0.05);
    baseColor += vec3(0.5, 0.25, 1.0) * highlight(normal, view, vec3(-0.85, -0.7, -0.25), 320.0) * 0.4;

    // Fade out the REDMOON wordmark as the Infinite Tsukuyomi takes over
    float wordmarkFade = 1.0 - smoothstep(0.18, 0.65, uTsukuyomi);
    vec2 mark = wordmark(vObject) * smoothstep(0.15, 0.5, facing) * wordmarkFade;
    baseColor *= 1.0 - mark.y * 0.3;
    baseColor = mix(baseColor, vec3(1.0, 0.94, 0.92) * (1.0 + 0.5 * uEnergy), mark.x);

    // Infinite Tsukuyomi lunar radiance: rich scarlet craters + warm pale-gold core glow
    // Calibrated around/below 1.0 so the crimson disc stays crisp and never whitewashes the eye.
    vec3 color = baseColor;
    if (uTsukuyomi > 0.001) {
        float mottle = fbm(vObject * 2.7 + vec3(0.0, uTime * 0.01, 0.0), OCTAVES);
        float detail = fbm(vObject * 6.2 + vec3(mottle * 0.8, -uTime * 0.008, 0.0), 2);
        float crater = saturate(0.5 + 0.5 * (mottle * 0.74 + detail * 0.42));

        // Concentrated warm pale-gold glow in the central lunar maria (just like Image 2)
        float coreLight = pow(facing, 2.2) * smoothstep(0.46, 0.86, crater);
        vec3 deepCrimson = mix(vec3(0.46, 0.014, 0.014), vec3(0.58, 0.024, 0.018), uSealView);
        vec3 fieryRed = mix(vec3(0.88, 0.055, 0.022), vec3(0.98, 0.075, 0.028), uSealView);
        vec3 lunarGold = vec3(1.08, 0.78, 0.54);

        vec3 tsukuyomiMoon = mix(deepCrimson, fieryRed, smoothstep(0.2, 0.78, crater));
        tsukuyomiMoon = mix(tsukuyomiMoon, lunarGold, coreLight * mix(0.92, 0.84, uSealView));
        // Clean scarlet outer rim defining the full moon silhouette
        tsukuyomiMoon += vec3(0.88, 0.05, 0.025) * pow(1.0 - facing, 3.2) * 0.34;

        // Smooth blend from glassy Redmoon into the Infinite Tsukuyomi moon
        float moonBlend = smoothstep(0.22, 0.92, uTsukuyomi);
        color = mix(color, tsukuyomiMoon, moonBlend);

        // Etch the Rinne Sharingan onto the camera-facing lunar disc
        vec2 eye = rinneSharingan(normal, vCenterToCamView, uRevealRings, uEyeSpin, uSealView);
        float eyeStrength = smoothstep(0.02, 0.65, uTsukuyomi);
        // Subtle dark crimson recessed edge halo around rings & tomoe
        color *= 1.0 - eye.y * 0.28 * eyeStrength;
        // Deep obsidian-burgundy ink for unmistakable contrast against the crimson moon
        vec3 sigilInk = mix(
            mix(vec3(0.14, 0.004, 0.006), vec3(0.055, 0.003, 0.005), moonBlend),
            vec3(0.032, 0.002, 0.004),
            uSealView
        );
        color = mix(color, sigilInk, eye.x * (0.52 + 0.46 * eyeStrength));
    }

    // Fresnel rim, thin enough to read as an edge light without blowing out the outer ring
    float rimPower = mix(4.5, 4.2, uTsukuyomi);
    vec3 rimColor = mix(vec3(0.95, 0.015, 0.02), vec3(1.02, 0.06, 0.03), uTsukuyomi);
    color += rimColor * pow(1.0 - facing, rimPower) * (0.8 + 0.42 * uEnergy * (1.0 - 0.55 * uTsukuyomi) + 0.18 * uTsukuyomi);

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
uniform float uTsukuyomi;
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

    float haze = pow(1.0 - t, mix(4.0, 3.5, uTsukuyomi)) * (1.0 + streamers * 0.35);
    float limb = pow(1.0 - t, mix(22.0, 18.0, uTsukuyomi));
    vec3 hazeCol = mix(vec3(0.3, 0.012, 0.01), vec3(0.38, 0.022, 0.016), uTsukuyomi);
    vec3 limbCol = mix(vec3(1.0, 0.03, 0.03), vec3(1.05, 0.08, 0.045), uTsukuyomi);
    vec3 color = hazeCol * haze + limbCol * limb;
    gl_FragColor = vec4(color * (0.6 + 0.3 * uEnergy * (1.0 - 0.55 * uTsukuyomi) + 0.16 * uTsukuyomi), 1.0);
}
`;

export interface MoonUniforms {
    [name: string]: THREE.IUniform;
    uTime: { value: number };
    /** 0 at rest, 1 while hovered or pulsing. */
    uEnergy: { value: number };
    /** 0 at rest, progressive during clicks 1-4, 1.0 in Infinite Tsukuyomi. */
    uTsukuyomi: { value: number };
    /** 0..3.5 progressive reveal of pupil + 3 concentric rings & 9 tomoe. */
    uRevealRings: { value: number };
    /** Rotation angle of the Rinne Sharingan tomoe rings. */
    uEyeSpin: { value: number };
    /** 0 at close-up, 1 when viewed from zenith inside the final Soul-Body seal. */
    uSealView: { value: number };
}

export function createMoonMaterials(logo: THREE.Texture, lowPower: boolean) {
    const uniforms: MoonUniforms = {
        uTime: { value: 0 },
        uEnergy: { value: 0 },
        uTsukuyomi: { value: 0 },
        uRevealRings: { value: 0 },
        uEyeSpin: { value: 0 },
        uSealView: { value: 0 },
        uLogo: { value: logo },
    };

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
