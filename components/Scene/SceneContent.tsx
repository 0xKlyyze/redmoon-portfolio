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

/** Matches our floating right-side dossier (468px + 20px inset) and compact bottom dock. */
const HUD_CAMERA_FRAMING: CameraFramingConfig = {
    desktop: { u: 0.35, v: 0.47 },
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
            <CameraController framing={HUD_CAMERA_FRAMING} />

            {/* Post-Processing Layer (The "Lens") */}
            <Effects />
        </>
    );
}
