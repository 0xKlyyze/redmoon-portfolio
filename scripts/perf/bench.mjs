/**
 * Load benchmark for the 3D scene.
 *
 *   node scripts/perf/bench.mjs <build-dir>[,<build-dir>...] [--runs 5] [--profile desktop,mobile,slow]
 *        [--visitor returning,first] [--json out.json] [--film dir] [--url https://...]
 *
 * <build-dir> is a snapshot made by scripts/perf/snapshot.sh. Needs playwright-core:
 * set PLAYWRIGHT_CORE to its directory if it is not installed here.
 *
 * Runs are interleaved across builds so machine noise hits every variant equally.
 * This box has no GPU. Rasterizing on SwiftShader would eat the CPU the page needs and
 * drown the signal, so draw calls are skipped unless --raster or --film is given: the
 * page still compiles every shader and submits every frame. Read SCENE as "first full
 * frame handed to the GPU". Shader compile times differ on real drivers.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { startEdge } from "./edge.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE ?? "playwright-core");
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1]; };
const RUNS = Number(opt("runs", 5));
const FILM = opt("film");
const RASTER = args.includes("--raster");
const PROFILES = {
  desktop: { rtt: 30, mbps: 50, cpu: 1, viewport: { width: 800, height: 450 } },
  mobile: { rtt: 100, mbps: 9, cpu: 4, viewport: { width: 390, height: 780 }, touch: true },
  slow: { rtt: 150, mbps: 1.6, cpu: 4, viewport: { width: 390, height: 780 }, touch: true },
};
const profiles = opt("profile", "desktop,mobile").split(",");
const visitors = opt("visitor", "returning").split(",");
const probe = readFileSync(path.join(here, "probe.js"), "utf8");
const median = (a) => { const s = a.filter((x) => x != null).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };

async function serve(dir, i) {
  const origin = 4600 + i * 2, port = origin + 1;
  const proc = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(origin)], { cwd: dir, stdio: "ignore" });
  for (let n = 0; n < 100; n++) {
    if (await fetch(`http://127.0.0.1:${origin}/robots.txt`).then((r) => r.ok, () => false)) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  const edge = await startEdge({ origin, port });
  return { name: path.basename(dir), url: `https://localhost:${port}`, stop: () => { edge.close(); proc.kill(); } };
}

async function once(target, profile, visitor, film) {
  const p = PROFILES[profile];
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  try {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: p.viewport, hasTouch: !!p.touch, isMobile: !!p.touch, deviceScaleFactor: 1 });
    if (visitor === "returning") await ctx.addInitScript(() => localStorage.setItem("redmoon-onboarding-complete", "true"));
    if (!film && !RASTER) await ctx.addInitScript(() => { window.__skipDraws = true; });
    await ctx.addInitScript(probe);
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    const reqs = new Map();
    let t0 = 0;
    cdp.on("Network.requestWillBeSent", (e) => { t0 ||= e.timestamp; reqs.set(e.requestId, { url: e.request.url, type: e.type, start: e.timestamp }); });
    cdp.on("Network.loadingFinished", (e) => { const r = reqs.get(e.requestId); if (r) { r.end = e.timestamp; r.bytes = e.encodedDataLength; } });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: p.rtt, downloadThroughput: (p.mbps * 1e6) / 8, uploadThroughput: (p.mbps * 1e6) / 16 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: p.cpu });
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
    if (film) {
      mkdirSync(film, { recursive: true });
      let start = 0;
      cdp.on("Page.screencastFrame", (e) => {
        start ||= t0Wall;
        const ms = Math.round(e.metadata.timestamp * 1000 - start);
        writeFileSync(path.join(film, `${String(ms).padStart(6, "0")}.jpg`), Buffer.from(e.data, "base64"));
        cdp.send("Page.screencastFrameAck", { sessionId: e.sessionId }).catch(() => {});
      });
      await cdp.send("Page.startScreencast", { format: "jpeg", quality: 60, everyNthFrame: 1 });
    }
    const t0Wall = Date.now();
    await page.goto(target.url + "/", { waitUntil: "commit" });
    await page.waitForFunction(() => window.__probe?.marks.sceneFrame, null, { timeout: 90000, polling: 100 });
    await page.waitForTimeout(film ? 9000 : 3000);
    const m = await page.evaluate(() => {
      const P = window.__probe, s = P.marks.sceneFrame;
      const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime;
      const after = P.frames.filter((f) => f[0] >= s && f[0] < s + 3000);
      const gaps = after.slice(1).map((f, i) => f[0] - after[i][0]);
      const poster = performance.getEntriesByType("resource").find((r) => r.name.includes("/scene/poster-"))?.responseEnd;
      return {
        SEEN: poster ? Math.max(poster, fcp) : s, fcp, canvas: P.marks.canvasContext, assets: P.marks.firstLink, scene: s, programs: P.links, shaderMs: P.shaderMs, tex: P.texUploads,
        tbt: P.long.filter((l) => l[0] < s).reduce((n, l) => n + Math.max(0, l[1] - 50), 0),
        latePrograms: after.slice(1).reduce((n, f) => n + f[2], 0),
        worstGap: Math.max(0, ...gaps), longest: Math.max(0, ...P.long.map((l) => l[1])), errors: P.errors,
      };
    });
    const list = [...reqs.values()].filter((r) => r.end);
    const inTime = list.filter((r) => (r.end - t0) * 1000 <= m.scene + 50);
    m.kb = inTime.reduce((n, r) => n + r.bytes, 0) / 1024;
    m.jsKb = inTime.filter((r) => r.type === "Script").reduce((n, r) => n + r.bytes, 0) / 1024;
    m.requests = list.map((r) => ({ url: r.url.replace(target.url, "").slice(0, 110), type: r.type, start: Math.round((r.start - t0) * 1000), end: Math.round((r.end - t0) * 1000), kb: +(r.bytes / 1024).toFixed(1) }));
    m.errors.push(...errors);
    return m;
  } finally { await browser.close(); }
}

const dirs = args[0]?.startsWith("--") ? [] : (args[0] ?? "").split(",").filter(Boolean).map((d) => path.resolve(d));
const targets = [];
if (opt("url")) targets.push({ name: "live", url: opt("url"), stop() {} });
for (const [i, d] of dirs.entries()) targets.push(await serve(d, i));
const out = [];
try {
  for (const profile of profiles) for (const visitor of visitors) {
    const acc = new Map(targets.map((t) => [t.name, []]));
    for (let r = 0; r < RUNS; r++) for (const t of targets)
      try { acc.get(t.name).push(await once(t, profile, visitor, FILM && r === 0 ? path.join(FILM, `${t.name}-${profile}-${visitor}`) : null)); }
      catch (e) { console.error(`${t.name}/${profile}: ${String(e).slice(0, 200)}`); }
    console.log(`\n${profile} / ${visitor} visitor, median of ${RUNS}`);
    console.table(Object.fromEntries(targets.map((t) => {
      const rs = acc.get(t.name), g = (k, d = 0) => { const v = median(rs.map((x) => x[k])); return v == null ? null : +v.toFixed(d); };
      const row = { SEEN: g("SEEN"), fcp: g("fcp"), canvas: g("canvas"), assets: g("assets"), SCENE: g("scene"), min: Math.round(Math.min(...rs.map((x) => x.scene))), max: Math.round(Math.max(...rs.map((x) => x.scene))),
        kb: g("kb"), jsKb: g("jsKb"), tbt: g("tbt"), programs: g("programs"), late: g("latePrograms"), worstGap: g("worstGap"), longest: g("longest"), errs: rs.reduce((n, x) => n + x.errors.length, 0) };
      out.push({ target: t.name, profile, visitor, ...row, runs: rs });
      return [t.name, row];
    })));
  }
} finally { targets.forEach((t) => t.stop()); }
if (opt("json")) writeFileSync(opt("json"), JSON.stringify(out, null, 1));
process.exit(0);
