"use client";

import { useCallback } from "react";
import { Html } from "@react-three/drei";
import * as THREE from "three";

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

// Ring outer radius in Asteroid.tsx is size * 1.66, plus Float vertical bobbing (~0.025).
const RING_CLEARANCE_RATIO = 1.72;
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
    const anchorOffset = size * RING_CLEARANCE_RATIO + FLOAT_CLEARANCE_OFFSET;

    // Offset along camera-up in world space so the pill stays tightly attached just outside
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

            const widthHalf = viewport.width / 2;
            const heightHalf = viewport.height / 2;
            return [
                _worldPos.x * widthHalf + widthHalf,
                -(_worldPos.y * heightHalf) + heightHalf,
            ];
        },
        [anchorOffset],
    );

    return (
        <Html
            position={[0, 0, 0]}
            calculatePosition={calculatePosition}
            style={{
                transform: "translate3d(-50%, calc(-100% - 6px), 0)",
                pointerEvents: isSelected ? "none" : "auto",
                userSelect: "none",
            }}
        >
            <div
                aria-hidden={isSelected}
                onClick={(e) => {
                    if (isSelected) return;
                    e.stopPropagation();
                    onHoverEnd();
                    onSelect();
                }}
                onMouseEnter={isSelected ? undefined : onHoverStart}
                onMouseLeave={isSelected ? undefined : onHoverEnd}
                style={{
                    position: "relative",
                    overflow: "hidden",
                    cursor: isSelected ? "default" : "pointer",
                    pointerEvents: isSelected ? "none" : "auto",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    padding: "5px 11px 5px 8px",
                    backgroundColor: "rgba(14, 15, 18, 0.92)",
                    borderRadius: "8px",
                    border: isHovered
                        ? "1px solid rgba(255, 255, 255, 0.24)"
                        : "1px solid rgba(255, 255, 255, 0.11)",
                    boxShadow: isHovered
                        ? "0 10px 28px -6px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.08)"
                        : "0 6px 20px -6px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.04)",
                    backdropFilter: "blur(10px)",
                    transformOrigin: "bottom center",
                    transform: isSelected
                        ? "scale(0.92)"
                        : isHovered
                          ? "translateY(-2px) scale(1.04)"
                          : "scale(1)",
                    opacity: isSelected ? 0 : isHovered ? 1 : 0.88,
                    transition:
                        "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out, border-color 220ms ease-out, box-shadow 220ms ease-out",
                    whiteSpace: "nowrap",
                }}
            >
                {/* Bottom-right lunar occultation sweep on hover */}
                <span
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: 0,
                        backgroundColor: "#1A1D23",
                        clipPath: isHovered
                            ? "circle(155% at 100% 100%)"
                            : "circle(0% at 100% 100%)",
                        transition: "clip-path 300ms cubic-bezier(0.22, 1, 0.36, 1)",
                        pointerEvents: "none",
                    }}
                />

                {/* Subtle bottom-right crescent accent sliver */}
                <svg
                    viewBox="0 0 14 14"
                    fill="none"
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        right: 0,
                        bottom: 0,
                        width: "14px",
                        height: "14px",
                        pointerEvents: "none",
                    }}
                >
                    <path
                        d="M13.5 4.5A9 9 0 0 1 4.5 13.5"
                        stroke={isHovered ? color : "rgba(255, 255, 255, 0.14)"}
                        strokeWidth="1.4"
                        style={{ transition: "stroke 240ms ease-out" }}
                    />
                </svg>

                {/* Bare product logo (no square tinted tile) */}
                <img
                    src={logo}
                    alt={name}
                    style={{
                        position: "relative",
                        zIndex: 1,
                        width: "16px",
                        height: "16px",
                        objectFit: "contain",
                        flexShrink: 0,
                    }}
                />

                {/* Crisp product name */}
                <span
                    style={{
                        position: "relative",
                        zIndex: 1,
                        fontFamily: "var(--font-geist-sans), system-ui, -apple-system, sans-serif",
                        fontSize: "12.5px",
                        fontWeight: 500,
                        letterSpacing: "-0.015em",
                        color: isHovered ? "#FFFFFF" : "#E4E6EB",
                        transition: "color 200ms ease-out",
                    }}
                >
                    {name}
                </span>
            </div>
        </Html>
    );
}
