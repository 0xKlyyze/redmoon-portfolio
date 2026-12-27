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

/**
 * Stills of the scene's opening view, shown by SceneCover until the live canvas
 * takes over. The camera's field of view is vertical, so a still scaled to the
 * viewport height lines up with the canvas at any width. `near` is the desktop
 * camera, `far` the one for touch devices and small screens (hooks/useIsMobile.ts).
 *
 * They hold the moon, rings and sky but no asteroids, which come from Firestore.
 * Regenerate after any change to the look: see scripts/perf/README.md.
 * null shows a plain dark cover instead.
 */
export const SCENE_POSTERS: { near: string; far: string; farTall: string } | null = {
  near: "/scene/poster-near.v1.avif",
  far: "/scene/poster-far.v1.avif",
  farTall: "/scene/poster-far-tall.v1.avif",
};

/** Viewports narrower than this get `farTall`, a crop that skips the unseen sides. */
export const POSTER_TALL_BELOW = 0.75;
