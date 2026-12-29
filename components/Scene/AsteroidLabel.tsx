"use client";

import { useCallback } from "react";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { AsteroidTagView } from "@/components/ds";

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
            <AsteroidTagView
                name={name}
                logo={logo}
                isHovered={isHovered}
                isSelected={isSelected}
                onClick={(e) => {
                    if (isSelected) return;
                    e.stopPropagation();
                    onHoverEnd();
                    onSelect();
                }}
                onMouseEnter={isSelected ? undefined : onHoverStart}
                onMouseLeave={isSelected ? undefined : onHoverEnd}
            />
        </Html>
    );
}
