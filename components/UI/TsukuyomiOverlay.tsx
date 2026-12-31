"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useAppStore, TSUKUYOMI_CLICK_TARGET } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import {
    isTsukuyomiAudioMuted,
    playSealIgnitionPulse,
    playWordKeystroke,
    setTsukuyomiAudioMuted,
    unlockTsukuyomiAudio,
} from "@/utils/tsukuyomiAudio";
import {
    SEAL_RATIO_DIAG,
    SEAL_RATIO_HORIZ,
    SEAL_RATIO_INNER,
    SEAL_RATIO_MID,
    SEAL_RATIO_MOON,
    SEAL_RATIO_VERT,
    computeSealScreenLayout,
    type SealScreenLayout,
} from "@/components/Scene/lib/tsukuyomiLayout";

const RESONANCE_WHISPERS: Record<number, string> = {
    1: "The surface stirs.",
    2: "A gaze opens beneath the crimson.",
    3: "The orbits begin to listen.",
    4: "One pulse more to leave the waking.",
};

const MONOLOGUE_LINES = [
    "Life isn't confined to the illusion you were born into.",
    "No, your human condition was never meant for it.",
    "Having made survival trivial, mankind outlived its own primal instinct, condemned to fill a void it was never wired for.",
    "In trying to escape one illusion, don't lose yourself in another.",
    "Choose the one that makes you happy, and gaze into this red moon.",
] as const;

const MONOLOGUE_WORDS: readonly (readonly string[])[] = MONOLOGUE_LINES.map((line) =>
    line.split(" "),
);
const FINAL_LINE_INDEX = MONOLOGUE_LINES.length - 1;
// Word index of "gaze" in Line 5 ("Choose the one that makes you happy, and gaze into this red moon.")
const SEAL_IGNITION_WORD_INDEX = 8;
const LINE_HOLD_MS = [1500, 1550, 2200, 1650, 0] as const;

function getNextWordDelayMs(word: string, lineIndex: number): number {
    if (word.endsWith(",")) {
        return lineIndex === FINAL_LINE_INDEX ? 460 : 320;
    }
    const cleanLen = word.replace(/[^a-zA-Z']/g, "").length;
    if (cleanLen <= 3) return 135;
    if (cleanLen >= 8) return 195;
    return 165;
}

const SVG_OUTER_R = 240;
const SVG_MOON_R = SEAL_RATIO_MOON * SVG_OUTER_R;
const SVG_GLYPH_DIST = ((SEAL_RATIO_INNER + SEAL_RATIO_MID) * 0.5) * SVG_OUTER_R;

/**
 * Eight distinct archaic brush-calligraphy seal glyphs (viewBox -24 -28 48 56),
 * inspired by fuinjutsu chakra script. Placed radially in the 8 sectors between
 * the inner and middle rings of the Soul-Body Separation seal.
 */
const SEAL_GLYPHS: string[] = [
    // 0: Crown flame-script
    "M-9,-18 C-2,-20 5,-19 10,-15 M0,-22 C-1,-11 1,-3 0,8 M-11,-7 C-4,-10 5,-9 12,-6 M-8,3 C-1,0 6,1 10,5 M-11,14 C-3,12 5,15 11,12 M-5,18 C1,21 6,19 9,22",
    // 1: Rising reed-seal
    "M-10,-16 C-3,-13 4,-17 11,-14 M-2,-20 C2,-10 -3,2 -1,14 M-12,-4 C-4,-2 4,-6 11,-3 M-7,6 C0,3 6,8 12,4 M-10,16 C-3,19 4,14 10,18",
    // 2: Hooked spirit-script
    "M-8,-19 C0,-16 7,-20 11,-13 C6,-9 -2,-8 -9,-5 M2,-17 C0,-6 3,5 -2,16 M-11,2 C-3,5 5,1 12,6 M-8,12 C-1,10 6,13 11,19 M-12,17 C-7,15 -4,19 -1,21",
    // 3: Twin-bar binding script
    "M-11,-15 C-3,-18 5,-15 11,-18 M-7,-8 C-1,-10 6,-7 10,-11 M0,-19 C-2,-8 2,4 -1,18 M-12,1 C-4,-1 5,3 12,0 M-9,11 C-2,8 5,12 9,9 M-6,19 C1,17 6,21 11,17",
    // 4: Flowing wave-sigil
    "M-10,-17 C-2,-21 5,-13 11,-17 M-5,-11 C1,-7 7,-12 10,-6 C4,-2 -4,-1 -10,2 M1,-15 C-1,-4 2,6 -2,18 M-11,10 C-3,7 5,12 12,8 M-7,19 C0,16 6,20 10,16",
    // 5: Crescent fang-script
    "M-9,-18 C-1,-15 6,-20 11,-14 M-11,-9 C-3,-6 4,-11 10,-7 M-1,-21 C3,-9 -2,3 1,15 M-10,3 C-2,1 6,5 12,1 C8,7 2,11 -6,13 M-10,17 C-2,15 5,20 11,16",
    // 6: Spiral knot-script
    "M-8,-19 C1,-17 8,-19 10,-12 C4,-9 -4,-10 -10,-6 M-1,-20 C-3,-9 2,2 -1,14 M-11,2 C-4,0 5,3 11,-1 M-8,10 C0,7 6,12 11,8 M-11,18 C-3,15 4,21 10,17",
    // 7: Descending lightning-script
    "M-10,-16 C-2,-19 5,-15 11,-18 M-6,-10 C2,-8 8,-12 10,-5 M1,-19 C-2,-9 3,3 -2,16 M-12,-1 C-5,-3 4,1 11,-2 M-9,9 C-2,12 5,7 12,11 M-6,19 C0,16 7,19 11,15",
];

function buildTomoeTransform(cx: number, cy: number, angleRad: number, s: number): string {
    const deg = (angleRad * 180) / Math.PI + 90;
    return `translate(${cx.toFixed(2)}, ${cy.toFixed(2)}) rotate(${deg.toFixed(2)}) scale(${(s / 10).toFixed(3)})`;
}

const TOMOE_LOCAL_PATH =
    "M 0,10 C -5.52,10 -10,5.52 -10,0 C -10,-5.52 -5.52,-10 0,-10 C 4.2,-10 7.6,-12.1 10.6,-16.8 C 12.6,-19.9 14.3,-21.2 15.8,-21.6 C 14.8,-17.5 13.9,-12.2 11.4,-6.8 C 9.2,-2.1 7.2,10 0,10 Z";

/**
 * High-DPI animated 2D canvas locked pixel-for-pixel onto `computeSealScreenLayout`.
 * Starts already full-circle & full-spoke so the crackling 2D chakra lines bloom
 * directly in place out of the settled 3D zenith seal with zero discontinuity.
 */
function ChakraSealCanvas({ active, isMobile }: { active: boolean; isMobile: boolean }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!active) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let rafId = 0;
        const startTime = performance.now();

        const rainDrops = Array.from({ length: 72 }, (_, i) => {
            const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
            const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
            const s3 = Math.sin(i * 419.2 + 97.1) * 43758.5453;
            return {
                x: s1 - Math.floor(s1),
                y: s2 - Math.floor(s2),
                speed: 0.24 + (s3 - Math.floor(s3)) * 0.36,
                length: 28 + (s1 - Math.floor(s1)) * 54,
                alpha: 0.04 + (s2 - Math.floor(s2)) * 0.08,
            };
        });

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = window.innerWidth;
            const h = window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resize();
        window.addEventListener("resize", resize);

        const chakraJitter = (s: number, t: number, seed: number) =>
            Math.sin(s * 7.3 + t * 2.6 + seed) * 0.45 +
            Math.sin(s * 19.1 - t * 4.1 + seed * 2.3) * 0.32 +
            Math.sin(s * 37.7 + t * 6.5 + seed * 4.1) * 0.23;

        const drawChakraStroke = (
            points: [number, number][],
            glowWidth: number,
            coreWidth: number,
            alpha: number,
            closed = false,
        ) => {
            if (points.length < 2 || alpha <= 0.005) return;

            ctx.beginPath();
            ctx.moveTo(points[0][0], points[0][1]);
            for (let i = 1; i < points.length; i++) {
                ctx.lineTo(points[i][0], points[i][1]);
            }
            if (closed) ctx.closePath();

            // Pass 1: Wide outer crimson aura
            ctx.strokeStyle = `rgba(228, 25, 28, ${(alpha * 0.28).toFixed(3)})`;
            ctx.lineWidth = glowWidth * 2.1;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.stroke();

            // Pass 2: Mid vivid vermilion body
            ctx.strokeStyle = `rgba(255, 68, 56, ${(alpha * 0.72).toFixed(3)})`;
            ctx.lineWidth = glowWidth * 0.85;
            ctx.stroke();

            // Pass 3: Razor incandescent salmon-white filament core
            ctx.strokeStyle = `rgba(255, 212, 200, ${(alpha * 0.94).toFixed(3)})`;
            ctx.lineWidth = coreWidth;
            ctx.stroke();
        };

        const draw = (now: number) => {
            const elapsed = (now - startTime) / 1000;
            const w = window.innerWidth;
            const h = window.innerHeight;
            ctx.clearRect(0, 0, w, h);

            // Pixel-exact match with CameraController's 3D zenith seal projection
            const layout = computeSealScreenLayout(w, h, isMobile);
            const { cx, cy, outerR } = layout;

            // Smooth in-place ignition directly out of the 3D zenith seal
            const ignite = Math.min(elapsed / 0.58, 1);
            const igniteEase = 1 - Math.pow(1 - ignite, 3);
            const crackleRamp = 0.28 + 0.72 * igniteEase;
            const rainFade = Math.min(Math.max((elapsed - 0.15) / 0.85, 0), 1);

            // 1. Subtle slanted atmospheric crimson rain streaks
            ctx.save();
            ctx.lineWidth = 1;
            for (let i = 0; i < rainDrops.length; i++) {
                const d = rainDrops[i];
                const y = (((d.y + elapsed * d.speed) % 1.15) - 0.075) * h;
                const x = (((d.x + elapsed * d.speed * 0.22) % 1.15) - 0.075) * w;
                ctx.strokeStyle = `rgba(242, 110, 102, ${(d.alpha * rainFade).toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + d.length * 0.24, y + d.length);
                ctx.stroke();
            }
            ctx.restore();

            // 2. Soft crimson radial aura centered directly on the moon
            const aura = ctx.createRadialGradient(cx, cy, outerR * 0.08, cx, cy, outerR * 1.45);
            aura.addColorStop(0, `rgba(228, 25, 28, ${(0.22 * igniteEase).toFixed(3)})`);
            aura.addColorStop(0.45, `rgba(179, 18, 21, ${(0.09 * igniteEase).toFixed(3)})`);
            aura.addColorStop(1, "rgba(11, 10, 10, 0)");
            ctx.fillStyle = aura;
            ctx.fillRect(0, 0, w, h);

            const slowSpin = elapsed * 0.035;

            // 3. Three full-circle crackling chakra rings matching the 3D seal radii 1:1
            const rings = [
                { r: outerR * SEAL_RATIO_INNER, amp: 1.9, segs: 112, dir: 1, seed: 1.1 },
                { r: outerR * SEAL_RATIO_MID, amp: 2.8, segs: 168, dir: -0.65, seed: 3.7 },
                { r: outerR, amp: 3.4, segs: 204, dir: 0.45, seed: 6.4 },
            ];

            for (const ring of rings) {
                const pts: [number, number][] = [];
                const rot = slowSpin * ring.dir;
                const amp = ring.amp * crackleRamp;
                for (let i = 0; i < ring.segs; i++) {
                    const a = (i / ring.segs) * Math.PI * 2 + rot;
                    const j = chakraJitter(a * 3.5, elapsed * 0.9, ring.seed) * amp;
                    const rr = ring.r + j;
                    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
                }
                drawChakraStroke(pts, 4.4, 1.3, 0.92 * igniteEase, true);

                // Subtle organic calligraphic wisps clinging to each ring
                const wispPts: [number, number][] = [];
                for (let i = 0; i < ring.segs; i += 2) {
                    const a = (i / ring.segs) * Math.PI * 2 + rot;
                    const j = chakraJitter(a * 5.2 + 2.1, -elapsed * 1.1, ring.seed + 5.0) * (amp * 1.7);
                    const rr = ring.r + j;
                    wispPts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
                }
                drawChakraStroke(wispPts, 2.1, 0.65, 0.36 * igniteEase, true);
            }

            // 4. Eight full-length radial chakra spokes matching 3D spoke ratios 1:1
            const innerStart = outerR * SEAL_RATIO_INNER;
            for (let k = 0; k < 8; k++) {
                const isHorizontal = k === 0 || k === 4;
                const isVertical = k === 2 || k === 6;
                const isCardinal = isHorizontal || isVertical;
                const angle = (k * Math.PI) / 4;
                const maxLen =
                    outerR * (isHorizontal ? SEAL_RATIO_HORIZ : isVertical ? SEAL_RATIO_VERT : SEAL_RATIO_DIAG);
                const segs = isHorizontal ? 58 : 44;
                const cosA = Math.cos(angle);
                const sinA = Math.sin(angle);
                const perpX = -sinA;
                const perpY = cosA;

                const pts: [number, number][] = [];
                for (let i = 0; i <= segs; i++) {
                    const t = i / segs;
                    const dist = innerStart + (maxLen - innerStart) * t;
                    const env = Math.sin(Math.min(t * 4, 1) * (Math.PI / 2)) * (1 - Math.pow(t, 4) * 0.5);
                    const j = chakraJitter(dist * 0.055, elapsed * 1.05, k * 2.17) * 2.9 * crackleRamp * env;
                    pts.push([cx + cosA * dist + perpX * j, cy + sinA * dist + perpY * j]);
                }
                drawChakraStroke(pts, isCardinal ? 4.2 : 3.7, isCardinal ? 1.25 : 1.05, 0.9 * igniteEase);
            }

            rafId = requestAnimationFrame(draw);
        };

        rafId = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("resize", resize);
        };
    }, [active, isMobile]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0"
        />
    );
}

/**
 * Crisp 2D SVG centerpiece pinned to the exact `(cx, cy, outerR)` screen coordinates
 * of the settled 3D zenith moon & seal so there is zero position or scale jump.
 */
function TsukuyomiSealArtwork({ layout }: { layout: SealScreenLayout }) {
    const tomoeSpecs = [
        // Inner ring (top, bottom-left, bottom-right)
        { r: 27.5, a: -Math.PI / 2, s: 5.5 },
        { r: 27.5, a: -Math.PI / 2 + (2 * Math.PI) / 3, s: 5.5 },
        { r: 27.5, a: -Math.PI / 2 + (4 * Math.PI) / 3, s: 5.5 },
        // Middle ring (staggered by 60 deg)
        { r: 52.5, a: -Math.PI / 2 + Math.PI / 3, s: 6.4 },
        { r: 52.5, a: -Math.PI / 2 + Math.PI, s: 6.4 },
        { r: 52.5, a: -Math.PI / 2 + (5 * Math.PI) / 3, s: 6.4 },
        // Outer ring (aligned with inner)
        { r: 77.5, a: -Math.PI / 2, s: 7.1 },
        { r: 77.5, a: -Math.PI / 2 + (2 * Math.PI) / 3, s: 7.1 },
        { r: 77.5, a: -Math.PI / 2 + (4 * Math.PI) / 3, s: 7.1 },
    ];

    const moonScale = SVG_MOON_R / 100;

    return (
        <div
            className="fixed z-10 pointer-events-none select-none"
            style={{
                left: `${layout.cx}px`,
                top: `${layout.cy}px`,
                width: `${layout.outerR * 2}px`,
                height: `${layout.outerR * 2}px`,
                transform: "translate(-50%, -50%)",
            }}
        >
            <svg
                viewBox={`-${SVG_OUTER_R} -${SVG_OUTER_R} ${SVG_OUTER_R * 2} ${SVG_OUTER_R * 2}`}
                className="w-full h-full overflow-visible"
                aria-hidden="true"
            >
                <defs>
                    {/* Incandescent Infinite Tsukuyomi lunar gradient matching the 3D shader */}
                    <radialGradient id="tsuk-moon-glow" cx="48%" cy="46%" r="54%">
                        <stop offset="0%" stopColor="#FFE6C4" />
                        <stop offset="30%" stopColor="#F56642" />
                        <stop offset="65%" stopColor="#D61E19" />
                        <stop offset="90%" stopColor="#9E0B10" />
                        <stop offset="100%" stopColor="#D91F1A" />
                    </radialGradient>

                    <radialGradient id="tsuk-moon-aura" cx="50%" cy="50%" r="50%">
                        <stop offset="45%" stopColor="#FF3B30" stopOpacity="0.48" />
                        <stop offset="78%" stopColor="#E4191C" stopOpacity="0.14" />
                        <stop offset="100%" stopColor="#E4191C" stopOpacity="0" />
                    </radialGradient>

                    <filter id="tsuk-glyph-glow" x="-45%" y="-45%" width="190%" height="190%">
                        <feGaussianBlur stdDeviation="3.4" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>

                    <clipPath id="tsuk-moon-clip">
                        <circle cx="0" cy="0" r={SVG_MOON_R} />
                    </clipPath>
                </defs>

                {/* Eight glowing crimson fuinjutsu seal glyphs between inner & middle rings */}
                <g filter="url(#tsuk-glyph-glow)">
                    {SEAL_GLYPHS.map((d, idx) => {
                        const angleDeg = idx * 45 + 22.5;
                        const rad = (angleDeg * Math.PI) / 180;
                        const x = Math.cos(rad) * SVG_GLYPH_DIST;
                        const y = Math.sin(rad) * SVG_GLYPH_DIST;
                        return (
                            <g
                                key={idx}
                                transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)}) rotate(${(angleDeg + 90).toFixed(2)})`}
                            >
                                <motion.g
                                    initial={{ opacity: 0, scale: 0.78 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{
                                        duration: 0.58,
                                        delay: 0.25 + idx * 0.06,
                                        ease: [0.16, 1, 0.3, 1],
                                    }}
                                    style={{ transformOrigin: "0px 0px" }}
                                >
                                    <path
                                        d={d}
                                        fill="none"
                                        stroke="#FF332E"
                                        strokeWidth="5.4"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        opacity="0.72"
                                    />
                                    <path
                                        d={d}
                                        fill="none"
                                        stroke="#FFDAD2"
                                        strokeWidth="2.1"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </motion.g>
                            </g>
                        );
                    })}
                </g>

                {/* Central Infinite Tsukuyomi Moon cross-fading in place at 1:1 scale over the 3D moon */}
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                >
                    <circle cx="0" cy="0" r={SVG_MOON_R * 1.48} fill="url(#tsuk-moon-aura)" />
                    <circle cx="0" cy="0" r={SVG_MOON_R} fill="url(#tsuk-moon-glow)" />

                    {/* Subtle mottled crater texture shadows */}
                    <g clipPath="url(#tsuk-moon-clip)" opacity="0.28">
                        <ellipse cx={-SVG_MOON_R * 0.42} cy={-SVG_MOON_R * 0.32} rx={SVG_MOON_R * 0.38} ry={SVG_MOON_R * 0.26} fill="#6E0509" />
                        <ellipse cx={SVG_MOON_R * 0.45} cy={SVG_MOON_R * 0.35} rx={SVG_MOON_R * 0.42} ry={SVG_MOON_R * 0.28} fill="#6E0509" />
                        <ellipse cx={-SVG_MOON_R * 0.32} cy={SVG_MOON_R * 0.45} rx={SVG_MOON_R * 0.32} ry={SVG_MOON_R * 0.22} fill="#80080C" />
                        <ellipse cx={SVG_MOON_R * 0.38} cy={-SVG_MOON_R * 0.42} rx={SVG_MOON_R * 0.26} ry={SVG_MOON_R * 0.2} fill="#80080C" />
                    </g>

                    {/* Rinne Sharingan rings & 9 revolving tomoe matching 3D ring proportions */}
                    <g clipPath="url(#tsuk-moon-clip)" transform={`scale(${moonScale.toFixed(4)})`}>
                        <motion.g
                            animate={{ rotate: 360 }}
                            transition={{ duration: 54, repeat: Infinity, ease: "linear" }}
                            style={{ transformOrigin: "0px 0px" }}
                        >
                            <circle cx="0" cy="0" r="27.5" fill="none" stroke="#1E0306" strokeWidth="2.9" />
                            <circle cx="0" cy="0" r="52.5" fill="none" stroke="#1E0306" strokeWidth="3.2" />
                            <circle cx="0" cy="0" r="77.5" fill="none" stroke="#1E0306" strokeWidth="3.5" />

                            {tomoeSpecs.map((t, i) => (
                                <path
                                    key={i}
                                    d={TOMOE_LOCAL_PATH}
                                    fill="#1E0306"
                                    transform={buildTomoeTransform(
                                        Math.cos(t.a) * t.r,
                                        Math.sin(t.a) * t.r,
                                        t.a,
                                        t.s,
                                    )}
                                />
                            ))}
                        </motion.g>

                        {/* Solid dark central pupil */}
                        <circle cx="0" cy="0" r="10.8" fill="#180205" />
                    </g>

                    {/* Razor crimson outer lunar rim */}
                    <circle
                        cx="0"
                        cy="0"
                        r={SVG_MOON_R}
                        fill="none"
                        stroke="#FF564A"
                        strokeWidth="1.25"
                        opacity="0.72"
                    />
                </motion.g>
            </svg>
        </div>
    );
}

export default function TsukuyomiOverlay() {
    const tsukuyomiPhase = useAppStore((state) => state.tsukuyomiPhase);
    const tsukuyomiClicks = useAppStore((state) => state.tsukuyomiClicks);
    const isOnboardingComplete = useAppStore((state) => state.isOnboardingComplete);
    const setTsukuyomiPhase = useAppStore((state) => state.setTsukuyomiPhase);
    const wakeFromTsukuyomi = useAppStore((state) => state.wakeFromTsukuyomi);
    const isMobile = useIsMobile();

    const [viewportHeight, setViewportHeight] = useState<number>(() =>
        typeof window !== "undefined" ? window.innerHeight : 720,
    );
    const [layout, setLayout] = useState<SealScreenLayout>(() =>
        typeof window !== "undefined"
            ? computeSealScreenLayout(window.innerWidth, window.innerHeight, window.innerWidth < 768)
            : computeSealScreenLayout(1280, 720, false),
    );

    const [muted, setMuted] = useState<boolean>(() => isTsukuyomiAudioMuted());
    const [monologueLineIndex, setMonologueLineIndex] = useState(0);
    const [visibleWordCount, setVisibleWordCount] = useState(0);
    const [selectedSealLine, setSelectedSealLine] = useState(FINAL_LINE_INDEX);
    const sealIgnitedRef = useRef(false);

    const isActive = tsukuyomiPhase !== "idle";
    const isDiving = tsukuyomiPhase === "diving";
    const isMonologue = tsukuyomiPhase === "monologue";
    const isAligning = tsukuyomiPhase === "aligning";
    const isSeal = tsukuyomiPhase === "seal";
    const showObsidianVoid = isDiving || isMonologue || isAligning;
    const showCopyLayer = isMonologue || isAligning || isSeal;
    const showTopWakeButton =
        tsukuyomiPhase === "awakening" || isDiving || isMonologue || isAligning;
    const showTopControls = showTopWakeButton || isSeal;
    const showResonanceCue =
        isOnboardingComplete &&
        tsukuyomiPhase === "idle" &&
        tsukuyomiClicks > 0 &&
        tsukuyomiClicks < TSUKUYOMI_CLICK_TARGET;

    // Keep 2D seal geometry & viewport center math locked in sync with CameraController
    useEffect(() => {
        const update = () => {
            setViewportHeight(window.innerHeight);
            setLayout(computeSealScreenLayout(window.innerWidth, window.innerHeight, isMobile));
        };
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, [isMobile]);

    // Reset monologue progression cleanly whenever a fresh Tsukuyomi cycle enters or exits
    useEffect(() => {
        if (tsukuyomiPhase === "awakening" || tsukuyomiPhase === "idle") {
            setMonologueLineIndex(0);
            setVisibleWordCount(0);
            setSelectedSealLine(FINAL_LINE_INDEX);
            sealIgnitedRef.current = false;
        } else if (tsukuyomiPhase === "monologue") {
            setMonologueLineIndex(0);
            setVisibleWordCount(0);
            setSelectedSealLine(FINAL_LINE_INDEX);
            sealIgnitedRef.current = false;
        }
    }, [tsukuyomiPhase]);

    const igniteSealFromLineFive = useCallback(() => {
        if (sealIgnitedRef.current) return;
        sealIgnitedRef.current = true;
        playSealIgnitionPulse();
        setTsukuyomiPhase("aligning");
    }, [setTsukuyomiPhase]);

    // Word-by-word monologue sequencer (stays active through 'aligning' so Line 5 finishes cleanly)
    useEffect(() => {
        if (!isMonologue && !isAligning) return;

        const words = MONOLOGUE_WORDS[monologueLineIndex];
        if (!words) return;

        if (visibleWordCount < words.length) {
            const delay =
                visibleWordCount === 0
                    ? monologueLineIndex === 0
                        ? 420
                        : 260
                    : getNextWordDelayMs(words[visibleWordCount - 1], monologueLineIndex);

            const timer = window.setTimeout(() => {
                const nextWordIndex = visibleWordCount;
                const nextWord = words[nextWordIndex];
                const isPunct = /[,.;!?]$/.test(nextWord);
                const isFinalEmphasis =
                    monologueLineIndex === FINAL_LINE_INDEX && nextWordIndex >= SEAL_IGNITION_WORD_INDEX;

                setVisibleWordCount(nextWordIndex + 1);
                playWordKeystroke({ punctuation: isPunct, emphasis: isFinalEmphasis });

                if (
                    monologueLineIndex === FINAL_LINE_INDEX &&
                    nextWordIndex === SEAL_IGNITION_WORD_INDEX
                ) {
                    igniteSealFromLineFive();
                }
            }, delay);

            return () => window.clearTimeout(timer);
        }

        // Line finished revealing: hold briefly before crossfading to the next line
        if (monologueLineIndex < FINAL_LINE_INDEX && isMonologue) {
            const holdTimer = window.setTimeout(() => {
                setMonologueLineIndex((prev) => Math.min(prev + 1, FINAL_LINE_INDEX));
                setVisibleWordCount(0);
            }, LINE_HOLD_MS[monologueLineIndex]);

            return () => window.clearTimeout(holdTimer);
        }
    }, [isMonologue, isAligning, monologueLineIndex, visibleWordCount, igniteSealFromLineFive]);

    // Click / tap / Space / Enter advances or completes the current monologue line
    const advanceMonologue = useCallback(() => {
        if (!isMonologue) return;
        unlockTsukuyomiAudio();

        const words = MONOLOGUE_WORDS[monologueLineIndex];
        if (!words) return;

        if (visibleWordCount < words.length) {
            setVisibleWordCount(words.length);
            if (monologueLineIndex === FINAL_LINE_INDEX) {
                igniteSealFromLineFive();
            } else {
                playWordKeystroke({ punctuation: true });
            }
            return;
        }

        if (monologueLineIndex < FINAL_LINE_INDEX) {
            setMonologueLineIndex((prev) => Math.min(prev + 1, FINAL_LINE_INDEX));
            setVisibleWordCount(0);
            playWordKeystroke({ punctuation: true });
        } else {
            igniteSealFromLineFive();
        }
    }, [isMonologue, monologueLineIndex, visibleWordCount, igniteSealFromLineFive]);

    const toggleMute = useCallback(() => {
        const nextMuted = !muted;
        setTsukuyomiAudioMuted(nextMuted);
        setMuted(nextMuted);
        if (!nextMuted) {
            unlockTsukuyomiAudio();
            playWordKeystroke({ punctuation: true });
        }
    }, [muted]);

    const selectSealLine = useCallback((index: number) => {
        unlockTsukuyomiAudio();
        setSelectedSealLine(index);
        playWordKeystroke({ punctuation: true });
    }, []);

    // Global keyboard controls during active Infinite Tsukuyomi phases
    useEffect(() => {
        if (!isActive) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                wakeFromTsukuyomi();
                return;
            }
            if (isMonologue && (e.key === " " || e.key === "Enter" || e.key === "ArrowRight")) {
                e.preventDefault();
                advanceMonologue();
                return;
            }
            if (isSeal && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
                e.preventDefault();
                const delta = e.key === "ArrowRight" ? 1 : -1;
                setSelectedSealLine((prev) => {
                    const next = (prev + delta + MONOLOGUE_LINES.length) % MONOLOGUE_LINES.length;
                    unlockTsukuyomiAudio();
                    playWordKeystroke({ punctuation: true });
                    return next;
                });
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isActive, isMonologue, isSeal, wakeFromTsukuyomi, advanceMonologue]);

    // Shared line display values across monologue -> aligning -> seal so Line 5 never remounts
    const activeLineIndex = isSeal ? selectedSealLine : monologueLineIndex;
    const activeWords = MONOLOGUE_WORDS[activeLineIndex] ?? MONOLOGUE_WORDS[FINAL_LINE_INDEX];
    const displayedWordCount = isSeal ? activeWords.length : visibleWordCount;
    const isActivelyTyping = (isMonologue || isAligning) && displayedWordCount < activeWords.length;

    // Pixel-exact vertical translation from the bottom seal copy slot up to dead viewport center
    const copySlotTopOffset = isMobile ? 8 : 12;
    const copySlotHalfHeight = isMobile ? 42 : 38;
    const monologueOffsetY = viewportHeight * 0.5 - (layout.copyTop + copySlotTopOffset + copySlotHalfHeight);

    return (
        <>
            {/* Progressive discovery resonance cue (clicks 1..4 on the Redmoon) */}
            <AnimatePresence>
                {showResonanceCue && (
                    <div className="fixed inset-x-0 top-[66px] md:top-[82px] z-40 pointer-events-none flex justify-center px-4">
                        <motion.div
                            key="tsukuyomi-resonance-cue"
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                            className="flex flex-col items-center gap-2 text-center"
                            aria-live="polite"
                        >
                            <div className="flex items-center gap-2">
                                {Array.from({ length: TSUKUYOMI_CLICK_TARGET }, (_, i) => {
                                    const filled = i < tsukuyomiClicks;
                                    return (
                                        <span
                                            key={i}
                                            className={`block rounded-full transition-all duration-300 ${
                                                filled
                                                    ? "w-2 h-2 bg-vermilion-ink shadow-[0_0_8px_rgba(242,77,71,0.8)]"
                                                    : "w-1.5 h-1.5 border border-[var(--rm-rule-strong)] bg-transparent"
                                            }`}
                                        />
                                    );
                                })}
                            </div>
                            <motion.p
                                key={tsukuyomiClicks}
                                initial={{ opacity: 0, y: 3 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.25 }}
                                className="font-mono text-[11px] tracking-[0.08em] text-chalk-muted/90 whitespace-nowrap"
                            >
                                {RESONANCE_WHISPERS[tsukuyomiClicks]}
                            </motion.p>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Quiet crimson flash right as awakening begins */}
            <AnimatePresence>
                {tsukuyomiPhase === "awakening" && (
                    <motion.div
                        key="tsukuyomi-flash"
                        initial={{ opacity: 0.26 }}
                        animate={{ opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                        aria-hidden="true"
                        className="fixed inset-0 z-40 pointer-events-none"
                        style={{
                            background:
                                "radial-gradient(circle at 50% 50%, rgba(255, 180, 160, 0.36) 0%, rgba(228, 25, 28, 0.26) 48%, rgba(11, 10, 10, 0) 100%)",
                        }}
                    />
                )}
            </AnimatePresence>

            {/* Shared obsidian void spanning diving blackout -> monologue -> radial parting on aligning */}
            <AnimatePresence>
                {showObsidianVoid && (
                    <motion.div
                        key="tsukuyomi-obsidian-void"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: isAligning ? 0 : 1 }}
                        exit={{ opacity: 0 }}
                        transition={
                            isDiving
                                ? { delay: 0.36, duration: 0.48, ease: [0.32, 0, 0.67, 0] }
                                : isAligning
                                  ? { duration: 1.05, ease: [0.22, 1, 0.36, 1] }
                                  : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }
                        }
                        onClick={isMonologue ? advanceMonologue : undefined}
                        className={`fixed inset-0 z-40 bg-[#070607] select-none ${
                            isMonologue ? "pointer-events-auto cursor-pointer" : "pointer-events-none"
                        }`}
                    >
                        {/* Faint breathing crimson presence deep behind the void */}
                        <motion.div
                            aria-hidden="true"
                            animate={{
                                opacity: isMonologue ? [0.16, 0.28, 0.16] : 0,
                                scale: isMonologue ? [0.96, 1.05, 0.96] : 0.92,
                            }}
                            transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
                            className="pointer-events-none fixed inset-0"
                            style={{
                                background:
                                    "radial-gradient(circle at 50% 50%, rgba(185, 22, 24, 0.22) 0%, rgba(84, 9, 12, 0.08) 38%, rgba(7, 6, 7, 0) 72%)",
                            }}
                        />

                        {/* Quiet skip / continue affordance at the bottom of the monologue void */}
                        <AnimatePresence>
                            {isMonologue && (
                                <motion.div
                                    key="tsukuyomi-monologue-hint"
                                    initial={{ opacity: 0, y: 4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 4 }}
                                    transition={{ duration: 0.65, delay: 1.4, ease: [0.16, 1, 0.3, 1] }}
                                    aria-hidden="true"
                                    className="pointer-events-none fixed inset-x-0 bottom-7 sm:bottom-9 flex flex-col items-center gap-3 px-4 safe-area-bottom"
                                >
                                    <div className="flex items-center gap-2">
                                        {MONOLOGUE_LINES.map((_, idx) => (
                                            <span
                                                key={idx}
                                                className={`block rounded-full transition-all duration-500 ${
                                                    idx === monologueLineIndex
                                                        ? "w-4 h-1 bg-vermilion-ink/80 shadow-[0_0_8px_rgba(242,77,71,0.55)]"
                                                        : idx < monologueLineIndex
                                                          ? "w-1 h-1 bg-vermilion-ink/35"
                                                          : "w-1 h-1 bg-chalk-quiet/25"
                                                }`}
                                            />
                                        ))}
                                    </div>
                                    <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.14em] uppercase text-chalk-quiet/45">
                                        {isMobile ? "Tap to continue" : "Click or Space to continue"}
                                    </span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Expanding crimson iris surge right as Line 5 erupts into the 3D zenith mandala */}
            <AnimatePresence>
                {isAligning && (
                    <motion.div
                        key="tsukuyomi-eruption-iris"
                        initial={{ opacity: 0.44, scale: 0.16 }}
                        animate={{ opacity: 0, scale: 2.35 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
                        aria-hidden="true"
                        className="fixed inset-0 z-40 pointer-events-none flex items-center justify-center"
                    >
                        <div
                            className="w-[70vmin] h-[70vmin] rounded-full"
                            style={{
                                background:
                                    "radial-gradient(circle, rgba(255, 210, 190, 0.45) 0%, rgba(228, 25, 28, 0.35) 36%, rgba(180, 16, 20, 0.08) 64%, rgba(7, 6, 7, 0) 76%)",
                            }}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stage 4: 2D Soul-Body Separation Seal Takeover (pixel-locked to 3D zenith) */}
            <AnimatePresence>
                {isSeal && (
                    <motion.section
                        key="tsukuyomi-seal-takeover"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Infinite Tsukuyomi"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-0 z-50 pointer-events-auto overflow-hidden"
                    >
                        {/* Deep obsidian veil: stays transparent over the moon core so the 3D->2D moon cross-fade never flickers dark */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                            aria-hidden="true"
                            className="fixed inset-0 pointer-events-none"
                            style={{
                                background: `radial-gradient(circle at ${layout.cx.toFixed(1)}px ${layout.cy.toFixed(1)}px, rgba(10, 8, 9, 0) 0px, rgba(10, 8, 9, 0) ${(layout.outerR * SEAL_RATIO_MOON * 0.92).toFixed(1)}px, rgba(14, 7, 8, 0.92) ${(layout.outerR * SEAL_RATIO_INNER * 1.15).toFixed(1)}px, rgba(10, 8, 9, 0.96) ${(layout.outerR * 1.1).toFixed(1)}px, rgba(6, 5, 6, 0.98) 100%)`,
                            }}
                        />

                        {/* Live procedural crackling crimson seal & slanted atmospheric rain */}
                        <ChakraSealCanvas active={isSeal} isMobile={isMobile} />

                        {/* Quiet Kanji Seal Header pinned above the top vertical spoke */}
                        <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.75, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            className="fixed inset-x-0 top-3.5 sm:top-5 z-20 flex justify-center safe-area-top pointer-events-none"
                        >
                            <div className="flex items-center gap-3 text-vermilion-ink/85">
                                <span className="h-px w-6 bg-vermilion-ink/35" aria-hidden="true" />
                                <span className="font-mono text-[11px] sm:text-xs tracking-[0.34em] pl-[0.34em]">
                                    暁 · 無限月読
                                </span>
                                <span className="h-px w-6 bg-vermilion-ink/35" aria-hidden="true" />
                            </div>
                        </motion.div>

                        {/* Centerpiece: 8 calligraphic glyphs + Infinite Tsukuyomi Moon locked at exact (cx, cy, outerR) */}
                        <TsukuyomiSealArtwork layout={layout} />
                    </motion.section>
                )}
            </AnimatePresence>

            {/* Uninterrupted typography & seal footer spanning monologue -> aligning -> seal */}
            <AnimatePresence>
                {showCopyLayer && (
                    <motion.div
                        key="tsukuyomi-copy-layer"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-x-0 bottom-0 z-[55] flex flex-col items-center px-5 pt-2 sm:pt-3 pb-4 sm:pb-6 safe-area-bottom pointer-events-none"
                        style={{ top: `${layout.copyTop}px` }}
                    >
                        <div className="w-full max-w-xl flex flex-col items-center text-center">
                            {/* Glides smoothly from dead-center in monologue down into its locked seal slot */}
                            <motion.div
                                initial={{
                                    y: isMonologue ? monologueOffsetY : 0,
                                    scale: isMonologue ? (isMobile ? 1.04 : 1.08) : 1,
                                }}
                                animate={{
                                    y: isMonologue ? monologueOffsetY : 0,
                                    scale: isMonologue ? (isMobile ? 1.04 : 1.08) : 1,
                                }}
                                transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
                                className="h-[84px] sm:h-[76px] w-full flex items-center justify-center"
                                aria-live="polite"
                            >
                                <AnimatePresence mode="wait">
                                    <motion.p
                                        key={activeLineIndex}
                                        initial={isSeal ? { opacity: 0, y: 5 } : { opacity: 1, y: 0 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -6 }}
                                        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                                        className={
                                            activeLineIndex === FINAL_LINE_INDEX
                                                ? "font-display text-[15px] sm:text-base md:text-[18px] font-medium leading-relaxed tracking-[-0.01em] text-chalk"
                                                : "font-display text-[13.5px] sm:text-[15px] md:text-[17px] font-normal leading-relaxed tracking-[-0.005em] text-chalk/90"
                                        }
                                    >
                                        {activeWords.slice(0, displayedWordCount).map((word, wIdx) => {
                                            const isRedMoonHighlight =
                                                activeLineIndex === FINAL_LINE_INDEX &&
                                                wIdx >= activeWords.length - 2;
                                            return (
                                                <motion.span
                                                    key={`${activeLineIndex}-${wIdx}`}
                                                    initial={{ opacity: 0, y: 4 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{
                                                        duration: 0.24,
                                                        ease: [0.16, 1, 0.3, 1],
                                                    }}
                                                    className={`inline-block ${
                                                        wIdx < displayedWordCount - 1 ? "mr-[0.28em]" : ""
                                                    } ${isRedMoonHighlight ? "text-[#ff8a80]" : ""}`}
                                                >
                                                    {word}
                                                </motion.span>
                                            );
                                        })}
                                        {isActivelyTyping && (
                                            <span
                                                aria-hidden="true"
                                                className="inline-block w-[1.5px] h-[0.92em] align-[-0.12em] ml-1.5 bg-vermilion-ink/80 animate-pulse"
                                            />
                                        )}
                                    </motion.p>
                                </AnimatePresence>
                            </motion.div>

                            {/* Quiet 5-dot line switcher + Wake CTA fade in cleanly underneath Line 5 in seal stage */}
                            <motion.div
                                initial={false}
                                animate={{
                                    opacity: isSeal ? 1 : 0,
                                    y: isSeal ? 0 : 6,
                                }}
                                transition={{
                                    duration: 0.55,
                                    delay: isSeal ? 0.35 : 0,
                                    ease: [0.16, 1, 0.3, 1],
                                }}
                                className={`flex flex-col items-center ${
                                    isSeal ? "pointer-events-auto" : "pointer-events-none"
                                }`}
                                aria-hidden={!isSeal}
                            >
                                <div
                                    className="mt-1 sm:mt-1.5 flex items-center gap-1"
                                    role="tablist"
                                    aria-label="Monologue lines"
                                >
                                    {MONOLOGUE_LINES.map((_, idx) => {
                                        const isCurrent = selectedSealLine === idx;
                                        return (
                                            <button
                                                key={idx}
                                                type="button"
                                                role="tab"
                                                aria-selected={isCurrent}
                                                aria-label={`Line ${idx + 1} of ${MONOLOGUE_LINES.length}`}
                                                tabIndex={isSeal ? 0 : -1}
                                                onClick={() => selectSealLine(idx)}
                                                className="p-1.5 flex items-center justify-center group focus:outline-none"
                                            >
                                                <span
                                                    className={`block rounded-full transition-all duration-300 ${
                                                        isCurrent
                                                            ? "w-5 h-1.5 bg-vermilion-ink shadow-[0_0_8px_rgba(242,77,71,0.75)]"
                                                            : "w-1.5 h-1.5 bg-chalk-quiet/40 group-hover:bg-chalk-muted/80"
                                                    }`}
                                                />
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="mt-2.5 sm:mt-3.5">
                                    <button
                                        type="button"
                                        tabIndex={isSeal ? 0 : -1}
                                        onClick={wakeFromTsukuyomi}
                                        className="rm-cta rm-cta-secondary px-5 py-2 sm:py-2.5 text-xs tracking-[0.06em]"
                                    >
                                        <span className="rm-cta-curtain" aria-hidden="true" />
                                        <span className="rm-cta-content">Wake from the dream</span>
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Quiet top-right audio mute toggle & escape affordance across active phases */}
            <AnimatePresence>
                {showTopControls && (
                    <motion.div
                        key="tsukuyomi-top-controls"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                        className="fixed top-4 right-4 sm:top-5 sm:right-6 z-[60] safe-area-top pointer-events-auto flex items-center gap-2"
                    >
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                toggleMute();
                            }}
                            aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
                            aria-pressed={muted}
                            title={muted ? "Unmute sound" : "Mute sound"}
                            className="p-1.5 rounded-[3px] border border-[var(--rm-rule)] bg-obsidian/70 backdrop-blur-sm text-chalk-quiet hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                        >
                            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>

                        {showTopWakeButton && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    wakeFromTsukuyomi();
                                }}
                                className="px-3 py-1.5 rounded-[3px] border border-[var(--rm-rule)] bg-obsidian/70 backdrop-blur-sm font-mono text-[11px] tracking-[0.08em] text-chalk-quiet hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                            >
                                Wake · Esc
                            </button>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
