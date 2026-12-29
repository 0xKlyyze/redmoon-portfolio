import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { yomimaruProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, YOMIMARU } from "@/lib/seo/entities";
import {
  ActionLink,
  SectionTitle,
  EclipseSeparator,
  SyzygyPlate,
  SocialGlyph,
  ArrowUpRightGlyph,
} from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products/yomimaru");

const PROFILE_META: Record<string, { label: string; platform: string }> = {
  "https://x.com/yomimaruApp": { label: "X @yomimaruApp", platform: "x" },
  "https://www.youtube.com/@YomimaruApp": { label: "YouTube @YomimaruApp", platform: "youtube" },
  "https://www.linkedin.com/company/yomimaru/": { label: "LinkedIn", platform: "linkedin" },
  "https://www.producthunt.com/products/yomimaru": { label: "Product Hunt", platform: "producthunt" },
  "https://www.crunchbase.com/organization/yomimaru": { label: "Crunchbase", platform: "crunchbase" },
  [YOMIMARU.wikidata]: { label: "Wikidata Q140355695", platform: "wikidata" },
};

export default function YomimaruPage() {
  return (
    <PageShell>
      <JsonLd graph={yomimaruProductGraph()} />
      <Breadcrumbs
        items={[
          { name: "Redmoon", href: "/" },
          { name: "Products", href: "/products" },
          { name: "Yomimaru", href: "/products/yomimaru" },
        ]}
      />

      {/* Centered Product Masthead */}
      <header className="text-center">
        <div className="mb-4 flex justify-center">
          <StatusBadge status="Live" />
        </div>
        <h1 className="font-display text-4xl font-semibold tracking-[-0.035em] text-rm-ink md:text-5xl">
          Yomimaru
        </h1>
        <p className="mx-auto mt-3.5 max-w-lg font-editorial text-2xl italic text-rm-ink-secondary">
          {YOMIMARU.tagline}
        </p>

        <p className="mx-auto mt-7 max-w-[600px] text-base leading-[1.8] text-rm-ink-secondary">
          {YOMIMARU.description}
        </p>
        <p className="mx-auto mt-4 max-w-[600px] text-sm leading-[1.8] text-rm-ink-muted md:text-[15px]">
          Yomimaru is made and operated by {ORG.legalName}, the company behind
          Redmoon, and was created by{" "}
          <Link href="/about" className="text-rm-ink transition-colors hover:text-rm-vermilion">
            {FOUNDER.name}
          </Link>
          . It lives at{" "}
          <a
            href={YOMIMARU.url}
            rel="noopener"
            className="text-rm-ink transition-colors hover:text-rm-vermilion"
          >
            yomimaru.app
          </a>{" "}
          with its own account, pricing, terms and privacy policy.
        </p>

        <div className="mt-8 flex justify-center">
          <ActionLink href={YOMIMARU.url} variant="primary" size="md" external rel="noopener">
            Open Yomimaru
          </ActionLink>
        </div>
      </header>

      <EclipseSeparator />

      {/* 01 Inside Yomimaru */}
      <section aria-labelledby="inside">
        <SectionTitle
          id="inside"
          index="01"
          title="Inside Yomimaru"
          subtitle="Yomibunko, Yominews and Yomikana are sections inside Yomimaru, not separate products or companies. They share one account and one team."
        />

        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {YOMIMARU.sections.map((s, idx) => (
            <li key={s.url}>
              <SyzygyPlate interactive className="h-full p-5">
                <span className="font-mono text-[10px] tracking-[0.16em] text-rm-vermilion">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-rm-ink">
                  <a
                    href={s.url}
                    rel="noopener"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-rm-vermilion"
                  >
                    <span>{s.name}</span>
                    <ArrowUpRightGlyph className="h-3 w-3 text-rm-ink-muted" />
                  </a>
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-rm-ink-secondary">
                  {s.what.charAt(0).toUpperCase() + s.what.slice(1)}.
                </p>
              </SyzygyPlate>
            </li>
          ))}
        </ul>
      </section>

      {/* 02 Key Pages */}
      <section aria-labelledby="links" className="mt-18">
        <SectionTitle id="links" index="02" title="Key Pages" />

        <ul className="mx-auto mt-8 max-w-md divide-y divide-[var(--rm-rule-subtle)]">
          {YOMIMARU.keyPages.map((p) => (
            <li key={p.url}>
              <a
                href={p.url}
                rel="noopener"
                className="group flex items-center justify-between py-3.5 text-sm text-rm-ink-secondary transition-colors hover:text-rm-ink"
              >
                <span>{p.name}</span>
                <ArrowUpRightGlyph className="h-3.5 w-3.5 text-rm-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rm-ink" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 03 Official Profiles */}
      <section aria-labelledby="profiles" className="mt-18">
        <SectionTitle
          id="profiles"
          index="03"
          title="Official Yomimaru Profiles"
          subtitle="These are the only accounts that belong to Yomimaru. Any other account using the name is not Yomimaru."
        />

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3.5 text-sm">
          {YOMIMARU.sameAs.map((url) => {
            const meta = PROFILE_META[url] ?? { label: url, platform: "globe" };
            return (
              <li key={url}>
                <a
                  href={url}
                  rel="noopener"
                  className="group inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                >
                  <SocialGlyph
                    platform={meta.platform}
                    className="h-4 w-4 text-rm-ink-muted transition-colors group-hover:text-rm-vermilion"
                  />
                  <span>{meta.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </PageShell>
  );
}
