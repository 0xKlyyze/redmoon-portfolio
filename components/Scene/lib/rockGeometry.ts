import * as THREE from "three";
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { createRng } from "@/utils/random";

interface Crater {
    center: THREE.Vector3;
    radius: number; // angular, radians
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
    // Merging is half the cost of a rock, and every rock starts from the same sphere
    return cached(`icosphere:${detail}`, () => buildIcosphere(detail)).clone();
}

function buildIcosphere(detail: number): THREE.BufferGeometry {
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

/**
 * Unit-radius moon. Positions stay on a true sphere so the glowing limb is
 * perfectly round; craters live in the normals and in `aRelief`, the signed
 * height (about -1..1).
 */
export function getMoonGeometry(detail: number): THREE.BufferGeometry {
    return cached(`moon:${detail}`, () => {
        const rng = createRng("redmoon");
        const simplex = new SimplexNoise({ random: rng });
        const craters: Crater[] = Array.from({ length: 110 }, () => ({
            center: randomUnit(rng),
            radius: 0.06 + rng() ** 4 * 0.34,
        }));

        const geometry = icosphere(detail);
        const position = geometry.attributes.position as THREE.BufferAttribute;
        const sphere = position.clone();
        const relief = new Float32Array(position.count);
        const p = new THREE.Vector3();

        for (let i = 0; i < position.count; i++) {
            p.fromBufferAttribute(position, i).normalize();
            let offset = simplex.noise3d(p.x * 5, p.y * 5, p.z * 5) * 0.012;
            for (const crater of craters) offset += craterOffset(p, crater);
            relief[i] = THREE.MathUtils.clamp(offset * 18, -1, 1);
            p.multiplyScalar(1 + offset);
            position.setXYZ(i, p.x, p.y, p.z);
        }

        geometry.setAttribute("aRelief", new THREE.BufferAttribute(relief, 1));
        geometry.computeVertexNormals();
        geometry.setAttribute("position", sphere);
        geometry.computeBoundingSphere();
        return geometry;
    });
}
