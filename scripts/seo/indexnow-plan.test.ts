/** Run: npm run seo:indexnow:test */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  baselineSitemap,
  buildIdFrom,
  changedUrls,
  deployVerdict,
  describeIndexNowStatus,
  isNoindex,
  parseFingerprint,
} from "./indexnow-plan";

const ORIGIN = "https://redmoon.red";
const sitemap = (rows: [string, string][]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows
    .map(([loc, lastmod]) => `<url>\n<loc>${loc}</loc>\n<lastmod>${lastmod}</lastmod>\n</url>`)
    .join("\n")}\n</urlset>`;

const BEFORE = sitemap([
  ["https://redmoon.red", "2026-11-27"],
  ["https://redmoon.red/products/yomimaru", "2026-09-14"],
  ["https://redmoon.red/legal/privacy-policy", "2026-09-14"],
]);
const SHA = "a".repeat(40);

test("only new pages and moved lastmods are sent", () => {
  const after = sitemap([
    ["https://redmoon.red", "2026-11-27"],
    ["https://redmoon.red/products/yomimaru", "2026-11-27"],
    ["https://redmoon.red/legal/privacy-policy", "2026-09-14"],
    ["https://redmoon.red/products/tangence", "2026-11-27"],
  ]);
  assert.deepEqual(changedUrls(BEFORE, after, ORIGIN), [
    "https://redmoon.red/products/tangence",
    "https://redmoon.red/products/yomimaru",
  ]);
});

test("an unchanged sitemap sends nothing, a removed page is not sent", () => {
  assert.deepEqual(changedUrls(BEFORE, BEFORE, ORIGIN), []);
  const after = sitemap([["https://redmoon.red", "2026-11-27"]]);
  assert.deepEqual(changedUrls(BEFORE, after, ORIGIN), []);
});

test("no baseline sends every submittable URL, the bare origin included", () => {
  assert.equal(changedUrls(null, BEFORE, ORIGIN).length, 3);
  assert.ok(changedUrls(null, BEFORE, ORIGIN).includes("https://redmoon.red"));
});

test("foreign hosts, queries, trailing slashes and API routes are never sent", () => {
  const after = sitemap([
    ["https://yomimaru.app/", "2026-11-27"],
    ["https://redmoon.red/about?x=1", "2026-11-27"],
    ["https://redmoon.red/about/", "2026-11-27"],
    ["https://redmoon.red/api/projects", "2026-11-27"],
    ["http://redmoon.red/about", "2026-11-27"],
  ]);
  assert.deepEqual(changedUrls(null, after, ORIGIN), []);
});

test("a baseline taken after our build went live is not used", () => {
  assert.equal(baselineSitemap({ build: SHA, sitemap: BEFORE }, SHA), null);
  assert.equal(baselineSitemap({ build: "b".repeat(40), sitemap: BEFORE }, SHA), BEFORE);
  assert.equal(baselineSitemap({ build: null, sitemap: BEFORE }, SHA), BEFORE);
  assert.equal(baselineSitemap(null, SHA), null);
});

test("deploy verdicts", () => {
  const old = "b".repeat(40);
  assert.equal(deployVerdict(old, SHA, SHA), "live");
  assert.equal(deployVerdict(old, old, SHA), "waiting");
  assert.equal(deployVerdict(old, null, SHA), "waiting");
  assert.equal(deployVerdict(old, "c".repeat(40), SHA), "moved");
  // The first run: the live site has no build-id.txt yet.
  assert.equal(deployVerdict(null, null, SHA), "waiting");
  assert.equal(deployVerdict(null, SHA, SHA), "live");
});

test("fingerprints: malformed is no baseline", () => {
  assert.equal(parseFingerprint("not json"), null);
  assert.equal(parseFingerprint("{}"), null);
  assert.equal(parseFingerprint('{"build":null,"sitemap":"<html>"}'), null);
  assert.deepEqual(parseFingerprint(JSON.stringify({ build: ` ${SHA}\n`, sitemap: BEFORE })), { build: SHA, sitemap: BEFORE });
});

test("build ids", () => {
  assert.equal(buildIdFrom(SHA), SHA);
  assert.equal(buildIdFrom(undefined), "local");
  assert.equal(buildIdFrom("HEAD"), "local");
});

test("noindex and IndexNow answers", () => {
  assert.equal(isNoindex("noindex, nofollow", ""), true);
  assert.equal(isNoindex(null, '<meta name="robots" content="noindex">'), true);
  assert.equal(isNoindex(null, '<meta name="robots" content="index, follow">'), false);
  const key = "https://redmoon.red/k.txt";
  assert.equal(describeIndexNowStatus(202, key).ok, true);
  assert.equal(describeIndexNowStatus(403, key).fault, "ours");
  assert.equal(describeIndexNowStatus(429, key).fault, "theirs");
  assert.equal(describeIndexNowStatus(503, key).fault, "theirs");
});
