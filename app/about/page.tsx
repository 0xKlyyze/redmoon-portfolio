import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import { aboutGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  ORG,
  FOUNDER,
  YOMIMARU,
  YOMITABI,
  YOMITABI_AUTHOR_PAGE,
  TANGENCE,
  BETA_PRODUCTS,
  formatAddress,
  WIKIDATA_ITEM,
  joinAnd,
} from "@/lib/seo/entities";
import { FolioPlate, SectionHeading, SocialGlyph } from "@/components/ds";

export const metadata: Metadata = pageMetadata("/about");

const FOUNDER_PROFILES = [
  { label: "LinkedIn", url: "https://www.linkedin.com/in/maxime-pitaval-1a298a390", platform: "linkedin" },
  { label: "GitHub", url: "https://github.com/0xKlyyze", platform: "github" },
  { label: "X (Twitter)", url: "https://x.com/maximeptvl", platform: "x" },
  { label: "About page on yomimaru.app", url: "https://yomimaru.app/about", platform: "globe" },
  { label: "Author page on yomitabi.com", url: YOMITABI_AUTHOR_PAGE, platform: "globe" },
];

export default function AboutPage() {
  return (
    <PageShell>
      <JsonLd graph={aboutGraph()} />
      <Breadcrumbs items={[{ name: "Redmoon", href: "/" }, { name: "About", href: "/about" }]} />

      <header className="text-center">
        <h1 className="font-display text-4xl md:text-5xl font-bold tracking-[-0.03em] text-chalk">
          About Redmoon
        </h1>
        <p className="mt-3 text-lg md:text-xl font-medium text-chalk-muted">{ORG.tagline}</p>

        <div className="mt-8 max-w-2xl mx-auto space-y-4 text-left text-base leading-[1.72] text-chalk-muted">
          <p className="text-chalk/95">
            Redmoon is an independent software studio. Its legal entity is {ORG.legalName}, a private limited
            company registered in Tallinn, Estonia. It was founded by {FOUNDER.name}, who started building the
            first products in {ORG.buildingSince} and incorporated the company in May 2026.
          </p>
          <p>{ORG.descriptionLong}</p>
        </div>
      </header>

      <section aria-labelledby="what-we-make" className="mt-20">
        <SectionHeading id="what-we-make" title="What we make" />
        <p className="mt-6 max-w-2xl mx-auto text-sm md:text-base leading-[1.72] text-chalk-muted">
          <Link href="/products/yomimaru" className="rm-prose-link">{YOMIMARU.name}</Link> is Redmoon&apos;s commercial
          product: a Japanese reading app at{" "}
          <a href={YOMIMARU.url} rel="noopener" className="rm-prose-link">yomimaru.app</a>.{" "}
          <Link href="/products/yomitabi" className="rm-prose-link">{YOMITABI.name}</Link> is its free travel journal of
          Japan, written by the founder, at{" "}
          <a href={YOMITABI.url} rel="noopener" className="rm-prose-link">yomitabi.com</a>.{" "}
          <Link href="/products/tangence" className="rm-prose-link">{TANGENCE.name}</Link> (formerly{" "}
          {TANGENCE.formerName}) is a task manager for solo founders who build with AI coding agents, at{" "}
          <a href={TANGENCE.url} rel="noopener" className="rm-prose-link">tangence.app</a>.{" "}
          {joinAnd(BETA_PRODUCTS.map((p) => p.name))} are in beta. See{" "}
          <Link href="/products" className="rm-prose-link">all products</Link>.
        </p>
      </section>

      <section aria-labelledby="founder" className="mt-20">
        <SectionHeading id="founder" title="Founder" />

        <FolioPlate chamfer="md" surface="umbra" className="mt-8" innerClassName="p-5 sm:p-6 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 id="maxime-pitaval" className="font-display text-xl font-semibold text-chalk">
              {FOUNDER.name}
            </h3>
            <span className="text-xs text-chalk-quiet">
              {FOUNDER.jobTitle}, {ORG.legalName}
            </span>
          </div>

          <p className="mt-4 text-sm md:text-[15px] leading-[1.68] text-chalk-muted">
            {FOUNDER.description}
          </p>

          <ul className="mt-6 pt-5 border-t border-[var(--rm-rule-subtle)] flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {FOUNDER_PROFILES.map((p) => (
              <li key={p.url}>
                <a
                  href={p.url}
                  rel="me noopener"
                  className="inline-flex items-center gap-2 text-chalk-muted hover:text-chalk transition-colors py-1"
                >
                  <SocialGlyph platform={p.platform} className="w-4 h-4 text-chalk-quiet" />
                  <span>{p.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </FolioPlate>
      </section>

      <section aria-labelledby="company-details" className="mt-20">
        <SectionHeading id="company-details" title="Company details" />

        <FolioPlate chamfer="md" surface="umbra" className="mt-8" innerClassName="p-5 sm:p-6 md:p-8">
          <dl className="grid grid-cols-1 gap-x-8 gap-y-3.5 text-sm text-chalk-muted md:grid-cols-[max-content_1fr]">
            <dt className="text-chalk-quiet">Brand name</dt>
            <dd className="text-chalk min-w-0">{ORG.name}</dd>

            <dt className="text-chalk-quiet">Legal name</dt>
            <dd className="text-chalk min-w-0">{ORG.legalName}</dd>

            <dt className="text-chalk-quiet">Legal form</dt>
            <dd className="min-w-0">{ORG.legalForm}</dd>

            <dt className="text-chalk-quiet">Registry code</dt>
            <dd className="min-w-0">
              <span className="font-mono tabular-data text-chalk">{ORG.registryCode}</span> (
              <a href={ORG.registerUrl} rel="noopener" className="rm-prose-link">
                Estonian e-Business Register
              </a>
              )
            </dd>

            <dt className="text-chalk-quiet">EUID</dt>
            <dd className="font-mono tabular-data min-w-0 break-all">{ORG.euid}</dd>

            <dt className="text-chalk-quiet">Registered</dt>
            <dd className="min-w-0">13 May 2026</dd>

            <dt className="text-chalk-quiet">Registered address</dt>
            <dd className="min-w-0">{formatAddress()}</dd>

            <dt className="text-chalk-quiet">VAT</dt>
            <dd className="min-w-0">Not liable to VAT</dd>
          </dl>
        </FolioPlate>
      </section>

      <section aria-labelledby="contact" className="mt-20">
        <SectionHeading id="contact" title="Contact" />

        <div className="mt-8 max-w-2xl mx-auto space-y-6">
          <ul className="space-y-3 text-sm text-chalk-muted">
            <li className="flex items-center gap-3 min-w-0">
              <SocialGlyph platform="email" className="w-4 h-4 text-chalk-quiet" />
              <span className="min-w-0 break-words">
                General enquiries:{" "}
                <a href={`mailto:${ORG.email}`} className="text-chalk hover:text-vermilion-ink transition-colors">
                  {ORG.email}
                </a>
              </span>
            </li>
            <li className="flex items-center gap-3 min-w-0">
              <SocialGlyph platform="email" className="w-4 h-4 text-chalk-quiet" />
              <span className="min-w-0 break-words">
                Support:{" "}
                <a href={`mailto:${ORG.supportEmail}`} className="text-chalk hover:text-vermilion-ink transition-colors">
                  {ORG.supportEmail}
                </a>
              </span>
            </li>
            <li className="flex items-center gap-3 min-w-0">
              <SocialGlyph platform="phone" className="w-4 h-4 text-chalk-quiet" />
              <span className="min-w-0 break-words">
                Phone:{" "}
                <a
                  href={`tel:${ORG.telephone}`}
                  className="text-chalk hover:text-vermilion-ink transition-colors font-mono tabular-data"
                >
                  {ORG.telephone}
                </a>
              </span>
            </li>
            <li className="flex items-start gap-3 min-w-0">
              <SocialGlyph platform="location" className="w-4 h-4 text-chalk-quiet mt-0.5" />
              <span className="min-w-0">
                Post: {ORG.legalName}, {formatAddress()}
              </span>
            </li>
          </ul>

          <p className="text-sm leading-[1.7] text-chalk-muted">
            Official Redmoon profiles:{" "}
            <a href="https://x.com/redmoonsystems" rel="me noopener" className="rm-prose-link">
              X @redmoonsystems
            </a>
            {", "}
            <a href="https://www.linkedin.com/company/redmoon-systems/" rel="me noopener" className="rm-prose-link">
              LinkedIn
            </a>
            {" and "}
            <a href="https://www.crunchbase.com/organization/redmoon" rel="noopener" className="rm-prose-link">
              Crunchbase
            </a>
            ; the company&apos;s{" "}
            <a href={WIKIDATA_ITEM} rel="noopener" className="rm-prose-link">
              Wikidata item
            </a>{" "}
            is Q141451530. Any other account using the Redmoon name is not us.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
