/**
 * Tells the IndexNow engines (Bing, Yandex, Seznam, Naver, Yep) which
 * redmoon.red pages a deploy added or changed, in one POST to
 * api.indexnow.org. Bing's index is what ChatGPT web search reads from, so
 * this is a GEO lever, not only a Bing-traffic one. Google is not an IndexNow
 * engine.
 *
 * .github/workflows/indexnow.yml runs it after every push to master. The build
 * never does, because a build runs before its pages are live. The decisions
 * (what changed, when the deploy is live) are in indexnow-plan.ts; this file is
 * the network and the flags.
 *
 * Run:   npm run seo:indexnow              dry run: every live sitemap URL, nothing sent
 *        npm run seo:indexnow -- --apply   submit every live sitemap URL
 *
 * Flags (the workflow's):
 *   --fingerprint          print the live build id and sitemap as JSON on stdout, exit 0
 *   --before-file=<path>   what --fingerprint printed before the deploy; diff against it.
 *                          Without it, every URL of the live sitemap is a candidate
 *   --expect-build=<sha>   the commit being deployed; with --wait, poll /build-id.txt for it
 *   --wait                 poll (env MAX_POLLS, POLL_INTERVAL_S; default 40 x 30 s)
 *   --apply                submit; without it the script decides, prints and sends nothing
 *
 * Exit codes: 0 when submitted, when there was nothing to submit, or when
 * IndexNow is down or rate-limiting (a warning; the next deploy sends again).
 * 1 when our own site can't be read or IndexNow refuses the request or the key
 * (400, 403, 422): something here needs fixing. The deploy is Netlify's and is
 * never affected either way.
 *
 * The key is public by design: public/<key>.txt holds it and ships with the
 * build, so a freshly rotated key needs a deploy before a submission succeeds.
 *
 * Stdlib only (fetch, fs, path; lib/seo/entities.ts imports nothing), so
 * `npx tsx` runs it on a bare checkout with no `npm ci`.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { SITE_ORIGIN } from "../../lib/seo/entities";
import {
  BUILD_ID_FILE,
  INDEXNOW_ENDPOINT,
  INDEXNOW_MAX_URLS,
  baselineSitemap,
  changedUrls,
  deployVerdict,
  describeIndexNowStatus,
  isNoindex,
  parseFingerprint,
  type DeployVerdict,
  type Fingerprint,
} from "./indexnow-plan";

const HOST = new URL(SITE_ORIGIN).host;
const BUILD_ID_URL = `${SITE_ORIGIN}/${BUILD_ID_FILE}`;
const SITEMAP_URL = `${SITE_ORIGIN}/sitemap.xml`;
const UA = `Redmoon-IndexNow/1.0 (+${SITE_ORIGIN})`;
/** Only used after a 403 to the named agent: Cloudflare sits in front of Netlify and can challenge a datacenter runner. */
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36";
const TIMEOUT_MS = 15_000;

const args = process.argv.slice(2);
const flag = (name: string): boolean => args.includes(`--${name}`);
const arg = (name: string): string | null => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : null;
};
const envInt = (name: string, fallback: number): number => {
  const n = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};
const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
/** A GitHub Actions annotation on CI, a plain line locally. */
const warn = (line: string): void => console.warn(process.env.GITHUB_ACTIONS ? `::warning::${line}` : `warning: ${line}`);
const fail = (line: string): void => console.error(process.env.GITHUB_ACTIONS ? `::error::${line}` : `error: ${line}`);

/**
 * Derived from the filename in public/, not hardcoded twice: the key and the
 * file that proves ownership of it cannot drift apart this way.
 */
function readKey(): string {
  const publicDir = path.join(process.cwd(), "public");
  const candidates = readdirSync(publicDir).filter((f) => /^[0-9a-f]{8,128}\.txt$/.test(f));
  if (candidates.length !== 1) {
    throw new Error(
      candidates.length === 0
        ? "No IndexNow key file in public/. Expected a <key>.txt whose name is 8-128 hex characters."
        : `Multiple IndexNow key files in public/: ${candidates.join(", ")}`,
    );
  }
  const file = candidates[0];
  const key = path.basename(file, ".txt");
  const contents = readFileSync(path.join(publicDir, file), "utf8").trim();
  if (contents !== key) throw new Error(`public/${file} must contain exactly "${key}", found "${contents}"`);
  return key;
}

interface Fetched {
  status: number;
  headers: Headers;
  text: string;
}

async function getAs(url: string, ua: string): Promise<Fetched> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": ua, "Cache-Control": "no-cache" },
      redirect: "manual",
      signal: controller.signal,
    });
    return { status: res.status, headers: res.headers, text: await res.text() };
  } finally {
    clearTimeout(timer);
  }
}

/** GET from our own origin: named agent first, one browser retry on a 403 only. Throws on network errors. */
async function get(url: string): Promise<Fetched> {
  const first = await getAs(url, UA);
  if (first.status !== 403) return first;
  console.warn(`  note: ${url} answered 403 to ${UA}; retrying once as a browser (check Cloudflare Security → Events).`);
  return getAs(url, BROWSER_UA);
}

/** A live text file's body when it answers 200 with a non-HTML body, else null. */
async function readLive(url: string): Promise<string | null> {
  try {
    const res = await get(url);
    if (res.status !== 200 || !res.text.trim()) return null;
    if (/^\s*<(!doctype|html)/i.test(res.text)) return null; // the 404 page
    return res.text;
  } catch (err) {
    console.warn(`  · ${url} unreadable: ${(err as Error).message}`);
    return null;
  }
}

async function liveFingerprint(): Promise<Fingerprint> {
  const [build, sitemap] = await Promise.all([readLive(BUILD_ID_URL), readLive(SITEMAP_URL)]);
  return { build: build?.trim() ?? null, sitemap: sitemap?.includes("<urlset") ? sitemap : null };
}

/** Polls /build-id.txt until the expected commit is live or the budget ends. */
async function waitForDeploy(
  beforeBuild: string | null,
  expect: string,
  polls: number,
  intervalMs: number,
): Promise<DeployVerdict> {
  let verdict: DeployVerdict = "waiting";
  for (let i = 1; i <= polls; i += 1) {
    const live = (await readLive(BUILD_ID_URL))?.trim() ?? null;
    verdict = deployVerdict(beforeBuild, live, expect);
    console.log(`  poll ${i}/${polls}: live build ${live ?? "(unreadable)"} → ${verdict}`);
    if (verdict === "live") return verdict;
    if (i < polls) await sleep(intervalMs);
  }
  return verdict;
}

/** Each candidate must answer 200 (no redirect) and not be noindex, live, right now. */
async function preflight(urls: string[]): Promise<string[]> {
  const kept: string[] = [];
  for (const url of urls) {
    let why = "";
    try {
      const res = await get(url);
      if (res.status !== 200) why = `HTTP ${res.status}`;
      else if (isNoindex(res.headers.get("x-robots-tag"), res.text)) why = "noindex";
    } catch (err) {
      why = (err as Error).message;
    }
    console.log(`  ${why ? "✗" : "✓"} ${url}${why ? `  (${why})` : ""}`);
    if (why) warn(`IndexNow preflight dropped ${url}: ${why}. The sitemap lists a page the site does not serve as indexable.`);
    else kept.push(url);
  }
  return kept;
}

/** IndexNow rejects the whole batch when the key file is not reachable. */
async function keyIsLive(key: string, keyUrl: string): Promise<boolean> {
  const body = (await readLive(keyUrl))?.trim() ?? null;
  if (body === key) {
    console.log(`  ✓ ${keyUrl}`);
    return true;
  }
  fail(`${keyUrl} does not serve the key (got ${body === null ? "no readable body" : `"${body.slice(0, 60)}"`}). Deploy public/${key}.txt first.`);
  return false;
}

async function submit(urls: string[], key: string, keyUrl: string): Promise<number> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8", "User-Agent": UA },
      body: JSON.stringify({ host: HOST, key, keyLocation: keyUrl, urlList: urls }),
      signal: controller.signal,
    });
    const text = (await res.text()).slice(0, 300).replace(/\s+/g, " ").trim();
    const outcome = describeIndexNowStatus(res.status, keyUrl);
    const line = `IndexNow → HTTP ${res.status} for ${urls.length} URL(s). ${outcome.message}${text ? ` Body: ${text}` : ""}`;
    if (outcome.ok) {
      console.log(`\n✓ ${line}`);
      return 0;
    }
    if (outcome.fault === "theirs") {
      warn(line);
      return 0;
    }
    fail(line);
    return 1;
  } catch (err) {
    const why = (err as Error).name === "AbortError" ? `timeout after ${TIMEOUT_MS} ms` : (err as Error).message;
    warn(`IndexNow unreachable (${why}). The next deploy sends again.`);
    return 0;
  } finally {
    clearTimeout(timer);
  }
}

async function main(): Promise<number> {
  if (flag("fingerprint")) {
    console.log = console.warn; // stdout carries only the JSON
    process.stdout.write(`${JSON.stringify(await liveFingerprint())}\n`);
    return 0;
  }

  const apply = flag("apply");
  const expect = arg("expect-build");
  const key = readKey();
  const keyUrl = `${SITE_ORIGIN}/${key}.txt`;

  const beforeFile = arg("before-file");
  const before = beforeFile && existsSync(beforeFile) ? parseFingerprint(readFileSync(beforeFile, "utf8")) : null;
  if (beforeFile && !before) warn(`No usable fingerprint at ${beforeFile}; every sitemap URL will be submitted.`);

  if (expect && flag("wait")) {
    console.log(`Waiting for build ${expect} on ${BUILD_ID_URL} (baseline build: ${before?.build ?? "none"})`);
    const verdict = await waitForDeploy(
      before?.build ?? null,
      expect,
      envInt("MAX_POLLS", 40),
      envInt("POLL_INTERVAL_S", 30) * 1000,
    );
    if (verdict === "waiting") {
      warn(`Build ${expect} did not go live in time and no other build replaced the baseline. Nothing submitted; the next deploy sends the changes.`);
      return 0;
    }
    if (verdict === "moved") console.log("A later build is live; diffing against it (it holds this commit too).");
  }

  const after = await readLive(SITEMAP_URL);
  if (!after?.includes("<urlset")) {
    fail(`Could not read ${SITEMAP_URL}; nothing submitted.`);
    return 1;
  }

  const baseline = baselineSitemap(before, expect);
  if (before?.sitemap && baseline === null) console.log("The baseline was taken after this build went live: submitting every sitemap URL.");
  const urls = changedUrls(baseline, after, SITE_ORIGIN);
  console.log(apply ? "\nMODE: apply (submitting)" : "\nMODE: dry run (pass --apply to submit)");
  console.log(`Sitemap: ${SITEMAP_URL}`);
  console.log(`Baseline: ${baseline === null ? "none (every sitemap URL)" : "the live sitemap before the deploy"}`);
  console.log(`${urls.length} URL(s) new or changed${urls.length ? ":" : "."}`);
  for (const u of urls) console.log(`  - ${u}`);
  if (urls.length === 0) {
    console.log("Nothing to submit.");
    return 0;
  }
  if (urls.length > INDEXNOW_MAX_URLS) {
    fail(`${urls.length} URLs is over IndexNow's ${INDEXNOW_MAX_URLS} per request; batch them.`);
    return 1;
  }

  console.log("\nPreflight (live, 200, indexable, key served):");
  const toSend = await preflight(urls);
  if (!(await keyIsLive(key, keyUrl))) return 1;
  if (toSend.length === 0) {
    fail("No candidate URL passed the preflight; nothing submitted.");
    return 1;
  }

  if (!apply) {
    console.log(`\n[dry run] Would POST ${INDEXNOW_ENDPOINT} with ${toSend.length} URL(s), key ${key}. Nothing was submitted.`);
    return 0;
  }
  return submit(toSend, key, keyUrl);
}

main().then(
  (code) => process.exit(code),
  (err: unknown) => {
    fail(`indexnow crashed: ${(err as Error).stack ?? String(err)}`);
    process.exit(1);
  },
);
