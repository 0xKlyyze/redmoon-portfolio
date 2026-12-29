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
  PageHeader,
  Rule,
  SectionHeading,
  SocialIcon,
  inferSocialKind,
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
  "text-ink-primary underline underline-offset-4 decoration-white/25 transition-colors hover:text-white hover:decoration-crimson";

export default function AboutPage() {
  return (
    <PageShell>
      <JsonLd graph={aboutGraph()} />
      <Breadcrumbs items={[{ name: "Redmoon", href: "/" }, { name: "About", href: "/about" }]} />

      <PageHeader title="About Redmoon" subtitle={ORG.tagline} />

      <div className="mt-12 space-y-4 text-base leading-relaxed text-ink-secondary">
        <p className="text-ink-primary/90">
          Redmoon is an independent software studio. Its legal entity is {ORG.legalName}, a private
          limited company registered in Tallinn, Estonia. It was founded by {FOUNDER.name}, who
          started building the first products in {ORG.buildingSince} and incorporated the company in
          May 2026.
        </p>
        <p>{ORG.descriptionLong}</p>
      </div>

      <Rule className="my-14" />

      <section aria-labelledby="what-we-make">
        <SectionHeading id="what-we-make" title="What we make" />
        <p className="mt-4 text-sm md:text-base leading-relaxed text-ink-secondary">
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

      <section aria-labelledby="founder" className="mt-14">
        <SectionHeading id="founder" title="Founder" />
        <h3 id="maxime-pitaval" className="mt-5 font-display text-lg font-semibold text-white">
          {FOUNDER.name}
        </h3>
        <p className="mt-1 font-mono text-xs uppercase tracking-[0.12em] text-ink-muted">
          {FOUNDER.jobTitle}, {ORG.legalName}
        </p>
        <p className="mt-4 text-sm md:text-base leading-relaxed text-ink-secondary">
          {FOUNDER.description}
        </p>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm">
          {FOUNDER_PROFILES.map((p) => (
            <li key={p.url}>
              <a
                href={p.url}
                rel="me noopener"
                className="inline-flex items-center gap-2 text-ink-primary transition-colors hover:text-crimson"
              >
                <SocialIcon kind={inferSocialKind(p.url)} className="w-4 h-4 text-ink-muted" />
                <span>{p.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="company-details" className="mt-14">
        <SectionHeading id="company-details" title="Company details" />
        <CornerCard className="mt-6 p-6 md:p-7">
          <dl className="grid gap-x-8 gap-y-3.5 text-sm text-ink-secondary md:grid-cols-[max-content_1fr]">
            <dt className="text-ink-muted">Brand name</dt>
            <dd className="text-ink-primary">{ORG.name}</dd>
            <dt className="text-ink-muted">Legal name</dt>
            <dd className="text-ink-primary">{ORG.legalName}</dd>
            <dt className="text-ink-muted">Legal form</dt>
            <dd>{ORG.legalForm}</dd>
            <dt className="text-ink-muted">Registry code</dt>
            <dd>
              <span className="font-mono text-ink-primary">{ORG.registryCode}</span> (
              <a href={ORG.registerUrl} rel="noopener" className={inlineLink}>
                Estonian e-Business Register
              </a>
              )
            </dd>
            <dt className="text-ink-muted">EUID</dt>
            <dd className="font-mono text-ink-primary">{ORG.euid}</dd>
            <dt className="text-ink-muted">Registered</dt>
            <dd>13 May 2026</dd>
            <dt className="text-ink-muted">Registered address</dt>
            <dd>{formatAddress()}</dd>
            <dt className="text-ink-muted">VAT</dt>
            <dd>Not liable to VAT</dd>
          </dl>
        </CornerCard>
      </section>

      <section aria-labelledby="contact" className="mt-14">
        <SectionHeading id="contact" title="Contact" />
        <ul className="mt-5 space-y-3 text-sm text-ink-secondary">
          <li>
            <a
              href={`mailto:${ORG.email}`}
              className="inline-flex items-center gap-2.5 text-ink-primary transition-colors hover:text-crimson"
            >
              <SocialIcon kind="email" className="w-4 h-4 text-ink-muted" />
              <span>{ORG.email}</span>
            </a>
            <span className="ml-2 font-mono text-[11px] text-ink-muted">General enquiries</span>
          </li>
          <li>
            <a
              href={`mailto:${ORG.supportEmail}`}
              className="inline-flex items-center gap-2.5 text-ink-primary transition-colors hover:text-crimson"
            >
              <SocialIcon kind="email" className="w-4 h-4 text-ink-muted" />
              <span>{ORG.supportEmail}</span>
            </a>
            <span className="ml-2 font-mono text-[11px] text-ink-muted">Support</span>
          </li>
          <li>
            <a
              href={`tel:${ORG.telephone}`}
              className="inline-flex items-center gap-2.5 font-mono text-ink-primary transition-colors hover:text-crimson"
            >
              <SocialIcon kind="phone" className="w-4 h-4 text-ink-muted" />
              <span>{ORG.telephone}</span>
            </a>
          </li>
          <li className="pt-1 text-ink-muted">
            Post: <span className="text-ink-secondary">{ORG.legalName}, {formatAddress()}</span>
          </li>
        </ul>

        <p className="mt-6 text-sm leading-relaxed text-ink-secondary">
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
