import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import { InlineLink } from "@/components/ds/Button";
import { KeyValueList, SectionHeading } from "@/components/ds/KeyValue";
import { aboutGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, YOMIMARU, YOMITABI, YOMITABI_AUTHOR_PAGE, TANGENCE, BETA_PRODUCTS, formatAddress, WIKIDATA_ITEM, joinAnd } from "@/lib/seo/entities";

export const metadata: Metadata = pageMetadata("/about");

const FOUNDER_PROFILES = [
  { label: "LinkedIn", url: "https://www.linkedin.com/in/maxime-pitaval-1a298a390" },
  { label: "GitHub", url: "https://github.com/0xKlyyze" },
  { label: "X (Twitter)", url: "https://x.com/maximeptvl" },
  { label: "About page on yomimaru.app", url: "https://yomimaru.app/about" },
  { label: "Author page on yomitabi.com", url: YOMITABI_AUTHOR_PAGE },
];

const linkClass = "text-ink hover:text-crimson transition-colors duration-160 ease-optical";
const bodyClass = "mt-4 max-w-2xl text-[15px] leading-[1.7] text-ink-secondary";

export default function AboutPage() {
  return (
    <PageShell>
      <JsonLd graph={aboutGraph()} />
      <Breadcrumbs items={[{ name: "Redmoon", href: "/" }, { name: "About", href: "/about" }]} />

      <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink md:text-4xl">
        About Redmoon
      </h1>
      <p className="mt-6 max-w-2xl text-[15.5px] leading-[1.7] text-ink-secondary">
        Redmoon is an independent software studio. Its legal entity is {ORG.legalName}, a private limited company
        registered in Tallinn, Estonia. It was founded by {FOUNDER.name}, who started building the first products in{" "}
        {ORG.buildingSince} and incorporated the company in May 2026.
      </p>
      <p className="mt-4 max-w-2xl text-[15px] leading-[1.7] text-ink-muted">{ORG.descriptionLong}</p>

      <section aria-labelledby="what-we-make" className="mt-14">
        <SectionHeading id="what-we-make">What we make</SectionHeading>
        <p className={bodyClass}>
          <Link href="/products/yomimaru" className={linkClass}>{YOMIMARU.name}</Link> is
          Redmoon&apos;s commercial product: a Japanese reading app at{" "}
          <a href={YOMIMARU.url} rel="noopener" className={linkClass}>yomimaru.app</a>.{" "}
          <Link href="/products/yomitabi" className={linkClass}>{YOMITABI.name}</Link> is its
          free travel journal of Japan, written by the founder, at{" "}
          <a href={YOMITABI.url} rel="noopener" className={linkClass}>yomitabi.com</a>.{" "}
          <Link href="/products/tangence" className={linkClass}>{TANGENCE.name}</Link>{" "}
          (formerly {TANGENCE.formerName}) is a task manager for solo founders who build with AI coding agents, at{" "}
          <a href={TANGENCE.url} rel="noopener" className={linkClass}>tangence.app</a>.{" "}
          {joinAnd(BETA_PRODUCTS.map((p) => p.name))} are in beta. See{" "}
          <Link href="/products" className={linkClass}>all products</Link>.
        </p>
      </section>

      <section aria-labelledby="founder" className="mt-14">
        <SectionHeading id="founder">Founder</SectionHeading>
        <h3 id="maxime-pitaval" className="mt-4 font-display text-lg font-medium text-ink">
          {FOUNDER.name}
        </h3>
        <p className="mt-1 font-mono text-xs text-ink-muted">
          {FOUNDER.jobTitle}, {ORG.legalName}
        </p>
        <p className={bodyClass}>{FOUNDER.description}</p>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 font-mono text-xs">
          {FOUNDER_PROFILES.map((p) => (
            <li key={p.url}>
              <InlineLink href={p.url} rel="me noopener" tone="accent" arrow="up-right">
                {p.label}
              </InlineLink>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="company-details" className="mt-14">
        <SectionHeading id="company-details">Company details</SectionHeading>
        <KeyValueList
          className="mt-5"
          items={[
            { label: "Brand name", value: ORG.name },
            { label: "Legal name", value: ORG.legalName },
            { label: "Legal form", value: ORG.legalForm },
            {
              label: "Registry code",
              value: (
                <>
                  {ORG.registryCode} (
                  <a href={ORG.registerUrl} rel="noopener" className={linkClass}>
                    Estonian e-Business Register
                  </a>
                  )
                </>
              ),
            },
            { label: "EUID", value: ORG.euid },
            { label: "Registered", value: "13 May 2026" },
            { label: "Registered address", value: formatAddress() },
            { label: "VAT", value: "Not liable to VAT" },
          ]}
        />
      </section>

      <section aria-labelledby="contact" className="mt-14">
        <SectionHeading id="contact">Contact</SectionHeading>
        <KeyValueList
          className="mt-5"
          items={[
            {
              label: "General enquiries",
              value: <InlineLink href={`mailto:${ORG.email}`}>{ORG.email}</InlineLink>,
            },
            {
              label: "Support",
              value: <InlineLink href={`mailto:${ORG.supportEmail}`}>{ORG.supportEmail}</InlineLink>,
            },
            {
              label: "Phone",
              value: <InlineLink href={`tel:${ORG.telephone}`}>{ORG.telephone}</InlineLink>,
            },
            { label: "Post", value: `${ORG.legalName}, ${formatAddress()}` },
          ]}
        />
        <p className="mt-5 max-w-2xl text-[14px] leading-[1.7] text-ink-muted">
          Official Redmoon profiles:{" "}
          <a href="https://x.com/redmoonsystems" rel="me noopener" className={linkClass}>X @redmoonsystems</a>
          {", "}
          <a href="https://www.linkedin.com/company/redmoon-systems/" rel="me noopener" className={linkClass}>LinkedIn</a>
          {" and "}
          <a href="https://www.crunchbase.com/organization/redmoon" rel="noopener" className={linkClass}>Crunchbase</a>;
          the company&apos;s{" "}
          <a href={WIKIDATA_ITEM} rel="noopener" className={linkClass}>Wikidata item</a>{" "}
          is Q141451530. Any other account using the Redmoon name is not us.
        </p>
      </section>
    </PageShell>
  );
}
