/**
 * Submits every registered URL to IndexNow, which fans the ping out to Bing,
 * Yandex, Seznam and Naver from one call.
 *
 * Run:   npm run seo:indexnow            (dry run, prints the payload)
 *        npm run seo:indexnow -- --apply (submits)
 *
 * The URL list comes from lib/seo/pages.ts, the same registry the sitemap and
 * the post-build check read, so a page cannot be pinged without being
 * indexable and vice versa.
 *
 * Bing's index is what ChatGPT web search reads from, so this is a GEO lever,
 * not only a Bing-traffic one.
 *
 * The key must already be served at SITE_ORIGIN/<key>.txt with the key as the
 * file's only content. That file lives in public/ and ships at build time, so
 * a freshly rotated key needs a deploy before this script will succeed.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { SITE_ORIGIN } from "../../lib/seo/entities";
import { PAGES, canonicalFor } from "../../lib/seo/pages";

const APPLY = process.argv.includes("--apply");
const ENDPOINT = "https://api.indexnow.org/indexnow";

/**
 * Derived from the filename in public/, not hardcoded twice: the key and the
 * file that proves ownership of it cannot drift apart this way.
 */
function readKey(): string {
  const publicDir = path.join(process.cwd(), "public");
  const candidates = readdirSync(publicDir).filter((f) => /^[0-9a-f]{8,128}\.txt$/.test(f));

  if (candidates.length === 0) {
    throw new Error(
      "No IndexNow key file in public/. Expected a <key>.txt whose name is 8-128 hex characters.",
    );
  }
  if (candidates.length > 1) {
    throw new Error(`Multiple IndexNow key files in public/: ${candidates.join(", ")}`);
  }

  const file = candidates[0];
  const key = path.basename(file, ".txt");
  const contents = readFileSync(path.join(publicDir, file), "utf8");

  if (contents.trim() !== key) {
    throw new Error(`public/${file} must contain exactly "${key}", found "${contents.trim()}"`);
  }
  return key;
}

/** IndexNow rejects the whole batch if the key file is not reachable. */
async function assertKeyIsLive(key: string): Promise<void> {
  const url = `${SITE_ORIGIN}/${key}.txt`;
  const res = await fetch(url, { cache: "no-store" });

  if (!res.ok) {
    throw new Error(`${url} returned ${res.status}. Deploy before submitting.`);
  }
  const body = (await res.text()).trim();
  if (body !== key) {
    throw new Error(`${url} served "${body}", expected "${key}".`);
  }
  console.log(`key file live: ${url}`);
}

async function main() {
  const key = readKey();
  const urlList = PAGES.map((p) => canonicalFor(p.path));

  console.log(APPLY ? "MODE: apply (submitting)" : "MODE: dry run (pass --apply to submit)");
  console.log(`key: ${key}`);
  console.log(`urls (${urlList.length}):`);
  urlList.forEach((u) => console.log(`  ${u}`));

  await assertKeyIsLive(key);

  if (!APPLY) {
    console.log("\nDry run complete. Nothing was submitted.");
    return;
  }

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: new URL(SITE_ORIGIN).host,
      key,
      keyLocation: `${SITE_ORIGIN}/${key}.txt`,
      urlList,
    }),
  });

  // 200 accepted, 202 accepted but key validation is still pending.
  if (res.status !== 200 && res.status !== 202) {
    throw new Error(`IndexNow returned ${res.status}: ${await res.text()}`);
  }
  console.log(`\nSUBMITTED ${urlList.length} urls, status ${res.status}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
