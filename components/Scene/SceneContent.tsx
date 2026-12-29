"use client";

import SpaceEnvironment from "./Environment";
import Redmoon from "./Redmoon";
import OrbitalSystem from "./OrbitalSystem";
import DebrisBelt from "./DebrisBelt";
import CameraController from "./CameraController";
import Controls from "./Controls";
import Effects from "./Effects";
import ShockwaveRing from "./ShockwaveRing";
import CometBurst from "./CometBurst";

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
            <CameraController
                framing={{
                    desktop: { u: 0.28, v: 0.46 },
                    mobile: { u: 0.5, v: 0.24 },
                }}
            />

            {/* Post-Processing Layer (The "Lens") */}
            <Effects />
        </>
    );
}
