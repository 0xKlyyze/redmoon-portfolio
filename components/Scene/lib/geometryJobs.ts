/**
 * Queue in front of geometry.worker.ts. No three import here: the page calls
 * startSceneGeometry() while the scene's own JavaScript is still downloading, so
 * the rocks are usually ready before anything can draw them.
 */
export interface RawGeometry {
    attributes: Record<string, { array: Float32Array; itemSize: number }>;
    index: Uint16Array | Uint32Array;
}

export type GeometryJob = { key: string; detail: number } & ({ kind: "moon" } | { kind: "rock"; seed: string });

/** Icosphere subdivisions per quality tier. */
export const DETAIL = {
    desktop: { moon: 64, rock: 40, debris: 3 },
    mobile: { moon: 36, rock: 20, debris: 1 },
} as const;

export const moonJob = (isMobile: boolean): GeometryJob => {
    const { moon: detail } = DETAIL[isMobile ? "mobile" : "desktop"];
    return { kind: "moon", detail, key: `moon:${detail}` };
};
export const rockJob = (seed: string, isMobile: boolean): GeometryJob => {
    const { rock: detail } = DETAIL[isMobile ? "mobile" : "desktop"];
    return { kind: "rock", seed, detail, key: `rock:${seed}:${detail}` };
};

const results = new Map<string, Promise<RawGeometry>>();
const waiting = new Map<string, { resolve: (raw: RawGeometry) => void; reject: (error: Error) => void }>();
let worker: Worker | undefined;

function getWorker(): Worker {
    if (worker) return worker;
    worker = new Worker(new URL("./geometry.worker.ts", import.meta.url));
    worker.onmessage = ({ data }: MessageEvent<{ key: string; result: RawGeometry }>) => {
        waiting.get(data.key)?.resolve(data.result);
        waiting.delete(data.key);
    };
    // Rejected jobs are rebuilt on the main thread by useGeometry
    worker.onerror = () => {
        waiting.forEach(({ reject }) => reject(new Error("geometry worker failed")));
        waiting.clear();
    };
    return worker;
}

export function requestGeometry(job: GeometryJob): Promise<RawGeometry> {
    let result = results.get(job.key);
    if (!result) {
        result = new Promise<RawGeometry>((resolve, reject) => {
            const target = getWorker();
            waiting.set(job.key, { resolve, reject });
            target.postMessage(job);
        });
        result.catch(() => {}); // handled where it is used
        results.set(job.key, result);
    }
    return result;
}

export function startSceneGeometry(seeds: string[], isMobile: boolean): void {
    requestGeometry(moonJob(isMobile));
    seeds.forEach((seed) => requestGeometry(rockJob(seed, isMobile)));
}
