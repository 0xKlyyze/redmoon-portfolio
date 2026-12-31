"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, useCursor } from "@react-three/drei";
import * as THREE from "three";
import { damp, damp3 } from "maath/easing";
import { AsteroidProps } from "@/types";
import { useAppStore } from "@/store/useAppStore";
import { useIsCoarsePointer, useIsMobile } from "@/hooks/useIsMobile";
import { createRng } from "@/utils/random";
import { getArchetypeRockGeometry, getMorphingAsteroidGeometry } from "./lib/rockGeometry";
import { createRockMaterial } from "./lib/rockMaterial";
import { createGeodeCoreMaterial, createGeodeEmblemMaterial } from "./lib/geodeCoreMaterial";
import { useLogoMaskTexture } from "./lib/logoTexture";
import { getEmptyKanjiTexture, getKanjiCarvingTexture } from "./lib/kanjiTextures";
import { carveImpactCrater, consumeAsteroidImpacts } from "./lib/moonImpacts";
import {
    deriveSignatureColors,
    resolveAsteroidSignature,
    resolveSignatureLogo,
} from "./signatures";
import AsteroidOrbitalRig from "./signatures/OrbitalRigs";
import AsteroidLabel from "./AsteroidLabel";
import Embers from "./Embers";

const ZERO = new THREE.Vector3(0, 0, 0);
const WORLD_UP = new THREE.Vector3(0, 1, 0);
const AXIS_X = new THREE.Vector3(1, 0, 0);
const AXIS_Y = new THREE.Vector3(0, 1, 0);
const AXIS_Z = new THREE.Vector3(0, 0, 1);

interface InteractiveAsteroidProps extends AsteroidProps {
    hovered: boolean;
    onHoverChange: (hovered: boolean) => void;
}

export default function Asteroid({ data, hovered, onHoverChange }: InteractiveAsteroidProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const coreRef = useRef<THREE.Mesh>(null);
    const emblemRef = useRef<THREE.Mesh>(null);
    const morphRef = useRef(0);
    const isMobile = useIsMobile();
    const isCoarsePointer = useIsCoarsePointer();

    const setActiveAsteroid = useAppStore((state) => state.setActiveAsteroid);
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const isSelected = activeAsteroid === data.id;

    useCursor(hovered);

    const { size } = data.visualAsset;
    const signature = useMemo(() => resolveAsteroidSignature(data), [data]);
    const logoUrl = useMemo(() => resolveSignatureLogo(data, signature), [data, signature]);
    const logoTexture = useLogoMaskTexture(logoUrl, signature.logoKind, signature.fallbackLogo);

    // Unique but stable motion per asteroid
    const motion = useMemo(() => {
        const rng = createRng(data.id);
        const initialQuat = new THREE.Quaternion().setFromEuler(
            new THREE.Euler(rng() * 0.6 - 0.3, rng() * Math.PI * 2, rng() * 0.4 - 0.2),
        );
        return {
            initialQuat,
            rotationSpeed: 0.05 + rng() * 0.05,
            floatSpeed: 0.8 + rng() * 0.6,
            floatIntensity: 0.14 + rng() * 0.08,
            ringTilt: (rng() - 0.5) * Math.PI * 0.4,
            ringRotationSpeed: 0.1 + rng() * 0.15,
            particleCount: Math.floor(14 + rng() * 8),
            swayPhase: rng() * Math.PI * 2,
        };
    }, [data.id]);

    // Clone per asteroid so projectile impacts can carve craters without mutating the shared cache.
    const geometry = useMemo(
        () => getMorphingAsteroidGeometry(data.id, isMobile ? 16 : 26, signature.archetype).clone(),
        [data.id, isMobile, signature.archetype],
    );
    useEffect(() => () => geometry.dispose(), [geometry]);

    const coreGeometry = useMemo(
        () => getArchetypeRockGeometry("geode-core", isMobile ? 2 : 3, "crystal"),
        [isMobile],
    );

    const colors = useMemo(() => deriveSignatureColors(signature), [signature]);
    const kanjiTexture = useMemo(
        () => (signature.carvedKanji ? getKanjiCarvingTexture() : getEmptyKanjiTexture()),
        [signature.carvedKanji],
    );

    const rock = useMemo(
        () =>
            createRockMaterial({
                color: colors.rockColor,
                glowColor: colors.glowColor,
                secondaryColor: colors.secondaryColor,
                inlayDetailColor: colors.inlayDetailColor,
                fleckColor: colors.fleckColor,
                enableMorph: true,
                archetype: signature.archetype,
                kanjiTexture,
                kanjiStrength: signature.carvedKanji ? 1 : 0,
            }),
        [colors, signature.archetype, signature.carvedKanji, kanjiTexture],
    );
    useEffect(() => () => rock.material.dispose(), [rock]);

    const geodeCore = useMemo(
        () => createGeodeCoreMaterial(colors.glowColor, colors.secondaryColor),
        [colors],
    );
    useEffect(() => () => geodeCore.material.dispose(), [geodeCore]);

    const geodeEmblem = useMemo(
        () => createGeodeEmblemMaterial(colors.glowColor, colors.secondaryColor),
        [colors],
    );
    useEffect(() => () => geodeEmblem.material.dispose(), [geodeEmblem]);

    // Bind baked 4-channel logo texture cleanly without recreating materials or recompiling shaders.
    useEffect(() => {
        rock.uniforms.uLogo.value = logoTexture;
        geodeEmblem.uniforms.uLogo.value = logoTexture;
    }, [logoTexture, rock, geodeEmblem]);

    // Precompute the showcase quaternion facing radially outward toward CameraController's focus position.
    const focusShowcaseQuat = useMemo(() => {
        const elev = isMobile ? 0.19 : 0.25;
        // OrbitGroup places the asteroid at +X, so outward toward the focused camera is (+cos(elev), +sin(elev), 0)
        // with a gentle 3/4 yaw so Redmoon's light and starlight sculpt the parted rock plates.
        const focusDir = new THREE.Vector3(Math.cos(elev), Math.sin(elev), 0).normalize();
        const lookMat = new THREE.Matrix4().lookAt(focusDir, ZERO, WORLD_UP);
        const q = new THREE.Quaternion().setFromRotationMatrix(lookMat);
        const yawOffset = new THREE.Quaternion().setFromAxisAngle(AXIS_Y, -0.14);
        return q.multiply(yawOffset);
    }, [isMobile]);

    // Zero-allocation per-frame scratch state
    const frameState = useMemo(
        () => ({
            localHit: new THREE.Vector3(),
            impulse: new THREE.Vector3(),
            parentQuat: new THREE.Quaternion(),
            recoilOffset: new THREE.Vector3(),
            spinKick: new THREE.Vector3(),
            deltaQuatX: new THREE.Quaternion(),
            deltaQuatY: new THREE.Quaternion(),
            deltaQuatZ: new THREE.Quaternion(),
            targetQuat: new THREE.Quaternion(),
            swayQuat: new THREE.Quaternion(),
            initializedQuat: false,
        }),
        [],
    );

    const handleSelect = () => {
        if (useAppStore.getState().tsukuyomiPhase !== "idle") return;
        setActiveAsteroid(isSelected ? null : data.id);
    };
    const handleHoverStart = () => onHoverChange(true);
    const handleHoverEnd = () => onHoverChange(false);

    useFrame((state, delta) => {
        const mesh = meshRef.current;
        if (!mesh) return;
        const dt = Math.min(delta, 0.05);
        const time = state.clock.elapsedTime;

        if (!frameState.initializedQuat) {
            mesh.quaternion.copy(motion.initialQuat);
            frameState.initializedQuat = true;
        }

        // Apply any pending Redmoon projectile impacts: carve rock (protecting the +Z emblem face), flash, and recoil.
        const impacts = consumeAsteroidImpacts(data.id);
        if (impacts.length > 0) {
            mesh.updateWorldMatrix(true, false);
            for (let i = 0; i < impacts.length; i++) {
                const impact = impacts[i];
                frameState.localHit.copy(impact.worldPoint);
                mesh.worldToLocal(frameState.localHit).normalize();

                carveImpactCrater(geometry, frameState.localHit, {
                    radius: 0.48 + (impact.strength - 0.85) * 0.16,
                    depth: 0.26 * impact.strength,
                    seed: impact.time * 0.001,
                    protectEmblemFacet: true,
                });

                rock.uniforms.uImpactFlash.value = Math.min(1.4, rock.uniforms.uImpactFlash.value + impact.strength);

                // Push the asteroid away along the projectile vector in its parent's local frame.
                frameState.impulse.copy(impact.worldDirection);
                if (mesh.parent) {
                    mesh.parent.getWorldQuaternion(frameState.parentQuat).invert();
                    frameState.impulse.applyQuaternion(frameState.parentQuat);
                }
                frameState.recoilOffset
                    .addScaledVector(frameState.impulse, 0.28 * impact.strength)
                    .clampLength(0, 0.48);

                // Off-center torque jolt for a tactile rocky wobble.
                frameState.spinKick.x += (frameState.localHit.z * 1.4 + 0.4) * impact.strength;
                frameState.spinKick.y += (-frameState.localHit.x * 1.6 + 0.6) * impact.strength;
                frameState.spinKick.z += frameState.localHit.y * 1.1 * impact.strength;
            }
        }

        // 3-beat morph state: 0 = At Rest (Style 1 carved) -> 0.34 = Hover (ignite) -> 1.0 = Focused (Style 3 geode)
        const targetMorph = isSelected ? 1 : hovered ? 0.34 : 0;
        damp(morphRef, "current", targetMorph, isSelected ? 0.24 : 0.22, dt);
        const morph = morphRef.current;

        const crackOpen = THREE.MathUtils.smoothstep(morph, 0.32, 1.0);
        const coreReveal = THREE.MathUtils.smoothstep(morph, 0.38, 0.96);

        // Orientation choreography: tumble freely at rest; smoothly present the +Z showcase face when focused.
        if (isSelected) {
            const swayYaw = Math.sin(time * 0.55 + motion.swayPhase) * 0.08;
            const swayPitch = Math.cos(time * 0.45 + motion.swayPhase) * 0.04;
            frameState.deltaQuatY.setFromAxisAngle(AXIS_Y, swayYaw);
            frameState.deltaQuatX.setFromAxisAngle(AXIS_X, swayPitch);
            frameState.swayQuat.copy(frameState.deltaQuatY).multiply(frameState.deltaQuatX);
            frameState.targetQuat.copy(focusShowcaseQuat).multiply(frameState.swayQuat);

            const slerpAlpha = 1 - Math.exp(-5.2 * dt);
            mesh.quaternion.slerp(frameState.targetQuat, slerpAlpha);

            // Still apply tactile impact wobble if Redmoon strikes while focused.
            if (frameState.spinKick.lengthSq() > 1e-5) {
                frameState.deltaQuatX.setFromAxisAngle(AXIS_X, frameState.spinKick.x * dt);
                frameState.deltaQuatY.setFromAxisAngle(AXIS_Y, frameState.spinKick.y * dt);
                frameState.deltaQuatZ.setFromAxisAngle(AXIS_Z, frameState.spinKick.z * dt);
                mesh.quaternion.multiply(frameState.deltaQuatY).multiply(frameState.deltaQuatX).multiply(frameState.deltaQuatZ);
            }
        } else {
            const spin = motion.rotationSpeed * (hovered ? 1.85 : 1) * dt;
            frameState.deltaQuatY.setFromAxisAngle(AXIS_Y, spin + frameState.spinKick.y * dt);
            frameState.deltaQuatX.setFromAxisAngle(AXIS_X, spin * 0.38 + frameState.spinKick.x * dt);
            frameState.deltaQuatZ.setFromAxisAngle(AXIS_Z, frameState.spinKick.z * dt);
            mesh.quaternion
                .premultiply(frameState.deltaQuatY)
                .multiply(frameState.deltaQuatX)
                .multiply(frameState.deltaQuatZ);
        }

        damp3(frameState.spinKick, 0, 0.22, dt);
        damp3(frameState.recoilOffset, 0, 0.16, dt);
        mesh.position.copy(frameState.recoilOffset);

        const targetScale = isSelected ? 1.22 : hovered ? 1.12 : 1;
        damp3(mesh.scale, targetScale, 0.14, dt);

        // Update PBR rock + Style 1 -> Style 3 shader uniforms
        rock.uniforms.uTime.value = time;
        rock.uniforms.uMorph.value = morph;
        rock.uniforms.uPlateSpread.value = crackOpen * 0.27;
        damp(rock.uniforms.uGlow, "value", isSelected ? 1.32 : hovered ? 1.05 : 0.45, 0.2, dt);
        damp(rock.uniforms.uImpactFlash, "value", 0, 0.22, dt);

        // Update inner crystal core pearl (revealed as plates crack open)
        const coreMesh = coreRef.current;
        if (coreMesh) {
            coreMesh.visible = crackOpen > 0.01;
            if (coreMesh.visible) {
                coreMesh.scale.setScalar(THREE.MathUtils.lerp(0.46, 0.62, crackOpen));
                coreMesh.rotation.y = time * 0.55;
                geodeCore.uniforms.uTime.value = time;
                geodeCore.uniforms.uFocus.value = crackOpen;
            }
        }

        // Update luminous logo emblem floating inside the parted geode opening
        const emblemMesh = emblemRef.current;
        if (emblemMesh) {
            emblemMesh.visible = coreReveal > 0.01;
            if (emblemMesh.visible) {
                const s = THREE.MathUtils.lerp(0.62, 0.96, coreReveal);
                emblemMesh.scale.set(s, s, 1);
                geodeEmblem.uniforms.uOpacity.value = coreReveal;
            }
        }
    });

    return (
        <group>
            <AsteroidLabel
                name={data.name}
                logo={logoUrl}
                color={signature.glowHex}
                size={size}
                isHovered={hovered}
                isSelected={isSelected}
                onSelect={handleSelect}
                onHoverStart={handleHoverStart}
                onHoverEnd={handleHoverEnd}
            />

            {/* Floating wrapper for gentle bobbing */}
            <Float speed={motion.floatSpeed} rotationIntensity={0.05} floatIntensity={motion.floatIntensity}>
                {/* Pointer target: a plain sphere, so hover does not raycast the dense rock mesh. */}
                <mesh
                    visible={false}
                    onClick={(e) => {
                        if (e.delta > 10) return;
                        e.stopPropagation();
                        handleSelect();
                    }}
                    onPointerOver={(e) => {
                        if (e.pointerType !== "mouse") return;
                        handleHoverStart();
                    }}
                    onPointerOut={(e) => {
                        if (e.pointerType !== "mouse") return;
                        handleHoverEnd();
                    }}
                >
                    <sphereGeometry args={[isCoarsePointer ? Math.max(size * 2.15, 1.8) : size * 1.35, 16, 12]} />
                </mesh>

                {/* The camera controller and CometBurst find this mesh by name. */}
                <group scale={size}>
                    <mesh
                        ref={meshRef}
                        name={data.id}
                        geometry={geometry}
                        material={rock.material}
                        raycast={() => null}
                    >
                        {/* Smoked-crystal inner core pearl revealed as the 5 plates part on focus */}
                        <mesh
                            ref={coreRef}
                            visible={false}
                            geometry={coreGeometry}
                            material={geodeCore.material}
                            raycast={() => null}
                        />
                        {/* Crisp luminous product emblem suspended inside the front geode opening */}
                        <mesh
                            ref={emblemRef}
                            visible={false}
                            position={[0, 0, 0.75]}
                            material={geodeEmblem.material}
                            renderOrder={2}
                            raycast={() => null}
                        >
                            <planeGeometry args={[1, 1]} />
                        </mesh>
                    </mesh>
                </group>

                {/* Flagship bespoke orbital rig (or refined standard ring) */}
                <AsteroidOrbitalRig
                    signature={signature}
                    size={size}
                    morphRef={morphRef}
                    ringTilt={motion.ringTilt}
                    ringSpeed={motion.ringRotationSpeed}
                    isMobile={isMobile}
                />

                <Embers
                    count={motion.particleCount}
                    innerRadius={size * 1.2}
                    radius={size * 2.05}
                    size={size * 0.06}
                    speed={hovered || isSelected ? 2 : 1}
                    opacity={
                        signature.id === "yomimaru"
                            ? isSelected
                                ? 0.24
                                : hovered
                                  ? 0.34
                                  : 0.2
                            : isSelected
                              ? 0.9
                              : hovered
                                ? 0.8
                                : 0.35
                    }
                    color={signature.glowHex}
                />
            </Float>
        </group>
    );
}
