import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { LEGAL_SLUGS, LEGAL_TITLES, type LegalSlug } from "@/lib/seo/pages";

export interface LegalDoc {
  slug: LegalSlug;
  title: string;
  /** As printed in the document, e.g. "14 September 2026". */
  effectiveDate: string;
  version: string;
  /** Markdown body without the title and the metadata lines. */
  body: string;
}

const LEGAL_DIR = path.join(process.cwd(), "content", "legal");

export function isLegalSlug(value: string): value is LegalSlug {
  return (LEGAL_SLUGS as readonly string[]).includes(value);
}

export async function readLegalDoc(slug: LegalSlug): Promise<LegalDoc> {
  const raw = await fs.readFile(path.join(LEGAL_DIR, `${slug}.md`), "utf8");

  let title = LEGAL_TITLES[slug];
  let effectiveDate = "";
  let version = "";
  let titleSeen = false;
  const body: string[] = [];

  for (const line of raw.split("\n")) {
    if (!titleSeen) {
      const heading = line.match(/^#\s+(.+)$/);
      if (heading) {
        title = heading[1].trim();
        titleSeen = true;
        continue;
      }
    }
    const eff = line.match(/^\*\*Effective date:\*\*\s*(.+)$/);
    if (eff) {
      effectiveDate = eff[1].trim();
      continue;
    }
    const ver = line.match(/^\*\*Version:\*\*\s*(.+)$/);
    if (ver) {
      version = ver[1].trim();
      continue;
    }
    body.push(line);
  }

  return { slug, title, effectiveDate, version, body: body.join("\n").trim() };
}
