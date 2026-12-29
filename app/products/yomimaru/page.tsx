import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { yomimaruProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, YOMIMARU } from "@/lib/seo/entities";
import {
  ButtonLink,
  CornerCard,
  EditorialHero,
  FeatureItem,
  SectionHeader,
  SocialIcon,
  socialKindFromUrl,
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

      <EditorialHero
        meta={<StatusBadge status="Live" />}
        title="Yomimaru"
        subtitle={YOMIMARU.tagline}
        actions={
          <ButtonLink href={YOMIMARU.url} rel="noopener" variant="primary" size="md">
            <span>Open Yomimaru</span>
            <ArrowUpRight className="h-4 w-4" />
          </ButtonLink>
        }
      />

      <div className="mx-auto mt-10 max-w-2xl space-y-4 text-center text-[15px] leading-[1.7] text-ink-secondary sm:text-[16px]">
        <p>{YOMIMARU.description}</p>
        <p className="text-[14.5px] text-ink-tertiary sm:text-[15px]">
          Yomimaru is made and operated by {ORG.legalName}, the company behind Redmoon, and was
          created by{" "}
          <Link
            href="/about"
            className="text-ink-primary underline decoration-white/20 underline-offset-4 transition-colors hover:decoration-white"
          >
            {FOUNDER.name}
          </Link>
          . It lives at{" "}
          <a
            href={YOMIMARU.url}
            rel="noopener"
            className="text-ink-primary underline decoration-white/20 underline-offset-4 transition-colors hover:decoration-white"
          >
            yomimaru.app
          </a>{" "}
          with its own account, pricing, terms and privacy policy.
        </p>
      </div>

      <section aria-labelledby="inside" className="mt-16">
        <SectionHeader
          id="inside"
          title="Inside Yomimaru"
          description="Yomibunko, Yominews and Yomikana are sections inside Yomimaru, not separate products or companies. They share one account and one team."
        />
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {YOMIMARU.sections.map((section) => (
            <CornerCard key={section.url} className="p-5">
              <FeatureItem
                title={
                  <a
                    href={section.url}
                    rel="noopener"
                    className="inline-flex items-center gap-1 transition-colors hover:text-vermilion-bright"
                  >
                    <span>{section.name}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-ink-tertiary" />
                  </a>
                }
                description={`${section.what.charAt(0).toUpperCase()}${section.what.slice(1)}.`}
              />
            </CornerCard>
          ))}
        </div>
      </section>

      <section aria-labelledby="links" className="mt-16">
        <SectionHeader id="links" title="Key pages" />
        <ul className="mt-5 grid gap-2 sm:grid-cols-3">
          {YOMIMARU.keyPages.map((page) => (
            <li key={page.url}>
              <a
                href={page.url}
                rel="noopener"
                className="rm-occult-item flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-plane px-4 py-3 text-[13.5px] text-ink-secondary transition-colors hover:border-white/[0.14] hover:text-ink-primary"
              >
                <span>{page.name}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-tertiary" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="profiles" className="mt-16">
        <SectionHeader
          id="profiles"
          title="Official Yomimaru profiles"
          description="These are the only accounts that belong to Yomimaru. Any other account using the name is not Yomimaru."
        />
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {YOMIMARU.sameAs.map((url) => (
            <li key={url}>
              <a
                href={url}
                rel="noopener"
                className="rm-occult-item inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-plane px-3.5 py-2 text-[13px] text-ink-secondary transition-colors hover:border-white/[0.16] hover:text-ink-primary"
              >
                <SocialIcon kind={socialKindFromUrl(url)} size={14} />
                <span>{PROFILE_LABELS[url] ?? url}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
