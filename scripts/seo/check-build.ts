/**
 * Post-build guard. Reads the prerendered HTML in .next/server/app for every
 * registered page and fails the build if the crawlable surface regressed.
 *
 * Checks per page:
 *   - the file exists (i.e. the page really prerendered, not dynamic)
 *   - exactly one <h1>
 *   - a <title> of at most 60 characters that names the brand exactly once
 *   - <link rel="canonical"> equals the registry URL
 *   - exactly one JSON-LD block that parses
 *   - every bare { "@id": ... } reference resolves to a node declared with a
 *     @type in the same document, or is an absolute URL on another host
 * Plus: the home page mentions the legal name and Yomimaru.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { PAGES, canonicalFor } from "../../lib/seo/pages";
import { ORG, SITE_ORIGIN } from "../../lib/seo/entities";

const APP_DIR = path.join(process.cwd(), ".next", "server", "app");
const failures: string[] = [];

function htmlPathFor(route: string): string {
  return path.join(APP_DIR, route === "/" ? "index.html" : `${route.slice(1)}.html`);
}

function collectIds(node: unknown, declared: Set<string>, referenced: Set<string>): void {
  if (Array.isArray(node)) {
    node.forEach((n) => collectIds(n, declared, referenced));
    return;
  }
  if (!node || typeof node !== "object") return;
  const obj = node as Record<string, unknown>;
  const keys = Object.keys(obj);
  if (typeof obj["@id"] === "string") {
    if (keys.length === 1) referenced.add(obj["@id"] as string);
    else if (obj["@type"]) declared.add(obj["@id"] as string);
  }
  for (const key of keys) collectIds(obj[key], declared, referenced);
}

const DATE_KEYS = new Set(["dateCreated", "dateModified", "datePublished"]);
const ISO_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/;

/** Google rejects bare dates here: it wants a full ISO 8601 DateTime. */
function collectBadDates(node: unknown, bad: string[]): void {
  if (Array.isArray(node)) {
    node.forEach((n) => collectBadDates(n, bad));
    return;
  }
  if (!node || typeof node !== "object") return;
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    if (DATE_KEYS.has(key) && !(typeof value === "string" && ISO_DATETIME.test(value))) {
      bad.push(`${key}=${JSON.stringify(value)}`);
    }
    collectBadDates(value, bad);
  }
}

for (const page of PAGES) {
  const file = htmlPathFor(page.path);
  const label = page.path;
  if (!existsSync(file)) {
    failures.push(`${label}: not prerendered (${path.relative(process.cwd(), file)} missing)`);
    continue;
  }
  const html = readFileSync(file, "utf8");

  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  if (h1Count !== 1) failures.push(`${label}: expected 1 <h1>, found ${h1Count}`);

  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]?.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'");
  if (!title) failures.push(`${label}: missing <title>`);
  else {
    const brandCount = title.split(ORG.name).length - 1;
    if (brandCount !== 1) failures.push(`${label}: <title> "${title}" names ${ORG.name} ${brandCount} times, expected once`);
    if (title.length > 60) failures.push(`${label}: <title> "${title}" is ${title.length} characters, over 60`);
  }

  const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/)?.[1]
    ?? html.match(/<link[^>]+href="([^"]+)"[^>]+rel="canonical"/)?.[1];
  const expected = canonicalFor(page.path);
  if (canonical !== expected) failures.push(`${label}: canonical is ${canonical ?? "missing"}, expected ${expected}`);

  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (blocks.length !== 1) {
    failures.push(`${label}: expected 1 JSON-LD block, found ${blocks.length}`);
    continue;
  }
  let graph: unknown;
  try {
    graph = JSON.parse(blocks[0]);
  } catch (e) {
    failures.push(`${label}: JSON-LD does not parse (${(e as Error).message})`);
    continue;
  }
  const declared = new Set<string>();
  const referenced = new Set<string>();
  collectIds(graph, declared, referenced);
  for (const id of referenced) {
    if (declared.has(id)) continue;
    if (/^https?:\/\//.test(id) && !id.startsWith(SITE_ORIGIN)) continue;
    failures.push(`${label}: @id reference "${id}" is not declared in this document`);
  }
  const badDates: string[] = [];
  collectBadDates(graph, badDates);
  for (const d of badDates) failures.push(`${label}: JSON-LD ${d} is not an ISO 8601 DateTime`);
}

const home = htmlPathFor("/");
if (existsSync(home)) {
  const html = readFileSync(home, "utf8");
  for (const needle of [ORG.legalName, "Yomimaru", "/products/yomimaru", "Yomitabi", "/products/yomitabi", "/about"]) {
    if (!html.includes(needle)) failures.push(`/: server HTML does not contain "${needle}"`);
  }
}

if (failures.length) {
  console.error("SEO build check FAILED:\n" + failures.map((f) => `  - ${f}`).join("\n"));
  process.exit(1);
}
console.log(`SEO build check passed for ${PAGES.length} pages.`);
