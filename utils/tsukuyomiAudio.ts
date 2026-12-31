/**
 * Lightweight procedural Web Audio synthesizer for the Infinite Tsukuyomi
 * easter egg: soft, low-register tactile word keystrokes and a quiet sub-bass
 * swell when the Soul-Body Separation Seal ignites. Zero external audio assets.
 */

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let isMuted = false;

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

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
        return noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.04);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
        // Exponentially decaying noise impulse for an organic key-switch click
        const env = Math.pow(1 - i / length, 2.4);
        data[i] = (Math.random() * 2 - 1) * env;
    }
    noiseBuffer = buffer;
    return buffer;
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
 * Plays a quiet, tactile low-register mechanical keystroke thock for each
 * revealed word. Punctuation words drop slightly deeper for rhythmic cadence.
 */
export function playWordKeystroke(opts?: { punctuation?: boolean; emphasis?: boolean }): void {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;
    const isPunct = Boolean(opts?.punctuation);
    const isEmph = Boolean(opts?.emphasis);

    // 1. Crisp filtered mechanical switch transient (~14ms)
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime((isPunct ? 1350 : 1850) * jitter, now);
    filter.Q.setValueAtTime(1.6, now);

    const noiseGain = ctx.createGain();
    const clickLevel = isEmph ? 0.085 : 0.062;
    noiseGain.gain.setValueAtTime(clickLevel, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.026);

    // 2. Warm low-register keycap thock body (~36ms)
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    const startFreq = (isPunct ? 148 : isEmph ? 168 : 188) * jitter;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(64 * jitter, now + 0.036);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(isEmph ? 0.095 : 0.068, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);

    osc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.044);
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
