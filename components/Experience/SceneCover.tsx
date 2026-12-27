/**
 * A still of the opening view (lib/sceneAssets.ts) that sits over the canvas from first paint until the scene has drawn a frame, then
 * fades. It is plain HTML and CSS (app/globals.css) driven by attributes on
 * <html>, so it is up before any script loads and there is a single hand-over
 * instead of cover -> spinner -> empty canvas -> scene.
 */
export default function SceneCover() {
  return (
    <div id="experience-cover" aria-hidden="true">
      <div className="cover-poster" />
      <div className="cover-pulse" />
    </div>
  );
}
