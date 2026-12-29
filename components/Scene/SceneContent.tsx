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
 * Horizon stage framing: lifts the focused asteroid cleanly into the upper
 * celestial band so the 3D specimen and lower Horizon Folio compose as one
 * widescreen architectural plate without overlapping.
 */
const HORIZON_CAMERA_FRAMING: CameraFramingConfig = {
    desktop: { u: 0.5, v: 0.27 },
    mobile: { u: 0.5, v: 0.21 },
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
            <CameraController framing={HORIZON_CAMERA_FRAMING} />

            {/* Post-Processing Layer (The "Lens") */}
            <Effects />
        </>
    );
}
