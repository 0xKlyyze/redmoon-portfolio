/**
 * Shared 3D <-> 2D projective layout for the Infinite Tsukuyomi -> Soul-Body
 * Separation Seal handoff. Both `CameraController` (3D zenith camera) and
 * `TsukuyomiOverlay` (2D canvas + SVG seal) derive their exact screen center,
 * radius, and camera altitude from these constants so the 3D moon, rings, and
 * 8 radial spokes cross-fade into the 2D seal with zero position or scale jump.
 */

/** Base world radius of Redmoon (kept in pure TS here so UI bundles never pull in Three.js). */
export const MOON_BASE_RADIUS = 2.5;

/** Scale applied to Redmoon during zenith/seal alignment so its disc matches the seal's core. */
export const SEAL_MOON_SCALE = 1.14;
export const SEAL_MOON_RADIUS = MOON_BASE_RADIUS * SEAL_MOON_SCALE; // 2.85u

/** Concentric seal ring & spoke world radii on the XZ orbital plane. */
export const SEAL_INNER_RADIUS = 3.68;
export const SEAL_MID_RADIUS = 10.65;
export const SEAL_OUTER_RADIUS = 14.8;
export const SEAL_SPOKE_HORIZ = 22.5;
export const SEAL_SPOKE_VERT = 17.46;
export const SEAL_SPOKE_DIAG = 17.17;

/** Normalized ratios relative to SEAL_OUTER_RADIUS (shared identically by 3D shader and 2D canvas/SVG). */
export const SEAL_RATIO_MOON = SEAL_MOON_RADIUS / SEAL_OUTER_RADIUS;
export const SEAL_RATIO_INNER = SEAL_INNER_RADIUS / SEAL_OUTER_RADIUS;
export const SEAL_RATIO_MID = SEAL_MID_RADIUS / SEAL_OUTER_RADIUS;
export const SEAL_RATIO_HORIZ = SEAL_SPOKE_HORIZ / SEAL_OUTER_RADIUS;
export const SEAL_RATIO_VERT = SEAL_SPOKE_VERT / SEAL_OUTER_RADIUS;
export const SEAL_RATIO_DIAG = SEAL_SPOKE_DIAG / SEAL_OUTER_RADIUS;

export interface SealScreenLayout {
    /** Exact screen center X of the seal (CSS px). */
    cx: number;
    /** Exact screen center Y of the seal (CSS px). */
    cy: number;
    /** Normalized vertical viewport anchor v = cy / height (0..1 from top). */
    anchorV: number;
    /** Exact outer chakra ring radius in CSS px. */
    outerR: number;
    /** Camera zenith altitude (world units) that projects SEAL_OUTER_RADIUS to exact `outerR` px. */
    sealZenithHeight: number;
    /** Slightly closer centered zenith altitude for the Stage 2 reveal before settling into Stage 3. */
    revealZenithHeight: number;
    /** Top coordinate (px) where the poetic copy + Wake button block sits cleanly below the seal. */
    copyTop: number;
}

/** Matches CameraController's exact vertical FOV calculation (degrees). */
export function computeSceneFov(width: number, height: number, isMobile: boolean): number {
    const aspect = height > 0 ? width / height : 1;
    if (isMobile && aspect < 1) {
        const raw =
            (2 * Math.atan(Math.tan((50 * Math.PI) / 360) / Math.max(aspect, 0.58)) * 180) / Math.PI;
        return Math.min(Math.max(raw, 52), 66);
    }
    return 50;
}

/**
 * Computes the pixel-exact 2D seal geometry and the matching 3D zenith camera
 * altitude so the 3D orbital seal and 2D Soul-Body seal overlap 1:1.
 */
export function computeSealScreenLayout(
    width: number,
    height: number,
    isMobile: boolean,
): SealScreenLayout {
    const safeW = Math.max(width, 320);
    const safeH = Math.max(height, 420);

    const headerBand = isMobile ? 56 : safeH < 640 ? 44 : 56;
    const copyBand = isMobile ? 225 : safeH < 640 ? 168 : 196;
    const availH = Math.max(safeH - headerBand - copyBand, 180);

    // Ensure horizontal spokes (1.52 * outerR) and vertical spokes (1.18 * outerR) stay cleanly inside the frame
    const maxByWidth = (safeW * 0.47) / SEAL_RATIO_HORIZ;
    const maxByHeight = (availH * 0.48) / SEAL_RATIO_VERT;
    const outerR = Math.min(maxByWidth, maxByHeight, 220);

    const cx = safeW * 0.5;
    const cy = headerBand + availH * 0.5;
    const anchorV = cy / safeH;

    const fovDeg = computeSceneFov(safeW, safeH, isMobile);
    const tanHalfFov = Math.tan(((fovDeg * Math.PI) / 180) * 0.5);

    // Exact perspective projection inverse: screenR = (worldR / (H * tanHalfFov)) * (safeH / 2)
    const sealZenithHeight = (SEAL_OUTER_RADIUS * (safeH * 0.5)) / (outerR * tanHalfFov);

    // Stage 2 centered reveal altitude: fills ~74% of viewport height (or width on portrait phones) unclipped
    const revealOuterR = Math.min((safeW * 0.45) / SEAL_RATIO_HORIZ, (safeH * 0.42) / SEAL_RATIO_VERT);
    const revealZenithHeight = Math.min(
        (SEAL_OUTER_RADIUS * (safeH * 0.5)) / (Math.max(revealOuterR, 80) * tanHalfFov),
        sealZenithHeight,
    );

    const copyTop = Math.min(cy + outerR * SEAL_RATIO_VERT + 12, safeH - copyBand + 8);

    return {
        cx,
        cy,
        anchorV,
        outerR,
        sealZenithHeight,
        revealZenithHeight,
        copyTop,
    };
}
