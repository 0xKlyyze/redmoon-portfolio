"use client";

import { useCallback, useEffect, useRef } from "react";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";

interface AsteroidLabelProps {
    name: string;
    logo: string;
    color: string;
    size: number;
    isHovered: boolean;
    isSelected: boolean;
    onSelect: () => void;
    onHoverStart: () => void;
    onHoverEnd: () => void;
}

// Ring outer radius in Asteroid.tsx / OrbitalRigs.tsx is ~size * 1.72, plus Float vertical bobbing (~0.025).
const RING_CLEARANCE_RATIO = 1.78;
const FLOAT_CLEARANCE_OFFSET = 0.05;

// Mobile safe-area fade bounds (px) so outer asteroids passing off-screen dissolve cleanly
// instead of pinning disembodied tags to viewport edges or overlapping the top/bottom chrome.
const MOBILE_BREAKPOINT = 768;
const MOBILE_SAFE_LEFT = 36;
const MOBILE_SAFE_RIGHT = 36;
const MOBILE_SAFE_TOP = 68;
const MOBILE_SAFE_BOTTOM = 138;
const MOBILE_EDGE_FADE_BAND = 34;
const MOBILE_INTERACTIVE_THRESHOLD = 0.25;
const MOBILE_FAR_SIDE_MAX_DEPTH = 12;
const MOBILE_FAR_SIDE_MIN_OPACITY = 0.68;

const _asteroidPos = new THREE.Vector3();
const _worldPos = new THREE.Vector3();
const _cameraUp = new THREE.Vector3();
const _camForward = new THREE.Vector3();

/** Clickable logo and name anchored snugly just above the asteroid's ring. */
export default function AsteroidLabel({
    name,
    logo,
    color,
    size,
    isHovered,
    isSelected,
    onSelect,
    onHoverStart,
    onHoverEnd,
}: AsteroidLabelProps) {
    // Hide all 3D tags whenever any asteroid is focused or Infinite Tsukuyomi is active
    const hasActiveAsteroid = useAppStore((state) => Boolean(state.activeAsteroid));
    const isTsukuyomiActive = useAppStore((state) => state.tsukuyomiPhase !== "idle");
    const isMobile = useIsMobile();
    const isHidden = isSelected || hasActiveAsteroid || isTsukuyomiActive;
    const anchorOffset = size * RING_CLEARANCE_RATIO + FLOAT_CLEARANCE_OFFSET;

    const visibilityRef = useRef<HTMLDivElement>(null);
    const isHiddenRef = useRef(isHidden);
    const isEdgeInteractiveRef = useRef(true);
    const lastOpacityRef = useRef<number | null>(null);
    const lastPointerEventsRef = useRef<string | null>(null);

    useEffect(() => {
        isHiddenRef.current = isHidden;
        const wrapper = visibilityRef.current;
        if (!wrapper) return;
        const nextPointerEvents = !isHidden && isEdgeInteractiveRef.current ? "auto" : "none";
        if (nextPointerEvents !== lastPointerEventsRef.current) {
            wrapper.style.pointerEvents = nextPointerEvents;
            lastPointerEventsRef.current = nextPointerEvents;
        }
    }, [isHidden]);

    // Offset along camera-up in world space so the tag stays tightly attached just outside
    // the ring edge at every orbital angle, pitch, and distance without overlapping the rock.
    const calculatePosition = useCallback(
        (el: THREE.Object3D, camera: THREE.Camera, viewport: { width: number; height: number }) => {
            const applyVisibility = (opacity: number, interactive: boolean) => {
                isEdgeInteractiveRef.current = interactive;
                const wrapper = visibilityRef.current;
                if (!wrapper) return;
                const quantized = Math.round(opacity * 100) / 100;
                if (quantized !== lastOpacityRef.current) {
                    wrapper.style.opacity = String(quantized);
                    lastOpacityRef.current = quantized;
                }
                const nextPointerEvents = !isHiddenRef.current && interactive ? "auto" : "none";
                if (nextPointerEvents !== lastPointerEventsRef.current) {
                    wrapper.style.pointerEvents = nextPointerEvents;
                    lastPointerEventsRef.current = nextPointerEvents;
                }
            };

            _asteroidPos.setFromMatrixPosition(el.matrixWorld);
            _worldPos.copy(_asteroidPos);
            _cameraUp.setFromMatrixColumn(camera.matrixWorld, 1);
            if (_cameraUp.lengthSq() > 1e-6) {
                _cameraUp.normalize();
            } else {
                _cameraUp.set(0, 1, 0);
            }
            _worldPos.addScaledVector(_cameraUp, anchorOffset);
            _worldPos.project(camera);

            // Cull labels projected behind the camera plane
            if (_worldPos.z > 1) {
                if (viewport.width < MOBILE_BREAKPOINT) {
                    applyVisibility(0, false);
                }
                return [-9999, -9999];
            }

            const widthHalf = viewport.width / 2;
            const heightHalf = viewport.height / 2;
            const x = _worldPos.x * widthHalf + widthHalf;
            const y = -(_worldPos.y * heightHalf) + heightHalf;

            if (viewport.width < MOBILE_BREAKPOINT) {
                // Edge-aware fade across the mobile safe sky area (no border clamping).
                const leftFade = THREE.MathUtils.smoothstep(
                    x,
                    MOBILE_SAFE_LEFT,
                    MOBILE_SAFE_LEFT + MOBILE_EDGE_FADE_BAND,
                );
                const rightFade = THREE.MathUtils.smoothstep(
                    viewport.width - x,
                    MOBILE_SAFE_RIGHT,
                    MOBILE_SAFE_RIGHT + MOBILE_EDGE_FADE_BAND,
                );
                const topFade = THREE.MathUtils.smoothstep(
                    y,
                    MOBILE_SAFE_TOP,
                    MOBILE_SAFE_TOP + MOBILE_EDGE_FADE_BAND,
                );
                const bottomFade = THREE.MathUtils.smoothstep(
                    viewport.height - y,
                    MOBILE_SAFE_BOTTOM,
                    MOBILE_SAFE_BOTTOM + MOBILE_EDGE_FADE_BAND,
                );
                const edgeFade = leftFade * rightFade * topFade * bottomFade;

                // Soften far-side asteroids behind Redmoon relative to the camera
                // so foreground products read cleanly in the viewport.
                let depthFade = 1;
                _camForward.copy(camera.position).negate();
                if (_camForward.lengthSq() > 1e-6) {
                    _camForward.normalize();
                    const farDepth = _asteroidPos.dot(_camForward);
                    if (farDepth > 0) {
                        const farT = THREE.MathUtils.smoothstep(farDepth, 0, MOBILE_FAR_SIDE_MAX_DEPTH);
                        depthFade = THREE.MathUtils.lerp(1, MOBILE_FAR_SIDE_MIN_OPACITY, farT);
                    }
                }

                applyVisibility(edgeFade * depthFade, edgeFade > MOBILE_INTERACTIVE_THRESHOLD);
            } else {
                applyVisibility(1, true);
            }

            return [x, y];
        },
        [anchorOffset],
    );

    return (
        <Html
            position={[0, 0, 0]}
            calculatePosition={calculatePosition}
            style={{
                transform: "translate3d(-50%, calc(-100% - 6px), 0)",
                pointerEvents: "none",
                userSelect: "none",
            }}
        >
            <div ref={visibilityRef}>
                <div
                    aria-hidden={isHidden}
                    onClick={(e) => {
                        if (isHidden || !isEdgeInteractiveRef.current) return;
                        e.stopPropagation();
                        onHoverEnd();
                        onSelect();
                    }}
                    onMouseEnter={isHidden ? undefined : onHoverStart}
                    onMouseLeave={isHidden ? undefined : onHoverEnd}
                    style={{
                        cursor: isHidden ? "default" : "pointer",
                        pointerEvents: isHidden ? "none" : "inherit",
                        touchAction: "manipulation",
                        padding: "1px",
                        backgroundColor: isHovered ? color : "rgba(245, 242, 236, 0.2)",
                        clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%)",
                        transformOrigin: "bottom center",
                        transform: isHidden
                            ? "translate3d(0, 4px, 0) scale(0.94)"
                            : isHovered
                                ? "translate3d(0, -2px, 0)"
                                : "translate3d(0, 0, 0)",
                        opacity: isHidden ? 0 : isHovered ? 1 : 0.88,
                        transition:
                            "opacity 240ms cubic-bezier(0.16, 1, 0.3, 1), transform 240ms cubic-bezier(0.16, 1, 0.3, 1), background-color 220ms cubic-bezier(0.16, 1, 0.3, 1)",
                        whiteSpace: "nowrap",
                    }}
                >
                    <div
                        style={{
                            position: "relative",
                            display: "flex",
                            alignItems: "center",
                            gap: isMobile ? "6px" : "8px",
                            padding: isMobile ? "4px 10px 4px 8px" : "5px 12px 5px 9px",
                            backgroundColor: isHovered ? "rgba(18, 16, 16, 0.96)" : "rgba(11, 10, 10, 0.9)",
                            clipPath: "polygon(0 0, calc(100% - 7.5px) 0, 100% 7.5px, 100% 100%, 0 100%)",
                        }}
                    >
                        {/* Crisp 45-degree upper-right product-hue bevel matching FolioPlate cards */}
                        <span
                            aria-hidden="true"
                            style={{
                                position: "absolute",
                                top: 0,
                                right: 0,
                                width: "10px",
                                height: "10px",
                                background: `linear-gradient(225deg, ${color} 0%, ${color} 52%, transparent 52%)`,
                                opacity: isHovered ? 1 : 0.65,
                                transition: "opacity 220ms cubic-bezier(0.16, 1, 0.3, 1)",
                                pointerEvents: "none",
                            }}
                        />

                        {/* Bare product emblem — no tinted square tile or glow */}
                        <img
                            src={logo}
                            alt=""
                            style={{
                                width: isMobile ? "13px" : "15px",
                                height: isMobile ? "13px" : "15px",
                                objectFit: "contain",
                                display: "block",
                                flexShrink: 0,
                            }}
                        />

                        <span
                            style={{
                                fontFamily: "var(--font-sans), system-ui, sans-serif",
                                fontSize: isMobile ? "11.5px" : "12.5px",
                                fontWeight: 500,
                                letterSpacing: "0.01em",
                                color: "#F5F2EC",
                                lineHeight: 1,
                            }}
                        >
                            {name}
                        </span>
                    </div>
                </div>
            </div>
        </Html>
    );
}
