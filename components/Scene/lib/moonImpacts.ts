import * as THREE from "three";
import type { SkirtVertexLink } from "./rockGeometry";

export interface AsteroidImpactEvent {
    asteroidId: string;
    /** World-space contact point on the asteroid surface */
    worldPoint: THREE.Vector3;
    /** Normalized world-space travel direction of the projectile at impact */
    worldDirection: THREE.Vector3;
    /** Impact strength (e.g. 0.8 - 1.2) */
    strength: number;
    /** Timestamp (ms) */
    time: number;
}

export interface CarveImpactCraterOptions {
    /** Angular crater radius in radians (default 0.48) */
    radius?: number;
    /** Maximum inward indentation in unit-rock space (default 0.24) */
    depth?: number;
    /** Deterministic seed for jagged fracture variation */
    seed?: number;
    /** Soften crater depth over the +Z carved emblem cleavage facet so the logo stays readable */
    protectEmblemFacet?: boolean;
}

const MAX_QUEUED_IMPACTS_PER_ASTEROID = 16;
const MIN_VERTEX_RADIUS = 0.42;
const FULL_DEPTH_HIT_LIMIT = 6;
const EMPTY_IMPACTS: AsteroidImpactEvent[] = [];

const impactQueues = new Map<string, AsteroidImpactEvent[]>();

// Module-level scratch vectors to keep crater carving allocation-free.
const scratchDir = new THREE.Vector3();
const scratchUp = new THREE.Vector3();
const scratchTangent = new THREE.Vector3();
const scratchBitangent = new THREE.Vector3();

/**
 * Enqueues a projectile impact for the target asteroid without triggering React re-renders.
 * Clones vector fields so callers may safely reuse scratch vectors.
 */
export function emitAsteroidImpact(event: AsteroidImpactEvent): void {
    let queue = impactQueues.get(event.asteroidId);
    if (!queue) {
        queue = [];
        impactQueues.set(event.asteroidId, queue);
    }

    if (queue.length >= MAX_QUEUED_IMPACTS_PER_ASTEROID) {
        queue.shift();
    }

    queue.push({
        asteroidId: event.asteroidId,
        worldPoint: event.worldPoint.clone(),
        worldDirection: event.worldDirection.clone().normalize(),
        strength: event.strength,
        time: event.time,
    });
}

/**
 * Returns and clears all queued impacts for the given asteroid ID.
 * Returns a shared empty array with zero allocations when none exist.
 */
export function consumeAsteroidImpacts(asteroidId: string): AsteroidImpactEvent[] {
    const queue = impactQueues.get(asteroidId);
    if (!queue || queue.length === 0) {
        return EMPTY_IMPACTS;
    }
    impactQueues.delete(asteroidId);
    return queue;
}

/**
 * Carves a jagged, rocky impact crater/chip into a cloned unit-radius rock BufferGeometry
 * (from `getRockGeometry` or `getMorphingAsteroidGeometry`).
 *
 * Callers must pass a cloned geometry (never a shared cached instance).
 */
export function carveImpactCrater(
    geometry: THREE.BufferGeometry,
    localDir: THREE.Vector3,
    options?: CarveImpactCraterOptions,
): void {
    const position = geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!position) return;

    scratchDir.copy(localDir);
    if (scratchDir.lengthSq() < 1e-8) return;
    scratchDir.normalize();

    const baseRadius = options?.radius ?? 0.48;
    const baseDepth = options?.depth ?? 0.24;
    const protectEmblem = options?.protectEmblemFacet ?? false;
    const prevHits = typeof geometry.userData.impactCount === "number" ? geometry.userData.impactCount : 0;
    const seed = options?.seed ?? prevHits * 1.6180339 + 0.73;

    geometry.userData.impactCount = prevHits + 1;

    // Preserve full bite for the first ~6 hits, then gently attenuate so repeated clicks never ruin the silhouette.
    const attenuation =
        prevHits < FULL_DEPTH_HIT_LIMIT
            ? 1
            : Math.max(0.22, 1 / (1 + (prevHits - (FULL_DEPTH_HIT_LIMIT - 1)) * 0.28));

    const effectiveDepth = baseDepth * attenuation;
    const effectiveRadius = baseRadius * (0.86 + 0.14 * attenuation);

    // Orthonormal tangent frame around localDir for angular fracture harmonics.
    if (Math.abs(scratchDir.y) < 0.9) {
        scratchUp.set(0, 1, 0);
    } else {
        scratchUp.set(1, 0, 0);
    }
    scratchTangent.crossVectors(scratchUp, scratchDir).normalize();
    scratchBitangent.crossVectors(scratchDir, scratchTangent);

    const dx = scratchDir.x;
    const dy = scratchDir.y;
    const dz = scratchDir.z;
    const tx = scratchTangent.x;
    const ty = scratchTangent.y;
    const tz = scratchTangent.z;
    const bx = scratchBitangent.x;
    const by = scratchBitangent.y;
    const bz = scratchBitangent.z;

    const cavity = geometry.getAttribute("aCavity") as THREE.BufferAttribute | undefined;
    const crackEdge = geometry.getAttribute("aCrackEdge") as THREE.BufferAttribute | undefined;

    // Conservative angular cull bound accounting for jaggedness (+32%) and rim (+42%).
    const maxAngle = Math.min(effectiveRadius * 1.9, Math.PI);
    const minCos = Math.cos(maxAngle);

    let modified = false;

    for (let i = 0; i < position.count; i++) {
        // Inner geode fracture skirt vertices follow their outer parent vertices below.
        if (crackEdge && crackEdge.getX(i) >= 0.98) continue;

        const vx = position.getX(i);
        const vy = position.getY(i);
        const vz = position.getZ(i);
        const r = Math.hypot(vx, vy, vz);
        if (r < 1e-6) continue;

        const invR = 1 / r;
        const ux = vx * invR;
        const uy = vy * invR;
        const uz = vz * invR;

        const cosAngle = ux * dx + uy * dy + uz * dz;
        if (cosAngle < minCos) continue;

        const angle = Math.acos(cosAngle > 1 ? 1 : cosAngle < -1 ? -1 : cosAngle);

        // Polar angle in the crater plane + deterministic 3D trig hash for fractured rocky outline.
        const projT = ux * tx + uy * ty + uz * tz;
        const projB = ux * bx + uy * by + uz * bz;
        const phi = Math.atan2(projB, projT);

        const jag =
            Math.sin(phi * 3.0 + seed * 1.7) * 0.12 +
            Math.cos(phi * 5.0 - seed * 2.3) * 0.08 +
            Math.sin(phi * 8.0 + seed * 4.1) * 0.05 +
            Math.sin(ux * 11.3 + uy * 7.9 - uz * 9.7 + seed * 3.1) * 0.06;

        const localRadius = effectiveRadius * (1 + jag);
        if (localRadius <= 1e-4) continue;

        const x = angle / localRadius;
        if (x >= 1.45) continue;

        // Soften impact depth over the +Z carved emblem cleavage disc so the logo remains readable.
        let emblemFactor = 1;
        if (protectEmblem && uz > 0.45) {
            const zMask = THREE.MathUtils.smoothstep(uz, 0.45, 0.72);
            const xyMask = 1 - THREE.MathUtils.smoothstep(Math.hypot(vx, vy), 0.42, 0.68);
            emblemFactor = 1 - zMask * xyMask * 0.86;
        }

        let radialOffset = 0;

        if (x < 1.0) {
            const t = 1 - x;
            // Steep-walled chipped bowl with slight fractured floor roughness.
            const bowlProfile = Math.pow(t, 1.35) * (0.76 + 0.24 * (1 - x * x));
            const floorFacet =
                1 + Math.sin(ux * 19.7 + uy * 23.1 + uz * 17.3 + seed * 5.3) * 0.14 * t;
            radialOffset -= effectiveDepth * emblemFactor * bowlProfile * floorFacet;

            if (cavity) {
                const prevCavity = cavity.getX(i);
                const cavityDrop =
                    (0.36 + 0.18 * t) * Math.pow(t, 0.72) * Math.min(1, attenuation * 1.15) * emblemFactor;
                cavity.setX(i, Math.max(0.04, prevCavity - cavityDrop));
            }
        }

        // Subtle fractured rim right outside the bowl edge.
        if (x > 0.78 && x < 1.45) {
            const rimBell = Math.exp(-(((x - 1.05) / 0.19) ** 2));
            const rimCrag = 0.72 + 0.28 * Math.cos(phi * 7.0 + seed * 2.9);
            radialOffset += effectiveDepth * emblemFactor * 0.18 * rimBell * rimCrag;

            if (cavity && x >= 0.96) {
                const prevCavity = cavity.getX(i);
                cavity.setX(i, Math.min(1, prevCavity + 0.07 * rimBell * emblemFactor));
            }
        }

        if (radialOffset !== 0) {
            const newR = Math.max(r + radialOffset, MIN_VERTEX_RADIUS);
            position.setXYZ(i, ux * newR, uy * newR, uz * newR);
            modified = true;
        }
    }

    if (modified) {
        // Keep tucked inner fracture walls welded to any carved rim vertices.
        const skirtLinks = geometry.userData.skirtLinks as SkirtVertexLink[] | undefined;
        if (skirtLinks) {
            for (let i = 0; i < skirtLinks.length; i++) {
                const { skirtVert, parentVert, radialScale } = skirtLinks[i];
                position.setXYZ(
                    skirtVert,
                    position.getX(parentVert) * radialScale,
                    position.getY(parentVert) * radialScale,
                    position.getZ(parentVert) * radialScale,
                );
            }
        }

        position.needsUpdate = true;
        if (cavity) {
            cavity.needsUpdate = true;
        }
        geometry.computeVertexNormals();

        // Re-average normals across split plate seams so closed seams stay invisible after impacts.
        const seamGroups = geometry.userData.seamGroups as number[][] | undefined;
        const normal = geometry.getAttribute("normal") as THREE.BufferAttribute | undefined;
        if (seamGroups && normal) {
            for (let g = 0; g < seamGroups.length; g++) {
                const group = seamGroups[g];
                let nx = 0;
                let ny = 0;
                let nz = 0;
                for (let k = 0; k < group.length; k++) {
                    const idx = group[k];
                    nx += normal.getX(idx);
                    ny += normal.getY(idx);
                    nz += normal.getZ(idx);
                }
                const len = Math.hypot(nx, ny, nz) || 1;
                nx /= len;
                ny /= len;
                nz /= len;
                for (let k = 0; k < group.length; k++) {
                    normal.setXYZ(group[k], nx, ny, nz);
                }
            }
            normal.needsUpdate = true;
        }

        geometry.computeBoundingSphere();
    }
}
