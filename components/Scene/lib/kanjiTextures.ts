import * as THREE from "three";

let cachedEmptyKanji: THREE.DataTexture | null = null;
let cachedKanjiCarving: THREE.CanvasTexture | null = null;
let cachedKanjiRibbon: THREE.CanvasTexture | null = null;
let cachedKanaSparks: THREE.CanvasTexture | null = null;

/**
 * Neutral 1×1 fallback texture bound on asteroids without carved kanji:
 * R=0 (no stroke), G=0 (no bevel), B=128 / A=128 (zero slope).
 */
export function getEmptyKanjiTexture(): THREE.DataTexture {
    if (cachedEmptyKanji) return cachedEmptyKanji;
    const tex = new THREE.DataTexture(new Uint8Array([0, 0, 128, 128]), 1, 1, THREE.RGBAFormat);
    tex.colorSpace = THREE.NoColorSpace;
    tex.needsUpdate = true;
    cachedEmptyKanji = tex;
    return tex;
}

interface CarvedGlyphSpec {
    char: string;
    /** Normalized longitude u in [0, 1]; u = 0.5 is the +Z front mascot face. */
    u: number;
    /** Normalized latitude v in [0, 1]; v = 0.5 is the equator, 1 = north, 0 = south. */
    v: number;
    size: number;
    tiltDeg: number;
}

/**
 * Curated calligraphy characters chiseled across Yomimaru's stone flanks & shoulders.
 * Leaves a clean sanctuary around (u=0.5, v=0.5) for the +Z carved tanuki mascot,
 * frames it visibly on the front-left / front-right shoulders at rest, and keeps clear
 * of the u=0/1 wrap seam and north/south poles.
 */
const CARVED_KANJI_SPECS: CarvedGlyphSpec[] = [
    // Front shoulders (framed cleanly beside & above the +Z carved tanuki mascot even before rotating!)
    { char: "読", u: 0.372, v: 0.54, size: 94, tiltDeg: -6 },
    { char: "丸", u: 0.628, v: 0.53, size: 94, tiltDeg: 5 },
    { char: "光", u: 0.485, v: 0.77, size: 70, tiltDeg: -3 },
    { char: "心", u: 0.525, v: 0.24, size: 70, tiltDeg: 4 },
    // Left & right stone flanks
    { char: "語", u: 0.225, v: 0.46, size: 102, tiltDeg: 7 },
    { char: "言", u: 0.775, v: 0.47, size: 102, tiltDeg: -6 },
    { char: "物", u: 0.275, v: 0.73, size: 76, tiltDeg: 4 },
    { char: "葉", u: 0.725, v: 0.73, size: 76, tiltDeg: -5 },
    // Back monument wall & lower shoulders
    { char: "本", u: 0.095, v: 0.53, size: 100, tiltDeg: -4 },
    { char: "旅", u: 0.905, v: 0.49, size: 100, tiltDeg: 5 },
    { char: "文", u: 0.165, v: 0.27, size: 74, tiltDeg: -6 },
    { char: "詩", u: 0.835, v: 0.27, size: 74, tiltDeg: 6 },
];

const MINCHO_FONT_STACK = '"Noto Serif CJK JP", "Noto Serif JP", "Hiragino Mincho ProN", "Yu Mincho", "MS PMincho", serif';
const GOTHIC_FONT_STACK = '"Noto Sans CJK JP", "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif';

/**
 * Generates and caches a 1024×512 spherical equirectangular carved-kanji relief map:
 * - R: crisp recessed calligraphy stroke interior
 * - G: soft chiseled groove bevel wall
 * - B: pre-baked tangent-space X slope (128 = flat)
 * - A: pre-baked tangent-space Y slope (128 = flat)
 *
 * Pre-baking the slopes avoids screen-space dFdx/dFdy artifacts across the atan seam
 * and produces crisp directional stone carving normals in a single texture lookup.
 */
export function getKanjiCarvingTexture(): THREE.CanvasTexture | THREE.DataTexture {
    if (cachedKanjiCarving) return cachedKanjiCarving;
    if (typeof document === "undefined") return getEmptyKanjiTexture();

    const W = 1024;
    const H = 512;

    const sharpCanvas = document.createElement("canvas");
    sharpCanvas.width = W;
    sharpCanvas.height = H;
    const sCtx = sharpCanvas.getContext("2d");
    if (!sCtx) return getEmptyKanjiTexture();

    sCtx.clearRect(0, 0, W, H);
    sCtx.textAlign = "center";
    sCtx.textBaseline = "middle";
    sCtx.fillStyle = "#ffffff";

    for (const g of CARVED_KANJI_SPECS) {
        const x = g.u * W;
        // Canvas y=0 is top (north pole, v=1); Three.js flipY=true maps top to v=1 cleanly.
        const y = (1 - g.v) * H;
        const lat = (g.v - 0.5) * Math.PI;
        // Compensate equirectangular longitude compression so high-latitude kanji stay square on the 3D sphere.
        const lonStretch = Math.min(1 / Math.max(Math.cos(lat), 0.45), 1.75);

        sCtx.save();
        sCtx.translate(x, y);
        sCtx.scale(lonStretch, 1);
        sCtx.rotate((g.tiltDeg * Math.PI) / 180);
        sCtx.font = `700 ${g.size}px ${MINCHO_FONT_STACK}`;
        sCtx.fillText(g.char, 0, 0);
        sCtx.restore();
    }

    // Soft bevel pass for smooth chiseled stone groove walls
    const bevelCanvas = document.createElement("canvas");
    bevelCanvas.width = W;
    bevelCanvas.height = H;
    const bCtx = bevelCanvas.getContext("2d");
    if (!bCtx) return getEmptyKanjiTexture();

    bCtx.clearRect(0, 0, W, H);
    bCtx.filter = "blur(4.5px)";
    bCtx.drawImage(sharpCanvas, 0, 0);
    bCtx.filter = "none";

    // Slight crisp inner pass blended into bevel for sharper chisel lip
    const nearCanvas = document.createElement("canvas");
    nearCanvas.width = W;
    nearCanvas.height = H;
    const nCtx = nearCanvas.getContext("2d");
    if (!nCtx) return getEmptyKanjiTexture();
    nCtx.clearRect(0, 0, W, H);
    nCtx.filter = "blur(1.8px)";
    nCtx.drawImage(sharpCanvas, 0, 0);
    nCtx.filter = "none";

    const sharpData = sCtx.getImageData(0, 0, W, H).data;
    const nearData = nCtx.getImageData(0, 0, W, H).data;
    const bevelData = bCtx.getImageData(0, 0, W, H).data;

    // Height field for central-difference slope computation
    const heightField = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) {
        const s = sharpData[i * 4 + 3] / 255;
        const n = nearData[i * 4 + 3] / 255;
        const b = bevelData[i * 4 + 3] / 255;
        heightField[i] = s * 0.48 + n * 0.34 + b * 0.18;
    }

    const outCanvas = document.createElement("canvas");
    outCanvas.width = W;
    outCanvas.height = H;
    const oCtx = outCanvas.getContext("2d");
    if (!oCtx) return getEmptyKanjiTexture();

    const outImg = oCtx.createImageData(W, H);
    const out = outImg.data;
    const slopeGain = 220;

    for (let y = 0; y < H; y++) {
        const yUp = Math.max(0, y - 1);
        const yDn = Math.min(H - 1, y + 1);
        const row = y * W;
        for (let x = 0; x < W; x++) {
            const xL = (x - 1 + W) % W;
            const xR = (x + 1) % W;

            const idx = row + x;
            const gx = heightField[row + xR] - heightField[row + xL];
            // Positive +v points upward on the sphere (smaller canvas y)
            const gy = heightField[yUp * W + x] - heightField[yDn * W + x];

            const oIdx = idx * 4;
            out[oIdx] = sharpData[oIdx + 3];
            out[oIdx + 1] = Math.round(nearData[oIdx + 3] * 0.62 + bevelData[oIdx + 3] * 0.38);
            out[oIdx + 2] = Math.max(0, Math.min(255, Math.round(128 + gx * slopeGain)));
            out[oIdx + 3] = Math.max(0, Math.min(255, Math.round(128 + gy * slopeGain)));
        }
    }
    oCtx.putImageData(outImg, 0, 0);

    const tex = new THREE.CanvasTexture(outCanvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;

    cachedKanjiCarving = tex;
    return tex;
}

const RIBBON_WORDS = [
    { kanji: "読む", furigana: "よむ" },
    { kanji: "物語", furigana: "ものがたり" },
    { kanji: "言葉", furigana: "ことば" },
    { kanji: "光", furigana: "ひかり" },
    { kanji: "心", furigana: "こころ" },
    { kanji: "読み丸", furigana: "よみまる" },
];

/**
 * Generates and caches Concept A's luminous scrolling Kanji + Furigana reading ribbon texture.
 */
export function getKanjiRibbonTexture(): THREE.CanvasTexture | null {
    if (cachedKanjiRibbon) return cachedKanjiRibbon;
    if (typeof document === "undefined") return null;

    const W = 1024;
    const H = 128;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.clearRect(0, 0, W, H);

    // Subtle translucent warm amber-gold ribbon wash
    const bandGrad = ctx.createLinearGradient(0, 0, 0, H);
    bandGrad.addColorStop(0.0, "rgba(235, 178, 102, 0.0)");
    bandGrad.addColorStop(0.14, "rgba(235, 178, 102, 0.34)");
    bandGrad.addColorStop(0.5, "rgba(235, 178, 102, 0.10)");
    bandGrad.addColorStop(0.86, "rgba(235, 178, 102, 0.34)");
    bandGrad.addColorStop(1.0, "rgba(235, 178, 102, 0.0)");
    ctx.fillStyle = bandGrad;
    ctx.fillRect(0, 0, W, H);

    // Crisp gold framing hairlines along top and bottom of the reading ribbon
    ctx.fillStyle = "rgba(255, 224, 172, 0.68)";
    ctx.fillRect(0, 12, W, 2);
    ctx.fillRect(0, H - 14, W, 2);

    const slotW = W / RIBBON_WORDS.length;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    RIBBON_WORDS.forEach((word, idx) => {
        const cx = (idx + 0.5) * slotW;
        // Adaptive furigana glowing in warm gold above each kanji
        ctx.font = `600 18px ${GOTHIC_FONT_STACK}`;
        ctx.fillStyle = "#FFD38E";
        ctx.fillText(word.furigana, cx, 34);

        // Main Japanese kanji in crisp washi-ivory with dark ink backing for contrast
        ctx.font = `700 44px ${MINCHO_FONT_STACK}`;
        ctx.shadowColor = "rgba(22, 12, 6, 0.85)";
        ctx.shadowBlur = 6;
        ctx.fillStyle = "#FFF9EE";
        ctx.fillText(word.kanji, cx, 80);
        ctx.shadowBlur = 0;

        // Subtle gold separator dot
        ctx.fillStyle = "rgba(255, 210, 140, 0.78)";
        ctx.beginPath();
        ctx.arc(idx * slotW, H * 0.52, 3.2, 0, Math.PI * 2);
        ctx.fill();
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;

    cachedKanjiRibbon = tex;
    return tex;
}

/**
 * Generates and caches a crisp 2×2 sprite atlas (読, あ, 丸, 言) for Concept A's floating kana sparks.
 */
export function getKanaSparkAtlasTexture(): THREE.CanvasTexture | null {
    if (cachedKanaSparks) return cachedKanaSparks;
    if (typeof document === "undefined") return null;

    const S = 256;
    const canvas = document.createElement("canvas");
    canvas.width = S;
    canvas.height = S;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.clearRect(0, 0, S, S);
    const chars = ["読", "あ", "丸", "言"];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 84px ${MINCHO_FONT_STACK}`;
    ctx.fillStyle = "#FFF6E5";

    chars.forEach((ch, idx) => {
        const gx = (idx % 2) * 128 + 64;
        const gy = Math.floor(idx / 2) * 128 + 68;
        ctx.fillText(ch, gx, gy);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    // Point sprites sample with gl_PointCoord (y=0 at top), so keep canvas top at v=0.
    tex.flipY = false;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;

    cachedKanaSparks = tex;
    return tex;
}
