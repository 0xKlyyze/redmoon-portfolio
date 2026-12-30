import { useEffect, useState } from "react";
import * as THREE from "three";
import type { LogoMaskKind } from "../signatures";

const TEX_SIZE = 256;

let emptyMaskTexture: THREE.DataTexture | null = null;
const textureCache = new Map<string, THREE.DataTexture>();
const inflightLoads = new Map<string, Promise<THREE.DataTexture>>();

/** Transparent 2x2 fallback used while a logo image loads or if loading fails. */
export function getEmptyLogoMaskTexture(): THREE.DataTexture {
    if (emptyMaskTexture) return emptyMaskTexture;
    const data = new Uint8Array(2 * 2 * 4);
    emptyMaskTexture = new THREE.DataTexture(data, 2, 2, THREE.RGBAFormat);
    emptyMaskTexture.wrapS = emptyMaskTexture.wrapT = THREE.ClampToEdgeWrapping;
    emptyMaskTexture.magFilter = THREE.LinearFilter;
    emptyMaskTexture.minFilter = THREE.LinearFilter;
    emptyMaskTexture.needsUpdate = true;
    return emptyMaskTexture;
}

function toFetchableLogoUrl(rawUrl: string): string {
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("/") || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
        return trimmed;
    }
    if (/^https?:\/\//i.test(trimmed)) {
        return `/api/logo-proxy?url=${encodeURIComponent(trimmed)}`;
    }
    return trimmed;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Failed to load logo: ${src}`));
        img.src = src;
    });
}

function clamp(v: number, min: number, max: number): number {
    return v < min ? min : v > max ? max : v;
}

/**
 * Checks whether an image has an opaque uniform solid border (e.g. white rounded square
 * or dark colored tile) and flood-fills only the connected exterior background to alpha=0,
 * preserving interior bright details like mascot eyes/face masks.
 */
function stripExteriorBackground(w: number, h: number, data: Uint8ClampedArray): boolean {
    const sampleCoords = [
        [0, 0],
        [w - 1, 0],
        [0, h - 1],
        [w - 1, h - 1],
        [Math.floor(w / 2), 0],
        [Math.floor(w / 2), h - 1],
    ];
    let opaqueCorners = 0;
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    for (const [sx, sy] of sampleCoords) {
        const i = (sy * w + sx) * 4;
        if (data[i + 3] > 200) {
            opaqueCorners++;
            sumR += data[i];
            sumG += data[i + 1];
            sumB += data[i + 2];
        }
    }
    if (opaqueCorners < 4) return false;

    const bgR = sumR / opaqueCorners;
    const bgG = sumG / opaqueCorners;
    const bgB = sumB / opaqueCorners;

    // Verify corners actually agree on one background color.
    for (const [sx, sy] of sampleCoords) {
        const i = (sy * w + sx) * 4;
        if (data[i + 3] > 200) {
            const diff = Math.abs(data[i] - bgR) + Math.abs(data[i + 1] - bgG) + Math.abs(data[i + 2] - bgB);
            if (diff > 65) return false;
        }
    }

    const isBg = (i: number) => {
        if (data[i + 3] < 24) return true;
        return Math.abs(data[i] - bgR) + Math.abs(data[i + 1] - bgG) + Math.abs(data[i + 2] - bgB) < 62;
    };

    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const enqueue = (x: number, y: number) => {
        const idx = y * w + x;
        if (!visited[idx] && isBg(idx * 4)) {
            visited[idx] = 1;
            queue[tail++] = idx;
        }
    };

    for (let x = 0; x < w; x++) {
        enqueue(x, 0);
        enqueue(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
        enqueue(0, y);
        enqueue(w - 1, y);
    }

    while (head < tail) {
        const idx = queue[head++];
        data[idx * 4 + 3] = 0;
        const x = idx % w;
        const y = (idx - x) / w;
        if (x + 1 < w) enqueue(x + 1, y);
        if (x - 1 >= 0) enqueue(x - 1, y);
        if (y + 1 < h) enqueue(x, y + 1);
        if (y - 1 >= 0) enqueue(x, y - 1);
    }

    // Soften 1px anti-aliased fringe directly bordering the stripped exterior background.
    for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (visited[idx]) continue;
            if (visited[idx - 1] || visited[idx + 1] || visited[idx - w] || visited[idx + w]) {
                const i = idx * 4;
                const d = Math.abs(data[i] - bgR) + Math.abs(data[i + 1] - bgG) + Math.abs(data[i + 2] - bgB);
                if (d < 135) {
                    const keep = clamp((d - 45) / 90, 0, 1);
                    data[i + 3] = Math.round(data[i + 3] * keep);
                }
            }
        }
    }

    return true;
}

/**
 * If a logo image is a wide horizontal lockup (icon on left + wordmark on right, e.g.
 * Yomimaru's wide banner), detects the whitespace gap after the left icon and crops to it.
 */
function detectBounds(w: number, h: number, data: Uint8ClampedArray) {
    let minX = w;
    let maxX = -1;
    let minY = h;
    let maxY = -1;

    const colInk = new Uint8Array(w);
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 28) {
                colInk[x] = 1;
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }

    if (maxX < minX || maxY < minY) {
        return { x: 0, y: 0, w, h };
    }

    const contentW = maxX - minX + 1;
    const contentH = maxY - minY + 1;

    // Wide horizontal lockup: look for a clean vertical gap separating a roughly-square icon on the left.
    if (contentW / Math.max(contentH, 1) > 1.75) {
        const searchEnd = Math.min(maxX, minX + Math.round(contentH * 1.45));
        let gapRun = 0;
        let iconMaxX = -1;
        for (let x = minX + Math.round(contentH * 0.45); x <= searchEnd; x++) {
            if (!colInk[x]) {
                gapRun++;
                if (gapRun >= 3) {
                    iconMaxX = x - gapRun;
                    break;
                }
            } else {
                gapRun = 0;
            }
        }

        if (iconMaxX > minX + 8) {
            let iMinY = h;
            let iMaxY = -1;
            for (let y = minY; y <= maxY; y++) {
                for (let x = minX; x <= iconMaxX; x++) {
                    if (data[(y * w + x) * 4 + 3] > 28) {
                        if (y < iMinY) iMinY = y;
                        if (y > iMaxY) iMaxY = y;
                    }
                }
            }
            if (iMaxY >= iMinY) {
                return { x: minX, y: iMinY, w: iconMaxX - minX + 1, h: iMaxY - iMinY + 1 };
            }
        }
    }

    return { x: minX, y: minY, w: contentW, h: contentH };
}

/**
 * Bakes any product logo into a 256x256 4-channel WebGL DataTexture:
 *   R: primary glyph silhouette
 *   G: secondary interior detail (e.g. mascot white face mask)
 *   B: multi-radius blurred bevel/SDF field (for stone bevel normals & contour glow)
 *   A: total outer silhouette alpha
 */
function bakeLogoMaskTexture(img: HTMLImageElement, kind: LogoMaskKind): THREE.DataTexture {
    const srcW = Math.min(512, Math.max(64, img.naturalWidth || img.width || 256));
    const srcH = Math.min(512, Math.max(64, img.naturalHeight || img.height || 256));

    const cSrc = document.createElement("canvas");
    cSrc.width = srcW;
    cSrc.height = srcH;
    const srcCtx = cSrc.getContext("2d", { willReadFrequently: true });
    if (!srcCtx) return getEmptyLogoMaskTexture();

    srcCtx.clearRect(0, 0, srcW, srcH);
    srcCtx.drawImage(img, 0, 0, srcW, srcH);
    const srcImg = srcCtx.getImageData(0, 0, srcW, srcH);

    stripExteriorBackground(srcW, srcH, srcImg.data);
    srcCtx.putImageData(srcImg, 0, 0);

    const bounds = detectBounds(srcW, srcH, srcImg.data);

    // Draw tightly-cropped icon centered into square TEX_SIZE canvas with clean padding.
    const cFit = document.createElement("canvas");
    cFit.width = TEX_SIZE;
    cFit.height = TEX_SIZE;
    const fitCtx = cFit.getContext("2d", { willReadFrequently: true });
    if (!fitCtx) return getEmptyLogoMaskTexture();

    const pad = Math.round(TEX_SIZE * 0.11);
    const avail = TEX_SIZE - pad * 2;
    const scale = avail / Math.max(bounds.w, bounds.h, 1);
    const drawW = bounds.w * scale;
    const drawH = bounds.h * scale;
    const dx = (TEX_SIZE - drawW) / 2;
    const dy = (TEX_SIZE - drawH) / 2;

    fitCtx.clearRect(0, 0, TEX_SIZE, TEX_SIZE);
    fitCtx.drawImage(cSrc, bounds.x, bounds.y, bounds.w, bounds.h, dx, dy, drawW, drawH);
    const fitData = fitCtx.getImageData(0, 0, TEX_SIZE, TEX_SIZE).data;

    // Auto-classify monochrome vs multi-tone icons when `kind === "auto"`.
    let resolvedKind: Exclude<LogoMaskKind, "auto"> = kind === "auto" ? "mono" : kind;
    if (kind === "auto") {
        let darkCount = 0;
        let brightCount = 0;
        let midColorCount = 0;
        let opaqueCount = 0;
        for (let i = 0; i < TEX_SIZE * TEX_SIZE; i++) {
            const a = fitData[i * 4 + 3];
            if (a < 80) continue;
            opaqueCount++;
            const r = fitData[i * 4];
            const g = fitData[i * 4 + 1];
            const b = fitData[i * 4 + 2];
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
            if (lum < 0.22) darkCount++;
            else if (lum > 0.80 && sat < 0.22) brightCount++;
            else if (sat > 0.25) midColorCount++;
        }
        if (opaqueCount > 0) {
            const darkRatio = darkCount / opaqueCount;
            const brightRatio = brightCount / opaqueCount;
            const midRatio = midColorCount / opaqueCount;
            if (midRatio > 0.25 && brightRatio > 0.08) {
                resolvedKind = "mascot";
            } else if (midRatio > 0.25 && darkRatio > 0.08) {
                resolvedKind = "gold";
            } else {
                resolvedKind = "mono";
            }
        }
    }

    const cBevelSrc = document.createElement("canvas");
    cBevelSrc.width = TEX_SIZE;
    cBevelSrc.height = TEX_SIZE;
    const bevelSrcCtx = cBevelSrc.getContext("2d", { willReadFrequently: true });
    if (!bevelSrcCtx) return getEmptyLogoMaskTexture();
    const bevelImg = bevelSrcCtx.createImageData(TEX_SIZE, TEX_SIZE);

    const primArr = new Uint8Array(TEX_SIZE * TEX_SIZE);
    const detArr = new Uint8Array(TEX_SIZE * TEX_SIZE);
    const alphaArr = new Uint8Array(TEX_SIZE * TEX_SIZE);

    for (let i = 0; i < TEX_SIZE * TEX_SIZE; i++) {
        const r = fitData[i * 4];
        const g = fitData[i * 4 + 1];
        const b = fitData[i * 4 + 2];
        const a = fitData[i * 4 + 3];
        const af = a / 255;
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        let prim = 0;
        let det = 0;

        if (resolvedKind === "mono") {
            prim = af;
        } else if (resolvedKind === "gold") {
            prim = af * clamp((lum - 0.18) / 0.35, 0, 1);
            det = af * clamp((0.25 - lum) / 0.2, 0, 1);
        } else {
            const isWhite = clamp((lum - 0.62) / 0.25, 0, 1);
            prim = af * (1 - isWhite);
            det = af * isWhite;
        }

        primArr[i] = Math.round(prim * 255);
        detArr[i] = Math.round(det * 255);
        alphaArr[i] = a;

        const bevelVal = Math.round(clamp(prim + det * 0.72, 0, 1) * 255);
        bevelImg.data[i * 4] = bevelVal;
        bevelImg.data[i * 4 + 1] = bevelVal;
        bevelImg.data[i * 4 + 2] = bevelVal;
        bevelImg.data[i * 4 + 3] = 255;
    }
    bevelSrcCtx.putImageData(bevelImg, 0, 0);

    // Multi-radius blurred bevel field (near crisp bevel + wider soft glow halo).
    const cBlur = document.createElement("canvas");
    cBlur.width = TEX_SIZE;
    cBlur.height = TEX_SIZE;
    const blurCtx = cBlur.getContext("2d", { willReadFrequently: true });
    if (!blurCtx) return getEmptyLogoMaskTexture();

    blurCtx.fillStyle = "#000";
    blurCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
    blurCtx.filter = "blur(3.5px)";
    blurCtx.drawImage(cBevelSrc, 0, 0);
    const blurNear = blurCtx.getImageData(0, 0, TEX_SIZE, TEX_SIZE).data;

    blurCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);
    blurCtx.filter = "blur(8.5px)";
    blurCtx.drawImage(cBevelSrc, 0, 0);
    const blurFar = blurCtx.getImageData(0, 0, TEX_SIZE, TEX_SIZE).data;

    // Pack RGBA with Y flipped so WebGL UVs map right-side up.
    const packed = new Uint8Array(TEX_SIZE * TEX_SIZE * 4);
    for (let y = 0; y < TEX_SIZE; y++) {
        const sy = TEX_SIZE - 1 - y;
        for (let x = 0; x < TEX_SIZE; x++) {
            const di = (y * TEX_SIZE + x) * 4;
            const si = sy * TEX_SIZE + x;
            packed[di] = primArr[si];
            packed[di + 1] = detArr[si];
            packed[di + 2] = Math.round(blurNear[si * 4] * 0.65 + blurFar[si * 4] * 0.35);
            packed[di + 3] = alphaArr[si];
        }
    }

    const texture = new THREE.DataTexture(packed, TEX_SIZE, TEX_SIZE, THREE.RGBAFormat);
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
}

async function resolveLogoMaskTexture(
    logoUrl: string,
    kind: LogoMaskKind,
    fallbackLogo?: string,
): Promise<THREE.DataTexture> {
    const cacheKey = `${kind}:${logoUrl}:${fallbackLogo ?? ""}`;
    const cached = textureCache.get(cacheKey);
    if (cached) return cached;

    const existing = inflightLoads.get(cacheKey);
    if (existing) return existing;

    const promise = (async () => {
        const candidates = [toFetchableLogoUrl(logoUrl)];
        if (fallbackLogo && fallbackLogo !== logoUrl) {
            candidates.push(toFetchableLogoUrl(fallbackLogo));
        }

        for (const src of candidates) {
            if (!src) continue;
            try {
                const img = await loadImageElement(src);
                const baked = bakeLogoMaskTexture(img, kind);
                textureCache.set(cacheKey, baked);
                return baked;
            } catch {
                // Try fallback candidate if available
            }
        }
        return getEmptyLogoMaskTexture();
    })();

    inflightLoads.set(cacheKey, promise);
    try {
        return await promise;
    } finally {
        inflightLoads.delete(cacheKey);
    }
}

/** React hook returning a cached 4-channel logo mask texture (never suspends; swaps in cleanly when baked). */
export function useLogoMaskTexture(
    logoUrl: string,
    kind: LogoMaskKind,
    fallbackLogo?: string,
): THREE.DataTexture {
    const cacheKey = `${kind}:${logoUrl}:${fallbackLogo ?? ""}`;
    const [texture, setTexture] = useState<THREE.DataTexture>(
        () => textureCache.get(cacheKey) ?? getEmptyLogoMaskTexture(),
    );

    useEffect(() => {
        let cancelled = false;
        const cached = textureCache.get(cacheKey);
        if (cached) {
            setTexture(cached);
            return;
        }
        resolveLogoMaskTexture(logoUrl, kind, fallbackLogo).then((baked) => {
            if (!cancelled) setTexture(baked);
        });
        return () => {
            cancelled = true;
        };
    }, [cacheKey, logoUrl, kind, fallbackLogo]);

    return texture;
}
