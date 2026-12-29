"use client";

import SpaceEnvironment from "./Environment";
import Redmoon from "./Redmoon";
import OrbitalSystem from "./OrbitalSystem";
import DebrisBelt from "./DebrisBelt";
import CameraController, { type CameraFramingConfig } from "./CameraController";
import Controls from "./Controls";
import Effects from "./Effects";
import ShockwaveRing from "./ShockwaveRing";
import CometBurst from "./CometBurst";

/**
 * Custom Horizon Observatory camera framing:
 * Positions the focused asteroid center-stage in the upper cosmos above our
 * floating Horizon Monograph Deck (desktop) and mobile sheet.
 */
export const OBSERVATORY_CAMERA_FRAMING: CameraFramingConfig = {
    desktop: { u: 0.5, v: 0.29 },
    mobile: { u: 0.5, v: 0.24 },
};

export default function SceneContent() {
    return (
        <>
            {/* Lighting & Background */}
            <SpaceEnvironment />

            {/* Interactive Animation Effects */}
            <ShockwaveRing />
            <CometBurst />

            {/* Physical Objects */}
            <Redmoon />
            <OrbitalSystem />
            <DebrisBelt />

            {/* Logic & Controls */}
            <Controls />
            <CameraController framing={OBSERVATORY_CAMERA_FRAMING} />

            {/* Post-Processing Layer (The "Lens") */}
            <Effects />
        </>
    );
}
