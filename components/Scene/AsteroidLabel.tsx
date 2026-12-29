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

/** Clickable specimen plate anchored snugly just above the asteroid's ring. */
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
                    cursor: isSelected ? "default" : "pointer",
                    pointerEvents: isSelected ? "none" : "auto",
                    position: "relative",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "6px 11px 6px 10px",
                    backgroundColor: isHovered ? "rgba(20, 20, 24, 0.96)" : "rgba(11, 11, 14, 0.90)",
                    borderRadius: "2px",
                    border: isHovered
                        ? "1px solid rgba(245, 242, 235, 0.36)"
                        : "1px solid rgba(245, 242, 235, 0.14)",
                    borderLeft: `2px solid ${color}`,
                    boxShadow: "0 10px 26px -10px rgba(0, 0, 0, 0.85)",
                    transformOrigin: "bottom center",
                    transform: isSelected
                        ? "translateY(4px) scale(0.94)"
                        : isHovered
                            ? "translateY(-2px) scale(1.03)"
                            : "translateY(0) scale(1)",
                    opacity: isSelected ? 0 : isHovered ? 1 : 0.88,
                    transition:
                        "opacity 240ms cubic-bezier(0.22, 1, 0.36, 1), transform 240ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, background-color 220ms ease",
                    whiteSpace: "nowrap",
                }}
            >
                {/* Bare product mark — zero tinted tile, zero drop shadow */}
                <img
                    src={logo}
                    alt={name}
                    style={{
                        width: "16px",
                        height: "16px",
                        objectFit: "contain",
                        flexShrink: 0,
                        display: "block",
                    }}
                />

                {/* Specimen name */}
                <span
                    style={{
                        fontFamily: "var(--font-display), system-ui, sans-serif",
                        fontSize: "12.5px",
                        fontWeight: 600,
                        letterSpacing: "-0.01em",
                        color: "#F5F2EB",
                        lineHeight: 1,
                    }}
                >
                    {name}
                </span>

                {/* Subtle directional register arrow */}
                <svg
                    width="10"
                    height="10"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    style={{
                        color: isHovered ? "#F5F2EB" : "rgba(245, 242, 235, 0.42)",
                        transform: isHovered ? "translate(1px, -1px)" : "translate(0, 0)",
                        transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), color 220ms ease",
                        flexShrink: 0,
                    }}
                >
                    <path
                        d="M4.25 11.75 11.75 4.25M5.5 4.25h6.25v6.25"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="square"
                    />
                </svg>

                {/* Crisp plumb stem anchoring down toward the orbital ring */}
                <span
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        left: "50%",
                        bottom: "-5px",
                        width: "1px",
                        height: "4px",
                        marginLeft: "-0.5px",
                        backgroundColor: isHovered ? color : "rgba(245, 242, 235, 0.28)",
                        transition: "background-color 220ms ease",
                    }}
                />
            </div>
        </Html>
    );
}
