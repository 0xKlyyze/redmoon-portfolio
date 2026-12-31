"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { damp } from "maath/easing";
import { useAppStore } from "@/store/useAppStore";
import { useIsMobile } from "@/hooks/useIsMobile";

const BLOOM_REST = 0.32;
const BLOOM_PULSE = 1.1;

/** Last step, after tone mapping: lens fringe, vignette, film grain and dithering. */
const FinishShader = {
    name: "FinishShader",
    uniforms: {
        tDiffuse: { value: null },
        uTime: { value: 0 },
        uFringe: { value: 0 },
        uVignette: { value: 0.42 },
        uGrain: { value: 0.022 },
    },
    vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,
    fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform float uTime;
        uniform float uFringe;
        uniform float uVignette;
        uniform float uGrain;
        varying vec2 vUv;

        // Dave Hoskins' hash without sine: stable across GPUs
        vec3 hash(vec3 p) {
            p = fract(p * vec3(0.1031, 0.1030, 0.0973));
            p += dot(p, p.yxz + 33.33);
            return fract((p.xxy + p.yxx) * p.zyx);
        }

        void main() {
            vec2 fromCenter = vUv - 0.5;
            vec3 color = texture2D(tDiffuse, vUv).rgb;
            if (uFringe > 0.0001) {
                color.r = texture2D(tDiffuse, vUv + fromCenter * uFringe).r;
                color.b = texture2D(tDiffuse, vUv - fromCenter * uFringe).b;
            }

            color *= 1.0 - uVignette * smoothstep(0.28, 0.85, length(fromCenter) * 1.2);

            // Triangular noise. Grain eases off in the highlights; the last term is
            // one 8-bit step per channel, which breaks up banding in the dark gradients.
            float frame = fract(uTime) * 64.0;
            vec3 noise = hash(vec3(gl_FragCoord.xy, frame)) + hash(vec3(gl_FragCoord.yx + 71.7, frame + 13.0)) - 1.0;
            float luma = dot(color, vec3(0.299, 0.587, 0.114));
            color += noise.x * uGrain * mix(0.55, 0.25, luma);
            color += noise / 255.0;

            gl_FragColor = vec4(color, 1.0);
        }
    `,
};

function createPipeline(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, isMobile: boolean) {
    // Half float keeps values above 1, which is how the bloom tells emitters from lit surfaces.
    // Drop MSAA on mobile to cut half-float resolve bandwidth cleanly.
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: isMobile ? 0 : 4 });
    const composer = new EffectComposer(gl, target);

    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), BLOOM_REST, 0.65, 1);
    // The stock filter thresholds on Rec. 709 luminance, where pure red counts for
    // only 21%, so a crimson glow would never pass. Use the brightest channel.
    const highPass = bloom.materialHighPassFilter;
    highPass.fragmentShader = highPass.fragmentShader.replace(
        "luminance( texel.xyz )",
        "max( texel.r, max( texel.g, texel.b ) )",
    );
    highPass.uniforms.smoothWidth.value = 0.6;

    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    // Skip per-pixel hash grain / fringe finish shader on mobile GPUs
    const finish = isMobile ? null : new ShaderPass(FinishShader);
    if (finish) {
        composer.addPass(finish);
    }

    return { composer, bloom, finish };
}

export default function Effects() {
    const gl = useThree((state) => state.gl);
    const scene = useThree((state) => state.scene);
    const camera = useThree((state) => state.camera);
    const size = useThree((state) => state.size);
    const dpr = useThree((state) => state.viewport.dpr);
    const isMobile = useIsMobile();
    const shake = useRef(0);

    const pipeline = useMemo(() => createPipeline(gl, scene, camera, isMobile), [gl, scene, camera, isMobile]);

    useEffect(
        () => () => {
            pipeline.composer.passes.forEach((pass) => pass.dispose());
            pipeline.composer.dispose();
        },
        [pipeline],
    );

    useLayoutEffect(() => {
        const { composer, bloom } = pipeline;
        composer.setPixelRatio(dpr);
        composer.setSize(size.width, size.height);
        // The glow is soft anyway: phones blur it at half the usual resolution
        if (isMobile) bloom.setSize((size.width * dpr) / 2, (size.height * dpr) / 2);
    }, [pipeline, size, dpr, isMobile]);

    // Priority 1 hands rendering over from React Three Fiber to the composer.
    useFrame((state, delta) => {
        const { composer, bloom, finish } = pipeline;
        const dt = Math.min(delta, 0.05);
        const appState = useAppStore.getState();
        const sincePulse = Date.now() - appState.lastInteractionTime;
        const tsukPhase = appState.tsukuyomiPhase;

        const targetBloom =
            tsukPhase === "awakening" || tsukPhase === "diving"
                ? 0.44
                : tsukPhase === "aligning"
                  ? 0.54
                  : tsukPhase === "monologue" || tsukPhase === "seal"
                    ? 0.38
                    : sincePulse < 800
                      ? BLOOM_PULSE
                      : BLOOM_REST;
        damp(bloom, "strength", targetBloom, 0.18, dt);

        if (finish) {
            const targetFringe =
                tsukPhase === "awakening" || tsukPhase === "diving"
                    ? 0.005
                    : tsukPhase === "aligning"
                      ? 0.0035
                      : sincePulse < 800
                        ? 0.02 * (1 - sincePulse / 800)
                        : 0;
            damp(finish.uniforms.uFringe, "value", targetFringe, 0.12, dt);

            damp(shake, "current", sincePulse < 200 ? 0.015 : 0, 0.1, dt);
            if (shake.current > 0.001) {
                state.camera.position.x += (Math.random() - 0.5) * shake.current;
                state.camera.position.y += (Math.random() - 0.5) * shake.current;
            }
            finish.uniforms.uTime.value = state.clock.elapsedTime;
        }
        composer.render(dt);
    }, 1);

    return null;
}
