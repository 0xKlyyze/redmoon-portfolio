"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import {
    CENTER_VIEWPORT_ANCHOR,
    DEFAULT_CAMERA_FRAMING,
    applyCameraViewAnchor,
    clearCameraViewAnchor,
    computeFocusCameraPosition,
    easeCameraTransition,
    getFocusViewportAnchor,
    interpolateOrbitalPosition,
    shortestAngleDelta,
    type CameraFramingConfig,
    type ViewportAnchor,
} from "./lib/cameraFraming";
import {
    PORTRAIT_OVERVIEW_ANCHOR,
    computePortraitFov,
    computePortraitOverviewCamera,
    getPortraitMaxOrbitRadius,
} from "./lib/portraitOrrery";

export { DEFAULT_CAMERA_FRAMING, type CameraFramingConfig, type ViewportAnchor };

type AnimationPhase = "idle" | "focusing" | "focused" | "zooming-out";

interface CameraControllerProps {
    /** Optional override for the focused asteroid's target screen coordinates. */
    framing?: Partial<CameraFramingConfig>;
}

const ORIGIN = new THREE.Vector3(0, 0, 0);
const MIN_POLAR_ANGLE = Math.PI * 0.1;
const MAX_POLAR_ANGLE = Math.PI * 0.9;
const REDMOON_SAFE_RADIUS = 6.5;

// Cap per-frame transition advance only against long tab-background stalls so low-FPS or
// software WebGL sessions still progress promptly at real wall-clock pace.
const MAX_TRANSITION_STEP = 0.25;
const MIN_FOCUS_DURATION = 0.65;
const MAX_FOCUS_DURATION = 1.05;
const MIN_RETURN_DURATION = 0.6;
const MAX_RETURN_DURATION = 0.95;

// Keep a subtle elevation above the asteroid plane (~14 deg desktop, ~11 deg mobile)
// so Redmoon and orbital trails compose cleanly in the background.
const DESKTOP_ELEVATION_ANGLE = 0.25;
const MOBILE_ELEVATION_ANGLE = 0.19;

const ANCHOR_DAMP_RATE = 9;
const FOLLOW_DAMP_RATE = 12;

interface ViewOffsetCache {
    u: number;
    v: number;
    width: number;
    height: number;
    active: boolean;
}

/** Zeroes residual OrbitControls damping velocity without moving or clamping the camera. */
function flushControlsInertia(
    controls: OrbitControlsImpl,
    camera: THREE.Camera,
    savedPos: THREE.Vector3,
    savedTarget: THREE.Vector3,
) {
    savedPos.copy(camera.position);
    savedTarget.copy(controls.target);
    const wasDamping = controls.enableDamping;
    const prevMinDistance = controls.minDistance;
    const prevMaxDistance = controls.maxDistance;
    controls.enableDamping = false;
    controls.minDistance = 0;
    controls.maxDistance = Infinity;
    controls.update();
    camera.position.copy(savedPos);
    controls.target.copy(savedTarget);
    controls.update();
    controls.minDistance = prevMinDistance;
    controls.maxDistance = prevMaxDistance;
    controls.enableDamping = wasDamping;
}

/** Synchronizes camera look orientation and OrbitControls internal spherical state during transitions. */
function syncTransitionControls(
    controls: OrbitControlsImpl | null,
    camera: THREE.Camera,
    fallbackTarget: THREE.Vector3,
) {
    if (controls) {
        const prevMinDistance = controls.minDistance;
        const prevMaxDistance = controls.maxDistance;
        controls.minDistance = 0;
        controls.maxDistance = Infinity;
        controls.update();
        controls.minDistance = prevMinDistance;
        controls.maxDistance = prevMaxDistance;
    } else {
        camera.lookAt(fallbackTarget);
    }
    camera.updateMatrixWorld();
}

export default function CameraController({ framing }: CameraControllerProps = {}) {
    const activeAsteroid = useAppStore((state) => state.activeAsteroid);
    const asteroids = useAppStore((state) => state.asteroids);
    const setIsTransitioning = useAppStore((state) => state.setIsTransitioning);
    const scene = useThree((state) => state.scene);
    const camera = useThree((state) => state.camera);
    const size = useThree((state) => state.size);
    const controls = useThree((state) => state.controls) as OrbitControlsImpl | null;
    const isMobile = useIsMobile();
    const aspect = size.height > 0 ? size.width / size.height : 1;
    const isPortraitMobile = isMobile && size.width < size.height;
    const overviewAnchor = isPortraitMobile ? PORTRAIT_OVERVIEW_ANCHOR : CENTER_VIEWPORT_ANCHOR;

    const phaseRef = useRef<AnimationPhase>("idle");
    const prevAsteroidRef = useRef<string | null>(null);
    const targetObjectRef = useRef<THREE.Object3D | null>(null);
    const needsCaptureRef = useRef(false);
    const transitionElapsedRef = useRef(0);
    const transitionDurationRef = useRef(MIN_FOCUS_DURATION);
    const sweepSignRef = useRef<1 | -1 | 0>(0);

    // Transition endpoints and scratch math objects (zero per-frame allocations)
    const startCameraPosRef = useRef(new THREE.Vector3());
    const startTargetPosRef = useRef(new THREE.Vector3());
    const startSphericalRef = useRef(new THREE.Spherical());
    const endSphericalRef = useRef(new THREE.Spherical());
    const startAnchorRef = useRef<ViewportAnchor>({ ...CENTER_VIEWPORT_ANCHOR });
    const currentAnchorRef = useRef<ViewportAnchor>({ ...CENTER_VIEWPORT_ANCHOR });
    const lastViewRef = useRef<ViewOffsetCache>({
        u: CENTER_VIEWPORT_ANCHOR.u,
        v: CENTER_VIEWPORT_ANCHOR.v,
        width: 0,
        height: 0,
        active: false,
    });

    const asteroidPosRef = useRef(new THREE.Vector3());
    const desiredCameraPosRef = useRef(new THREE.Vector3());
    const defaultPositionRef = useRef(new THREE.Vector3());
    const currentTargetRef = useRef(new THREE.Vector3());
    const followDeltaRef = useRef(new THREE.Vector3());
    const scratchPosRef = useRef(new THREE.Vector3());
    const scratchTargetRef = useRef(new THREE.Vector3());

    const portraitMaxOrbitRadius = useMemo(
        () => getPortraitMaxOrbitRadius(asteroids),
        [asteroids],
    );
    const portraitCamera = useMemo(
        () => computePortraitOverviewCamera(aspect, portraitMaxOrbitRadius),
        [aspect, portraitMaxOrbitRadius],
    );

    const zoomDistance = isMobile ? 8.8 : 5;
    const elevationAngle = isMobile ? MOBILE_ELEVATION_ANGLE : DESKTOP_ELEVATION_ANGLE;
    if (isPortraitMobile) {
        defaultPositionRef.current.set(
            portraitCamera.position[0],
            portraitCamera.position[1],
            portraitCamera.position[2],
        );
    } else if (isMobile) {
        defaultPositionRef.current.set(0, 14, 34);
    } else {
        defaultPositionRef.current.set(0, 5, 20);
    }

    const hasInitAnchorRef = useRef(false);
    const prevIsPortraitRef = useRef(isPortraitMobile);

    // Aspect-compensate vertical FOV on narrow portrait viewports (`56°–64°`) while keeping desktop at `50°`.
    useEffect(() => {
        if (!(camera instanceof THREE.PerspectiveCamera)) return;
        const desiredFov = isPortraitMobile ? computePortraitFov(aspect) : 50;
        if (Math.abs(camera.fov - desiredFov) > 0.1) {
            camera.fov = desiredFov;
            camera.updateProjectionMatrix();
        }
    }, [camera, isPortraitMobile, aspect]);

    const syncViewOffset = useCallback(
        (cam: THREE.Camera, width: number, height: number, force = false) => {
            const anchor = currentAnchorRef.current;
            const last = lastViewRef.current;
            const needsUpdate =
                force ||
                last.width !== width ||
                last.height !== height ||
                Math.abs(last.u - anchor.u) > 1e-5 ||
                Math.abs(last.v - anchor.v) > 1e-5;

            if (!needsUpdate) return;

            const active = applyCameraViewAnchor(cam, width, height, anchor);
            last.u = anchor.u;
            last.v = anchor.v;
            last.width = width;
            last.height = height;
            last.active = active;
        },
        [],
    );

    const captureTransitionStart = useCallback(
        (
            cam: THREE.Camera,
            ctrl: OrbitControlsImpl | null,
            destinationPos: THREE.Vector3,
            minDuration: number,
            maxDuration: number,
            includeRadialWeight: boolean,
        ) => {
            if (ctrl) {
                ctrl.enabled = false;
                flushControlsInertia(ctrl, cam, scratchPosRef.current, scratchTargetRef.current);
            }

            startCameraPosRef.current.copy(cam.position);
            startTargetPosRef.current.copy(ctrl ? ctrl.target : ORIGIN);
            startAnchorRef.current.u = currentAnchorRef.current.u;
            startAnchorRef.current.v = currentAnchorRef.current.v;

            const startSph = startSphericalRef.current.setFromVector3(startCameraPosRef.current);
            const endSph = endSphericalRef.current.setFromVector3(destinationPos);

            if (Math.hypot(startCameraPosRef.current.x, startCameraPosRef.current.z) < 1e-4) {
                startSph.theta = endSph.theta;
            }

            const initialDeltaTheta = shortestAngleDelta(startSph.theta, endSph.theta);
            sweepSignRef.current = initialDeltaTheta >= 0 ? 1 : -1;

            const angularFraction = Math.min(Math.abs(initialDeltaTheta) / Math.PI, 1);
            const radialFraction = includeRadialWeight
                ? Math.min(Math.abs(endSph.radius - startSph.radius) / 20, 1) * 0.6
                : 0;
            transitionDurationRef.current = THREE.MathUtils.lerp(
                minDuration,
                maxDuration,
                Math.max(angularFraction, radialFraction),
            );
            transitionElapsedRef.current = 0;
            needsCaptureRef.current = false;
        },
        [],
    );

    // Trigger focusing or zooming-out when asteroid selection changes.
    useEffect(() => {
        if (activeAsteroid && activeAsteroid !== prevAsteroidRef.current) {
            targetObjectRef.current = scene.getObjectByName(activeAsteroid) ?? null;
            phaseRef.current = "focusing";
            needsCaptureRef.current = true;
            transitionElapsedRef.current = 0;
            setIsTransitioning(true);
        } else if (!activeAsteroid && prevAsteroidRef.current) {
            targetObjectRef.current = null;
            phaseRef.current = "zooming-out";
            needsCaptureRef.current = true;
            transitionElapsedRef.current = 0;
            setIsTransitioning(true);
        }
        prevAsteroidRef.current = activeAsteroid;
    }, [activeAsteroid, scene, setIsTransitioning]);

    // Apply initial overview viewport anchor before first paint so portrait mobile has zero jump on mount.
    useLayoutEffect(() => {
        if (hasInitAnchorRef.current || size.width <= 0 || size.height <= 0) return;
        currentAnchorRef.current.u = overviewAnchor.u;
        currentAnchorRef.current.v = overviewAnchor.v;
        syncViewOffset(camera, size.width, size.height, true);
        hasInitAnchorRef.current = true;
    }, [camera, overviewAnchor.u, overviewAnchor.v, size.width, size.height, syncViewOffset]);

    // Reframe idle camera cleanly when switching between portrait mobile and landscape/desktop.
    useEffect(() => {
        if (prevIsPortraitRef.current === isPortraitMobile) return;
        prevIsPortraitRef.current = isPortraitMobile;
        if (phaseRef.current !== "idle") return;
        camera.position.copy(defaultPositionRef.current);
        if (controls) {
            controls.target.copy(ORIGIN);
        }
        syncTransitionControls(controls, camera, ORIGIN);
        currentAnchorRef.current.u = overviewAnchor.u;
        currentAnchorRef.current.v = overviewAnchor.v;
        syncViewOffset(camera, size.width, size.height, true);
    }, [camera, controls, isPortraitMobile, overviewAnchor.u, overviewAnchor.v, size.width, size.height, syncViewOffset]);

    // Re-sync active frustum offset whenever the viewport resizes.
    useEffect(() => {
        if (lastViewRef.current.active) {
            syncViewOffset(camera, size.width, size.height, true);
        }
    }, [camera, size.width, size.height, syncViewOffset]);

    // Always clear frustum offset and transitioning flag on unmount.
    useEffect(() => {
        return () => {
            clearCameraViewAnchor(camera);
            setIsTransitioning(false);
        };
    }, [camera, setIsTransitioning]);

    // Run after OrbitControls (-1) and before scene/Html (0) and Effects (1) so
    // projected labels and post-processing see this frame's exact camera & frustum offset.
    useFrame((state, delta) => {
        const step = Math.min(Math.max(delta, 0), MAX_TRANSITION_STEP);
        const phase = phaseRef.current;
        const { width, height } = state.size;
        const focusAnchor = getFocusViewportAnchor(isMobile, framing);

        // ============================================
        // PHASE: IDLE (Free user OrbitControls)
        // ============================================
        if (phase === "idle") {
            const anchorAlpha = 1 - Math.exp(-ANCHOR_DAMP_RATE * step);
            if (
                Math.abs(currentAnchorRef.current.u - overviewAnchor.u) > 1e-4 ||
                Math.abs(currentAnchorRef.current.v - overviewAnchor.v) > 1e-4
            ) {
                currentAnchorRef.current.u = THREE.MathUtils.lerp(
                    currentAnchorRef.current.u,
                    overviewAnchor.u,
                    anchorAlpha,
                );
                currentAnchorRef.current.v = THREE.MathUtils.lerp(
                    currentAnchorRef.current.v,
                    overviewAnchor.v,
                    anchorAlpha,
                );
                syncViewOffset(state.camera, width, height);
            } else if (
                Math.abs(currentAnchorRef.current.u - overviewAnchor.u) > 0 ||
                Math.abs(currentAnchorRef.current.v - overviewAnchor.v) > 0 ||
                (overviewAnchor === CENTER_VIEWPORT_ANCHOR && lastViewRef.current.active) ||
                (overviewAnchor !== CENTER_VIEWPORT_ANCHOR && !lastViewRef.current.active)
            ) {
                currentAnchorRef.current.u = overviewAnchor.u;
                currentAnchorRef.current.v = overviewAnchor.v;
                syncViewOffset(state.camera, width, height, true);
            }
            return;
        }

        // ============================================
        // PHASE: ZOOMING OUT (Return to overview)
        // ============================================
        if (phase === "zooming-out") {
            const defaultPos = defaultPositionRef.current;

            if (needsCaptureRef.current) {
                captureTransitionStart(
                    state.camera,
                    controls,
                    defaultPos,
                    MIN_RETURN_DURATION,
                    MAX_RETURN_DURATION,
                    false,
                );
            }

            transitionElapsedRef.current += step;
            const rawT = Math.min(transitionElapsedRef.current / transitionDurationRef.current, 1);
            const ease = easeCameraTransition(rawT);

            if (rawT >= 1) {
                state.camera.position.copy(defaultPos);
                currentTargetRef.current.copy(ORIGIN);
                currentAnchorRef.current.u = overviewAnchor.u;
                currentAnchorRef.current.v = overviewAnchor.v;
            } else {
                const endSph = endSphericalRef.current.setFromVector3(defaultPos);
                interpolateOrbitalPosition(
                    startSphericalRef.current,
                    endSph,
                    sweepSignRef.current,
                    ease,
                    state.camera.position,
                    MIN_POLAR_ANGLE,
                    MAX_POLAR_ANGLE,
                    REDMOON_SAFE_RADIUS,
                );
                currentTargetRef.current.lerpVectors(startTargetPosRef.current, ORIGIN, ease);
                currentAnchorRef.current.u = THREE.MathUtils.lerp(
                    startAnchorRef.current.u,
                    overviewAnchor.u,
                    ease,
                );
                currentAnchorRef.current.v = THREE.MathUtils.lerp(
                    startAnchorRef.current.v,
                    overviewAnchor.v,
                    ease,
                );
            }

            if (controls) {
                controls.target.copy(currentTargetRef.current);
            }
            syncViewOffset(state.camera, width, height);
            syncTransitionControls(controls, state.camera, currentTargetRef.current);

            if (rawT >= 1) {
                phaseRef.current = "idle";
                if (controls) {
                    controls.enabled = true;
                }
                setIsTransitioning(false);
            }
            return;
        }

        // ============================================
        // ACTIVE PHASES (Focusing & Focused)
        // ============================================
        if (!activeAsteroid) return;

        let targetObject = targetObjectRef.current;
        if (!targetObject || targetObject.name !== activeAsteroid || !targetObject.parent) {
            targetObject = scene.getObjectByName(activeAsteroid) ?? null;
            targetObjectRef.current = targetObject;
        }
        if (!targetObject) return;

        targetObject.updateWorldMatrix(true, false);
        const asteroidPos = targetObject.getWorldPosition(asteroidPosRef.current);

        // ============================================
        // PHASE: FOCUSING (Simultaneous orbit align, approach, look-at & framing)
        // ============================================
        if (phase === "focusing") {
            const desiredPos = computeFocusCameraPosition(
                asteroidPos,
                zoomDistance,
                elevationAngle,
                desiredCameraPosRef.current,
            );

            if (needsCaptureRef.current) {
                captureTransitionStart(
                    state.camera,
                    controls,
                    desiredPos,
                    MIN_FOCUS_DURATION,
                    MAX_FOCUS_DURATION,
                    true,
                );
            }

            transitionElapsedRef.current += step;
            const rawT = Math.min(transitionElapsedRef.current / transitionDurationRef.current, 1);
            const ease = easeCameraTransition(rawT);

            if (rawT >= 1) {
                state.camera.position.copy(desiredPos);
                currentTargetRef.current.copy(asteroidPos);
                currentAnchorRef.current.u = focusAnchor.u;
                currentAnchorRef.current.v = focusAnchor.v;
            } else {
                const endSph = endSphericalRef.current.setFromVector3(desiredPos);
                interpolateOrbitalPosition(
                    startSphericalRef.current,
                    endSph,
                    sweepSignRef.current,
                    ease,
                    state.camera.position,
                    MIN_POLAR_ANGLE,
                    MAX_POLAR_ANGLE,
                    REDMOON_SAFE_RADIUS,
                );
                currentTargetRef.current.lerpVectors(startTargetPosRef.current, asteroidPos, ease);
                currentAnchorRef.current.u = THREE.MathUtils.lerp(
                    startAnchorRef.current.u,
                    focusAnchor.u,
                    ease,
                );
                currentAnchorRef.current.v = THREE.MathUtils.lerp(
                    startAnchorRef.current.v,
                    focusAnchor.v,
                    ease,
                );
            }

            if (controls) {
                controls.target.copy(currentTargetRef.current);
            }
            syncViewOffset(state.camera, width, height);
            syncTransitionControls(controls, state.camera, currentTargetRef.current);

            if (rawT >= 1) {
                phaseRef.current = "focused";
                if (controls) {
                    controls.enabled = true;
                }
                setIsTransitioning(false);
            }
            return;
        }

        // ============================================
        // PHASE: FOCUSED (Track orbital motion while preserving user OrbitControls)
        // ============================================
        if (phase === "focused") {
            if (controls) {
                const followAlpha = 1 - Math.exp(-FOLLOW_DAMP_RATE * step);
                followDeltaRef.current
                    .subVectors(asteroidPos, controls.target)
                    .multiplyScalar(followAlpha);
                controls.target.add(followDeltaRef.current);
                state.camera.position.add(followDeltaRef.current);
                state.camera.updateMatrixWorld();
            } else {
                state.camera.lookAt(asteroidPos);
                state.camera.updateMatrixWorld();
            }

            // Smoothly adapt framing if viewport/device class or framing override changes while focused.
            const anchorAlpha = 1 - Math.exp(-ANCHOR_DAMP_RATE * step);
            currentAnchorRef.current.u = THREE.MathUtils.lerp(
                currentAnchorRef.current.u,
                focusAnchor.u,
                anchorAlpha,
            );
            currentAnchorRef.current.v = THREE.MathUtils.lerp(
                currentAnchorRef.current.v,
                focusAnchor.v,
                anchorAlpha,
            );
            syncViewOffset(state.camera, width, height);
        }
    }, -0.5);

    return null;
}
