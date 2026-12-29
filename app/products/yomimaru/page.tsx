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
  PageHero,
  SectionHeading,
  FeatureList,
  ButtonLink,
  SocialIcon,
  ArrowUpRightIcon,
} from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products/yomimaru");

const PROFILE_LABELS: Record<string, string> = {
  "https://x.com/yomimaruApp": "X @yomimaruApp",
  "https://www.youtube.com/@YomimaruApp": "YouTube @YomimaruApp",
  "https://www.linkedin.com/company/yomimaru/": "LinkedIn",
  "https://www.producthunt.com/products/yomimaru": "Product Hunt",
  "https://www.crunchbase.com/organization/yomimaru": "Crunchbase",
  [YOMIMARU.wikidata]: "Wikidata Q140355695",
};

const inlineLinkClass =
  "text-rm-ink underline decoration-rm-border-strong underline-offset-4 transition-colors hover:decoration-rm-crimson";

export default function YomimaruPage() {
  return (
    <PageShell>
      <JsonLd graph={yomimaruProductGraph()} />

      <PageHero
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: "Redmoon", href: "/" },
              { name: "Products", href: "/products" },
              { name: "Yomimaru", href: "/products/yomimaru" },
            ]}
          />
        }
        title="Yomimaru"
        status={<StatusBadge status="Live" />}
        subtitle={YOMIMARU.tagline}
        actions={
          <ButtonLink href={YOMIMARU.url} variant="primary" size="md" external>
            <span>Open Yomimaru</span>
            <ArrowUpRightIcon size={15} />
          </ButtonLink>
        }
      />

      <div className="mt-12 space-y-4 text-[15px] leading-relaxed text-rm-ink-secondary md:text-base">
        <p>{YOMIMARU.description}</p>
        <p className="text-rm-ink-muted">
          Yomimaru is made and operated by {ORG.legalName}, the company behind Redmoon, and was created by{" "}
          <Link href="/about" className={inlineLinkClass}>
            {FOUNDER.name}
          </Link>
          . It lives at{" "}
          <a href={YOMIMARU.url} rel="noopener" className={inlineLinkClass}>
            yomimaru.app
          </a>{" "}
          with its own account, pricing, terms and privacy policy.
        </p>
      </div>

      <section aria-labelledby="inside" className="mt-14">
        <SectionHeading
          id="inside"
          description="Yomibunko, Yominews and Yomikana are sections inside Yomimaru, not separate products or companies. They share one account and one team."
        >
          Inside Yomimaru
        </SectionHeading>

        <FeatureList
          className="mt-6"
          items={YOMIMARU.sections.map((s) => ({
            title: (
              <a
                href={s.url}
                rel="noopener"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-rm-crimson-text"
              >
                <span>{s.name}</span>
                <ArrowUpRightIcon size={14} className="text-rm-ink-muted" />
              </a>
            ),
            description: `${s.what.charAt(0).toUpperCase()}${s.what.slice(1)}.`,
          }))}
        />
      </section>

      <section aria-labelledby="links" className="mt-14">
        <SectionHeading id="links">Key pages</SectionHeading>
        <ul className="mt-5 space-y-2.5 text-sm">
          {YOMIMARU.keyPages.map((p) => (
            <li key={p.url}>
              <a
                href={p.url}
                rel="noopener"
                className="inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-ink"
              >
                <SocialIcon platform={p.url} size={14} className="text-rm-ink-muted" />
                <span>{p.name}</span>
                <ArrowUpRightIcon size={13} className="text-rm-ink-muted" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="profiles" className="mt-14">
        <SectionHeading
          id="profiles"
          description="These are the only accounts that belong to Yomimaru. Any other account using the name is not Yomimaru."
        >
          Official Yomimaru profiles
        </SectionHeading>

        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
          {YOMIMARU.sameAs.map((url) => (
            <li key={url}>
              <a
                href={url}
                rel="noopener"
                className="inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-crimson-text"
              >
                <SocialIcon platform={url} size={15} />
                <span>{PROFILE_LABELS[url] ?? url}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
