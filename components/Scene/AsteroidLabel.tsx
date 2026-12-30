"use client";

import { useCallback } from "react";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useAppStore } from "@/store/useAppStore";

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
    const isHidden = isSelected || hasActiveAsteroid || isTsukuyomiActive;
    const anchorOffset = size * RING_CLEARANCE_RATIO + FLOAT_CLEARANCE_OFFSET;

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

            // Cull labels projected behind the camera plane
            if (_worldPos.z > 1) {
                return [-9999, -9999];
            }

            const widthHalf = viewport.width / 2;
            const heightHalf = viewport.height / 2;
            let x = _worldPos.x * widthHalf + widthHalf;
            let y = -(_worldPos.y * heightHalf) + heightHalf;

            // Keep tags inside safe horizontal bounds on compact phone screens
            if (viewport.width < 768) {
                x = Math.min(Math.max(x, 58), viewport.width - 58);
                y = Math.min(Math.max(y, 76), viewport.height - 132);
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
                    pointerEvents: isHidden ? "none" : "auto",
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
                        gap: "8px",
                        padding: "5px 12px 5px 9px",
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
                            width: "15px",
                            height: "15px",
                            objectFit: "contain",
                            display: "block",
                            flexShrink: 0,
                        }}
                    />

                    <span
                        style={{
                            fontFamily: "var(--font-sans), system-ui, sans-serif",
                            fontSize: "12.5px",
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
        </Html>
    );
}
