/**
 * Procedural Web Audio mechanical keyboard synthesizer for the Infinite
 * Tsukuyomi easter egg. Models real keycap acoustics from broadband filtered
 * noise impulses (tactile actuation snap, switch-housing bottom-out thock,
 * damped desk-cavity body, and quiet spring-return upstroke) with zero
 * pitched synth sweeps and zero external audio assets.
 */

let audioCtx: AudioContext | null = null;
let whiteNoiseBuffer: AudioBuffer | null = null;
let masterBus: GainNode | null = null;
let isMuted = false;

type KeyVariant = "alpha" | "space" | "enter";

function getAudioContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!audioCtx) {
        const Ctor =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return null;
        try {
            audioCtx = new Ctor();
        } catch {
            return null;
        }
    }
    return audioCtx;
}

function getMasterBus(ctx: AudioContext): GainNode {
    if (masterBus && masterBus.context === ctx) return masterBus;

    // Gentle high-shelf/lowpass polish removes harsh digital top-end fizz
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(6400, ctx.currentTime);
    lowpass.Q.setValueAtTime(0.7, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.58, ctx.currentTime);

    gain.connect(lowpass);
    lowpass.connect(ctx.destination);
    masterBus = gain;
    return gain;
}

/**
 * Generates a reusable 250ms buffer of flat white noise so every keystroke can
 * slice a randomized start offset and never sound mechanically identical.
 */
function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (whiteNoiseBuffer && whiteNoiseBuffer.sampleRate === ctx.sampleRate) {
        return whiteNoiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    whiteNoiseBuffer = buffer;
    return buffer;
}

function triggerFilteredNoiseBurst(
    ctx: AudioContext,
    dest: AudioNode,
    buffer: AudioBuffer,
    startTime: number,
    opts: {
        filterType: BiquadFilterType;
        frequency: number;
        q: number;
        peakGain: number;
        attackSec: number;
        decaySec: number;
    },
): void {
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType;
    filter.frequency.setValueAtTime(opts.frequency, startTime);
    filter.Q.setValueAtTime(opts.q, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(opts.peakGain, startTime + opts.attackSec);
    env.gain.exponentialRampToValueAtTime(0.0005, startTime + opts.attackSec + opts.decaySec);

    src.connect(filter);
    filter.connect(env);
    env.connect(dest);

    const maxOffset = Math.max(0, buffer.duration - (opts.attackSec + opts.decaySec + 0.02));
    const offset = Math.random() * maxOffset;
    const totalDur = opts.attackSec + opts.decaySec + 0.012;
    src.start(startTime, offset, totalDur);
}

/**
 * Schedules one physically modeled tactile mechanical keystroke:
 * 1) Crisp high-mid tactile switch actuation click (~7ms)
 * 2) Resonant PBT keycap bottom-out housing thock (~18ms)
 * 3) Damped low-frequency desk/case impact body (~15ms)
 * 4) Quiet spring-return upstroke clack ~32-44ms later (~6ms)
 */
function scheduleMechanicalKeystroke(
    ctx: AudioContext,
    time: number,
    variant: KeyVariant,
    velocity = 1,
): void {
    const dest = getMasterBus(ctx);
    const buffer = getNoiseBuffer(ctx);
    const v = Math.max(0.45, Math.min(velocity, 1.25));
    // Natural key-to-key resonant variation across the keyboard plate
    const keySpread = 0.88 + Math.random() * 0.24;

    const clickFreq =
        variant === "space"
            ? 2050 * keySpread
            : variant === "enter"
              ? 2500 * keySpread
              : 3450 * keySpread;

    const housingFreq =
        variant === "space"
            ? 510 * keySpread
            : variant === "enter"
              ? 640 * keySpread
              : 940 * keySpread;

    const bodyCutoff = variant === "space" ? 210 : variant === "enter" ? 235 : 265;

    // 1. Tactile stem & keycap strike transient
    triggerFilteredNoiseBurst(ctx, dest, buffer, time, {
        filterType: "bandpass",
        frequency: clickFreq,
        q: 1.75,
        peakGain: (variant === "alpha" ? 0.24 : 0.2) * v,
        attackSec: 0.0005,
        decaySec: 0.0075,
    });

    // 2. Switch bottom-out & PBT keycap cavity resonance ("thock")
    triggerFilteredNoiseBurst(ctx, dest, buffer, time + 0.0022, {
        filterType: "bandpass",
        frequency: housingFreq,
        q: variant === "space" ? 2.8 : 2.3,
        peakGain: (variant === "space" ? 0.36 : 0.3) * v,
        attackSec: 0.0012,
        decaySec: variant === "space" ? 0.025 : 0.018,
    });

    // 3. Subtle damped case/desk thump (pure filtered noise, zero pitched tone)
    triggerFilteredNoiseBurst(ctx, dest, buffer, time + 0.0018, {
        filterType: "lowpass",
        frequency: bodyCutoff * keySpread,
        q: 1.0,
        peakGain: (variant === "space" ? 0.26 : 0.19) * v,
        attackSec: 0.0015,
        decaySec: variant === "space" ? 0.022 : 0.015,
    });

    // 4. Keycap spring-return upstroke clack (the signature "real keyboard" double-transient)
    const upstrokeDelay = (variant === "space" ? 0.044 : 0.033) + Math.random() * 0.011;
    triggerFilteredNoiseBurst(ctx, dest, buffer, time + upstrokeDelay, {
        filterType: "bandpass",
        frequency: (variant === "space" ? 1700 : 2950) * (0.92 + Math.random() * 0.16),
        q: 2.1,
        peakGain: 0.095 * v,
        attackSec: 0.0006,
        decaySec: 0.0065,
    });
}

/**
 * Unlocks / resumes AudioContext synchronously inside a user pointer gesture
 * (called on Redmoon clicks so audio works reliably in Safari/Chrome/iOS).
 */
export function unlockTsukuyomiAudio(): void {
    const ctx = getAudioContext();
    if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {});
    }
}

export function setTsukuyomiAudioMuted(muted: boolean): void {
    isMuted = muted;
}

export function isTsukuyomiAudioMuted(): boolean {
    return isMuted;
}

/**
 * Plays a realistic, quiet mechanical keyboard burst matched to the revealed
 * word's length (1-4 quick keystrokes with natural human timing jitter), plus
 * a slightly deeper stabilizer keystroke on punctuation or manual UI clicks.
 */
export function playWordKeystroke(opts?: {
    word?: string;
    punctuation?: boolean;
    emphasis?: boolean;
}): void {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime + 0.004;
    const isPunct = Boolean(opts?.punctuation);
    const isEmph = Boolean(opts?.emphasis);

    // Single crisp tactile key click when used for UI interactions (dot switch / skip)
    if (!opts?.word) {
        scheduleMechanicalKeystroke(ctx, now, isPunct ? "space" : "alpha", isEmph ? 1.05 : 0.85);
        return;
    }

    const cleanLen = opts.word.replace(/[^a-zA-Z0-9']/g, "").length;
    const tapCount = cleanLen <= 2 ? 1 : cleanLen <= 5 ? 2 : cleanLen <= 8 ? 3 : 4;
    const baseVel = isEmph ? 1.04 : 0.9;

    let cursor = now;
    for (let i = 0; i < tapCount; i++) {
        const vel = baseVel * (i === 0 ? 1.0 : 0.78 + Math.random() * 0.2);
        scheduleMechanicalKeystroke(ctx, cursor, "alpha", vel);
        cursor += 0.032 + Math.random() * 0.016;
    }

    // Add a subtle hollow spacebar/return thock at clause or sentence boundaries
    if (isPunct) {
        const variant: KeyVariant = /[.!?]$/.test(opts.word) ? "enter" : "space";
        scheduleMechanicalKeystroke(ctx, cursor + 0.008, variant, baseVel * 0.96);
    }
}

/**
 * Plays a quiet, deep resonant lunar pulse right as Line 5 erupts into the
 * Soul-Body Separation Seal.
 */
export function playSealIgnitionPulse(): void {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(41, now + 1.15);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.25);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.3);
}
