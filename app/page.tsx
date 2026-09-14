import type { Metadata } from "next";
import JsonLd from "@/components/Seo/JsonLd";
import SemanticLanding from "@/components/Landing/SemanticLanding";
import ExperienceLayer from "@/components/Experience/ExperienceLayer";
import { homeGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata("/");

/**
 * Runs before first paint. Decides whether the 3D layer will mount and, if
 * so, shows the opaque cover so the text page never flashes underneath.
 * Must match resolveMode() in components/Experience/ExperienceLayer.tsx.
 */
const PRE_PAINT_SCRIPT = `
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
    if (gl) { document.documentElement.dataset.experience = "3d"; }
  } catch (e) {}
})();
`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_SCRIPT }} />
      <JsonLd graph={homeGraph()} />
      <SemanticLanding />
      <div id="experience-cover" aria-hidden="true" />
      <ExperienceLayer />
    </>
  );
}
