import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { yomimaruProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, YOMIMARU } from "@/lib/seo/entities";
import { ActionLink, FolioPlate, SectionHeading, SocialGlyph, TextActionLink } from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products/yomimaru");

const PROFILE_LABELS: Record<string, string> = {
  "https://x.com/yomimaruApp": "X @yomimaruApp",
  "https://www.youtube.com/@YomimaruApp": "YouTube @YomimaruApp",
  "https://www.linkedin.com/company/yomimaru/": "LinkedIn",
  "https://www.producthunt.com/products/yomimaru": "Product Hunt",
  "https://www.crunchbase.com/organization/yomimaru": "Crunchbase",
  [YOMIMARU.wikidata]: "Wikidata Q140355695",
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

      <header className="text-center">
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <h1 className="font-display text-4xl md:text-5xl font-bold tracking-[-0.03em] text-chalk">
            Yomimaru
          </h1>
          <StatusBadge status="Live" />
        </div>
        <p className="mt-3 text-lg md:text-xl font-medium text-chalk-muted">{YOMIMARU.tagline}</p>

        <div className="mt-8 max-w-2xl mx-auto space-y-4 text-left text-base leading-[1.72] text-chalk-muted">
          <p className="text-chalk/95">{YOMIMARU.description}</p>
          <p>
            Yomimaru is made and operated by {ORG.legalName}, the company behind Redmoon, and was created by{" "}
            <Link href="/about" className="rm-prose-link">{FOUNDER.name}</Link>. It lives at{" "}
            <a href={YOMIMARU.url} rel="noopener" className="rm-prose-link">yomimaru.app</a> with its own account,
            pricing, terms and privacy policy.
          </p>
        </div>

        <div className="mt-9 flex justify-center">
          <ActionLink href={YOMIMARU.url} rel="noopener" variant="primary" size="lg" external trailingArrow>
            Open Yomimaru
          </ActionLink>
        </div>
      </header>

      <section aria-labelledby="inside" className="mt-20">
        <SectionHeading
          id="inside"
          title="Inside Yomimaru"
          note="Yomibunko, Yominews and Yomikana are sections inside Yomimaru, not separate products or companies. They share one account and one team."
        />

        <FolioPlate chamfer="md" surface="umbra" className="mt-8" innerClassName="p-5 sm:p-6 md:p-8">
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {YOMIMARU.sections.map((s) => (
              <li key={s.url} className="min-w-0">
                <TextActionLink
                  href={s.url}
                  rel="noopener"
                  tone="secondary"
                  external
                  className="font-display text-base font-semibold"
                >
                  {s.name}
                </TextActionLink>
                <p className="mt-1.5 text-sm leading-relaxed text-chalk-muted capitalize">{s.what}.</p>
              </li>
            ))}
          </ul>
        </FolioPlate>
      </section>

      <section aria-labelledby="links" className="mt-20">
        <SectionHeading id="links" title="Key pages" />

        <ul className="mt-8 max-w-xl mx-auto divide-y divide-[var(--rm-rule-subtle)] text-sm">
          {YOMIMARU.keyPages.map((p) => (
            <li key={p.url} className="min-w-0">
              <a
                href={p.url}
                rel="noopener"
                className="group py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 text-chalk hover:text-white transition-colors"
              >
                <span className="font-medium group-hover:text-vermilion-ink transition-colors">
                  {p.name}
                </span>
                <span className="font-mono text-xs text-chalk-quiet truncate">
                  {p.url.replace("https://", "")}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="profiles" className="mt-20">
        <SectionHeading
          id="profiles"
          title="Official Yomimaru profiles"
          note="These are the only accounts that belong to Yomimaru. Any other account using the name is not Yomimaru."
        />

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3.5 text-sm">
          {YOMIMARU.sameAs.map((url) => (
            <li key={url}>
              <a
                href={url}
                rel="noopener"
                className="inline-flex items-center gap-2 text-chalk-muted hover:text-chalk transition-colors py-1"
              >
                <SocialGlyph platform={url} className="w-4 h-4 text-chalk-quiet" />
                <span>{PROFILE_LABELS[url] ?? url}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
