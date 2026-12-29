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
import {
  SectionTitle,
  EclipseSeparator,
  SyzygyPlate,
  SocialGlyph,
} from "@/components/ds";

export const metadata: Metadata = pageMetadata("/about");

const FOUNDER_PROFILES = [
  { label: "LinkedIn", platform: "linkedin", url: "https://www.linkedin.com/in/maxime-pitaval-1a298a390" },
  { label: "GitHub", platform: "github", url: "https://github.com/0xKlyyze" },
  { label: "X (Twitter)", platform: "x", url: "https://x.com/maximeptvl" },
  { label: "About on yomimaru.app", platform: "globe", url: "https://yomimaru.app/about" },
  { label: "Author on yomitabi.com", platform: "globe", url: YOMITABI_AUTHOR_PAGE },
];

const inlineLink = "text-rm-ink transition-colors hover:text-rm-vermilion";

export default function AboutPage() {
  return (
    <PageShell>
      <JsonLd graph={aboutGraph()} />
      <Breadcrumbs
        items={[
          { name: "Redmoon", href: "/" },
          { name: "About", href: "/about" },
        ]}
      />

      {/* Centered Studio Masthead */}
      <header className="text-center">
        <h1 className="font-display text-4xl font-semibold tracking-[-0.035em] text-rm-ink md:text-5xl">
          About Redmoon
        </h1>
        <p className="mx-auto mt-3.5 max-w-lg font-editorial text-2xl italic text-rm-ink-secondary">
          {ORG.tagline}
        </p>

        <p className="mx-auto mt-7 max-w-[600px] text-base leading-[1.8] text-rm-ink-secondary">
          Redmoon is an independent software studio. Its legal entity is{" "}
          {ORG.legalName}, a private limited company registered in Tallinn,
          Estonia. It was founded by {FOUNDER.name}, who started building the
          first products in {ORG.buildingSince} and incorporated the company in
          May 2026.
        </p>
        <p className="mx-auto mt-4 max-w-[600px] text-sm leading-[1.8] text-rm-ink-muted md:text-[15px]">
          {ORG.descriptionLong}
        </p>
      </header>

      <EclipseSeparator />

      {/* 01 What We Make */}
      <section aria-labelledby="what-we-make">
        <SectionTitle id="what-we-make" index="01" title="What we make" />
        <p className="mx-auto mt-6 max-w-[600px] text-center text-sm leading-[1.8] text-rm-ink-secondary md:text-[15px]">
          <Link href="/products/yomimaru" className={inlineLink}>
            {YOMIMARU.name}
          </Link>{" "}
          is Redmoon&apos;s commercial product: a Japanese reading app at{" "}
          <a href={YOMIMARU.url} rel="noopener" className={inlineLink}>
            yomimaru.app
          </a>
          .{" "}
          <Link href="/products/yomitabi" className={inlineLink}>
            {YOMITABI.name}
          </Link>{" "}
          is its free travel journal of Japan, written by the founder, at{" "}
          <a href={YOMITABI.url} rel="noopener" className={inlineLink}>
            yomitabi.com
          </a>
          .{" "}
          <Link href="/products/tangence" className={inlineLink}>
            {TANGENCE.name}
          </Link>{" "}
          (formerly {TANGENCE.formerName}) is a task manager for solo founders
          who build with AI coding agents, at{" "}
          <a href={TANGENCE.url} rel="noopener" className={inlineLink}>
            tangence.app
          </a>
          . {joinAnd(BETA_PRODUCTS.map((p) => p.name))} are in beta. See{" "}
          <Link href="/products" className={inlineLink}>
            all products
          </Link>
          .
        </p>
      </section>

      {/* 02 Founder */}
      <section aria-labelledby="founder" className="mt-18">
        <SectionTitle id="founder" index="02" title="Founder" />

        <SyzygyPlate accentColor="#DB1A1C" className="mx-auto mt-8 max-w-[620px] p-6 text-center md:p-8">
          <h3 id="maxime-pitaval" className="font-display text-2xl font-semibold text-rm-ink">
            {FOUNDER.name}
          </h3>
          <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-rm-ink-muted">
            {FOUNDER.jobTitle}, {ORG.legalName}
          </p>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-[1.8] text-rm-ink-secondary md:text-[15px]">
            {FOUNDER.description}
          </p>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs">
            {FOUNDER_PROFILES.map((p) => (
              <li key={p.url}>
                <a
                  href={p.url}
                  rel="me noopener"
                  className="group inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                >
                  <SocialGlyph
                    platform={p.platform}
                    className="h-3.5 w-3.5 text-rm-ink-muted transition-colors group-hover:text-rm-vermilion"
                  />
                  <span>{p.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </SyzygyPlate>
      </section>

      <EclipseSeparator />

      {/* 03 Company Details */}
      <section aria-labelledby="company-details">
        <SectionTitle id="company-details" index="03" title="Company details" />

        <dl className="mx-auto mt-9 grid max-w-[600px] gap-x-8 gap-y-4 text-sm md:grid-cols-[160px_1fr]">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Brand name
          </dt>
          <dd className="text-rm-ink">{ORG.name}</dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Legal name
          </dt>
          <dd className="text-rm-ink">{ORG.legalName}</dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Legal form
          </dt>
          <dd className="text-rm-ink-secondary">{ORG.legalForm}</dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Registry code
          </dt>
          <dd className="text-rm-ink-secondary">
            <span className="font-mono text-xs text-rm-ink">{ORG.registryCode}</span> (
            <a href={ORG.registerUrl} rel="noopener" className={inlineLink}>
              Estonian e-Business Register
            </a>
            )
          </dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            EUID
          </dt>
          <dd className="font-mono text-xs text-rm-ink-secondary">{ORG.euid}</dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Registered
          </dt>
          <dd className="text-rm-ink-secondary">13 May 2026</dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Registered address
          </dt>
          <dd className="text-rm-ink-secondary">{formatAddress()}</dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            VAT
          </dt>
          <dd className="text-rm-ink-secondary">Not liable to VAT</dd>
        </dl>
      </section>

      {/* 04 Contact */}
      <section aria-labelledby="contact" className="mt-18">
        <SectionTitle id="contact" index="04" title="Contact" />

        <ul className="mx-auto mt-8 max-w-[540px] space-y-3.5 text-sm text-rm-ink-secondary">
          <li className="flex items-center justify-center gap-2.5">
            <SocialGlyph platform="email" className="h-4 w-4 text-rm-ink-muted" />
            <span>
              General enquiries:{" "}
              <a href={`mailto:${ORG.email}`} className={inlineLink}>
                {ORG.email}
              </a>
            </span>
          </li>
          <li className="flex items-center justify-center gap-2.5">
            <SocialGlyph platform="support" className="h-4 w-4 text-rm-ink-muted" />
            <span>
              Support:{" "}
              <a href={`mailto:${ORG.supportEmail}`} className={inlineLink}>
                {ORG.supportEmail}
              </a>
            </span>
          </li>
          <li className="flex items-center justify-center gap-2.5">
            <SocialGlyph platform="phone" className="h-4 w-4 text-rm-ink-muted" />
            <span>
              Phone:{" "}
              <a href={`tel:${ORG.telephone}`} className={inlineLink}>
                {ORG.telephone}
              </a>
            </span>
          </li>
          <li className="text-center text-rm-ink-muted">
            Post: {ORG.legalName}, {formatAddress()}
          </li>
        </ul>

        <p className="mx-auto mt-8 max-w-[580px] text-center text-sm leading-[1.8] text-rm-ink-muted">
          Official Redmoon profiles:{" "}
          <a href="https://x.com/redmoonsystems" rel="me noopener" className={inlineLink}>
            X @redmoonsystems
          </a>
          {", "}
          <a href="https://www.linkedin.com/company/redmoon-systems/" rel="me noopener" className={inlineLink}>
            LinkedIn
          </a>
          {" and "}
          <a href="https://www.crunchbase.com/organization/redmoon" rel="noopener" className={inlineLink}>
            Crunchbase
          </a>
          ; the company&apos;s{" "}
          <a href={WIKIDATA_ITEM} rel="noopener" className={inlineLink}>
            Wikidata item
          </a>{" "}
          is Q141451530. Any other account using the Redmoon name is not us.
        </p>
      </section>
    </PageShell>
  );
}
