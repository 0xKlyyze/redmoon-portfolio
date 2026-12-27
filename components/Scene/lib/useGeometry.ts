import { use } from "react";
import * as THREE from "three";
import { getMoonGeometry, getRockGeometry } from "./rockGeometry";
import { requestGeometry, type GeometryJob } from "./geometryJobs";

const geometries = new Map<string, Promise<THREE.BufferGeometry>>();

/** Suspends until the worker has built the geometry. Shared by key and never disposed, so do not mutate it. */
export function useGeometry(job: GeometryJob): THREE.BufferGeometry {
    let geometry = geometries.get(job.key);
    if (!geometry) {
        geometry = requestGeometry(job).then(
            ({ attributes, index }) => {
                const built = new THREE.BufferGeometry();
                for (const [name, { array, itemSize }] of Object.entries(attributes))
                    built.setAttribute(name, new THREE.BufferAttribute(array, itemSize));
                built.setIndex(new THREE.BufferAttribute(index, 1));
                built.computeBoundingSphere();
                return built;
            },
            () => (job.kind === "moon" ? getMoonGeometry(job.detail) : getRockGeometry(job.seed, job.detail)),
        );
        geometries.set(job.key, geometry);
    }
    return use(geometry);
}
