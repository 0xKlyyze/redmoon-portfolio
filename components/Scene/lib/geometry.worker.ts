/** Builds the scene's procedural geometry off the main thread. See geometryJobs.ts. */
import { getMoonGeometry, getRockGeometry } from "./rockGeometry";
import type { GeometryJob, RawGeometry } from "./geometryJobs";

self.onmessage = ({ data: job }: MessageEvent<GeometryJob>) => {
    const geometry = job.kind === "moon" ? getMoonGeometry(job.detail) : getRockGeometry(job.seed, job.detail);
    const attributes: RawGeometry["attributes"] = {};
    const transfer = new Set<ArrayBufferLike>();
    for (const [name, attribute] of Object.entries(geometry.attributes)) {
        const array = attribute.array as Float32Array;
        attributes[name] = { array, itemSize: attribute.itemSize };
        transfer.add(array.buffer);
    }
    const index = geometry.index!.array as Uint16Array | Uint32Array;
    transfer.add(index.buffer);
    const result: RawGeometry = { attributes, index };
    (self as unknown as Worker).postMessage({ key: job.key, result }, [...transfer] as Transferable[]);
};
