"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { AsteroidData } from "@/types";
import { MOON_RADIUS } from "./lib/moonMaterial";
import { getRockGeometry } from "./lib/rockGeometry";
import { createRockMaterial } from "./lib/rockMaterial";
import { emitAsteroidImpact } from "./lib/moonImpacts";

const MAX_PROJECTILES = 18;
const MAX_FLASHES = 16;
const MAX_SPARKS = 96;
const MAX_ROCK_CHUNKS = 80;

const UNIT_Z = new THREE.Vector3(0, 0, 1);
const WORLD_UP = new THREE.Vector3(0, 1, 0);
const FALLBACK_AXIS = new THREE.Vector3(1, 0, 0);
const ROCK_BASE = new THREE.Color("#3b393e");

interface ProjectileSlot {
    active: boolean;
    targetId: string;
    targetSize: number;
    brandColor: THREE.Color;
    strength: number;
    delay: number;
    elapsed: number;
    duration: number;
    startPos: THREE.Vector3;
    arcOffset: THREE.Vector3;
    controlPos: THREE.Vector3;
    lastTargetPos: THREE.Vector3;
    prevPos: THREE.Vector3;
    hasMoved: boolean;
}

interface FlashSlot {
    active: boolean;
    elapsed: number;
    duration: number;
    position: THREE.Vector3;
    normal: THREE.Vector3;
    baseSize: number;
    accentColor: THREE.Color;
}

interface SparkSlot {
    active: boolean;
    elapsed: number;
    duration: number;
    position: THREE.Vector3;
    velocity: THREE.Vector3;
    drag: number;
    baseScale: number;
    stretch: number;
    moltenChip: boolean;
    axis: THREE.Vector3;
    spin: number;
    angle: number;
    hotColor: THREE.Color;
    coolColor: THREE.Color;
}

interface RockChunkSlot {
    active: boolean;
    elapsed: number;
    duration: number;
    position: THREE.Vector3;
    velocity: THREE.Vector3;
    drag: number;
    scale: THREE.Vector3;
    axis: THREE.Vector3;
    spin: number;
    angle: number;
    color: THREE.Color;
}

/** Builds a tapered comet tail cone along -Z with vertex-color gradient from bright head to black tip. */
function createTailGeometry(): THREE.BufferGeometry {
    const geo = new THREE.ConeGeometry(0.11, 1.0, 8, 1, true);
    // Default ConeGeometry has apex at +Y=0.5, base at -Y=-0.5.
    // Rotate so base is at Z=0 and tapered apex extends to Z=-1.
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -0.5);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
        const z = pos.getZ(i); // 0 at head, -1 at tip
        const t = THREE.MathUtils.clamp(1 + z, 0, 1); // 1 at head, 0 at tip
        const glow = t * t;
        colors[i * 3] = glow;
        colors[i * 3 + 1] = glow * (0.35 + 0.65 * t);
        colors[i * 3 + 2] = glow * (0.12 + 0.88 * t * t);
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
}

function allocProjectile(pool: ProjectileSlot[]): ProjectileSlot {
    let oldest = pool[0];
    let maxAge = -Infinity;
    for (let i = 0; i < pool.length; i++) {
        const slot = pool[i];
        if (!slot.active) return slot;
        const age = slot.elapsed - slot.delay;
        if (age > maxAge) {
            maxAge = age;
            oldest = slot;
        }
    }
    return oldest;
}

function allocByAge<T extends { active: boolean; elapsed: number }>(pool: T[]): T {
    let oldest = pool[0];
    let maxAge = -Infinity;
    for (let i = 0; i < pool.length; i++) {
        const slot = pool[i];
        if (!slot.active) return slot;
        if (slot.elapsed > maxAge) {
            maxAge = slot.elapsed;
            oldest = slot;
        }
    }
    return oldest;
}

/** Derives a mineral rock tint from a product brand color as fallback when live material isn't read. */
function deriveFallbackRockColor(brandColor: THREE.Color, out: THREE.Color, hslOut: { h: number; s: number; l: number }) {
    brandColor.getHSL(hslOut);
    out.setHSL(
        hslOut.h,
        THREE.MathUtils.clamp(hslOut.s * 0.82, 0.08, 0.85),
        THREE.MathUtils.clamp(hslOut.l * 0.72 + 0.14, 0.24, 0.62),
    );
    out.lerp(ROCK_BASE, 0.22);
}

/** Picks an approximate world-space fallback position if an asteroid mesh isn't mounted yet. */
function fallbackAsteroidPosition(asteroid: AsteroidData, index: number, total: number, out: THREE.Vector3) {
    const angle = (index / Math.max(total, 1)) * Math.PI * 2;
    const r = asteroid.orbitDistance || 10;
    out.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
}

function shuffleStrings(items: string[]): string[] {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
    }
    return copy;
}

export default function CometBurst() {
    const lastInteractionTime = useAppStore((state) => state.lastInteractionTime);
    const scene = useThree((state) => state.scene);
    const isMobile = useIsMobile();

    const lastPulseRef = useRef(useAppStore.getState().lastInteractionTime);
    const targetDeckRef = useRef<string[]>([]);

    // InstancedMesh refs
    const projCoreRef = useRef<THREE.InstancedMesh>(null);
    const projHaloRef = useRef<THREE.InstancedMesh>(null);
    const projTailRef = useRef<THREE.InstancedMesh>(null);
    const flashCoreRef = useRef<THREE.InstancedMesh>(null);
    const flashRingRef = useRef<THREE.InstancedMesh>(null);
    const sparkRef = useRef<THREE.InstancedMesh>(null);
    const chunkRef = useRef<THREE.InstancedMesh>(null);

    // Dirty flags so idle frames skip GPU uploads completely
    const dirtyRef = useRef({
        projectiles: false,
        flashes: false,
        sparks: false,
        chunks: false,
    });

    // Fixed object pools (zero per-frame allocations)
    const pools = useMemo(() => {
        const projectiles: ProjectileSlot[] = Array.from({ length: MAX_PROJECTILES }, () => ({
            active: false,
            targetId: "",
            targetSize: 1,
            brandColor: new THREE.Color("#ff5533"),
            strength: 1,
            delay: 0,
            elapsed: 0,
            duration: 0.6,
            startPos: new THREE.Vector3(),
            arcOffset: new THREE.Vector3(),
            controlPos: new THREE.Vector3(),
            lastTargetPos: new THREE.Vector3(),
            prevPos: new THREE.Vector3(),
            hasMoved: false,
        }));

        const flashes: FlashSlot[] = Array.from({ length: MAX_FLASHES }, () => ({
            active: false,
            elapsed: 0,
            duration: 0.35,
            position: new THREE.Vector3(),
            normal: new THREE.Vector3(0, 1, 0),
            baseSize: 1,
            accentColor: new THREE.Color("#ff5522"),
        }));

        const sparks: SparkSlot[] = Array.from({ length: MAX_SPARKS }, () => ({
            active: false,
            elapsed: 0,
            duration: 0.5,
            position: new THREE.Vector3(),
            velocity: new THREE.Vector3(),
            drag: 1.4,
            baseScale: 0.08,
            stretch: 3,
            moltenChip: false,
            axis: new THREE.Vector3(0, 1, 0),
            spin: 6,
            angle: 0,
            hotColor: new THREE.Color(2.8, 1.5, 0.5),
            coolColor: new THREE.Color(1.4, 0.2, 0.08),
        }));

        const chunks: RockChunkSlot[] = Array.from({ length: MAX_ROCK_CHUNKS }, () => ({
            active: false,
            elapsed: 0,
            duration: 2.8,
            position: new THREE.Vector3(),
            velocity: new THREE.Vector3(),
            drag: 0.55,
            scale: new THREE.Vector3(0.08, 0.08, 0.08),
            axis: new THREE.Vector3(0, 1, 0),
            spin: 5,
            angle: 0,
            color: new THREE.Color("#888888"),
        }));

        return { projectiles, flashes, sparks, chunks };
    }, []);

    // Scratch math objects reused inside useFrame and spawn helpers
    const scratch = useMemo(
        () => ({
            matrix: new THREE.Matrix4(),
            zeroMatrix: new THREE.Matrix4().makeScale(0, 0, 0),
            quat: new THREE.Quaternion(),
            scale: new THREE.Vector3(),
            pos: new THREE.Vector3(),
            targetPos: new THREE.Vector3(),
            endPos: new THREE.Vector3(),
            dir: new THREE.Vector3(),
            vel: new THREE.Vector3(),
            ejectaVel: new THREE.Vector3(),
            tangent: new THREE.Vector3(),
            bitangent: new THREE.Vector3(),
            outward: new THREE.Vector3(),
            color: new THREE.Color(),
            rockColor: new THREE.Color(),
            hsl: { h: 0, s: 0, l: 0 },
        }),
        [],
    );

    // Geometries & materials (all locally created resources disposed on unmount)
    const rockChunkGeometry = useMemo(() => getRockGeometry("chip", isMobile ? 1 : 2), [isMobile]);

    const resources = useMemo(() => {
        const projCoreGeo = new THREE.SphereGeometry(0.115, 12, 10);
        const projHaloGeo = new THREE.SphereGeometry(0.25, 10, 8);
        const projTailGeo = createTailGeometry();
        const flashCoreGeo = new THREE.SphereGeometry(0.19, 12, 10);
        const flashRingGeo = new THREE.RingGeometry(0.87, 1.0, 32);
        const sparkGeo = new THREE.OctahedronGeometry(0.06, 0);

        const projCoreMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(1, 1, 1),
            toneMapped: false,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const projHaloMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(1, 1, 1),
            toneMapped: false,
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const projTailMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(1, 1, 1),
            vertexColors: true,
            toneMapped: false,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
        });

        const flashCoreMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(1, 1, 1),
            toneMapped: false,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const flashRingMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(1, 1, 1),
            toneMapped: false,
            transparent: true,
            opacity: 0.65,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
        });

        const sparkMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(1, 1, 1),
            toneMapped: false,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const rockChunk = createRockMaterial({ color: "#ffffff", detailScale: 0.45, bump: 0.03 });

        return {
            projCoreGeo,
            projHaloGeo,
            projTailGeo,
            flashCoreGeo,
            flashRingGeo,
            sparkGeo,
            projCoreMat,
            projHaloMat,
            projTailMat,
            flashCoreMat,
            flashRingMat,
            sparkMat,
            rockChunkMat: rockChunk.material,
        };
    }, []);

    useEffect(
        () => () => {
            resources.projCoreGeo.dispose();
            resources.projHaloGeo.dispose();
            resources.projTailGeo.dispose();
            resources.flashCoreGeo.dispose();
            resources.flashRingGeo.dispose();
            resources.sparkGeo.dispose();
            resources.projCoreMat.dispose();
            resources.projHaloMat.dispose();
            resources.projTailMat.dispose();
            resources.flashCoreMat.dispose();
            resources.flashRingMat.dispose();
            resources.sparkMat.dispose();
            resources.rockChunkMat.dispose();
        },
        [resources],
    );

    // Initialize every instanced mesh with scale-0 matrices and allocated instanceColor buffers before first paint.
    useLayoutEffect(() => {
        const initPoolMesh = (mesh: THREE.InstancedMesh | null, count: number) => {
            if (!mesh) return;
            scratch.color.setRGB(0, 0, 0);
            for (let i = 0; i < count; i++) {
                mesh.setMatrixAt(i, scratch.zeroMatrix);
                mesh.setColorAt(i, scratch.color);
            }
            mesh.instanceMatrix.needsUpdate = true;
            if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        };

        initPoolMesh(projCoreRef.current, MAX_PROJECTILES);
        initPoolMesh(projHaloRef.current, MAX_PROJECTILES);
        initPoolMesh(projTailRef.current, MAX_PROJECTILES);
        initPoolMesh(flashCoreRef.current, MAX_FLASHES);
        initPoolMesh(flashRingRef.current, MAX_FLASHES);
        initPoolMesh(sparkRef.current, MAX_SPARKS);
        initPoolMesh(chunkRef.current, MAX_ROCK_CHUNKS);
    }, [scratch]);

    // If responsive detail swaps the rock chunk geometry, re-sync chunk mesh buffers without touching other pools.
    useLayoutEffect(() => {
        const mesh = chunkRef.current;
        if (!mesh) return;
        scratch.color.setRGB(0, 0, 0);
        for (let i = 0; i < MAX_ROCK_CHUNKS; i++) {
            mesh.setMatrixAt(i, scratch.zeroMatrix);
            mesh.setColorAt(i, scratch.color);
        }
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        dirtyRef.current.chunks = true;
    }, [rockChunkGeometry, scratch]);

    // Spawn a volley of targeted projectiles + a few stray embers whenever the Redmoon is clicked.
    useEffect(() => {
        if (lastInteractionTime <= 0 || lastInteractionTime === lastPulseRef.current) return;
        lastPulseRef.current = lastInteractionTime;

        // Skip asteroid comet volleys when the 5th click awakens Infinite Tsukuyomi or while waking
        const appState = useAppStore.getState();
        if (appState.tsukuyomiPhase !== "idle") return;

        const asteroids = appState.asteroids;
        if (asteroids.length === 0) return;

        const desiredCount = isMobile
            ? Math.random() < 0.6
                ? 2
                : 1
            : Math.random() < 0.65
              ? 3
              : 2;
        const volleyCount = Math.min(asteroids.length, desiredCount);

        // Draw distinct targets from a cycling shuffled deck so consecutive clicks spread across the system.
        const asteroidById = new Map<string, { data: AsteroidData; index: number }>();
        for (let i = 0; i < asteroids.length; i++) {
            asteroidById.set(asteroids[i].id, { data: asteroids[i], index: i });
        }

        // Remove any stale IDs from the deck
        targetDeckRef.current = targetDeckRef.current.filter((id) => asteroidById.has(id));

        const chosen: { data: AsteroidData; index: number }[] = [];
        const chosenIds = new Set<string>();

        while (chosen.length < volleyCount) {
            if (targetDeckRef.current.length === 0) {
                const allIds = asteroids.map((a) => a.id);
                targetDeckRef.current = shuffleStrings(allIds);
            }
            const nextId = targetDeckRef.current.pop();
            if (!nextId || chosenIds.has(nextId)) continue;
            const entry = asteroidById.get(nextId);
            if (!entry) continue;
            chosenIds.add(nextId);
            chosen.push(entry);
        }

        for (let i = 0; i < chosen.length; i++) {
            const { data: target, index } = chosen[i];
            const slot = allocProjectile(pools.projectiles);

            const targetObj = scene.getObjectByName(target.id);
            if (targetObj) {
                targetObj.getWorldPosition(scratch.targetPos);
            } else {
                fallbackAsteroidPosition(target, index, asteroids.length, scratch.targetPos);
            }

            scratch.dir.copy(scratch.targetPos);
            const dist = scratch.dir.length();
            if (dist > 1e-4) {
                scratch.dir.multiplyScalar(1 / dist);
            } else {
                scratch.dir.set(1, 0, 0);
            }

            // Build tangent frame around moon-to-target vector for launch spread and cinematic arc.
            const refAxis = Math.abs(scratch.dir.y) < 0.9 ? WORLD_UP : FALLBACK_AXIS;
            scratch.tangent.crossVectors(refAxis, scratch.dir).normalize();
            scratch.bitangent.crossVectors(scratch.dir, scratch.tangent);

            const launchJitterSide = (Math.random() - 0.5) * 0.45;
            const launchJitterUp = (Math.random() - 0.5) * 0.45;
            slot.startPos
                .copy(scratch.dir)
                .addScaledVector(scratch.tangent, launchJitterSide)
                .addScaledVector(scratch.bitangent, launchJitterUp)
                .normalize()
                .multiplyScalar(MOON_RADIUS * 1.03);

            // Alternate curve polarity across volley shots so trails fan apart cleanly.
            const sideSign = i % 2 === 0 ? 1 : -1;
            const sideBend = sideSign * (1.2 + Math.random() * 1.8);
            const verticalArch = (Math.random() < 0.72 ? 1 : -1) * (0.9 + Math.random() * 1.5);
            slot.arcOffset
                .copy(scratch.tangent)
                .multiplyScalar(sideBend)
                .addScaledVector(scratch.bitangent, verticalArch);

            slot.lastTargetPos.copy(scratch.targetPos);
            slot.controlPos
                .addVectors(slot.startPos, slot.lastTargetPos)
                .multiplyScalar(0.5)
                .add(slot.arcOffset);

            slot.prevPos.copy(slot.startPos);
            slot.targetId = target.id;
            slot.targetSize = target.visualAsset.size || 1;
            slot.brandColor.set(target.visualAsset.color || "#ff5533");
            slot.strength = 0.85 + Math.random() * 0.35;
            slot.delay = i === 0 ? 0 : 0.055 * i + Math.random() * 0.065;
            slot.elapsed = 0;
            slot.duration = THREE.MathUtils.clamp(0.45 + Math.max(0, dist - 7) * 0.028, 0.45, 0.75);
            slot.hasMoved = false;
            slot.active = true;
        }
        dirtyRef.current.projectiles = true;

        // Also launch 2-3 stray ember sparks radiating from Redmoon surface for extra energy.
        const strayCount = isMobile ? 2 : 3;
        for (let i = 0; i < strayCount; i++) {
            const spark = allocByAge(pools.sparks);
            const theta = Math.random() * Math.PI * 2;
            const y = (Math.random() - 0.5) * 1.4;
            const radial = Math.sqrt(Math.max(0.05, 1 - y * y * 0.45));
            scratch.dir.set(Math.cos(theta) * radial, y, Math.sin(theta) * radial).normalize();

            spark.position.copy(scratch.dir).multiplyScalar(MOON_RADIUS * 1.04);
            spark.velocity.copy(scratch.dir).multiplyScalar(7.5 + Math.random() * 5.5);
            spark.drag = 1.6;
            spark.baseScale = 0.065 + Math.random() * 0.045;
            spark.stretch = 4.2 + Math.random() * 2.5;
            spark.moltenChip = false;
            spark.axis.set(0, 1, 0);
            spark.spin = 0;
            spark.angle = 0;
            spark.hotColor.setRGB(2.6, 1.15, 0.45);
            spark.coolColor.setRGB(1.4, 0.16, 0.06);
            spark.duration = 0.45 + Math.random() * 0.35;
            spark.elapsed = 0;
            spark.active = true;
        }
        dirtyRef.current.sparks = true;
    }, [lastInteractionTime, isMobile, scene, scratch, pools]);

    // Trigger flash, hot sparks, and chipped rock chunks at an asteroid impact point.
    const spawnImpactBurst = (
        worldPoint: THREE.Vector3,
        incomingDir: THREE.Vector3,
        outwardNormal: THREE.Vector3,
        targetSize: number,
        brandColor: THREE.Color,
        targetObj: THREE.Object3D | undefined,
    ) => {
        // 1. Impact flash + expanding ring
        const flash = allocByAge(pools.flashes);
        flash.active = true;
        flash.elapsed = 0;
        flash.duration = 0.36;
        flash.position.copy(worldPoint);
        flash.normal.copy(outwardNormal);
        flash.baseSize = Math.max(0.75, targetSize);
        flash.accentColor.copy(brandColor);
        dirtyRef.current.flashes = true;

        // Tangent basis around outwardNormal for cone ejecta spray
        const refAxis = Math.abs(outwardNormal.y) < 0.9 ? WORLD_UP : FALLBACK_AXIS;
        scratch.tangent.crossVectors(refAxis, outwardNormal).normalize();
        scratch.bitangent.crossVectors(outwardNormal, scratch.tangent);

        // 2. 8-12 hot HDR sparks + a few slower glowing-hot molten chips
        const sparkCount = isMobile ? 7 + Math.floor(Math.random() * 3) : 10 + Math.floor(Math.random() * 4);
        for (let i = 0; i < sparkCount; i++) {
            const spark = allocByAge(pools.sparks);
            const isMoltenChip = i < (isMobile ? 2 : 3);
            const phi = Math.random() * Math.PI * 2;
            const spread = isMoltenChip ? 0.35 + Math.random() * 0.7 : 0.25 + Math.random() * 0.95;

            scratch.ejectaVel
                .copy(outwardNormal)
                .addScaledVector(scratch.tangent, Math.cos(phi) * spread)
                .addScaledVector(scratch.bitangent, Math.sin(phi) * spread)
                .normalize();

            const speed = isMoltenChip
                ? 2.2 + Math.random() * 2.6
                : 4.5 + Math.random() * 5.8;

            spark.position
                .copy(worldPoint)
                .addScaledVector(scratch.ejectaVel, 0.05 * targetSize);
            spark.velocity.copy(scratch.ejectaVel).multiplyScalar(speed);
            spark.drag = isMoltenChip ? 0.95 : 2.1;
            spark.baseScale = isMoltenChip
                ? (0.045 + Math.random() * 0.035) * Math.max(0.8, targetSize)
                : 0.035 + Math.random() * 0.032;
            spark.stretch = isMoltenChip ? 1.45 : 3.8 + Math.random() * 3.2;
            spark.moltenChip = isMoltenChip;
            spark.axis
                .set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
                .normalize();
            spark.spin = (4 + Math.random() * 7) * (Math.random() < 0.5 ? -1 : 1);
            spark.angle = Math.random() * Math.PI * 2;

            if (isMoltenChip) {
                spark.hotColor.setRGB(2.9, 1.35, 0.42);
                spark.coolColor.setRGB(1.3, 0.18, 0.06);
                spark.duration = 0.65 + Math.random() * 0.45;
            } else {
                spark.hotColor.setRGB(3.1, 1.85, 0.85);
                spark.coolColor.setRGB(1.9, 0.32, 0.1);
                spark.duration = 0.32 + Math.random() * 0.28;
            }
            spark.elapsed = 0;
            spark.active = true;
        }
        dirtyRef.current.sparks = true;

        // 3. Determine base rock color from the hit asteroid's live material (or derive from brandColor)
        let gotMaterialColor = false;
        if (targetObj && (targetObj as THREE.Mesh).isMesh) {
            const mat = (targetObj as THREE.Mesh).material;
            if (mat && !Array.isArray(mat) && "color" in mat && mat.color instanceof THREE.Color) {
                scratch.rockColor.copy(mat.color);
                gotMaterialColor = true;
            }
        }
        if (!gotMaterialColor) {
            deriveFallbackRockColor(brandColor, scratch.rockColor, scratch.hsl);
        }

        // 4. 10-14 jagged rock chunks (6-8 on mobile) blasting off the asteroid
        const chunkCount = isMobile
            ? 6 + Math.floor(Math.random() * 3)
            : 10 + Math.floor(Math.random() * 5);

        const sizeScale = THREE.MathUtils.clamp(targetSize, 0.72, 1.55);

        for (let i = 0; i < chunkCount; i++) {
            const chunk = allocByAge(pools.chunks);
            const phi = Math.random() * Math.PI * 2;
            // Spray in a wide cone off the impact crater, with a slight tangential glance
            const coneSpread = 0.18 + Math.random() * 1.15;

            scratch.ejectaVel
                .copy(outwardNormal)
                .addScaledVector(scratch.tangent, Math.cos(phi) * coneSpread)
                .addScaledVector(scratch.bitangent, Math.sin(phi) * coneSpread)
                .addScaledVector(incomingDir, 0.18 * (Math.random() - 0.35))
                .normalize();

            const speed = (1.6 + Math.random() * 3.1) * (0.85 + sizeScale * 0.2);

            chunk.position
                .copy(worldPoint)
                .addScaledVector(scratch.tangent, (Math.random() - 0.5) * 0.14 * sizeScale)
                .addScaledVector(scratch.bitangent, (Math.random() - 0.5) * 0.14 * sizeScale)
                .addScaledVector(outwardNormal, 0.04 * sizeScale);

            chunk.velocity.copy(scratch.ejectaVel).multiplyScalar(speed);
            chunk.drag = 0.45 + Math.random() * 0.35;

            const baseChunkSize = (0.042 + Math.random() ** 1.65 * 0.095) * sizeScale;
            chunk.scale.set(
                baseChunkSize * (0.72 + Math.random() * 0.65),
                baseChunkSize * (0.58 + Math.random() * 0.55),
                baseChunkSize * (0.72 + Math.random() * 0.62),
            );

            chunk.axis
                .set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
                .normalize();
            chunk.spin = (2.8 + Math.random() * 6.8) * (Math.random() < 0.5 ? -1 : 1);
            chunk.angle = Math.random() * Math.PI * 2;

            // Slight natural rock-interior vs exterior mineral variation per shard
            const shade = 0.78 + Math.random() * 0.42;
            chunk.color.copy(scratch.rockColor).lerp(brandColor, Math.random() * 0.22).multiplyScalar(shade);

            chunk.duration = 2.2 + Math.random() * 1.3;
            chunk.elapsed = 0;
            chunk.active = true;
        }
        dirtyRef.current.chunks = true;
    };

    useFrame((_, delta) => {
        const dt = Math.min(delta, 0.05);
        const dirty = dirtyRef.current;

        // 1. Update targeted projectiles
        if (dirty.projectiles) {
            const coreMesh = projCoreRef.current;
            const haloMesh = projHaloRef.current;
            const tailMesh = projTailRef.current;
            let anyActive = false;

            for (let i = 0; i < MAX_PROJECTILES; i++) {
                const p = pools.projectiles[i];
                if (!p.active) {
                    if (coreMesh) coreMesh.setMatrixAt(i, scratch.zeroMatrix);
                    if (haloMesh) haloMesh.setMatrixAt(i, scratch.zeroMatrix);
                    if (tailMesh) tailMesh.setMatrixAt(i, scratch.zeroMatrix);
                    continue;
                }

                p.elapsed += dt;
                const flightTime = p.elapsed - p.delay;

                if (flightTime < 0) {
                    // Still waiting for staggered launch
                    anyActive = true;
                    if (coreMesh) coreMesh.setMatrixAt(i, scratch.zeroMatrix);
                    if (haloMesh) haloMesh.setMatrixAt(i, scratch.zeroMatrix);
                    if (tailMesh) tailMesh.setMatrixAt(i, scratch.zeroMatrix);
                    continue;
                }

                // Track the live orbiting asteroid every frame
                const targetObj = scene.getObjectByName(p.targetId);
                if (targetObj) {
                    targetObj.getWorldPosition(p.lastTargetPos);
                }

                // Keep the Bezier arc centered on the live chord as the target orbits
                p.controlPos
                    .addVectors(p.startPos, p.lastTargetPos)
                    .multiplyScalar(0.5)
                    .add(p.arcOffset);

                // Incoming direction at target = normalized(targetPos - controlPos)
                scratch.dir.subVectors(p.lastTargetPos, p.controlPos);
                if (scratch.dir.lengthSq() > 1e-6) {
                    scratch.dir.normalize();
                } else {
                    scratch.dir.subVectors(p.lastTargetPos, p.startPos).normalize();
                }

                // Impact point on the side of the asteroid facing the incoming projectile
                scratch.endPos
                    .copy(p.lastTargetPos)
                    .addScaledVector(scratch.dir, -p.targetSize * 0.85);

                const u = Math.min(flightTime / p.duration, 1);
                // Smooth accelerating curve: fast launch that slams hard into the rock
                const t = 0.25 * u + 0.75 * u * u;
                const invT = 1 - t;

                // Quadratic Bezier B(t) = (1-t)^2 P0 + 2(1-t)t P1 + t^2 P2
                scratch.pos.set(
                    invT * invT * p.startPos.x + 2 * invT * t * p.controlPos.x + t * t * scratch.endPos.x,
                    invT * invT * p.startPos.y + 2 * invT * t * p.controlPos.y + t * t * scratch.endPos.y,
                    invT * invT * p.startPos.z + 2 * invT * t * p.controlPos.z + t * t * scratch.endPos.z,
                );

                // Instantaneous velocity vector from previous frame -> current frame
                if (p.hasMoved) {
                    scratch.vel.subVectors(scratch.pos, p.prevPos);
                } else {
                    // First active frame: analytical tangent 2(1-t)(P1-P0) + 2t(P2-P1)
                    scratch.vel
                        .copy(p.controlPos)
                        .sub(p.startPos)
                        .multiplyScalar(2 * invT)
                        .addScaledVector(scratch.endPos, 2 * t)
                        .addScaledVector(p.controlPos, -2 * t);
                }
                const stepSpeed = scratch.vel.length();
                if (stepSpeed > 1e-6) {
                    scratch.vel.multiplyScalar(1 / stepSpeed);
                } else {
                    scratch.vel.copy(scratch.dir);
                }
                p.prevPos.copy(scratch.pos);
                p.hasMoved = true;

                if (u >= 1) {
                    // Impact!
                    p.active = false;
                    if (coreMesh) coreMesh.setMatrixAt(i, scratch.zeroMatrix);
                    if (haloMesh) haloMesh.setMatrixAt(i, scratch.zeroMatrix);
                    if (tailMesh) tailMesh.setMatrixAt(i, scratch.zeroMatrix);

                    // Outward surface normal points away from asteroid center, blended with -incomingDir
                    scratch.outward
                        .subVectors(scratch.endPos, p.lastTargetPos)
                        .normalize()
                        .addScaledVector(scratch.vel, -0.45)
                        .normalize();

                    emitAsteroidImpact({
                        asteroidId: p.targetId,
                        worldPoint: scratch.endPos,
                        worldDirection: scratch.vel,
                        strength: p.strength,
                        time: performance.now(),
                    });

                    spawnImpactBurst(
                        scratch.endPos,
                        scratch.vel,
                        scratch.outward,
                        p.targetSize,
                        p.brandColor,
                        targetObj ?? undefined,
                    );
                    continue;
                }

                anyActive = true;

                // Ramp scale smoothly in during first 10% so projectile emerges cleanly from Redmoon
                const launchRamp = Math.min(1, u * 10);
                const pulse = 0.92 + Math.sin(flightTime * 42) * 0.12;
                const coreScale = (0.85 + 0.35 * u) * launchRamp * pulse;

                scratch.quat.setFromUnitVectors(UNIT_Z, scratch.vel);

                // Core
                if (coreMesh) {
                    scratch.scale.setScalar(coreScale);
                    scratch.matrix.compose(scratch.pos, scratch.quat, scratch.scale);
                    coreMesh.setMatrixAt(i, scratch.matrix);
                    scratch.color.setRGB(3.0, 1.75, 0.85);
                    coreMesh.setColorAt(i, scratch.color);
                }

                // Plasma halo
                if (haloMesh) {
                    scratch.scale.set(coreScale * 1.05, coreScale * 1.05, coreScale * 1.45);
                    scratch.matrix.compose(scratch.pos, scratch.quat, scratch.scale);
                    haloMesh.setMatrixAt(i, scratch.matrix);
                    scratch.color.setRGB(2.2, 0.32, 0.14);
                    haloMesh.setColorAt(i, scratch.color);
                }

                // Tapered plasma streak tail oriented along instantaneous velocity
                if (tailMesh) {
                    const tailLength = THREE.MathUtils.clamp((0.9 + u * 1.85) * launchRamp, 0.2, 2.8);
                    const tailWidth = (0.85 + 0.25 * u) * launchRamp;
                    scratch.scale.set(tailWidth, tailWidth, tailLength);
                    scratch.matrix.compose(scratch.pos, scratch.quat, scratch.scale);
                    tailMesh.setMatrixAt(i, scratch.matrix);
                    scratch.color.setRGB(2.5, 0.58, 0.22);
                    tailMesh.setColorAt(i, scratch.color);
                }
            }

            if (coreMesh) {
                coreMesh.instanceMatrix.needsUpdate = true;
                if (coreMesh.instanceColor) coreMesh.instanceColor.needsUpdate = true;
            }
            if (haloMesh) {
                haloMesh.instanceMatrix.needsUpdate = true;
                if (haloMesh.instanceColor) haloMesh.instanceColor.needsUpdate = true;
            }
            if (tailMesh) {
                tailMesh.instanceMatrix.needsUpdate = true;
                if (tailMesh.instanceColor) tailMesh.instanceColor.needsUpdate = true;
            }
            dirty.projectiles = anyActive;
        }

        // 2. Update impact flashes (core + expanding shock ring)
        if (dirty.flashes) {
            const fCore = flashCoreRef.current;
            const fRing = flashRingRef.current;
            let anyActive = false;

            for (let i = 0; i < MAX_FLASHES; i++) {
                const f = pools.flashes[i];
                if (!f.active) {
                    if (fCore) fCore.setMatrixAt(i, scratch.zeroMatrix);
                    if (fRing) fRing.setMatrixAt(i, scratch.zeroMatrix);
                    continue;
                }

                f.elapsed += dt;
                const u = f.elapsed / f.duration;
                if (u >= 1) {
                    f.active = false;
                    if (fCore) fCore.setMatrixAt(i, scratch.zeroMatrix);
                    if (fRing) fRing.setMatrixAt(i, scratch.zeroMatrix);
                    continue;
                }

                anyActive = true;
                const easeOut = 1 - (1 - u) * (1 - u) * (1 - u);
                const fade = (1 - u) * (1 - u);

                // Hot molten flash core pops fast and decays cleanly
                if (fCore) {
                    const coreFade = Math.max(0, 1 - u * 1.35);
                    const coreScale = f.baseSize * (0.65 + easeOut * 0.95) * (0.25 + coreFade * 0.75);
                    scratch.quat.identity();
                    scratch.scale.setScalar(coreScale);
                    scratch.matrix.compose(f.position, scratch.quat, scratch.scale);
                    fCore.setMatrixAt(i, scratch.matrix);

                    const intensity = coreFade * coreFade;
                    scratch.color.setRGB(3.6 * intensity, 1.75 * intensity, 0.72 * intensity);
                    fCore.setColorAt(i, scratch.color);
                }

                // Expanding crimson-orange shock ring tangent to the hit surface
                if (fRing) {
                    const ringRadius = f.baseSize * (0.18 + easeOut * 0.92);
                    scratch.quat.setFromUnitVectors(UNIT_Z, f.normal);
                    scratch.scale.setScalar(ringRadius);
                    scratch.matrix.compose(f.position, scratch.quat, scratch.scale);
                    fRing.setMatrixAt(i, scratch.matrix);

                    // Blend fiery crimson-orange with a touch of the asteroid's brand color
                    scratch.color.setRGB(2.2, 0.52, 0.18).lerp(f.accentColor, 0.2).multiplyScalar(fade);
                    fRing.setColorAt(i, scratch.color);
                }
            }

            if (fCore) {
                fCore.instanceMatrix.needsUpdate = true;
                if (fCore.instanceColor) fCore.instanceColor.needsUpdate = true;
            }
            if (fRing) {
                fRing.instanceMatrix.needsUpdate = true;
                if (fRing.instanceColor) fRing.instanceColor.needsUpdate = true;
            }
            dirty.flashes = anyActive;
        }

        // 3. Update hot sparks, glowing molten chips, and stray moon embers
        if (dirty.sparks) {
            const sMesh = sparkRef.current;
            let anyActive = false;

            for (let i = 0; i < MAX_SPARKS; i++) {
                const s = pools.sparks[i];
                if (!s.active) {
                    if (sMesh) sMesh.setMatrixAt(i, scratch.zeroMatrix);
                    continue;
                }

                s.elapsed += dt;
                const u = s.elapsed / s.duration;
                if (u >= 1) {
                    s.active = false;
                    if (sMesh) sMesh.setMatrixAt(i, scratch.zeroMatrix);
                    continue;
                }

                anyActive = true;
                const dragFactor = Math.exp(-s.drag * dt);
                s.velocity.multiplyScalar(dragFactor);
                s.position.addScaledVector(s.velocity, dt);

                const fade = 1 - u * u;
                if (s.moltenChip) {
                    s.angle += s.spin * dt;
                    scratch.quat.setFromAxisAngle(s.axis, s.angle);
                    const sc = s.baseScale * (0.2 + 0.8 * (1 - u * 0.75));
                    scratch.scale.set(sc * 1.25, sc * 0.85, sc * s.stretch);
                } else {
                    const speed = s.velocity.length();
                    if (speed > 1e-5) {
                        scratch.dir.copy(s.velocity).multiplyScalar(1 / speed);
                        scratch.quat.setFromUnitVectors(UNIT_Z, scratch.dir);
                    } else {
                        scratch.quat.identity();
                    }
                    const sc = s.baseScale * (1 - u * 0.65);
                    scratch.scale.set(sc * 0.7, sc * 0.7, sc * s.stretch * (0.45 + 0.55 * (1 - u)));
                }

                if (sMesh) {
                    scratch.matrix.compose(s.position, scratch.quat, scratch.scale);
                    sMesh.setMatrixAt(i, scratch.matrix);
                    scratch.color.copy(s.hotColor).lerp(s.coolColor, u).multiplyScalar(fade);
                    sMesh.setColorAt(i, scratch.color);
                }
            }

            if (sMesh) {
                sMesh.instanceMatrix.needsUpdate = true;
                if (sMesh.instanceColor) sMesh.instanceColor.needsUpdate = true;
            }
            dirty.sparks = anyActive;
        }

        // 4. Update jagged blasted rock chunks
        if (dirty.chunks) {
            const cMesh = chunkRef.current;
            let anyActive = false;

            for (let i = 0; i < MAX_ROCK_CHUNKS; i++) {
                const c = pools.chunks[i];
                if (!c.active) {
                    if (cMesh) cMesh.setMatrixAt(i, scratch.zeroMatrix);
                    continue;
                }

                c.elapsed += dt;
                const u = c.elapsed / c.duration;
                if (u >= 1) {
                    c.active = false;
                    if (cMesh) cMesh.setMatrixAt(i, scratch.zeroMatrix);
                    continue;
                }

                anyActive = true;
                c.velocity.multiplyScalar(Math.exp(-c.drag * dt));
                c.position.addScaledVector(c.velocity, dt);
                c.angle += c.spin * dt;

                // Hold full shard silhouette for first 55%, then shrink smoothly to 0
                const shrink = u < 0.55 ? 1 : 1 - ((u - 0.55) / 0.45) ** 2;
                scratch.quat.setFromAxisAngle(c.axis, c.angle);
                scratch.scale.copy(c.scale).multiplyScalar(Math.max(0, shrink));

                if (cMesh) {
                    scratch.matrix.compose(c.position, scratch.quat, scratch.scale);
                    cMesh.setMatrixAt(i, scratch.matrix);
                    cMesh.setColorAt(i, c.color);
                }
            }

            if (cMesh) {
                cMesh.instanceMatrix.needsUpdate = true;
                if (cMesh.instanceColor) cMesh.instanceColor.needsUpdate = true;
            }
            dirty.chunks = anyActive;
        }
    });

    return (
        <group>
            {/* Targeted projectile bright molten cores */}
            <instancedMesh
                ref={projCoreRef}
                args={[resources.projCoreGeo, resources.projCoreMat, MAX_PROJECTILES]}
                frustumCulled={false}
                raycast={() => null}
            />
            {/* Targeted projectile plasma halos */}
            <instancedMesh
                ref={projHaloRef}
                args={[resources.projHaloGeo, resources.projHaloMat, MAX_PROJECTILES]}
                frustumCulled={false}
                raycast={() => null}
            />
            {/* Targeted projectile tapered plasma streak tails */}
            <instancedMesh
                ref={projTailRef}
                args={[resources.projTailGeo, resources.projTailMat, MAX_PROJECTILES]}
                frustumCulled={false}
                raycast={() => null}
            />
            {/* Impact flash molten cores */}
            <instancedMesh
                ref={flashCoreRef}
                args={[resources.flashCoreGeo, resources.flashCoreMat, MAX_FLASHES]}
                frustumCulled={false}
                raycast={() => null}
            />
            {/* Impact expanding crimson-orange rings */}
            <instancedMesh
                ref={flashRingRef}
                args={[resources.flashRingGeo, resources.flashRingMat, MAX_FLASHES]}
                frustumCulled={false}
                raycast={() => null}
            />
            {/* Hot sparks, molten chips, and stray Redmoon click embers */}
            <instancedMesh
                ref={sparkRef}
                args={[resources.sparkGeo, resources.sparkMat, MAX_SPARKS]}
                frustumCulled={false}
                raycast={() => null}
            />
            {/* Jagged rock chunk ejecta tinted to match each hit asteroid */}
            <instancedMesh
                ref={chunkRef}
                args={[rockChunkGeometry, resources.rockChunkMat, MAX_ROCK_CHUNKS]}
                frustumCulled={false}
                raycast={() => null}
            />
        </group>
    );
}
