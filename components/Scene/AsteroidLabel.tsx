"use client";

import { useCallback, useRef } from "react";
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

// Mobile safe viewport bounds & soft fade band (keeps labels clear of screen edges, header, and Ephemeris Plate)
const MOBILE_SAFE_EDGE_X = 28;
const MOBILE_SAFE_TOP_Y = 68;
const MOBILE_SAFE_BOTTOM_Y = 138;
const MOBILE_EDGE_FADE_MARGIN = 24;

const _worldPos = new THREE.Vector3();
const _cameraUp = new THREE.Vector3();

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

    const edgeFadeRef = useRef<HTMLDivElement>(null);
    const lastEdgeOpacityRef = useRef(1);

    // Offset along camera-up in world space so the tag stays tightly attached just outside
    // the ring edge at every orbital angle, pitch, and distance without overlapping the rock.
    const calculatePosition = useCallback(
        (el: THREE.Object3D, camera: THREE.Camera, viewport: { width: number; height: number }) => {
            _worldPos.setFromMatrixPosition(el.matrixWorld);
            _cameraUp.setFromMatrixColumn(camera.matrixWorld, 1);
            if (_cameraUp.lengthSq() > 1e-6) {
                _cameraUp.normalize();
            } else {
                _cameraUp.set(0, 1, 0);
            }
            _worldPos.addScaledVector(_cameraUp, anchorOffset);
            _worldPos.project(camera);

            const applyEdgeFade = (nextOpacity: number) => {
                const node = edgeFadeRef.current;
                if (!node) return;
                if (Math.abs(nextOpacity - lastEdgeOpacityRef.current) <= 0.005) return;
                lastEdgeOpacityRef.current = nextOpacity;
                node.style.opacity = nextOpacity.toFixed(3);
                node.style.pointerEvents = nextOpacity < 0.15 ? "none" : "auto";
            };

            // Cull labels projected behind the camera plane
            if (_worldPos.z > 1) {
                applyEdgeFade(0);
                return [-9999, -9999];
            }

            const widthHalf = viewport.width / 2;
            const heightHalf = viewport.height / 2;
            const x = _worldPos.x * widthHalf + widthHalf;
            const y = -(_worldPos.y * heightHalf) + heightHalf;

            // On compact mobile viewports, keep true 3D projection (no hard border clamping)
            // and smoothly fade labels out as they near/exit the safe sky band.
            if (viewport.width < 768) {
                if (
                    x < MOBILE_SAFE_EDGE_X ||
                    x > viewport.width - MOBILE_SAFE_EDGE_X ||
                    y < MOBILE_SAFE_TOP_Y ||
                    y > viewport.height - MOBILE_SAFE_BOTTOM_Y
                ) {
                    applyEdgeFade(0);
                } else {
                    const fadeX = Math.min(
                        THREE.MathUtils.smoothstep(x, MOBILE_SAFE_EDGE_X, MOBILE_SAFE_EDGE_X + MOBILE_EDGE_FADE_MARGIN),
                        THREE.MathUtils.smoothstep(
                            viewport.width - x,
                            MOBILE_SAFE_EDGE_X,
                            MOBILE_SAFE_EDGE_X + MOBILE_EDGE_FADE_MARGIN,
                        ),
                    );
                    const fadeY = Math.min(
                        THREE.MathUtils.smoothstep(y, MOBILE_SAFE_TOP_Y, MOBILE_SAFE_TOP_Y + MOBILE_EDGE_FADE_MARGIN),
                        THREE.MathUtils.smoothstep(
                            viewport.height - y,
                            MOBILE_SAFE_BOTTOM_Y,
                            MOBILE_SAFE_BOTTOM_Y + MOBILE_EDGE_FADE_MARGIN,
                        ),
                    );
                    applyEdgeFade(fadeX * fadeY);
                }
            } else {
                applyEdgeFade(1);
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
                pointerEvents: isHidden ? "none" : "auto",
                userSelect: "none",
            }}
        >
            <div ref={edgeFadeRef}>
                <div
                    aria-hidden={isHidden}
                    onClick={(e) => {
                        if (isHidden) return;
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
