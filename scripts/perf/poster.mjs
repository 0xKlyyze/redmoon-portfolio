/**
 * Photographs the scene's opening view into public/scene/poster-*.avif.
 *   node scripts/perf/poster.mjs <build-dir> [version]
 * Time runs 1000x slower in the page, so the still is the scene at t = 0 however
 * slowly this machine renders.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? "playwright-core");
const sharp = require("sharp");
const [dir, version = "v1"] = process.argv.slice(2);
const H = 900;
const SHOTS = [
  { name: "near", width: 2160, touch: false },
  { name: "far", width: 1800, touch: true },
];
const proc = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "4730"], { cwd: path.resolve(dir), stdio: "ignore" });
for (let n = 0; n < 100 && !(await fetch("http://127.0.0.1:4730/robots.txt").then((r) => r.ok, () => false)); n++) await new Promise((r) => setTimeout(r, 200));
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const save = async (image, name) => {
  const buf = await image.avif({ quality: 50, effort: 7, chromaSubsampling: "4:4:4" }).toBuffer();
  writeFileSync(`public/scene/poster-${name}.${version}.avif`, buf);
  console.log(name, `${(buf.length / 1024).toFixed(1)} KB`);
};
try {
  for (const shot of SHOTS) {
    const ctx = await browser.newContext({ viewport: { width: shot.width, height: H }, hasTouch: shot.touch, isMobile: shot.touch });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      const now = performance.now.bind(performance);
      performance.now = () => now() / 1000;
      localStorage.setItem("redmoon-onboarding-complete", "true");
    });
    await page.goto("http://127.0.0.1:4730/?view=3d&poster");
    await page.waitForFunction(() => document.documentElement.dataset.scene === "ready", null, { timeout: 240000 });
    await page.addStyleTag({ content: "#experience-cover, .ui-layer { display: none !important }" });
    await page.waitForTimeout(8000);
    const png = await page.screenshot({ timeout: 240000 });
    const { channels } = await sharp(png).stats();
    if (channels[0].max < 60) throw new Error(`${shot.name}: the canvas came out black, not saving it`);
    await save(sharp(png), shot.name);
    if (shot.name === "far") await save(sharp(png).extract({ left: Math.round((shot.width - H * 0.75) / 2), top: 0, width: Math.round(H * 0.75), height: H }), "far-tall");
    writeFileSync(path.join(".perf", `poster-${shot.name}.png`), png);
    await ctx.close();
  }
} finally { await browser.close(); proc.kill(); }
process.exit(0);
