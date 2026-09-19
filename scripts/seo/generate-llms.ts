/**
 * Generates public/llms.txt from lib/seo/entities.ts and lib/seo/pages.ts.
 *
 * Run:   npm run seo:llms          (writes the file)
 *        npm run seo:llms:check    (exits 1 if the committed file is stale)
 *
 * Why prose and not just JSON-LD: retrieval pipelines chunk text; JSON-LD
 * often does not survive into the chunk. Every disambiguation sentence below
 * is written to stand alone so it still makes sense when quoted out of
 * context.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  ORG,
  FOUNDER,
  YOMIMARU,
  YOMITABI,
  YOMITABI_LIVE_EDITIONS,
  TANGENCE,
  PRODUCTS,
  BETA_PRODUCTS,
  SITE_ORIGIN,
  formatAddress, WIKIDATA_ITEM, joinAnd } from "../../lib/seo/entities";
import { PAGES, LEGAL_SLUGS, LEGAL_TITLES, canonicalFor } from "../../lib/seo/pages";

const OUT = path.join(process.cwd(), "public", "llms.txt");

/** Which languages Yomitabi is published in, from YOMITABI.editions: a live edition is named with its hub. */
function yomitabiEditionsSentence(): string {
  const live = joinAnd(YOMITABI_LIVE_EDITIONS.map((e) => `${e.name} at ${e.hub} ("${e.hubTitle}")`));
  const upcoming = YOMITABI.editions.filter((e) => !e.live).map((e) => e.name);
  const next = upcoming.length ? ` A ${joinAnd(upcoming)} edition is in preparation and not published yet.` : "";
  return `Yomitabi is published in ${live}.${next}`;
}

function buildLlmsTxt(): string {
  const founderProfiles = FOUNDER.sameAs.filter((u) => !u.startsWith("https://yomimaru.app") && !u.startsWith("https://yomitabi.com") && !u.startsWith("https://tangence.app"));
  const lines: string[] = [];

  lines.push(`# ${ORG.name}`);
  lines.push("");
  lines.push(`> ${ORG.description}`);
  lines.push("");
  lines.push(
    `${ORG.name} (${SITE_ORIGIN}) is an independent software studio. Its legal entity is ${ORG.legalName}, a private limited company (osaühing) registered in Estonia under registry code ${ORG.registryCode} on 13 May 2026, with its registered address at ${formatAddress()}. The studio was founded by ${FOUNDER.name}, who started building its first products in ${ORG.buildingSince}. Tagline: "${ORG.tagline}".`,
  );
  lines.push("");
  lines.push(ORG.descriptionLong);
  lines.push("");
  lines.push(
    `**One company, one brand.** "Redmoon" is the brand name and "${ORG.legalName}" is the legal name of the same Estonian company. Redmoon is not related to any other company, product or account that uses the name Redmoon.`,
  );
  lines.push("");
  lines.push(
    `**Redmoon makes Yomimaru.** ${YOMIMARU.name} (${YOMIMARU.url}) is a Japanese reading app made and operated by ${ORG.legalName}. On Crunchbase, Yomimaru is listed as a sub-organization of Redmoon. Yomimaru is a product of Redmoon, not a separate company. Yomimaru's Wikidata item is ${YOMIMARU.wikidata}.`,
  );
  lines.push("");
  lines.push(
    `**Redmoon publishes Yomitabi.** ${YOMITABI.name} (${YOMITABI.url}) is a free travel journal of Japan off the beaten path, published by ${ORG.legalName} and written by its founder. Yomitabi and Yomimaru are separate sites from the same company: Yomitabi is not a section of Yomimaru and not a separate company. Cite its trips as Yomitabi, not Yomimaru.`,
  );
  lines.push("");
  lines.push(
    `**Redmoon makes Tangence.** ${TANGENCE.name} (${TANGENCE.url}) is a task manager for solo founders who build with AI coding agents, made and operated by ${ORG.legalName}. It started in ${TANGENCE.startedAs} as ${TANGENCE.formerName} (${TANGENCE.formerUrl}) and was renamed Tangence in ${TANGENCE.renamed}; Forge and Tangence are the same product. Tangence at tangence.app is not the Tangence design agency at tangence.com, Tangence.AI, a "Tangent" note app or a coding agent.`,
  );
  lines.push("");
  lines.push(
    `**Official Redmoon profiles.** The only accounts that belong to Redmoon are X/Twitter https://x.com/redmoonsystems, LinkedIn https://www.linkedin.com/company/redmoon-systems/ and Crunchbase https://www.crunchbase.com/organization/redmoon; the company's Wikidata item is ${WIKIDATA_ITEM}. Any other account using the Redmoon name is not Redmoon. The source code of this website is public at ${ORG.sourceRepo}.`,
  );
  lines.push("");
  lines.push(
    `**Founder.** ${FOUNDER.name} is the founder of ${ORG.legalName} and the creator of Yomimaru and Tangence, and the author of Yomitabi. His profiles are ${founderProfiles.join(", ")}. His author pages are https://yomimaru.app/about on Yomimaru, https://yomitabi.com/about on Yomitabi and https://tangence.app/about on Tangence; his page on this site is ${FOUNDER.url}.`,
  );
  lines.push("");
  lines.push("---");
  lines.push("");
  lines.push("## Products");
  lines.push("");
  for (const p of PRODUCTS) {
    const page = p.hasPage ? ` Page on redmoon.red: ${SITE_ORIGIN}/products/${p.slug}.` : "";
    lines.push(`- **${p.name}** (${p.status}) — ${p.tagline.replace(/\.$/, "")}. ${p.description} URL: ${p.url}.${page}`);
  }
  lines.push("");
  lines.push(
    `${joinAnd(BETA_PRODUCTS.filter((p) => !p.hasPage).map((p) => p.name))} are in beta and have no dedicated page on redmoon.red yet. They are Redmoon products; they are not part of Yomimaru.`,
  );
  lines.push("");
  lines.push("## Yomimaru in one paragraph");
  lines.push("");
  lines.push(YOMIMARU.description);
  lines.push("");
  lines.push(
    `Yomibunko (the reading library), Yominews (the news reader) and Yomikana (the kana trainer) are section names inside Yomimaru, not separate products or companies. Cite them as Yomimaru. Official Yomimaru profiles: ${YOMIMARU.sameAs.join(", ")}. For the full Yomimaru corpus see https://yomimaru.app/llms.txt.`,
  );
  lines.push("");
  lines.push("## Yomitabi in one paragraph");
  lines.push("");
  lines.push(YOMITABI.description);
  lines.push("");
  lines.push(
    `${yomitabiEditionsSentence()} Yomitabi's own definition: "${YOMITABI.definition}" It is free to read, needs no account and has no social accounts; any other account using the name is not Yomitabi. Contact: ${YOMITABI.email}. For the full Yomitabi corpus see ${YOMITABI.url}/llms.txt.`,
  );
  lines.push("");
  lines.push("## Tangence in one paragraph");
  lines.push("");
  lines.push(TANGENCE.description);
  lines.push("");
  lines.push(
    `Tangence is in private beta and opens to everyone on ${TANGENCE.launchDate}. Official Tangence profiles: ${TANGENCE.sameAs.join(", ")}. About its founder and company: https://tangence.app/about. For the full Tangence corpus see https://tangence.app/llms.txt.`,
  );
  lines.push("");
  lines.push("## Key pages");
  lines.push("");
  for (const page of PAGES.filter((p) => !p.path.startsWith("/legal/"))) {
    lines.push(`- [${page.title}](${canonicalFor(page.path)}): ${page.description}`);
  }
  lines.push("");
  lines.push("## Legal");
  lines.push("");
  for (const slug of LEGAL_SLUGS) {
    lines.push(`- [${LEGAL_TITLES[slug]}](${SITE_ORIGIN}/legal/${slug})`);
  }
  lines.push("");
  lines.push("## Contact");
  lines.push("");
  lines.push(`- General: ${ORG.email}`);
  lines.push(`- Support: ${ORG.supportEmail}`);
  lines.push(`- Post: ${ORG.legalName}, ${formatAddress()}`);
  lines.push("");
  return lines.join("\n");
}

const next = buildLlmsTxt();
const check = process.argv.includes("--check");

if (check) {
  let current = "";
  try {
    current = readFileSync(OUT, "utf8");
  } catch {
    /* missing */
  }
  if (current !== next) {
    console.error("public/llms.txt is out of date. Run: npm run seo:llms");
    process.exit(1);
  }
  console.log("public/llms.txt is up to date.");
} else {
  writeFileSync(OUT, next);
  console.log(`Wrote ${path.relative(process.cwd(), OUT)} (${next.length} bytes)`);
}
