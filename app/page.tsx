import type { Metadata } from "next";
import JsonLd from "@/components/Seo/JsonLd";
import SemanticLanding from "@/components/Landing/SemanticLanding";
import ExperienceLayer from "@/components/Experience/ExperienceLayer";
import SceneCover from "@/components/Experience/SceneCover";
import { homeGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { loadProjects } from "@/lib/projects";
import { loadCompanyInfo } from "@/lib/company";
import { POSTER_TALL_BELOW, SCENE_ASSETS, SCENE_POSTERS } from "@/lib/sceneAssets";
import { sceneChunkUrls } from "@/lib/sceneChunks";

export const metadata: Metadata = pageMetadata("/");

// Projects and company info are part of the page, so the scene and About modal never wait for an API call.
// Admin writes refresh them at once (revalidatePath in app/api/projects and app/api/settings/company).
export const revalidate = 300;

/**
 * Runs before first paint. Decides whether the 3D layer will mount and, if
 * so, shows the opaque cover so the text page never flashes underneath.
 * Must match resolveMode() in components/Experience/ExperienceLayer.tsx.
 *
 * It also starts every download the scene needs. Waiting for React to discover
 * them costs one round trip for the JS and another for the textures. Only
 * visitors who will see the scene pay for them.
 */
const prePaintScript = (chunks: string[]) => `
(function(){
  try {
    var p = new URLSearchParams(location.search).get("view");
    var key = "redmoon-view-mode";
    if (p === "text") { localStorage.setItem(key, "text"); return; }
    if (p === "3d") { localStorage.removeItem(key); }
    else if (localStorage.getItem(key) === "text") { return; }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }
    var c = document.createElement("canvas");
    var gl = window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"));
    if (!gl) { return; }
    var lose = gl.getExtension("WEBGL_lose_context"); if (lose) { lose.loseContext(); }
    document.documentElement.dataset.experience = "3d";
    // If the app never boots (blocked or failed JS), do not leave the cover over the page.
    setTimeout(function () {
      if (!document.body.classList.contains("experience-active")) { delete document.documentElement.dataset.experience; }
    }, 20000);
    var preload = function (href, as, cors, urgent) {
      var l = document.createElement("link");
      l.rel = "preload"; l.as = as; l.href = href;
      if (urgent) { l.fetchPriority = "high"; }
      if (cors) { l.crossOrigin = "anonymous"; }
      document.head.appendChild(l);
    };
    var posters = ${JSON.stringify(SCENE_POSTERS)};
    if (posters) {
    var far = "ontouchstart" in window || navigator.maxTouchPoints > 0 || innerWidth < 768;
    var poster = !far ? posters.near : innerWidth / innerHeight < ${POSTER_TALL_BELOW} ? posters.farTall : posters.far;
    document.documentElement.style.setProperty("--scene-poster", "url(" + poster + ")");
    preload(poster, "image", false, true);
    }
    ${JSON.stringify(chunks)}.forEach(function (u) { preload(u, "script"); });
    preload("${SCENE_ASSETS.logo}", "image", true);
  } catch (e) {}
})();
`;

export default async function Home() {
  const [{ projects, source }, { company, source: companySource }] = await Promise.all([
    loadProjects(),
    loadCompanyInfo(),
  ]);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: prePaintScript(sceneChunkUrls()) }} />
      <JsonLd graph={homeGraph()} />
      <SemanticLanding />
      <SceneCover />
      <ExperienceLayer projects={projects} source={source} company={company} companySource={companySource} />
    </>
  );
}
