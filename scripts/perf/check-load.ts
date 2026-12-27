/**
 * Post-build guard for the scene's load path. Everything here fails silently in
 * the browser (the scene just gets slower), so it fails the build instead.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { brotliCompressSync } from "node:zlib";
import { SCENE_ASSETS, SCENE_POSTERS } from "../../lib/sceneAssets";

const failures: string[] = [];
const kb = (bytes: number) => bytes / 1024;
const html = readFileSync(path.join(".next", "server", "app", "index.html"), "utf8");
const brotliKb = (url: string) => kb(brotliCompressSync(readFileSync(path.join(".next", url.replace("/_next/", "")))).length);

// 1. The pre-paint script knows the scene's chunks (lib/sceneChunks.ts reads a Next internal)
const hinted = JSON.parse(html.match(/(\[(?:"\/_next\/static\/chunks\/[^"]+",?)+\])\.forEach/)?.[1] ?? "[]") as string[];
if (!hinted.length) failures.push("the home page does not preload the scene's JS chunks (lib/sceneChunks.ts)");

// 2. JavaScript needed before the first frame
const initial = [...new Set([...html.matchAll(/<script src="(\/_next\/[^"]+\.js)"/g)].map((m) => m[1]))];
const js = [...initial, ...hinted].filter((url) => !url.includes("polyfills")).reduce((sum, url) => sum + brotliKb(url), 0);
if (js > 500) failures.push(`${js.toFixed(0)} KB of JS before the first frame (budget 500)`);

// 3. Files the first frame waits for
for (const [name, budget] of [...Object.values(SCENE_ASSETS).map((f) => [f, 100] as const), ...Object.values(SCENE_POSTERS ?? {}).map((f) => [f, 40] as const)]) {
  const file = path.join("public", name);
  if (!existsSync(file)) failures.push(`${file} is missing`);
  else if (kb(statSync(file).size) > budget) failures.push(`${file} is ${kb(statSync(file).size).toFixed(0)} KB (budget ${budget})`);
}

if (failures.length) {
  console.error(`Scene load check failed:\n${failures.map((f) => `  - ${f}`).join("\n")}`);
  process.exit(1);
}
console.log(`Scene load check passed: ${js.toFixed(0)} KB of JS before the first frame, ${hinted.length} chunks preloaded.`);
