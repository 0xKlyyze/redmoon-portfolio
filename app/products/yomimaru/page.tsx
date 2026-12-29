import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Newspaper, Languages } from "lucide-react";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { yomimaruProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, YOMIMARU } from "@/lib/seo/entities";
import {
  ActionLink,
  FeatureRow,
  PageHeader,
  Rule,
  SectionHeading,
  SocialIcon,
  inferSocialKind,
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

const SECTION_ICONS = [BookOpen, Newspaper, Languages];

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

      <PageHeader
        title="Yomimaru"
        badge={<StatusBadge status="Live" />}
        subtitle={YOMIMARU.tagline}
        actions={
          <ActionLink
            href={YOMIMARU.url}
            variant="primary"
            size="md"
            external
            rel="noopener"
            iconRight={<ArrowUpRight className="w-4 h-4" />}
          >
            Open Yomimaru
          </ActionLink>
        }
      />

      <div className="mt-12 space-y-4 text-base leading-relaxed text-ink-secondary">
        <p className="text-ink-primary/90">{YOMIMARU.description}</p>
        <p>
          Yomimaru is made and operated by {ORG.legalName}, the company behind Redmoon, and was
          created by{" "}
          <Link
            href="/about"
            className="text-ink-primary underline underline-offset-4 decoration-white/25 transition-colors hover:text-white hover:decoration-crimson"
          >
            {FOUNDER.name}
          </Link>
          . It lives at{" "}
          <a
            href={YOMIMARU.url}
            rel="noopener"
            className="text-ink-primary underline underline-offset-4 decoration-white/25 transition-colors hover:text-white hover:decoration-crimson"
          >
            yomimaru.app
          </a>{" "}
          with its own account, pricing, terms and privacy policy.
        </p>
      </div>

      <Rule className="my-14" />

      <section aria-labelledby="inside">
        <SectionHeading
          id="inside"
          title="Inside Yomimaru"
          description="Yomibunko, Yominews and Yomikana are sections inside Yomimaru, not separate products or companies. They share one account and one team."
        />
        <ul className="mt-8 space-y-6">
          {YOMIMARU.sections.map((section, idx) => {
            const Icon = SECTION_ICONS[idx] ?? BookOpen;
            return (
              <li key={section.url}>
                <a href={section.url} rel="noopener" className="group block">
                  <FeatureRow
                    icon={<Icon className="w-4 h-4 group-hover:text-crimson transition-colors" />}
                    title={section.name}
                    description={`${section.what.charAt(0).toUpperCase()}${section.what.slice(1)}.`}
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="links" className="mt-14">
        <SectionHeading id="links" title="Key pages" />
        <ul className="mt-5 space-y-3 text-sm">
          {YOMIMARU.keyPages.map((p) => (
            <li key={p.url}>
              <a
                href={p.url}
                rel="noopener"
                className="inline-flex items-center gap-2 text-ink-primary transition-colors hover:text-crimson"
              >
                <span>{p.name}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="profiles" className="mt-14">
        <SectionHeading
          id="profiles"
          title="Official Yomimaru profiles"
          description="These are the only accounts that belong to Yomimaru. Any other account using the name is not Yomimaru."
        />
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm">
          {YOMIMARU.sameAs.map((url) => (
            <li key={url}>
              <a
                href={url}
                rel="noopener"
                className="inline-flex items-center gap-2 text-ink-primary transition-colors hover:text-crimson"
              >
                <SocialIcon kind={inferSocialKind(url)} className="w-4 h-4 text-ink-muted" />
                <span>{PROFILE_LABELS[url] ?? url}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
