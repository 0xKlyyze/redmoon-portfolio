import * as THREE from "three";
import type { AsteroidData, RockArchetype } from "@/types";

export type OrbitalRigKind = "standard" | "yomimaru" | "yomitabi" | "tangence" | "orbit";
export type LogoMaskKind = "auto" | "mono" | "gold" | "mascot";

export interface AsteroidSignature {
    /** Signature key ('yomimaru' | 'yomitabi' | 'tangence' | 'orbit' | 'default'). */
    id: string;
    /** Procedural rock geology preset. */
    archetype: RockArchetype;
    /** Orbital ring / satellite hardware surrounding the rock. */
    ringStyle: OrbitalRigKind;
    /** Base hex used to derive the asteroid's mineral rock color. */
    rockHex: string;
    /** Primary glowing accent hex (mineral veins, fracture seams, orbit trail, label glow). */
    glowHex: string;
    /** Secondary highlight hex (inner crystal rim, secondary rings, embers). */
    secondaryHex: string;
    /** Pale highlight tint for secondary logo details (e.g. mascot white face mask). */
    inlayDetailHex: string;
    /** Hint for the 4-channel logo mask baker. */
    logoKind: LogoMaskKind;
    /** Whether to chisel Japanese calligraphy kanji across the asteroid's stone flanks & shoulders. */
    carvedKanji?: boolean;
    /** Clean local fallback logo if Firestore holds a generic placeholder or fails to load. */
    fallbackLogo?: string;
}

const FLAGSHIP_SIGNATURES: Record<string, AsteroidSignature> = {
    yomimaru: {
        id: "yomimaru",
        archetype: "kintsugi",
        ringStyle: "yomimaru",
        // True yomi chestnut inkstone + rich gold kintsugi veins + warm washi-ivory highlights
        rockHex: "#7A421D",
        glowHex: "#E0A458",
        secondaryHex: "#FFF2DA",
        inlayDetailHex: "#FFF6E6",
        logoKind: "mascot",
        carvedKanji: true,
        fallbackLogo: "/logos/yomimaru-icon.png",
    },
    yomitabi: {
        id: "yomitabi",
        archetype: "sandstone",
        ringStyle: "yomitabi",
        // Shared yomi brown stratified sandstone + tabi terracotta-vermilion red (#B05442 lifted for dark space)
        rockHex: "#864921",
        glowHex: "#DF5D44",
        secondaryHex: "#E8A872",
        inlayDetailHex: "#FFF2E0",
        logoKind: "mascot",
        fallbackLogo: "/logos/yomitabi-icon.webp",
    },
    tangence: {
        id: "tangence",
        archetype: "crystal",
        ringStyle: "tangence",
        rockHex: "#5A3CB8",
        glowHex: "#8B5CF6",
        secondaryHex: "#C4B5FD",
        inlayDetailHex: "#FFFFFF",
        logoKind: "mono",
        fallbackLogo: "/logos/tangence-mark.svg",
    },
    orbit: {
        id: "orbit",
        archetype: "metallic",
        ringStyle: "orbit",
        rockHex: "#8F7726",
        glowHex: "#F5C81B",
        secondaryHex: "#FFE98A",
        inlayDetailHex: "#100E0A",
        logoKind: "gold",
        fallbackLogo: "/logos/orbit-icon.png",
    },
};

const ROCK_BASE = new THREE.Color("#383436");
const FLECK_BASE = new THREE.Color("#ebe6df");

function normalizeKey(value: string | undefined): string {
    return (value ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function buildLightTintHex(hex: string): string {
    const c = new THREE.Color(hex);
    c.lerp(new THREE.Color("#ffffff"), 0.45);
    return `#${c.getHexString()}`;
}

/**
 * Resolves the asteroid's flagship signature (matched by explicit `visualAsset.signature`,
 * slug/id, or product name) or synthesizes a clean data-driven signature from Firestore
 * colors for non-flagship and future products.
 */
export function resolveAsteroidSignature(data: AsteroidData): AsteroidSignature {
    const candidates = [
        normalizeKey(data.visualAsset.signature),
        normalizeKey(data.id),
        normalizeKey(data.name),
    ];

    for (const key of candidates) {
        if (key && FLAGSHIP_SIGNATURES[key]) {
            const base = FLAGSHIP_SIGNATURES[key];
            return {
                ...base,
                archetype: data.visualAsset.archetype ?? base.archetype,
            };
        }
    }

    const glowHex = data.visualAsset.color || data.brandingColors?.primary || "#8B5CF6";
    const rockHex = data.brandingColors?.primary || glowHex;
    const secondaryHex = data.brandingColors?.accent || data.brandingColors?.secondary || buildLightTintHex(glowHex);

    return {
        id: "default",
        archetype: data.visualAsset.archetype ?? "standard",
        ringStyle: "standard",
        rockHex,
        glowHex,
        secondaryHex,
        inlayDetailHex: "#FFFFFF",
        logoKind: "auto",
    };
}

/** Picks the best logo URL for the 3D shader/label, replacing generic favicon placeholders on flagships. */
export function resolveSignatureLogo(data: AsteroidData, signature: AsteroidSignature): string {
    const raw = (data.visualAsset.logo || "").trim();
    if ((!raw || raw === "/logos/favicon.svg") && signature.fallbackLogo) {
        return signature.fallbackLogo;
    }
    return raw || signature.fallbackLogo || "/logos/favicon.svg";
}

/** Derives rich mineral albedo, metallic flecks, glow, and secondary accent colors tuned per archetype. */
export function deriveSignatureColors(signature: AsteroidSignature) {
    const rockSource = new THREE.Color(signature.rockHex);
    const glowColor = new THREE.Color(signature.glowHex);
    const secondaryColor = new THREE.Color(signature.secondaryHex);
    const inlayDetailColor = new THREE.Color(signature.inlayDetailHex);

    const hsl = { h: 0, s: 0, l: 0 };
    rockSource.getHSL(hsl);

    let satMult = 0.84;
    let lScale = 0.50;
    let lAdd = 0.09;
    let blend = 0.82;

    if (signature.archetype === "kintsugi") {
        satMult = 0.84;
        lScale = 0.44;
        lAdd = 0.08;
        blend = 0.86;
    } else if (signature.archetype === "sandstone") {
        satMult = 0.90;
        lScale = 0.54;
        lAdd = 0.10;
        blend = 0.88;
    } else if (signature.archetype === "crystal") {
        satMult = 0.82;
        lScale = 0.36;
        lAdd = 0.07;
        blend = 0.80;
    } else if (signature.archetype === "metallic") {
        satMult = 0.34;
        lScale = 0.30;
        lAdd = 0.09;
        blend = 0.58;
    }

    const mineral = new THREE.Color().setHSL(
        hsl.h,
        THREE.MathUtils.clamp(hsl.s * satMult, 0.08, 0.88),
        THREE.MathUtils.clamp(hsl.l * lScale + lAdd, 0.11, 0.36),
    );
    const rockColor = ROCK_BASE.clone().lerp(mineral, blend);
    const fleckColor = FLECK_BASE.clone().lerp(glowColor, signature.archetype === "metallic" ? 0.68 : 0.46);

    return { rockColor, fleckColor, glowColor, secondaryColor, inlayDetailColor };
}
