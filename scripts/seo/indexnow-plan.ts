/**
 * The pure half of the IndexNow submitter (scripts/seo/indexnow.ts): what to
 * send after a deploy, and what an answer means. No network, no fs.
 *
 * Ported from tangence.app (frontend/scripts/seo/indexnow.ts), which took it
 * from yomimaru-web. The three sites submit the same way.
 *
 * What gets submitted: URLs of the LIVE sitemap that a deploy added, or whose
 * <lastmod> moved, compared with the live sitemap from before the deploy.
 * <lastmod> is the hand-stamped lastUpdated in lib/seo/pages.ts, so it moves
 * when a page's content does and a redeploy alone resubmits nothing.
 *
 * When the deploy is live: every Netlify build writes /build-id.txt with the
 * commit it built (COMMIT_REF, see write-build-id.ts), and the workflow polls
 * it for its own commit. See deployVerdict.
 */

export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
/** IndexNow takes up to 10,000 URLs per POST. */
export const INDEXNOW_MAX_URLS = 10_000;
export const BUILD_ID_FILE = "build-id.txt";

/** What build-id.txt holds: the Netlify build's commit when there is one, else `local`. */
export function buildIdFrom(sha: string | undefined): string {
  return sha && /^[0-9a-f]{40}$/.test(sha) ? sha : "local";
}

export interface SitemapRow {
  loc: string;
  lastmod: string | null;
}

const unescapeXml = (s: string): string =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");

/** Each `<url>` of a sitemap: its `<loc>` and `<lastmod>`. */
export function parseSitemap(xml: string): SitemapRow[] {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].flatMap(([, body]) => {
    const loc = /<loc>\s*([^<]+?)\s*<\/loc>/.exec(body)?.[1];
    if (!loc) return [];
    const lastmod = /<lastmod>\s*([^<]+?)\s*<\/lastmod>/.exec(body)?.[1] ?? null;
    return [{ loc: unescapeXml(loc), lastmod }];
  });
}

/** A public page of `origin`: https, same host, no query or fragment, not an API route. */
export function isSubmittable(u: string, origin: string): boolean {
  let url: URL;
  try {
    url = new URL(u);
  } catch {
    return false;
  }
  const host = new URL(origin).host;
  if (url.protocol !== "https:" || url.host !== host || url.search || url.hash) return false;
  const p = url.pathname;
  if (p !== "/" && p.endsWith("/")) return false; // Next answers these with a 308
  return !p.startsWith("/api/") && !p.startsWith("/admin");
}

/**
 * The URLs to submit after a deploy: those of the sitemap `after` that were
 * not in `before`, or whose <lastmod> changed. `before` null (no baseline)
 * means every URL of `after`. URLs that left the sitemap are not sent: they
 * now answer 404 and crawlers find that on their own. Sorted, once each.
 */
export function changedUrls(before: string | null, after: string, origin: string): string[] {
  const was = new Map((before === null ? [] : parseSitemap(before)).map((r) => [r.loc, r.lastmod]));
  const out = new Set<string>();
  for (const { loc, lastmod } of parseSitemap(after)) {
    if (!isSubmittable(loc, origin)) continue;
    if (before === null || !was.has(loc) || was.get(loc) !== lastmod) out.add(loc);
  }
  return [...out].sort();
}

/** What the workflow records before the deploy: the live build id and sitemap, null when unreadable. */
export interface Fingerprint {
  build: string | null;
  sitemap: string | null;
}

/** Reads a saved fingerprint. Anything malformed is no baseline, never an error. */
export function parseFingerprint(text: string): Fingerprint | null {
  try {
    const raw = JSON.parse(text) as Partial<Fingerprint> | null;
    if (!raw || typeof raw !== "object") return null;
    const build = typeof raw.build === "string" && raw.build.trim() ? raw.build.trim() : null;
    const sitemap = typeof raw.sitemap === "string" && raw.sitemap.includes("<urlset") ? raw.sitemap : null;
    if (build === null && sitemap === null) return null;
    return { build, sitemap };
  } catch {
    return null;
  }
}

/**
 * The sitemap to diff against, or null for "submit every sitemap URL". No
 * usable baseline gives null, and so does a baseline taken when the expected
 * commit was ALREADY live: that is the new sitemap, not the old one, and
 * diffing against it would send nothing. Resending ten unchanged URLs once is
 * harmless; missing a new one is not.
 */
export function baselineSitemap(before: Fingerprint | null, expectBuild: string | null): string | null {
  if (!before?.sitemap) return null;
  if (expectBuild && before.build === expectBuild) return null;
  return before.sitemap;
}

/**
 * Where the deploy stands, from build-id.txt:
 *   - `live`: the expected commit is served;
 *   - `moved`: a different build from the baseline's is served (a later push
 *     overtook ours, or ours went live and was replaced). Accepted once the
 *     budget ends: the live sitemap holds our changes too;
 *   - `waiting`: still the baseline's build, or unreadable.
 */
export type DeployVerdict = "live" | "moved" | "waiting";

export function deployVerdict(
  beforeBuild: string | null,
  liveBuild: string | null,
  expectBuild: string,
): DeployVerdict {
  if (liveBuild === null) return "waiting";
  if (liveBuild === expectBuild) return "live";
  if (beforeBuild !== null && liveBuild !== beforeBuild) return "moved";
  return "waiting";
}

/** True when a live response says not to index the page (header or meta robots). */
export function isNoindex(xRobotsTag: string | null, html: string): boolean {
  if (xRobotsTag && /noindex/i.test(xRobotsTag)) return true;
  const meta = /<meta\b[^>]*\bname=["']robots["'][^>]*>/i.exec(html)?.[0] ?? "";
  return /noindex/i.test(meta);
}

/**
 * What an IndexNow answer means (indexnow.org/documentation). `fault` names
 * who must act:
 *   - none: accepted;
 *   - ours: the request or the key is wrong and resending will not help, so
 *     the job fails where it will be seen;
 *   - theirs: rate limit, server error or network. The next deploy sends
 *     again, and the job stays green.
 */
export interface IndexNowOutcome {
  ok: boolean;
  fault: "none" | "ours" | "theirs";
  message: string;
}

export function describeIndexNowStatus(status: number, keyUrl: string): IndexNowOutcome {
  switch (status) {
    case 200:
      return { ok: true, fault: "none", message: "OK: URLs submitted." };
    case 202:
      return { ok: true, fault: "none", message: "Accepted: URLs received, key validation pending." };
    case 400:
      return { ok: false, fault: "ours", message: "Bad request: the payload is malformed." };
    case 403:
      return {
        ok: false,
        fault: "ours",
        message: `Forbidden: the key is not valid. Check that ${keyUrl} answers 200 with the key as its only content.`,
      };
    case 422:
      return {
        ok: false,
        fault: "ours",
        message: "Unprocessable: a URL is not on this host, or the key does not match the protocol's format.",
      };
    case 429:
      return {
        ok: false,
        fault: "theirs",
        message: "Too many requests: IndexNow is rate-limiting this host. The next deploy retries.",
      };
    default:
      return status >= 500
        ? { ok: false, fault: "theirs", message: `IndexNow answered ${status}, a server error on their side. The next deploy retries.` }
        : { ok: false, fault: "ours", message: `IndexNow answered ${status}, which the protocol does not define.` };
  }
}
