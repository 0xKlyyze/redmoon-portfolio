/**
 * Files the first 3D frame waits for. Served immutable (netlify.toml), so a
 * changed file needs a new version in its name.
 *
 * `logo` is shared by the scene texture and the UI. Every <img> using it needs
 * crossOrigin="anonymous": three's TextureLoader asks that way, and a mismatch
 * makes the browser download it twice.
 */
export const SCENE_ASSETS = {
  env: "/scene/env.v1.hdr",
  logo: "/scene/logo.v1.webp",
} as const;
