"use client";

import { memo } from "react";
import SpaceEnvironment from "./Environment";
import Redmoon from "./Redmoon";
import OrbitalSystem from "./OrbitalSystem";
import DebrisBelt from "./DebrisBelt";
import CameraController, { type CameraFramingConfig } from "./CameraController";
import Controls from "./Controls";
import Effects from "./Effects";
import ShockwaveRing from "./ShockwaveRing";
import CometBurst from "./CometBurst";
import TsukuyomiSeal3D from "./TsukuyomiSeal3D";

/**
 * Floating right HUD camera framing: places the focused asteroid centered in
 * the open left stage (`u = 0.34, v = 0.50`) on desktop beside the floating
 * right folio, and cleanly in the upper sky (`u = 0.50, v = 0.27`) on mobile
 * directly above the floating Standard sheet.
 */
const FLOATING_RIGHT_CAMERA_FRAMING: CameraFramingConfig = {
    desktop: { u: 0.34, v: 0.5 },
    mobile: { u: 0.5, v: 0.27 },
};

function SceneContent() {
    return (
        <>
            {/* Lighting & Background */}
            <SpaceEnvironment />

            {/* Interactive Animation Effects */}
            <ShockwaveRing />
            <CometBurst />
            <TsukuyomiSeal3D />

            {/* Physical Objects */}
            <Redmoon />
            <OrbitalSystem />
            <DebrisBelt />

            {/* Logic & Controls */}
            <Controls />
            <CameraController framing={FLOATING_RIGHT_CAMERA_FRAMING} />

            {/* Post-Processing Layer (The "Lens") */}
            <Effects />
        </>
    );
}

export default memo(SceneContent);
