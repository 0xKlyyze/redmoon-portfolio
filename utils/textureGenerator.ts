import * as THREE from "three";
import { createRng } from "./random";

/** Gradient noise on a lattice that repeats every `period` cells, so the texture tiles. */
function createPeriodicNoise(rng: () => number) {
    const perm = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [perm[i], perm[j]] = [perm[j], perm[i]];
    }
    const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
    const grad = (ix: number, iy: number, dx: number, dy: number) => {
        const angle = (perm[(perm[ix & 255] + iy) & 255] / 256) * Math.PI * 2;
        return Math.cos(angle) * dx + Math.sin(angle) * dy;
    };

    return (u: number, v: number, period: number) => {
        const x = u * period;
        const y = v * period;
        const x0 = Math.floor(x);
        const y0 = Math.floor(y);
        const fx = x - x0;
        const fy = y - y0;
        const xa = x0 % period;
        const xb = (x0 + 1) % period;
        const ya = y0 % period;
        const yb = (y0 + 1) % period;
        const sx = fade(fx);
        const top = grad(xa, ya, fx, fy) * (1 - sx) + grad(xb, ya, fx - 1, fy) * sx;
        const bottom = grad(xa, yb, fx, fy - 1) * (1 - sx) + grad(xb, yb, fx - 1, fy - 1) * sx;
        return (top + (bottom - top) * fade(fy)) * 1.4; // roughly -1..1
    };
}

let rockDetail: THREE.DataTexture | null = null;

/**
 * Tileable surface data for the rock material, one map per channel:
 *   R  height (bump)   G  roughness   B  metallic flecks   A  mineral veins
 *
 * Baked rather than evaluated in the shader so mipmapping keeps distant
 * asteroids from shimmering. Shared by every rock in the scene.
 */
export function getRockDetailTexture(): THREE.DataTexture {
    if (rockDetail) return rockDetail;

    const size = 256;
    const noise = createPeriodicNoise(createRng("rock-detail"));
    const data = new Uint8Array(size * size * 4);
    const byte = (v: number) => Math.round(THREE.MathUtils.clamp(v, 0, 1) * 255);

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const u = x / size;
            const v = y / size;

            let height = 0;
            let amplitude = 0.5;
            for (let period = 6; period <= 96; period *= 2) {
                height += noise(u, v, period) * amplitude;
                amplitude *= 0.55;
            }
            const roughness = noise(u + 0.37, v + 0.11, 10) * 0.6 + noise(u, v + 0.5, 40) * 0.4;
            const fleck = noise(u + 0.71, v + 0.23, 64);
            const vein = 1 - Math.abs(noise(u + 0.13, v + 0.57, 4) + noise(u, v, 14) * 0.35);

            const i = (y * size + x) * 4;
            data[i] = byte(0.5 + height * 0.55);
            data[i + 1] = byte(0.5 + roughness * 0.5);
            data[i + 2] = byte(fleck);
            data[i + 3] = byte(Math.pow(vein, 32) * THREE.MathUtils.smoothstep(noise(u + 0.6, v + 0.2, 3), -0.1, 0.35));
        }
    }

    rockDetail = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    rockDetail.wrapS = rockDetail.wrapT = THREE.RepeatWrapping;
    rockDetail.magFilter = THREE.LinearFilter;
    rockDetail.minFilter = THREE.LinearMipmapLinearFilter;
    rockDetail.generateMipmaps = true;
    rockDetail.anisotropy = 4;
    rockDetail.needsUpdate = true;
    return rockDetail;
}
