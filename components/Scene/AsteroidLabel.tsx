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
                    cursor: isSelected ? "default" : "pointer",
                    pointerEvents: isSelected ? "none" : "auto",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "6px 12px",
                    background: `linear-gradient(135deg, 
                        rgba(10, 10, 15, 0.85) 0%, 
                        rgba(20, 20, 30, 0.75) 100%)`,
                    borderRadius: "8px",
                    border: `1px solid ${color}40`,
                    boxShadow: `
                        0 0 20px ${color}30,
                        0 4px 12px rgba(0, 0, 0, 0.4),
                        inset 0 1px 0 rgba(255, 255, 255, 0.05)
                    `,
                    backdropFilter: "blur(8px)",
                    transformOrigin: "bottom center",
                    transform: isSelected ? "scale(0.92)" : isHovered ? "scale(1.1)" : "scale(1)",
                    opacity: isSelected ? 0 : isHovered ? 0.95 : 0.8,
                    transition: "all 0.3s ease-out",
                    whiteSpace: "nowrap",
                }}
            >
                {/* Logo */}
                <div
                    style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "4px",
                        background: `${color}20`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: `0 0 8px ${color}40`,
                    }}
                >
                    <img
                        src={logo}
                        alt={name}
                        style={{
                            width: "18px",
                            height: "18px",
                            filter: `drop-shadow(0 0 4px ${color})`,
                        }}
                    />
                </div>

                {/* App Name */}
                <span
                    style={{
                        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
                        fontSize: "13px",
                        fontWeight: 600,
                        letterSpacing: "0.5px",
                        color: "#ffffff",
                        textShadow: `0 0 10px ${color}80`,
                    }}
                >
                    {name}
                </span>
            </div>
        </Html>
    );
}
