import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import { Button, InlineLink } from "@/components/ds/Button";
import { SectionHeading } from "@/components/ds/KeyValue";
import { StatusLabel } from "@/components/ds/StatusLabel";
import { yomimaruProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, YOMIMARU } from "@/lib/seo/entities";

export const metadata: Metadata = pageMetadata("/products/yomimaru");

const PROFILE_LABELS: Record<string, string> = {
  "https://x.com/yomimaruApp": "X @yomimaruApp",
  "https://www.youtube.com/@YomimaruApp": "YouTube @YomimaruApp",
  "https://www.linkedin.com/company/yomimaru/": "LinkedIn",
  "https://www.producthunt.com/products/yomimaru": "Product Hunt",
  "https://www.crunchbase.com/organization/yomimaru": "Crunchbase",
  [YOMIMARU.wikidata]: "Wikidata Q140355695",
};

const linkClass = "text-ink hover:text-crimson transition-colors duration-160 ease-optical";
const bodyClass = "mt-4 max-w-2xl text-[15px] leading-[1.7] text-ink-secondary";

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

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink md:text-4xl">
          Yomimaru
        </h1>
        <StatusLabel status="Live" />
      </div>
      <p className="mt-2 text-base text-ink-secondary md:text-lg">{YOMIMARU.tagline}</p>

      <p className="mt-6 max-w-2xl text-[15.5px] leading-[1.7] text-ink-secondary">
        {YOMIMARU.description}
      </p>
      <p className={bodyClass}>
        Yomimaru is made and operated by {ORG.legalName}, the company behind Redmoon, and was created by{" "}
        <Link href="/about" className={linkClass}>{FOUNDER.name}</Link>. It lives at{" "}
        <a href={YOMIMARU.url} rel="noopener" className={linkClass}>yomimaru.app</a> with its
        own account, pricing, terms and privacy policy.
      </p>

      <div className="mt-7">
        <Button href={YOMIMARU.url} rel="noopener" variant="primary" size="md" arrow="up-right">
          Open Yomimaru
        </Button>
      </div>

      <section aria-labelledby="inside" className="mt-14">
        <SectionHeading id="inside">Inside Yomimaru</SectionHeading>
        <p className={bodyClass}>
          Yomibunko, Yominews and Yomikana are sections inside Yomimaru, not separate products or companies. They
          share one account and one team.
        </p>
        <ul className="mt-5 space-y-3 text-[14.5px] text-ink-secondary max-w-2xl">
          {YOMIMARU.sections.map((s) => (
            <li key={s.url}>
              <a href={s.url} rel="noopener" className="font-medium text-ink hover:text-crimson transition-colors duration-160 ease-optical">
                {s.name}
              </a>
              <p className="mt-0.5 text-[14px] text-ink-muted">{s.what}.</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="links" className="mt-14">
        <SectionHeading id="links">Key pages</SectionHeading>
        <ul className="mt-4 space-y-2.5 text-sm">
          {YOMIMARU.keyPages.map((p) => (
            <li key={p.url}>
              <InlineLink href={p.url} rel="noopener" arrow="up-right">
                {p.name}
              </InlineLink>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="profiles" className="mt-14">
        <SectionHeading id="profiles">Official Yomimaru profiles</SectionHeading>
        <p className="mt-4 max-w-2xl text-[14px] leading-[1.7] text-ink-muted">
          These are the only accounts that belong to Yomimaru. Any other account using the name is not Yomimaru.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2.5 font-mono text-xs">
          {YOMIMARU.sameAs.map((url) => (
            <li key={url}>
              <InlineLink href={url} rel="noopener" tone="accent" arrow="up-right">
                {PROFILE_LABELS[url] ?? url}
              </InlineLink>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
