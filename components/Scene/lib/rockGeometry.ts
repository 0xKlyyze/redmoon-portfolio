import * as THREE from "three";
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { createRng } from "@/utils/random";
import type { RockArchetype } from "@/types";

interface Crater {
    center: THREE.Vector3;
    radius: number; // angular, radians
}

export interface SkirtVertexLink {
    skirtVert: number;
    parentVert: number;
    radialScale: number;
}

function randomUnit(rng: () => number): THREE.Vector3 {
    const y = rng() * 2 - 1;
    const angle = rng() * Math.PI * 2;
    const r = Math.sqrt(1 - y * y);
    return new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
}

/** Bowl plus raised rim, as an offset relative to the crater's own radius. */
function craterOffset(p: THREE.Vector3, { center, radius }: Crater): number {
    const cos = p.dot(center);
    if (cos < Math.cos(Math.min(radius * 1.7, Math.PI))) return 0;
    const x = Math.acos(Math.min(cos, 1)) / radius;
    const bowl = x < 1 ? (x * x - 1) * 0.3 : 0;
    const rim = Math.exp(-(((x - 1) / 0.22) ** 2)) * 0.12;
    return (bowl + rim) * radius;
}

/** Smooth minimum: blends two surfaces over a width of k instead of a hard crease. */
function smoothMin(a: number, b: number, k: number): number {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
}

/** Icosphere with shared vertices, so displaced normals come out smooth. */
function icosphere(detail: number): THREE.BufferGeometry {
    const source = new THREE.IcosahedronGeometry(1, detail);
    source.deleteAttribute("uv");
    source.deleteAttribute("normal");
    const merged = mergeVertices(source, 1e-5);
    source.dispose();
    return merged;
}

const cache = new Map<string, THREE.BufferGeometry>();

function cached(key: string, build: () => THREE.BufferGeometry): THREE.BufferGeometry {
    let geometry = cache.get(key);
    if (!geometry) {
        geometry = build();
        cache.set(key, geometry);
    }
    return geometry;
}

interface ArchetypeField {
    fbm: (x: number, y: number, z: number, octaves: number) => number;
    ridged: (x: number, y: number, z: number, octaves: number) => number;
    shears: { normal: THREE.Vector3; distance: number }[];
    craters: Crater[];
    stretch: THREE.Vector3;
}

function createArchetypeField(seed: string, archetype: RockArchetype, hasEmblemFacet: boolean): ArchetypeField {
    const rng = createRng(`${seed}:${archetype}`);
    const simplex = new SimplexNoise({ random: rng });

    const fbm = (x: number, y: number, z: number, octaves: number) => {
        let sum = 0;
        let amplitude = 0.5;
        for (let i = 0; i < octaves; i++) {
            sum += simplex.noise3d(x, y, z) * amplitude;
            x = x * 2.03 + 17.1;
            y = y * 2.03 + 9.2;
            z = z * 2.03 + 3.7;
            amplitude *= 0.5;
        }
        return sum;
    };

    const ridged = (x: number, y: number, z: number, octaves: number) => {
        let sum = 0;
        let amplitude = 0.5;
        for (let i = 0; i < octaves; i++) {
            sum += (1 - Math.abs(simplex.noise3d(x, y, z))) ** 2 * amplitude;
            x = x * 2.11 + 5.3;
            y = y * 2.11 + 1.9;
            z = z * 2.11 + 11.4;
            amplitude *= 0.5;
        }
        return sum;
    };

    const stretch =
        archetype === "crystal"
            ? new THREE.Vector3(0.96, 1.07, 0.94)
            : archetype === "sandstone"
              ? new THREE.Vector3(1.08, 0.87, 0.98)
              : archetype === "kintsugi"
                ? new THREE.Vector3(1.02, 0.94, 0.96)
                : new THREE.Vector3(0.96 + rng() * 0.18, 0.86 + rng() * 0.14, 0.92 + rng() * 0.16);

    const shearCount = archetype === "crystal" ? 18 : archetype === "kintsugi" ? 10 : 12;
    const shears = Array.from({ length: shearCount }, () => {
        const normal = randomUnit(rng);
        // Keep oblique cuts away from the showcase +Z cleavage face.
        if (hasEmblemFacet && normal.z > 0.5) normal.z = -normal.z;
        return {
            normal,
            distance: (archetype === "crystal" ? 0.72 : 0.79) + rng() * 0.18,
        };
    });

    const craterCount = archetype === "crystal" ? 3 : archetype === "kintsugi" ? 5 : 7;
    const craters: Crater[] = Array.from({ length: craterCount }, () => ({
        center: randomUnit(rng),
        radius: 0.15 + rng() ** 2 * 0.34,
    }));

    return { fbm, ridged, shears, craters, stretch };
}

function displaceArchetypeRock(
    geometry: THREE.BufferGeometry,
    field: ArchetypeField,
    archetype: RockArchetype,
    hasEmblemFacet: boolean,
) {
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const cavity = new Float32Array(position.count);
    const p = new THREE.Vector3();
    let radiusSum = 0;

    const warpAmp = archetype === "crystal" ? 0.14 : archetype === "kintsugi" ? 0.24 : archetype === "sandstone" ? 0.22 : 0.30;
    const ridgeScale = archetype === "kintsugi" ? 0.10 : archetype === "crystal" ? 0.08 : 0.13;
    const fbmAmp = archetype === "crystal" ? 0.22 : archetype === "kintsugi" || archetype === "metallic" ? 0.28 : 0.36;
    const shearK = archetype === "crystal" ? 0.024 : archetype === "kintsugi" ? 0.082 : 0.065;
    const gritAmp = archetype === "crystal" ? 0.006 : archetype === "kintsugi" ? 0.013 : 0.018;

    for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i).normalize();

        const warp = field.fbm(p.x * 1.3 + 31, p.y * 1.3, p.z * 1.3, 2) * warpAmp;
        const x = p.x + warp;
        const y = p.y + warp * 0.6;
        const z = p.z - warp * 0.8;

        const ridges = field.ridged(x * 1.5, y * 1.5, z * 1.5, 2) - 0.42;
        let radius = 1 + field.fbm(x * 1.15, y * 1.15, z * 1.15, 4) * fbmAmp + ridges * ridgeScale;

        // Horizontal stratified sedimentary bands for sandstone (Yomitabi).
        if (archetype === "sandstone") {
            const strataPhase = p.y * 14.5 + field.fbm(p.x * 2.0, p.y * 1.3, p.z * 2.0, 2) * 1.4;
            radius += Math.sin(strataPhase) * 0.046 + Math.sin(strataPhase * 2.0 + 0.5) * 0.018;
        }

        for (const { normal, distance } of field.shears) {
            const facing = p.dot(normal);
            if (facing > 0.12) radius = smoothMin(radius, distance / facing, shearK);
        }

        // Broad natural flat cleavage plane facing +Z so carved emblems read crisply at rest.
        if (hasEmblemFacet && p.z > 0.2) {
            const facetD = archetype === "crystal" ? 0.72 : 0.74;
            const facetK = archetype === "crystal" ? 0.025 : 0.056;
            radius = smoothMin(radius, facetD / p.z, facetK);
        }

        let impact = 0;
        for (const crater of field.craters) impact += craterOffset(p, crater);
        if (hasEmblemFacet && p.z > 0.5) {
            const calm = THREE.MathUtils.clamp((p.z - 0.5) / 0.3, 0, 1);
            impact *= 1 - calm * 0.96;
        }

        const grit = field.fbm(p.x * 5, p.y * 5, p.z * 5, 3) * gritAmp;
        radius = Math.max(radius + impact + grit, 0.4);

        cavity[i] = THREE.MathUtils.clamp(0.72 + ridges * 0.88 + impact * 4.8 + grit * 11, 0, 1);
        p.multiplyScalar(radius).multiply(field.stretch);
        radiusSum += p.length();
        position.setXYZ(i, p.x, p.y, p.z);
    }

    const normalize = position.count / radiusSum;
    geometry.scale(normalize, normalize, normalize);
    geometry.setAttribute("aCavity", new THREE.BufferAttribute(cavity, 1));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
}

/**
 * Unit-radius asteroid. The silhouette comes from domain-warped simplex fBM and
 * ridged noise, then flat impact shears and craters are cut into it. `aCavity`
 * stores how recessed each vertex is (0 deep, 1 exposed) for shading.
 */
export function getRockGeometry(seed: string, detail: number): THREE.BufferGeometry {
    return cached(`rock:${seed}:${detail}`, () => {
        const rng = createRng(seed);
        const simplex = new SimplexNoise({ random: rng });

        const fbm = (x: number, y: number, z: number, octaves: number) => {
            let sum = 0;
            let amplitude = 0.5;
            for (let i = 0; i < octaves; i++) {
                sum += simplex.noise3d(x, y, z) * amplitude;
                x = x * 2.03 + 17.1;
                y = y * 2.03 + 9.2;
                z = z * 2.03 + 3.7;
                amplitude *= 0.5;
            }
            return sum;
        };
        const ridged = (x: number, y: number, z: number, octaves: number) => {
            let sum = 0;
            let amplitude = 0.5;
            for (let i = 0; i < octaves; i++) {
                sum += (1 - Math.abs(simplex.noise3d(x, y, z))) ** 2 * amplitude;
                x = x * 2.11 + 5.3;
                y = y * 2.11 + 1.9;
                z = z * 2.11 + 11.4;
                amplitude *= 0.5;
            }
            return sum;
        };

        const stretch = new THREE.Vector3(0.9 + rng() * 0.4, 0.72 + rng() * 0.22, 0.85 + rng() * 0.3);
        const shears = Array.from({ length: 14 }, () => ({ normal: randomUnit(rng), distance: 0.76 + rng() * 0.2 }));
        const craters: Crater[] = Array.from({ length: 8 }, () => ({
            center: randomUnit(rng),
            radius: 0.14 + rng() ** 2 * 0.42,
        }));

        const geometry = icosphere(detail);
        const position = geometry.attributes.position as THREE.BufferAttribute;
        const cavity = new Float32Array(position.count);
        const p = new THREE.Vector3();
        let radiusSum = 0;

        for (let i = 0; i < position.count; i++) {
            p.fromBufferAttribute(position, i).normalize();

            const warp = fbm(p.x * 1.3 + 31, p.y * 1.3, p.z * 1.3, 2) * 0.35;
            const x = p.x + warp;
            const y = p.y + warp * 0.6;
            const z = p.z - warp * 0.8;

            const ridges = ridged(x * 1.5, y * 1.5, z * 1.5, 2) - 0.42;
            let radius = 1 + fbm(x * 1.15, y * 1.15, z * 1.15, 4) * 0.44 + ridges * 0.12;

            for (const { normal, distance } of shears) {
                const facing = p.dot(normal);
                if (facing > 0.1) radius = smoothMin(radius, distance / facing, 0.07);
            }

            let impact = 0;
            for (const crater of craters) impact += craterOffset(p, crater);

            const grit = fbm(p.x * 5, p.y * 5, p.z * 5, 3) * 0.022;
            radius = Math.max(radius + impact + grit, 0.35);

            cavity[i] = THREE.MathUtils.clamp(0.72 + ridges * 0.9 + impact * 5 + grit * 12, 0, 1);
            p.multiplyScalar(radius).multiply(stretch);
            radiusSum += p.length();
            position.setXYZ(i, p.x, p.y, p.z);
        }

        // Keep the mean radius at 1 so data.visualAsset.size still means what it did.
        const normalize = position.count / radiusSum;
        geometry.scale(normalize, normalize, normalize);
        geometry.setAttribute("aCavity", new THREE.BufferAttribute(cavity, 1));
        geometry.computeVertexNormals();
        geometry.computeBoundingSphere();
        return geometry;
    });
}

/** Lightweight archetype rock without fracture splitting (used for companion moonlets & crystal core spheres). */
export function getArchetypeRockGeometry(
    seed: string,
    detail: number,
    archetype: RockArchetype,
): THREE.BufferGeometry {
    return cached(`arch:${seed}:${detail}:${archetype}`, () => {
        const field = createArchetypeField(seed, archetype, false);
        const geometry = icosphere(detail);
        displaceArchetypeRock(geometry, field, archetype, false);
        return geometry;
    });
}

const GEODE_PLATES = [
    new THREE.Vector3(-0.78, 0.66, 0.22).normalize(),
    new THREE.Vector3(0.78, 0.62, 0.22).normalize(),
    new THREE.Vector3(-0.74, -0.68, 0.22).normalize(),
    new THREE.Vector3(0.76, -0.64, 0.22).normalize(),
    new THREE.Vector3(0.02, -0.04, -1.0).normalize(),
];

/**
 * Unified Style 1 (carved monolith) -> Style 3 (cracked geode) asteroid geometry.
 *
 * Outer vertices stay indexed per plate with pre-split continuous normals across seams so
 * the rock reads as 100% solid at rest (`uPlateSpread = 0`). When focused, the 5 Voronoi
 * plates drift apart along `aPlateDir`, revealing tucked crystalline inner fracture walls.
 *
 * Stores `userData.seamGroups` and `userData.skirtLinks` so live projectile crater carving
 * keeps closed seams invisible and inner fracture walls glued to cratered rims.
 */
export function getMorphingAsteroidGeometry(
    seed: string,
    detail: number,
    archetype: RockArchetype,
): THREE.BufferGeometry {
    return cached(`morph:${seed}:${detail}:${archetype}`, () => {
        const field = createArchetypeField(seed, archetype, true);
        const source = icosphere(detail);

        // Save unit sphere directions before displacement for clean organic Voronoi splitting.
        const srcPosAttr = source.attributes.position as THREE.BufferAttribute;
        const unitDirs = new Float32Array(srcPosAttr.count * 3);
        const tmp = new THREE.Vector3();
        for (let i = 0; i < srcPosAttr.count; i++) {
            tmp.fromBufferAttribute(srcPosAttr, i).normalize();
            unitDirs[i * 3] = tmp.x;
            unitDirs[i * 3 + 1] = tmp.y;
            unitDirs[i * 3 + 2] = tmp.z;
        }

        displaceArchetypeRock(source, field, archetype, true);

        const basePos = source.attributes.position as THREE.BufferAttribute;
        const baseNorm = source.attributes.normal as THREE.BufferAttribute;
        const baseCav = source.attributes.aCavity as THREE.BufferAttribute;
        const srcIndex = source.getIndex();
        if (!srcIndex) return source;

        const triCount = srcIndex.count / 3;
        const triPlate = new Uint8Array(triCount);
        const edgeMap = new Map<number, number[]>();

        const edgeKey = (a: number, b: number) => (a < b ? a * 65536 + b : b * 65536 + a);

        for (let f = 0; f < triCount; f++) {
            const a = srcIndex.getX(f * 3);
            const b = srcIndex.getX(f * 3 + 1);
            const c = srcIndex.getX(f * 3 + 2);

            const cx = (unitDirs[a * 3] + unitDirs[b * 3] + unitDirs[c * 3]) / 3;
            const cy = (unitDirs[a * 3 + 1] + unitDirs[b * 3 + 1] + unitDirs[c * 3 + 1]) / 3;
            const cz = (unitDirs[a * 3 + 2] + unitDirs[b * 3 + 2] + unitDirs[c * 3 + 2]) / 3;

            const wx = cx + field.fbm(cx * 2.6 + 4, cy * 2.6, cz * 2.6, 2) * 0.2;
            const wy = cy + field.fbm(cx * 2.6, cy * 2.6 + 9, cz * 2.6, 2) * 0.2;
            const wz = cz + field.fbm(cx * 2.6, cy * 2.6, cz * 2.6 + 13, 2) * 0.2;

            let best = 0;
            let bestDot = -Infinity;
            for (let p = 0; p < GEODE_PLATES.length; p++) {
                const pl = GEODE_PLATES[p];
                const d = wx * pl.x + wy * pl.y + wz * pl.z;
                if (d > bestDot) {
                    bestDot = d;
                    best = p;
                }
            }
            triPlate[f] = best;

            const pairs: [number, number][] = [
                [a, b],
                [b, c],
                [c, a],
            ];
            for (const [u, v] of pairs) {
                const k = edgeKey(u, v);
                const list = edgeMap.get(k);
                if (list) list.push(f);
                else edgeMap.set(k, [f]);
            }
        }

        const seamVert = new Float32Array(basePos.count);
        for (const tris of edgeMap.values()) {
            if (tris.length === 2 && triPlate[tris[0]] !== triPlate[tris[1]]) {
                for (const f of tris) {
                    seamVert[srcIndex.getX(f * 3)] = 1;
                    seamVert[srcIndex.getX(f * 3 + 1)] = 1;
                    seamVert[srcIndex.getX(f * 3 + 2)] = 1;
                }
            }
        }

        const positions: number[] = [];
        const normals: number[] = [];
        const cavities: number[] = [];
        const plateDirs: number[] = [];
        const crackEdges: number[] = [];
        const indices: number[] = [];

        // Deduplicate vertices per (plate, originalVertex) so each plate stays smoothly indexed.
        const plateVertMaps: Map<number, number>[] = GEODE_PLATES.map(() => new Map());
        const origToSplits = new Map<number, number[]>();
        const skirtLinks: SkirtVertexLink[] = [];

        const spreadForPlate = (p: number): [number, number, number] => {
            const pd = GEODE_PLATES[p];
            return p < 4 ? [pd.x * 1.32, pd.y * 1.32, pd.z * 0.26] : [pd.x * 0.62, pd.y * 0.62, pd.z * 0.62];
        };

        const getPlateVertex = (p: number, origIdx: number): number => {
            const map = plateVertMaps[p];
            const existing = map.get(origIdx);
            if (existing !== undefined) return existing;

            const newIdx = positions.length / 3;
            const spread = spreadForPlate(p);
            positions.push(basePos.getX(origIdx), basePos.getY(origIdx), basePos.getZ(origIdx));
            normals.push(baseNorm.getX(origIdx), baseNorm.getY(origIdx), baseNorm.getZ(origIdx));
            cavities.push(baseCav.getX(origIdx));
            plateDirs.push(spread[0], spread[1], spread[2]);
            crackEdges.push(seamVert[origIdx] * 0.72);

            map.set(origIdx, newIdx);
            const group = origToSplits.get(origIdx);
            if (group) group.push(newIdx);
            else origToSplits.set(origIdx, [newIdx]);
            return newIdx;
        };

        const pushSkirtVertex = (
            px: number,
            py: number,
            pz: number,
            nx: number,
            ny: number,
            nz: number,
            cav: number,
            spread: [number, number, number],
            edgeVal: number,
            parentVert: number,
            radialScale: number,
        ): number => {
            const idx = positions.length / 3;
            positions.push(px, py, pz);
            normals.push(nx, ny, nz);
            cavities.push(cav);
            plateDirs.push(spread[0], spread[1], spread[2]);
            crackEdges.push(edgeVal);
            skirtLinks.push({ skirtVert: idx, parentVert, radialScale });
            return idx;
        };

        const OUTER_SKIRT_SCALE = 0.992;
        const INNER_SKIRT_SCALE = 0.74;

        for (let f = 0; f < triCount; f++) {
            const p = triPlate[f];
            const spread = spreadForPlate(p);
            const oa = srcIndex.getX(f * 3);
            const ob = srcIndex.getX(f * 3 + 1);
            const oc = srcIndex.getX(f * 3 + 2);

            const ia = getPlateVertex(p, oa);
            const ib = getPlateVertex(p, ob);
            const ic = getPlateVertex(p, oc);
            indices.push(ia, ib, ic);

            // Build tucked crystalline inner fracture walls along plate seam edges.
            const triEdges: [number, number, number, number][] = [
                [oa, ob, ia, ib],
                [ob, oc, ib, ic],
                [oc, oa, ic, ia],
            ];
            for (const [ou, ov, pu, pv] of triEdges) {
                const adj = edgeMap.get(edgeKey(ou, ov));
                if (!adj || adj.length !== 2 || triPlate[adj[0]] === triPlate[adj[1]]) continue;

                const ux = basePos.getX(ou) * OUTER_SKIRT_SCALE;
                const uy = basePos.getY(ou) * OUTER_SKIRT_SCALE;
                const uz = basePos.getZ(ou) * OUTER_SKIRT_SCALE;
                const vx = basePos.getX(ov) * OUTER_SKIRT_SCALE;
                const vy = basePos.getY(ov) * OUTER_SKIRT_SCALE;
                const vz = basePos.getZ(ov) * OUTER_SKIRT_SCALE;

                const iux = basePos.getX(ou) * INNER_SKIRT_SCALE;
                const iuy = basePos.getY(ou) * INNER_SKIRT_SCALE;
                const iuz = basePos.getZ(ou) * INNER_SKIRT_SCALE;
                const ivx = basePos.getX(ov) * INNER_SKIRT_SCALE;
                const ivy = basePos.getY(ov) * INNER_SKIRT_SCALE;
                const ivz = basePos.getZ(ov) * INNER_SKIRT_SCALE;

                const ex = vx - ux;
                const ey = vy - uy;
                const ez = vz - uz;
                const rx = iux - ux;
                const ry = iuy - uy;
                const rz = iuz - uz;
                let wx = ey * rz - ez * ry;
                let wy = ez * rx - ex * rz;
                let wz = ex * ry - ey * rx;
                const wl = Math.hypot(wx, wy, wz) || 1;
                wx /= wl;
                wy /= wl;
                wz /= wl;

                const s0 = pushSkirtVertex(ux, uy, uz, wx, wy, wz, 0.25, spread, 1.05, pu, OUTER_SKIRT_SCALE);
                const s1 = pushSkirtVertex(iux, iuy, iuz, wx, wy, wz, 0.15, spread, 1.45, pu, INNER_SKIRT_SCALE);
                const s2 = pushSkirtVertex(vx, vy, vz, wx, wy, wz, 0.25, spread, 1.05, pv, OUTER_SKIRT_SCALE);
                const s3 = pushSkirtVertex(ivx, ivy, ivz, wx, wy, wz, 0.15, spread, 1.45, pv, INNER_SKIRT_SCALE);
                indices.push(s0, s1, s2, s2, s1, s3);
            }
        }

        const seamGroups: number[][] = [];
        for (const group of origToSplits.values()) {
            if (group.length > 1) seamGroups.push(group);
        }

        source.dispose();

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
        geometry.setAttribute("aCavity", new THREE.Float32BufferAttribute(cavities, 1));
        geometry.setAttribute("aPlateDir", new THREE.Float32BufferAttribute(plateDirs, 3));
        geometry.setAttribute("aCrackEdge", new THREE.Float32BufferAttribute(crackEdges, 1));
        geometry.setIndex(indices);
        geometry.computeBoundingSphere();

        geometry.userData.seamGroups = seamGroups;
        geometry.userData.skirtLinks = skirtLinks;
        return geometry;
    });
}
