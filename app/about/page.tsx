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
  PageHero,
  SectionHeading,
  SpecList,
  SocialIcon,
} from "@/components/ds";

export const metadata: Metadata = pageMetadata("/about");

const FOUNDER_PROFILES = [
  { label: "LinkedIn", url: "https://www.linkedin.com/in/maxime-pitaval-1a298a390" },
  { label: "GitHub", url: "https://github.com/0xKlyyze" },
  { label: "X", url: "https://x.com/maximeptvl" },
  { label: "About page on yomimaru.app", url: "https://yomimaru.app/about" },
  { label: "Author page on yomitabi.com", url: YOMITABI_AUTHOR_PAGE },
];

const inlineLinkClass =
  "text-rm-ink underline decoration-rm-border-strong underline-offset-4 transition-colors hover:decoration-rm-crimson";

export default function AboutPage() {
  return (
    <PageShell>
      <JsonLd graph={aboutGraph()} />

      <PageHero
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: "Redmoon", href: "/" },
              { name: "About", href: "/about" },
            ]}
          />
        }
        title="About Redmoon"
        subtitle={`${ORG.legalName} — an independent software studio registered in Tallinn, Estonia.`}
      />

      <div className="mt-12 space-y-4 text-[15px] leading-relaxed text-rm-ink-secondary md:text-base">
        <p>
          Redmoon is an independent software studio. Its legal entity is {ORG.legalName}, a private limited
          company registered in Tallinn, Estonia. It was founded by {FOUNDER.name}, who started building the
          first products in {ORG.buildingSince} and incorporated the company in May 2026.
        </p>
        <p className="text-rm-ink-muted">{ORG.descriptionLong}</p>
      </div>

      <section aria-labelledby="what-we-make" className="mt-14">
        <SectionHeading id="what-we-make">What we make</SectionHeading>
        <p className="mt-4 text-sm leading-relaxed text-rm-ink-secondary md:text-[15px]">
          <Link href="/products/yomimaru" className={inlineLinkClass}>
            {YOMIMARU.name}
          </Link>{" "}
          is Redmoon&apos;s commercial product: a Japanese reading app at{" "}
          <a href={YOMIMARU.url} rel="noopener" className={inlineLinkClass}>
            yomimaru.app
          </a>
          .{" "}
          <Link href="/products/yomitabi" className={inlineLinkClass}>
            {YOMITABI.name}
          </Link>{" "}
          is its free travel journal of Japan, written by the founder, at{" "}
          <a href={YOMITABI.url} rel="noopener" className={inlineLinkClass}>
            yomitabi.com
          </a>
          .{" "}
          <Link href="/products/tangence" className={inlineLinkClass}>
            {TANGENCE.name}
          </Link>{" "}
          (formerly {TANGENCE.formerName}) is a task manager for solo founders who build with AI coding
          agents, at{" "}
          <a href={TANGENCE.url} rel="noopener" className={inlineLinkClass}>
            tangence.app
          </a>
          . {joinAnd(BETA_PRODUCTS.map((p) => p.name))} are in beta. See{" "}
          <Link href="/products" className={inlineLinkClass}>
            all products
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="founder" className="mt-14">
        <SectionHeading id="founder">Founder</SectionHeading>
        <h3 id="maxime-pitaval" className="mt-5 font-display text-lg font-semibold text-rm-ink">
          {FOUNDER.name}
        </h3>
        <p className="mt-1 text-xs text-rm-ink-muted">
          {FOUNDER.jobTitle}, {ORG.legalName}
        </p>
        <p className="mt-4 text-sm leading-relaxed text-rm-ink-secondary md:text-[15px]">
          {FOUNDER.description}
        </p>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
          {FOUNDER_PROFILES.map((p) => (
            <li key={p.url}>
              <a
                href={p.url}
                rel="me noopener"
                className="inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-crimson-text"
              >
                <SocialIcon platform={p.url} size={15} />
                <span>{p.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="company-details" className="mt-14">
        <SectionHeading id="company-details">Company details</SectionHeading>
        <SpecList
          className="mt-5"
          rows={[
            { label: "Brand name", value: ORG.name },
            { label: "Legal name", value: ORG.legalName },
            { label: "Legal form", value: ORG.legalForm },
            {
              label: "Registry code",
              value: (
                <>
                  <span className="font-mono tabular-nums">{ORG.registryCode}</span> (
                  <a href={ORG.registerUrl} rel="noopener" className={inlineLinkClass}>
                    Estonian e-Business Register
                  </a>
                  )
                </>
              ),
            },
            { label: "EUID", value: ORG.euid, mono: true },
            { label: "Registered", value: "13 May 2026" },
            { label: "Registered address", value: formatAddress() },
            { label: "VAT", value: "Not liable to VAT" },
          ]}
        />
      </section>

      <section aria-labelledby="contact" className="mt-14">
        <SectionHeading id="contact">Contact</SectionHeading>
        <ul className="mt-5 space-y-3 text-sm text-rm-ink-secondary">
          <li className="flex items-center gap-2.5">
            <SocialIcon platform="email" size={15} className="text-rm-ink-muted" />
            <span>
              General enquiries:{" "}
              <a href={`mailto:${ORG.email}`} className={inlineLinkClass}>
                {ORG.email}
              </a>
            </span>
          </li>
          <li className="flex items-center gap-2.5">
            <SocialIcon platform="email" size={15} className="text-rm-ink-muted" />
            <span>
              Support:{" "}
              <a href={`mailto:${ORG.supportEmail}`} className={inlineLinkClass}>
                {ORG.supportEmail}
              </a>
            </span>
          </li>
          <li className="flex items-center gap-2.5">
            <SocialIcon platform="phone" size={15} className="text-rm-ink-muted" />
            <span>
              Phone:{" "}
              <a href={`tel:${ORG.telephone}`} className={`${inlineLinkClass} font-mono tabular-nums`}>
                {ORG.telephone}
              </a>
            </span>
          </li>
          <li className="text-rm-ink-muted">
            Post: {ORG.legalName}, {formatAddress()}
          </li>
        </ul>

        <p className="mt-6 text-sm leading-relaxed text-rm-ink-secondary">
          Official Redmoon profiles:{" "}
          <a href="https://x.com/redmoonsystems" rel="me noopener" className={inlineLinkClass}>
            X @redmoonsystems
          </a>
          {", "}
          <a href="https://www.linkedin.com/company/redmoon-systems/" rel="me noopener" className={inlineLinkClass}>
            LinkedIn
          </a>
          {" and "}
          <a href="https://www.crunchbase.com/organization/redmoon" rel="noopener" className={inlineLinkClass}>
            Crunchbase
          </a>
          ; the company&apos;s{" "}
          <a href={WIKIDATA_ITEM} rel="noopener" className={inlineLinkClass}>
            Wikidata item
          </a>{" "}
          is Q141451530. Any other account using the Redmoon name is not us.
        </p>
      </section>
    </PageShell>
  );
}
