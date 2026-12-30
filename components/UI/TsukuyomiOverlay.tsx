"use client";

import { useEffect, useRef, type RefObject } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore, TSUKUYOMI_CLICK_TARGET } from "@/store/useAppStore";

const RESONANCE_WHISPERS: Record<number, string> = {
    1: "The surface stirs.",
    2: "A gaze opens beneath the crimson.",
    3: "The orbits begin to listen.",
    4: "One pulse more to leave the waking.",
};

const POETIC_LINES = [
    "Nothing endures except what enough minds consent to dream.",
    "Existence is an unwritten page — we ink it with an illusion worth living inside.",
    "Look long enough into the crimson moon, and the dream looks back.",
];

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

/**
 * Generates an authentic SVG magatama / tomoe path centered on (cx, cy) with
 * circular head radius `s`, rotated so its tapered tail sweeps clockwise along the ring.
 */
function buildTomoePath(cx: number, cy: number, angleRad: number, s: number): string {
    // Base shape centered at (0, 0), tail sweeping toward +X and curving toward -Y (clockwise on SVG screen coords)
    // In SVG screen coords (+X right, +Y down): at top of ring (angle = -PI/2), clockwise tangent is +X, radial outward is -Y.
    const deg = (angleRad * 180) / Math.PI + 90;
    return `translate(${cx.toFixed(2)}, ${cy.toFixed(2)}) rotate(${deg.toFixed(2)}) scale(${(s / 10).toFixed(3)})`;
}

const TOMOE_LOCAL_PATH =
    "M 0,10 C -5.52,10 -10,5.52 -10,0 C -10,-5.52 -5.52,-10 0,-10 C 4.2,-10 7.6,-12.1 10.6,-16.8 C 12.6,-19.9 14.3,-21.2 15.8,-21.6 C 14.8,-17.5 13.9,-12.2 11.4,-6.8 C 9.2,-2.1 7.2,10 0,10 Z";

/**
 * High-DPI animated 2D canvas rendering the Soul-Body Separation chakra seal:
 * 3 crackling crimson concentric circles, 8 radial chakra spokes (cardinal axes
 * extending furthest), subtle incandescent glow, and atmospheric slanted crimson rain.
 */
function ChakraSealCanvas({
    active,
    anchorRef,
}: {
    active: boolean;
    anchorRef: RefObject<HTMLDivElement | null>;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!active) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let rafId = 0;
        const startTime = performance.now();

        // Pre-seed deterministic rain streaks matching Image 1's rainy twilight atmosphere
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

        // Smooth organic noise for crackling chakra-script strokes
        const chakraJitter = (s: number, t: number, seed: number) =>
            Math.sin(s * 7.3 + t * 2.6 + seed) * 0.45 +
            Math.sin(s * 19.1 - t * 4.1 + seed * 2.3) * 0.32 +
            Math.sin(s * 37.7 + t * 6.5 + seed * 4.1) * 0.23;

        const drawChakraStroke = (
            points: [number, number][],
            glowWidth: number,
            coreWidth: number,
            alpha: number,
        ) => {
            if (points.length < 2 || alpha <= 0.005) return;

            ctx.beginPath();
            ctx.moveTo(points[0][0], points[0][1]);
            for (let i = 1; i < points.length; i++) {
                ctx.lineTo(points[i][0], points[i][1]);
            }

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

            // Lock pixel-for-pixel onto the SVG seal artwork box at every viewport size
            const rect = anchorRef.current?.getBoundingClientRect();
            const cx = rect && rect.width > 0 ? rect.left + rect.width * 0.5 : w * 0.5;
            const cy = rect && rect.height > 0 ? rect.top + rect.height * 0.5 : h * 0.43;
            const outerR = rect && rect.width > 0 ? rect.width * 0.5 : Math.min(w * 0.34, h * 0.24, 220);

            // 1. Subtle slanted atmospheric crimson rain streaks (nod to Image 1)
            const rainFade = Math.min(elapsed / 1.0, 1);
            ctx.save();
            ctx.lineWidth = 1;
            for (let i = 0; i < rainDrops.length; i++) {
                const d = rainDrops[i];
                const y = ((d.y + elapsed * d.speed) % 1.15 - 0.075) * h;
                const x = ((d.x + elapsed * d.speed * 0.22) % 1.15 - 0.075) * w;
                ctx.strokeStyle = `rgba(242, 110, 102, ${(d.alpha * rainFade).toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + d.length * 0.24, y + d.length);
                ctx.stroke();
            }
            ctx.restore();

            // 2. Soft crimson radial aura behind the seal
            const aura = ctx.createRadialGradient(cx, cy, outerR * 0.08, cx, cy, outerR * 1.45);
            aura.addColorStop(0, `rgba(228, 25, 28, ${(0.22 * rainFade).toFixed(3)})`);
            aura.addColorStop(0.45, `rgba(179, 18, 21, ${(0.09 * rainFade).toFixed(3)})`);
            aura.addColorStop(1, "rgba(11, 10, 10, 0)");
            ctx.fillStyle = aura;
            ctx.fillRect(0, 0, w, h);

            // Progressive entrance curves
            const spokeProgress = Math.min(Math.max(elapsed / 0.65, 0), 1);
            const spokeEase = 1 - Math.pow(1 - spokeProgress, 3);
            const ring1Progress = Math.min(Math.max((elapsed - 0.08) / 0.55, 0), 1);
            const ring2Progress = Math.min(Math.max((elapsed - 0.2) / 0.65, 0), 1);
            const ring3Progress = Math.min(Math.max((elapsed - 0.34) / 0.72, 0), 1);

            const slowSpin = elapsed * 0.04;

            // 3. Three concentric crackling chakra circles (inner, middle, outer)
            const rings = [
                { r: outerR * 0.275, prog: ring1Progress, amp: 2.0, segs: 110, dir: 1, seed: 1.1 },
                { r: outerR * 0.74, prog: ring2Progress, amp: 3.0, segs: 168, dir: -0.65, seed: 3.7 },
                { r: outerR * 1.0, prog: ring3Progress, amp: 3.6, segs: 204, dir: 0.45, seed: 6.4 },
            ];

            for (const ring of rings) {
                if (ring.prog <= 0.005) continue;
                const ease = 1 - Math.pow(1 - ring.prog, 3);
                const maxAngle = Math.PI * 2 * ease;
                const steps = Math.max(8, Math.floor(ring.segs * ease));
                const pts: [number, number][] = [];
                const rot = slowSpin * ring.dir;
                for (let i = 0; i <= steps; i++) {
                    const a = (i / steps) * maxAngle + rot;
                    const j = chakraJitter(a * 3.5, elapsed * 0.9, ring.seed) * ring.amp;
                    const rr = ring.r + j;
                    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
                }
                drawChakraStroke(pts, 4.6, 1.35, 0.92 * ease);

                // Secondary subtle calligraphic wisps clinging to the ring
                const wispPts: [number, number][] = [];
                for (let i = 0; i <= steps; i += 2) {
                    const a = (i / steps) * maxAngle + rot;
                    const j = chakraJitter(a * 5.2 + 2.1, -elapsed * 1.1, ring.seed + 5.0) * (ring.amp * 1.75);
                    const rr = ring.r + j;
                    wispPts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
                }
                drawChakraStroke(wispPts, 2.2, 0.65, 0.36 * ease);
            }

            // 4. Eight radial chakra spokes (horizontal axis shoots furthest like Image 1)
            const innerStart = outerR * 0.26;
            for (let k = 0; k < 8; k++) {
                const isHorizontal = k === 0 || k === 4;
                const isVertical = k === 2 || k === 6;
                const isCardinal = isHorizontal || isVertical;
                const angle = (k * Math.PI) / 4;
                const maxLen = outerR * (isHorizontal ? 1.52 : isVertical ? 1.18 : 1.16);
                const curLen = innerStart + (maxLen - innerStart) * spokeEase;
                const segs = isHorizontal ? 58 : 44;
                const cosA = Math.cos(angle);
                const sinA = Math.sin(angle);
                const perpX = -sinA;
                const perpY = cosA;

                const pts: [number, number][] = [];
                for (let i = 0; i <= segs; i++) {
                    const t = i / segs;
                    const dist = innerStart + (curLen - innerStart) * t;
                    // Taper crackle slightly right at the outer tip
                    const env = Math.sin(Math.min(t * 4, 1) * (Math.PI / 2)) * (1 - Math.pow(t, 4) * 0.5);
                    const j = chakraJitter(dist * 0.055, elapsed * 1.05, k * 2.17) * 3.1 * env;
                    pts.push([cx + cosA * dist + perpX * j, cy + sinA * dist + perpY * j]);
                }
                drawChakraStroke(pts, isCardinal ? 4.4 : 3.9, isCardinal ? 1.3 : 1.1, 0.9 * spokeEase);
            }

            rafId = requestAnimationFrame(draw);
        };

        rafId = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("resize", resize);
        };
    }, [active, anchorRef]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0"
        />
    );
}

/**
 * Crisp 2D SVG centerpiece fusing Image 1 (8 glowing radial fuinjutsu seal glyphs)
 * with Image 2 (the incandescent Infinite Tsukuyomi Rinne Sharingan Moon at center).
 */
function TsukuyomiSealArtwork({ anchorRef }: { anchorRef: RefObject<HTMLDivElement | null> }) {
    // 3 rings of 3 tomoe each (inner: r=28.5, mid: r=56.5, outer: r=84.5 on moon radius 100)
    const tomoeSpecs = [
        // Inner ring (top, bottom-left, bottom-right)
        { r: 29, a: -Math.PI / 2, s: 5.8 },
        { r: 29, a: -Math.PI / 2 + (2 * Math.PI) / 3, s: 5.8 },
        { r: 29, a: -Math.PI / 2 + (4 * Math.PI) / 3, s: 5.8 },
        // Middle ring (staggered by 60 deg)
        { r: 57, a: -Math.PI / 2 + Math.PI / 3, s: 6.9 },
        { r: 57, a: -Math.PI / 2 + Math.PI, s: 6.9 },
        { r: 57, a: -Math.PI / 2 + (5 * Math.PI) / 3, s: 6.9 },
        // Outer ring (aligned with inner)
        { r: 84, a: -Math.PI / 2, s: 7.8 },
        { r: 84, a: -Math.PI / 2 + (2 * Math.PI) / 3, s: 7.8 },
        { r: 84, a: -Math.PI / 2 + (4 * Math.PI) / 3, s: 7.8 },
    ];

    return (
        <div
            ref={anchorRef}
            className="relative flex items-center justify-center pointer-events-none select-none"
            style={{
                width: "min(68vw, 48vh, 430px)",
                height: "min(68vw, 48vh, 430px)",
            }}
        >
            <svg
                viewBox="-240 -240 480 480"
                className="w-full h-full overflow-visible"
                aria-hidden="true"
            >
                <defs>
                    {/* Incandescent Infinite Tsukuyomi lunar gradient (Image 2) */}
                    <radialGradient id="tsuk-moon-glow" cx="48%" cy="46%" r="54%">
                        <stop offset="0%" stopColor="#FFF0D8" />
                        <stop offset="28%" stopColor="#FF9E6E" />
                        <stop offset="62%" stopColor="#F02E24" />
                        <stop offset="88%" stopColor="#BD0F14" />
                        <stop offset="100%" stopColor="#E6251F" />
                    </radialGradient>

                    <radialGradient id="tsuk-moon-aura" cx="50%" cy="50%" r="50%">
                        <stop offset="45%" stopColor="#FF3B30" stopOpacity="0.52" />
                        <stop offset="78%" stopColor="#E4191C" stopOpacity="0.16" />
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
                        <circle cx="0" cy="0" r="56" />
                    </clipPath>
                </defs>

                {/* Eight glowing crimson fuinjutsu seal glyphs between inner & middle rings */}
                <g filter="url(#tsuk-glyph-glow)">
                    {SEAL_GLYPHS.map((d, idx) => {
                        const angleDeg = idx * 45 + 22.5;
                        const rad = (angleDeg * Math.PI) / 180;
                        const dist = 122;
                        const x = Math.cos(rad) * dist;
                        const y = Math.sin(rad) * dist;
                        return (
                            <g
                                key={idx}
                                transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)}) rotate(${(angleDeg + 90).toFixed(2)})`}
                            >
                                <motion.g
                                    initial={{ opacity: 0, scale: 0.72 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{
                                        duration: 0.65,
                                        delay: 0.42 + idx * 0.065,
                                        ease: [0.16, 1, 0.3, 1],
                                    }}
                                    style={{ transformOrigin: "0px 0px" }}
                                >
                                    {/* Crimson halo stroke */}
                                    <path
                                        d={d}
                                        fill="none"
                                        stroke="#FF332E"
                                        strokeWidth="5.4"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        opacity="0.72"
                                    />
                                    {/* Hot salmon-white chakra core */}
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

                {/* Central Infinite Tsukuyomi Moon locked inside the seal's core circle */}
                <motion.g
                    initial={{ opacity: 0, scale: 0.84 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: "0px 0px" }}
                >
                    {/* Crimson lunar eclipse halo */}
                    <circle cx="0" cy="0" r="82" fill="url(#tsuk-moon-aura)" />

                    {/* Glowing lunar disc */}
                    <circle cx="0" cy="0" r="56" fill="url(#tsuk-moon-glow)" />

                    {/* Subtle mottled crater texture shadows */}
                    <g clipPath="url(#tsuk-moon-clip)" opacity="0.28">
                        <ellipse cx="-24" cy="-18" rx="22" ry="15" fill="#7A060B" />
                        <ellipse cx="26" cy="20" rx="24" ry="16" fill="#7A060B" />
                        <ellipse cx="-18" cy="26" rx="18" ry="12" fill="#8C090E" />
                        <ellipse cx="22" cy="-24" rx="15" ry="11" fill="#8C090E" />
                    </g>

                    {/* Rinne Sharingan rings & 9 revolving tomoe */}
                    <g clipPath="url(#tsuk-moon-clip)" transform="scale(0.56)">
                        <motion.g
                            animate={{ rotate: 360 }}
                            transition={{ duration: 54, repeat: Infinity, ease: "linear" }}
                            style={{ transformOrigin: "0px 0px" }}
                        >
                            {/* 3 concentric dark crimson-obsidian rings */}
                            <circle cx="0" cy="0" r="29" fill="none" stroke="#240407" strokeWidth="2.6" />
                            <circle cx="0" cy="0" r="57" fill="none" stroke="#240407" strokeWidth="2.9" />
                            <circle cx="0" cy="0" r="84" fill="none" stroke="#240407" strokeWidth="3.2" />

                            {/* 9 tomoe */}
                            {tomoeSpecs.map((t, i) => (
                                <path
                                    key={i}
                                    d={TOMOE_LOCAL_PATH}
                                    fill="#240407"
                                    transform={buildTomoePath(
                                        Math.cos(t.a) * t.r,
                                        Math.sin(t.a) * t.r,
                                        t.a,
                                        t.s,
                                    )}
                                />
                            ))}
                        </motion.g>

                        {/* Solid dark central pupil */}
                        <circle cx="0" cy="0" r="11" fill="#200306" />
                    </g>

                    {/* Razor crimson outer lunar rim */}
                    <circle
                        cx="0"
                        cy="0"
                        r="56"
                        fill="none"
                        stroke="#FF6357"
                        strokeWidth="1.4"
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
    const wakeFromTsukuyomi = useAppStore((state) => state.wakeFromTsukuyomi);
    const sealAnchorRef = useRef<HTMLDivElement>(null);

    const isActive = tsukuyomiPhase !== "idle";
    const isSeal = tsukuyomiPhase === "seal";
    const isTransitionStage = tsukuyomiPhase === "awakening" || tsukuyomiPhase === "aligning";
    const showResonanceCue =
        isOnboardingComplete &&
        tsukuyomiPhase === "idle" &&
        tsukuyomiClicks > 0 &&
        tsukuyomiClicks < TSUKUYOMI_CLICK_TARGET;

    // Escape key wakes cleanly from any active Infinite Tsukuyomi phase
    useEffect(() => {
        if (!isActive) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                wakeFromTsukuyomi();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isActive, wakeFromTsukuyomi]);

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

            {/* Subtle top-right escape affordance during 3D awakening / zenith alignment */}
            <AnimatePresence>
                {isTransitionStage && (
                    <motion.div
                        key="tsukuyomi-stage-exit"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                        className="fixed top-4 right-4 sm:top-5 sm:right-6 z-50 safe-area-top pointer-events-auto"
                    >
                        <button
                            type="button"
                            onClick={wakeFromTsukuyomi}
                            className="px-3 py-1.5 rounded-[3px] border border-[var(--rm-rule)] bg-obsidian/70 backdrop-blur-sm font-mono text-[11px] tracking-[0.08em] text-chalk-quiet hover:text-chalk hover:border-[var(--rm-rule-strong)] transition-colors"
                        >
                            Wake · Esc
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stage 3: 2D Soul-Body Separation Seal Takeover */}
            <AnimatePresence>
                {isSeal && (
                    <motion.section
                        key="tsukuyomi-seal-takeover"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Infinite Tsukuyomi"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-0 z-50 pointer-events-auto flex flex-col items-center justify-between overflow-hidden px-5 py-6 sm:py-8 safe-area-top safe-area-bottom"
                        style={{
                            background:
                                "radial-gradient(ellipse 74% 68% at 50% 43%, rgba(28, 8, 9, 0.74) 0%, rgba(11, 9, 10, 0.90) 58%, rgba(7, 6, 7, 0.96) 100%)",
                        }}
                    >
                        {/* Live procedural crackling crimson seal & slanted atmospheric rain */}
                        <ChakraSealCanvas active={isSeal} anchorRef={sealAnchorRef} />

                        {/* Quiet Kanji Seal Header */}
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.85, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className="relative z-10 flex items-center gap-3 text-vermilion-ink/85"
                        >
                            <span className="h-px w-6 bg-vermilion-ink/35" aria-hidden="true" />
                            <span className="font-mono text-[11px] sm:text-xs tracking-[0.34em] pl-[0.34em]">
                                暁 · 無限月読
                            </span>
                            <span className="h-px w-6 bg-vermilion-ink/35" aria-hidden="true" />
                        </motion.div>

                        {/* Centerpiece: 8 calligraphic glyphs + Infinite Tsukuyomi Rinne Sharingan Moon */}
                        <div className="relative z-10 flex items-center justify-center flex-1 w-full">
                            <TsukuyomiSealArtwork anchorRef={sealAnchorRef} />
                        </div>

                        {/* Purely cryptic, poetic lines + quiet Wake control */}
                        <div className="relative z-10 w-full max-w-xl text-center flex flex-col items-center pb-1 sm:pb-2">
                            <div className="space-y-2 sm:space-y-2.5">
                                {POETIC_LINES.map((line, idx) => (
                                    <motion.p
                                        key={idx}
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{
                                            duration: 0.85,
                                            delay: 0.95 + idx * 0.42,
                                            ease: [0.16, 1, 0.3, 1],
                                        }}
                                        className={
                                            idx === POETIC_LINES.length - 1
                                                ? "font-display text-sm sm:text-base md:text-[17px] font-medium tracking-[-0.01em] text-chalk"
                                                : "text-xs sm:text-sm md:text-[15px] leading-relaxed text-chalk-muted/90"
                                        }
                                    >
                                        {line}
                                    </motion.p>
                                ))}
                            </div>

                            <motion.div
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.65, delay: 2.15, ease: [0.16, 1, 0.3, 1] }}
                                className="mt-5 sm:mt-6"
                            >
                                <button
                                    type="button"
                                    onClick={wakeFromTsukuyomi}
                                    className="rm-cta rm-cta-secondary px-5 py-2.5 text-xs tracking-[0.06em]"
                                >
                                    <span className="rm-cta-curtain" aria-hidden="true" />
                                    <span className="rm-cta-content">Wake from the dream</span>
                                </button>
                            </motion.div>
                        </div>
                    </motion.section>
                )}
            </AnimatePresence>
        </>
    );
}
