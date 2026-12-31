// Load-path scenarios: happy path, text-mode fallbacks, blocked files.
//   node scripts/perf/smoke.mjs <build-dir>
import { createRequire } from "node:module"; import { spawn } from "node:child_process";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ?? "playwright-core");
const proc = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", "4740"], { cwd: process.argv[2], stdio: "ignore" }); await new Promise(r => setTimeout(r, 4000));
const U = "http://localhost:4740/"; const GL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
async function run(name, { ctxOpts = {}, args = GL, url = U, setup, body }) {
  const b = await chromium.launch({ args }); const ctx = await b.newContext({ viewport: { width: 800, height: 450 }, ...ctxOpts }); const p = await ctx.newPage(); const errs = [], reqs = [];
  p.on("pageerror", e => errs.push("PAGEERROR " + e.message.slice(0, 140))); p.on("console", m => m.type() === "error" && errs.push(m.text().slice(0, 140))); p.on("request", r => reqs.push(r.url().replace(U, "/")));
  await p.addInitScript(() => { const P = WebGL2RenderingContext.prototype; for (const d of ["drawArrays", "drawElements", "drawElementsInstanced", "drawArraysInstanced"]) P[d] = function () { }; });
  try { await setup?.(p, ctx); await p.goto(url); console.log((await body(p, reqs)) ? "ok  " : "FAIL", name, errs.length ? errs : ""); } catch (e) { console.log("FAIL", name, String(e).slice(0, 200), errs); } await b.close(); }
const ready = p => p.waitForFunction(() => document.documentElement.dataset.scene === "ready", null, { timeout: 40000 });
const returning = p => p.addInitScript(() => localStorage.setItem("redmoon-onboarding-complete", "true"));
const textShown = p => p.evaluate(() => getComputedStyle(document.getElementById("experience-cover")).display === "none" && !document.getElementById("content").hasAttribute("inert"));
const no3d = r => !r.some(u => /poster|env\.v1/.test(u));
await run("3D loads, cover goes away", { setup: returning, body: async p => { await ready(p); await p.waitForTimeout(1500); return p.evaluate(() => getComputedStyle(document.getElementById("experience-cover")).visibility === "hidden"); } });
await run("4 Firestore products from the first frame, no /api/projects", { setup: returning, body: async (p, r) => { await ready(p); await p.waitForTimeout(500); const t = await p.evaluate(() => document.querySelector(".canvas-container").innerText); return ["Yomitabi", "Tangence", "Orbit", "Yomimaru"].every(n => t.includes(n)) && !t.includes("Nutriko") && !r.some(u => u.includes("/api/projects")); } });
await run("clicking a product opens its panel", { setup: returning, body: async p => { await ready(p); await p.waitForTimeout(1500); await p.evaluate(() => [...document.querySelectorAll(".canvas-container span")].find(s => s.textContent === "Yomitabi").click()); await p.waitForTimeout(2500); return (await p.locator(".ui-layer aside h2").first().innerText()).toUpperCase().includes("YOMITABI"); } });
await run("company panel opens and closes without /api/settings/company", { setup: returning, body: async (p, r) => { await ready(p); await p.waitForTimeout(1500); await p.locator("header nav button", { hasText: "About" }).click(); const d = p.getByRole("dialog"); await d.waitFor({ state: "visible", timeout: 5000 }); const t = await d.innerText(); const opened = (await d.getByText("Contact", { exact: true }).isVisible()) && t.includes("Building since") && t.includes("independent software studio") && !r.some(u => u.includes("/api/settings/company")); await d.getByRole("button", { name: "Close about Redmoon" }).click(); await d.waitFor({ state: "hidden", timeout: 5000 }); return opened; } });
await run("first visit: intro, then explore", { body: async p => { await p.getByText("Enter the orbit").click({ timeout: 40000 }); await p.waitForTimeout(2500); return p.locator("header nav button", { hasText: "About" }).isVisible(); } });
await run("?view=text downloads nothing 3D", { url: U + "?view=text", body: async (p, r) => { await p.waitForTimeout(2500); return await textShown(p) && no3d(r); } });
await run("reduced motion gets text", { ctxOpts: { reducedMotion: "reduce" }, body: async (p, r) => { await p.waitForTimeout(2500); return await textShown(p) && no3d(r); } });
await run("no WebGL gets text", { args: ["--disable-gpu", "--disable-3d-apis"], setup: null, body: async (p, r) => { await p.waitForTimeout(2500); return await textShown(p) && no3d(r); } });
await run("scene JS fails: falls back to text", { setup: async p => { await p.route(/chunks\/bd904a5c/, r => r.abort()); }, body: async p => { await p.waitForTimeout(6000); return textShown(p); } });
await run("all JS fails: text after 20 s", { setup: async p => { await p.route(/_next\/static\/chunks/, r => r.abort()); }, body: async p => { await p.waitForTimeout(21500); return textShown(p); } });
await run("still is missing: scene still loads", { setup: async p => { await returning(p); await p.route(/poster/, r => r.abort()); }, body: async p => { await ready(p); return true; } });
await run("worker blocked: scene still loads", { setup: async p => { await returning(p); await p.addInitScript(() => { window.Worker = class { constructor() { setTimeout(() => this.onerror?.(new Event("error")), 50); } postMessage() { } }; }); }, body: async p => { await ready(p); return true; } });
await run("phone", { ctxOpts: { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }, setup: returning, body: async (p, r) => { await ready(p); const stills = r.filter(u => u.includes("/scene/poster-")); return stills.every(u => u.includes("far-tall")); } });
await run("leave and come back", { setup: returning, body: async p => { await ready(p); await p.goto(U + "about"); await p.goBack(); await ready(p); return true; } });
proc.kill(); process.exit(0);
