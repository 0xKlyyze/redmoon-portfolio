import * as THREE from "three";
import type { ViewportAnchor } from "./cameraFraming";

/** Horizontal (X) compression factor for vertical elliptical orbits on portrait mobile. */
export const PORTRAIT_ELLIPSE_SCALE_X = 0.56;

/** Depth (Z) elongation factor for vertical elliptical orbits on portrait mobile. */
export const PORTRAIT_ELLIPSE_SCALE_Z = 1.04;

/** Upward overview viewport anchor centering the elliptical map above the mobile Ephemeris Plate. */
export const PORTRAIT_OVERVIEW_ANCHOR: ViewportAnchor = { u: 0.5, v: 0.44 };

/** High-angle observatory pitch (degrees above the XZ ecliptic plane) for portrait mobile. */
export const PORTRAIT_CAMERA_PITCH_DEG = 58;

/** Floor for max orbit radius (matches the 5th asteroid orbit and DebrisBelt outer radius). */
export const DEFAULT_MAX_ORBIT_RADIUS = 16;

const PORTRAIT_HORIZONTAL_FILL = 0.88;
const PORTRAIT_BOTTOM_MAX_V = 0.845;
const PORTRAIT_MIN_FOV = 58;
const PORTRAIT_MAX_FOV = 64;
const PORTRAIT_MIN_DISTANCE = 30;
const PORTRAIT_MAX_DISTANCE = 42;

export interface PortraitOverviewCamera {
    distance: number;
    y: number;
    z: number;
    fov: number;
    pitchDeg: number;
}

/** True strictly on compact portrait viewports (`< 768px` and taller than wide). */
export function isPortraitMobileViewport(
    isMobile: boolean,
    width: number,
    height: number,
): boolean {
    return isMobile && height > 0 && width < height;
}

/**
 * Computes the high-angle observatory overview camera for portrait mobile so 100% of all
 * vertical elliptical orbits fit horizontally and fill ~65% of the vertical viewport cleanly
 * above the bottom Ephemeris Plate.
 */
export function computePortraitOverviewCamera(
    width: number,
    height: number,
    maxOrbitRadius = DEFAULT_MAX_ORBIT_RADIUS,
): PortraitOverviewCamera {
    const safeWidth = Math.max(width, 1);
    const safeHeight = Math.max(height, 1);
    const aspect = THREE.MathUtils.clamp(safeWidth / safeHeight, 0.35, 0.99);
    const effectiveRadius = Math.max(maxOrbitRadius, DEFAULT_MAX_ORBIT_RADIUS);

    const fov = THREE.MathUtils.clamp(
        PORTRAIT_MAX_FOV - (aspect - 0.45) * 26,
        PORTRAIT_MIN_FOV,
        PORTRAIT_MAX_FOV,
    );

    const pitchRad = THREE.MathUtils.degToRad(PORTRAIT_CAMERA_PITCH_DEG);
    const sinPitch = Math.sin(pitchRad);
    const cosPitch = Math.cos(pitchRad);

    const rx = effectiveRadius * PORTRAIT_ELLIPSE_SCALE_X;
    const rz = effectiveRadius * PORTRAIT_ELLIPSE_SCALE_Z;

    const tanHalfV = Math.tan(THREE.MathUtils.degToRad(fov) / 2);
    const tanHalfH = tanHalfV * aspect;
    const foreshorten = rz * cosPitch;

    // Exact perspective tangent distance so the elliptical X extent fits within PORTRAIT_HORIZONTAL_FILL
    const horizontalDist = Math.hypot(rx / (PORTRAIT_HORIZONTAL_FILL * tanHalfH), foreshorten);

    // Exact vertical bound so the near (+rz) arc stays above the bottom Ephemeris Plate
    const maxBottomNdc = (PORTRAIT_BOTTOM_MAX_V - PORTRAIT_OVERVIEW_ANCHOR.v) * 2;
    const verticalDist = foreshorten + (rz * sinPitch) / (maxBottomNdc * tanHalfV);

    const distance = THREE.MathUtils.clamp(
        Math.max(horizontalDist, verticalDist),
        PORTRAIT_MIN_DISTANCE,
        PORTRAIT_MAX_DISTANCE,
    );

    return {
        distance,
        y: distance * sinPitch,
        z: distance * cosPitch,
        fov,
        pitchDeg: PORTRAIT_CAMERA_PITCH_DEG,
    };
}
