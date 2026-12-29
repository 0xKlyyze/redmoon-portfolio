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
  CornerCard,
  EditorialHero,
  KeyValueList,
  SectionHeader,
  SocialIcon,
  socialKindFromUrl,
} from "@/components/ds";

export const metadata: Metadata = pageMetadata("/about");

const FOUNDER_PROFILES = [
  { label: "LinkedIn", url: "https://www.linkedin.com/in/maxime-pitaval-1a298a390" },
  { label: "GitHub", url: "https://github.com/0xKlyyze" },
  { label: "X (Twitter)", url: "https://x.com/maximeptvl" },
  { label: "About page on yomimaru.app", url: "https://yomimaru.app/about" },
  { label: "Author page on yomitabi.com", url: YOMITABI_AUTHOR_PAGE },
];

const inlineLink =
  "text-ink-primary underline decoration-white/20 underline-offset-4 transition-colors hover:decoration-white";

export default function AboutPage() {
  return (
    <PageShell>
      <JsonLd graph={aboutGraph()} />
      <Breadcrumbs items={[{ name: "Redmoon", href: "/" }, { name: "About", href: "/about" }]} />

      <EditorialHero
        title="About Redmoon"
        subtitle={
          <>
            Redmoon is an independent software studio. Its legal entity is {ORG.legalName}, a
            private limited company registered in Tallinn, Estonia. Founded by {FOUNDER.name}, who
            started building the first products in {ORG.buildingSince} and incorporated the company
            in May 2026.
          </>
        }
      />

      <p className="mx-auto mt-8 max-w-2xl text-center text-[14.5px] leading-[1.7] text-ink-tertiary sm:text-[15px]">
        {ORG.descriptionLong}
      </p>

      <section aria-labelledby="what-we-make" className="mt-16">
        <SectionHeader id="what-we-make" title="What we make" />
        <p className="mt-3 text-[14.5px] leading-[1.72] text-ink-secondary sm:text-[15px]">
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
          (formerly {TANGENCE.formerName}) is a task manager for solo founders who build with AI
          coding agents, at{" "}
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

      <section aria-labelledby="founder" className="mt-16">
        <SectionHeader id="founder" title="Founder" />
        <CornerCard className="mt-5 p-6">
          <h3
            id="maxime-pitaval"
            className="text-[18px] font-medium tracking-[-0.02em] text-ink-primary"
          >
            {FOUNDER.name}
          </h3>
          <p className="mt-1 font-mono text-[12px] text-ink-tertiary">
            {FOUNDER.jobTitle}, {ORG.legalName}
          </p>
          <p className="mt-4 text-[14.5px] leading-[1.7] text-ink-secondary">
            {FOUNDER.description}
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {FOUNDER_PROFILES.map((profile) => (
              <li key={profile.url}>
                <a
                  href={profile.url}
                  rel="me noopener"
                  className="rm-occult-item inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-ground/70 px-3 py-1.5 text-[12.5px] text-ink-secondary transition-colors hover:border-white/[0.16] hover:text-ink-primary"
                >
                  <SocialIcon kind={socialKindFromUrl(profile.url)} size={13} />
                  <span>{profile.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </CornerCard>
      </section>

      <section aria-labelledby="company-details" className="mt-16">
        <SectionHeader id="company-details" title="Company details" />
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
                  <span className="font-mono tabular-nums">{ORG.registryCode}</span> (
                  <a href={ORG.registerUrl} rel="noopener" className={inlineLink}>
                    Estonian e-Business Register
                  </a>
                  )
                </>
              ),
            },
            { label: "EUID", value: <span className="font-mono">{ORG.euid}</span> },
            { label: "Registered", value: "13 May 2026" },
            { label: "Registered address", value: formatAddress() },
            { label: "VAT", value: "Not liable to VAT" },
          ]}
        />
      </section>

      <section aria-labelledby="contact" className="mt-16">
        <SectionHeader id="contact" title="Contact" />
        <KeyValueList
          className="mt-5"
          items={[
            {
              label: "General enquiries",
              value: (
                <a
                  href={`mailto:${ORG.email}`}
                  className="inline-flex items-center gap-1.5 text-ink-primary transition-colors hover:text-vermilion-bright"
                >
                  <SocialIcon kind="email" size={14} className="text-ink-tertiary" />
                  <span>{ORG.email}</span>
                </a>
              ),
            },
            {
              label: "Support",
              value: (
                <a
                  href={`mailto:${ORG.supportEmail}`}
                  className="inline-flex items-center gap-1.5 text-ink-primary transition-colors hover:text-vermilion-bright"
                >
                  <SocialIcon kind="email" size={14} className="text-ink-tertiary" />
                  <span>{ORG.supportEmail}</span>
                </a>
              ),
            },
            {
              label: "Phone",
              value: (
                <a
                  href={`tel:${ORG.telephone}`}
                  className="font-mono text-ink-primary transition-colors hover:text-vermilion-bright"
                >
                  {ORG.telephone}
                </a>
              ),
            },
            { label: "Post", value: `${ORG.legalName}, ${formatAddress()}` },
          ]}
        />

        <p className="mt-6 text-[13.5px] leading-[1.7] text-ink-tertiary">
          Official Redmoon profiles:{" "}
          <a href="https://x.com/redmoonsystems" rel="me noopener" className={inlineLink}>
            X @redmoonsystems
          </a>
          {", "}
          <a
            href="https://www.linkedin.com/company/redmoon-systems/"
            rel="me noopener"
            className={inlineLink}
          >
            LinkedIn
          </a>
          {" and "}
          <a
            href="https://www.crunchbase.com/organization/redmoon"
            rel="noopener"
            className={inlineLink}
          >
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
