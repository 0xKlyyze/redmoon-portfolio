"use client";

import { memo, useEffect } from "react";
import { useThree } from "@react-three/fiber";
import type { Camera, Object3D } from "three";
import { useAppStore } from "@/store/useAppStore";

const POLL_MS = 16;
const GIVE_UP_MS = 12000;

/**
 * Compiles every shader without freezing the page, then lets the scene go live.
 *
 * three links programs lazily and waits for the driver on first use, so the
 * first frame of a shader-heavy scene locks the main thread for all of them, one
 * after the other. Here the first frame is a dry run: each gl.render() becomes
 * gl.compile(), which queues the program and returns. The driver then works in
 * parallel (KHR_parallel_shader_compile) while we poll.
 *
 * Going through a real frame, rather than gl.compileAsync(scene), matters: the
 * composer's own passes are covered whichever library they come from, and each
 * program is built for the render target it will draw into. Compiled for the
 * wrong target, three would throw it away and link again.
 *
 * Mount it last inside the scene's Suspense, with <Canvas frameloop="never">
 * until onCompiled.
 */
function Warmup({ onCompiled }: { onCompiled: () => void }) {
    const get = useThree((state) => state.get);
    const setSceneReady = useAppStore((state) => state.setSceneReady);

    useEffect(() => {
        const { gl, advance } = get();
        let cancelled = false;
        let timer: ReturnType<typeof setTimeout>;
        let raf = 0;

        // Reading back the info logs is a blocking round trip per program.
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";

        const render = gl.render;
        let compiling = false;
        gl.render = (scene: Object3D, camera: Camera) => {
            // compile() may itself render, e.g. to prefilter the environment map
            if (compiling) return render.call(gl, scene, camera);
            compiling = true;
            try {
                gl.compile(scene, camera);
            } finally {
                compiling = false;
            }
        };
        try {
            advance(0.001);
        } catch (error) {
            console.warn("[Warmup] skipped:", error);
        } finally {
            gl.render = render;
        }

        const reveal = () => {
            onCompiled();
            // Uncover on the third frame: by then the first one is really on screen.
            let frames = 0;
            const tick = () => {
                if (cancelled) return;
                if (++frames < 3) raf = requestAnimationFrame(tick);
                else {
                    performance.mark("redmoon:scene-visible");
                    setSceneReady(true);
                }
            };
            raf = requestAnimationFrame(tick);
        };

        // isReady() and getUniforms() are missing from three's types
        const pending = [...(gl.info.programs ?? [])] as unknown as { isReady(): boolean; getUniforms(): unknown }[];
        const started = performance.now();
        const step = () => {
            if (cancelled) return;
            const next = pending.findIndex((program) => program.isReady());
            if (next >= 0) {
                // The first uniform lookup is what blocks when the driver lacks the
                // extension. One program per task keeps the page responsive even then.
                pending.splice(next, 1)[0].getUniforms();
            }
            if (!pending.length || performance.now() - started > GIVE_UP_MS) reveal();
            else timer = setTimeout(step, next >= 0 ? 0 : POLL_MS);
        };
        step();

        return () => {
            cancelled = true;
            clearTimeout(timer);
            cancelAnimationFrame(raf);
            setSceneReady(false);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- once per canvas
    }, []);

    return null;
}

export default memo(Warmup);
