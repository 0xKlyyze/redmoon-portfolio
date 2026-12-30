import * as THREE from "three";

export interface ViewportAnchor {
    /** Normalized horizontal screen coordinate (0 = left edge, 0.5 = center, 1 = right edge). */
    u: number;
    /** Normalized vertical screen coordinate (0 = top edge, 0.5 = center, 1 = bottom edge). */
    v: number;
}

export interface CameraFramingConfig {
    desktop: ViewportAnchor;
    mobile: ViewportAnchor;
}

export const CENTER_VIEWPORT_ANCHOR: ViewportAnchor = { u: 0.5, v: 0.5 };

/**
 * Raises Redmoon cleanly into the open sky above the bottom Ephemeris Plate
 * during mobile portrait overview without tilting or distorting the flat orbits.
 */
export const MOBILE_PORTRAIT_OVERVIEW_ANCHOR: ViewportAnchor = { u: 0.5, v: 0.44 };

export interface OverviewCameraPreset {
    position: [number, number, number];
    fov: number;
}

export const DEFAULT_CAMERA_FRAMING: CameraFramingConfig = {
    /** Leaves the right-hand HUD panel unobstructed while keeping the asteroid prominently framed. */
    desktop: { u: 0.34, v: 0.5 },
    /** Frames the asteroid in the upper viewport band above mobile sheets. */
    mobile: { u: 0.5, v: 0.28 },
};

const TWO_PI = Math.PI * 2;
const VIEW_OFFSET_EPSILON = 1e-4;
const ANTIPODAL_LOCK_THRESHOLD = Math.PI * 0.85;

/**
 * Computes the overview camera position and vertical FOV for the current viewport.
 * - Desktop (`!isMobile`): unchanged `[0, 5, 20]` at `50°` FOV.
 * - Mobile portrait (`isMobile && aspect < 1`): Hero-First close framing
 *   (`D ≈ 24.0–24.8`, pitch `~29.8°–30.4°`, FOV `56°–59.5°`) around `[0, 12.2, 21.0]`.
 * - Mobile landscape (`isMobile && aspect >= 1`): `[0, 5, 20]` at `50°` FOV.
 */
export function getOverviewCameraPreset(
    isMobile: boolean,
    aspect: number,
): OverviewCameraPreset {
    if (!isMobile || aspect >= 1) {
        return { position: [0, 5, 20], fov: 50 };
    }

    const narrowness = THREE.MathUtils.clamp((0.65 - aspect) / (0.65 - 0.44), 0, 1);
    const distance = THREE.MathUtils.lerp(24.0, 24.8, narrowness);
    const pitchRad = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(29.8, 30.4, narrowness));
    const y = distance * Math.sin(pitchRad);
    const z = distance * Math.cos(pitchRad);
    const fov = THREE.MathUtils.lerp(56, 59.5, narrowness);

    return {
        position: [0, y, z],
        fov,
    };
}

/** Resolves the overview viewport anchor (upward sky anchor on mobile portrait; centered on desktop). */
export function getOverviewViewportAnchor(
    isMobile: boolean,
    aspect: number,
): ViewportAnchor {
    return isMobile && aspect < 1 ? MOBILE_PORTRAIT_OVERVIEW_ANCHOR : CENTER_VIEWPORT_ANCHOR;
}

/** Resolves the target focused viewport anchor for the current device class. */
export function getFocusViewportAnchor(
    isMobile: boolean,
    framing?: Partial<CameraFramingConfig>,
): ViewportAnchor {
    if (isMobile) {
        return framing?.mobile ?? DEFAULT_CAMERA_FRAMING.mobile;
    }
    return framing?.desktop ?? DEFAULT_CAMERA_FRAMING.desktop;
}

export function isPerspectiveCamera(camera: THREE.Camera): camera is THREE.PerspectiveCamera {
    return (camera as THREE.PerspectiveCamera).isPerspectiveCamera === true;
}

/**
 * Applies a frustum view offset so the camera's look target projects to normalized screen
 * coordinates `(anchor.u, anchor.v)` (0..1 from top-left) while keeping `controls.target`
 * centered on the subject. Clears the view offset automatically once centered.
 *
 * Returns `true` while a non-zero view offset is active.
 */
export function applyCameraViewAnchor(
    camera: THREE.Camera,
    width: number,
    height: number,
    anchor: ViewportAnchor,
): boolean {
    if (!isPerspectiveCamera(camera) || width <= 0 || height <= 0) {
        return false;
    }

    const du = 0.5 - anchor.u;
    const dv = 0.5 - anchor.v;

    if (Math.abs(du) < VIEW_OFFSET_EPSILON && Math.abs(dv) < VIEW_OFFSET_EPSILON) {
        if (camera.view?.enabled) {
            camera.clearViewOffset();
        }
        return false;
    }

    camera.setViewOffset(width, height, du * width, dv * height, width, height);
    return true;
}

/** Clears any active frustum view offset on a perspective camera. */
export function clearCameraViewAnchor(camera: THREE.Camera): void {
    if (isPerspectiveCamera(camera) && camera.view?.enabled) {
        camera.clearViewOffset();
    }
}

/** Shortest signed angular delta from `from` to `to`, mapped into `(-PI, PI]`. */
export function shortestAngleDelta(from: number, to: number): number {
    let delta = (to - from + Math.PI) % TWO_PI;
    if (delta < 0) delta += TWO_PI;
    delta -= Math.PI;
    return delta <= -Math.PI ? Math.PI : delta;
}

/**
 * Computes an azimuth sweep delta that stays continuous across the antipodal boundary (~PI)
 * by honoring `preferredSign` when the target sits nearly opposite the starting angle.
 */
export function resolveAzimuthDelta(
    from: number,
    to: number,
    preferredSign: 1 | -1 | 0,
): number {
    let delta = shortestAngleDelta(from, to);
    if (preferredSign !== 0 && Math.abs(delta) > ANTIPODAL_LOCK_THRESHOLD) {
        if (preferredSign > 0 && delta < 0) {
            delta += TWO_PI;
        } else if (preferredSign < 0 && delta > 0) {
            delta -= TWO_PI;
        }
    }
    return delta;
}

/**
 * Computes the desired focused camera position outside an asteroid along its radial vector from
 * Redmoon, elevated slightly above the ecliptic plane so Redmoon and orbital trails compose
 * cleanly in the background.
 */
export function computeFocusCameraPosition(
    asteroidPos: THREE.Vector3,
    zoomDistance: number,
    elevationAngle: number,
    out: THREE.Vector3,
): THREE.Vector3 {
    const radialLenSq = asteroidPos.x * asteroidPos.x + asteroidPos.z * asteroidPos.z;
    const radialX = radialLenSq > 1e-6 ? asteroidPos.x / Math.sqrt(radialLenSq) : 0;
    const radialZ = radialLenSq > 1e-6 ? asteroidPos.z / Math.sqrt(radialLenSq) : 1;

    const horizontalOffset = zoomDistance * Math.cos(elevationAngle);
    const verticalOffset = zoomDistance * Math.sin(elevationAngle);

    return out.set(
        asteroidPos.x + radialX * horizontalOffset,
        asteroidPos.y + verticalOffset,
        asteroidPos.z + radialZ * horizontalOffset,
    );
}

/**
 * Interpolates a camera position smoothly in spherical coordinates around the origin so orbital
 * sweeps stay above the ecliptic plane (never flipping over the poles) and keep clear of Redmoon.
 */
export function interpolateOrbitalPosition(
    startSpherical: THREE.Spherical,
    endSpherical: THREE.Spherical,
    sweepSign: 1 | -1 | 0,
    ease: number,
    out: THREE.Vector3,
    minPolarAngle: number,
    maxPolarAngle: number,
    safeOrbitRadius: number,
): THREE.Vector3 {
    const deltaTheta = resolveAzimuthDelta(startSpherical.theta, endSpherical.theta, sweepSign);
    const theta = startSpherical.theta + deltaTheta * ease;
    const phi = THREE.MathUtils.clamp(
        THREE.MathUtils.lerp(startSpherical.phi, endSpherical.phi, ease),
        minPolarAngle,
        maxPolarAngle,
    );
    let radius = THREE.MathUtils.lerp(startSpherical.radius, endSpherical.radius, ease);
    if (Math.abs(deltaTheta) > Math.PI * 0.4 && radius < safeOrbitRadius) {
        radius = Math.max(
            radius,
            THREE.MathUtils.lerp(radius, safeOrbitRadius, Math.sin(Math.PI * ease)),
        );
    }
    return out.setFromSphericalCoords(radius, phi, theta);
}

/**
 * C1-smooth transition curve with prompt initial response and cushioned arrival so the camera
 * begins zooming immediately on selection and settles without snapping.
 */
export function easeCameraTransition(t: number): number {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    if (clamped === 0 || clamped === 1) return clamped;
    const skewed = Math.pow(clamped, 0.72);
    return skewed < 0.5
        ? 4 * skewed * skewed * skewed
        : 1 - Math.pow(-2 * skewed + 2, 3) / 2;
}
