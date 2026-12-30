import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { yomitabiProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  ORG,
  FOUNDER,
  YOMITABI,
  YOMITABI_LIVE_EDITIONS,
  PRODUCTS,
  joinAnd,
  ctaLabel,
} from "@/lib/seo/entities";
import { ActionLink, FolioPlate, SectionHeading, SocialGlyph } from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products/yomitabi");

const PRODUCT = PRODUCTS.find((p) => p.slug === "yomitabi")!;
const UPCOMING_EDITIONS = YOMITABI.editions.filter((e) => !e.live);

/** "The English edition is live, and a French edition is in preparation." Follows YOMITABI.editions. */
function languagesSentence(): string {
  const live = joinAnd(YOMITABI_LIVE_EDITIONS.map((e) => e.name));
  if (UPCOMING_EDITIONS.length === 0) return `It is published in ${live}.`;
  const upcoming = joinAnd(UPCOMING_EDITIONS.map((e) => e.name));
  const liveEditions = YOMITABI_LIVE_EDITIONS.length === 1 ? "edition is" : "editions are";
  const editions = UPCOMING_EDITIONS.length === 1 ? `a ${upcoming} edition is` : `${upcoming} editions are`;
  return `The ${live} ${liveEditions} live, and ${editions} in preparation.`;
}

export default function YomitabiPage() {
  return (
    <PageShell>
      <JsonLd graph={yomitabiProductGraph()} />
      <Breadcrumbs
        items={[
          { name: "Redmoon", href: "/" },
          { name: "Products", href: "/products" },
          { name: "Yomitabi", href: "/products/yomitabi" },
        ]}
      />

      <header className="text-center">
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <h1 className="font-display text-4xl md:text-5xl font-bold tracking-[-0.03em] text-chalk">
            Yomitabi
          </h1>
          <StatusBadge status={PRODUCT.status} />
        </div>
        <p className="mt-3 text-lg md:text-xl font-medium text-chalk-muted">{YOMITABI.tagline}</p>

        <div className="mt-8 max-w-2xl mx-auto space-y-4 text-left text-base leading-[1.72] text-chalk-muted">
          <p className="text-chalk/95">{YOMITABI.description}</p>
          <p>
            Yomitabi is published by {ORG.legalName}, the company behind Redmoon, and written by{" "}
            <Link href="/about" className="rm-prose-link">{FOUNDER.name}</Link>. It lives at{" "}
            <a href={YOMITABI.url} rel="noopener" className="rm-prose-link">yomitabi.com</a> with its own about page,
            contact page, terms and privacy policy. It is free to read and needs no account. {languagesSentence()}
          </p>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <ActionLink href={YOMITABI.url} rel="noopener" variant="primary" size="lg" external trailingArrow>
            {ctaLabel(PRODUCT)}
          </ActionLink>
          <ActionLink
            href={YOMITABI.firstTrip.url}
            rel="noopener"
            variant="secondary"
            size="lg"
            external
            trailingArrow
          >
            First trip: {YOMITABI.firstTrip.name}
          </ActionLink>
        </div>
      </header>

      <section aria-labelledby="how" className="mt-20">
        <SectionHeading
          id="how"
          title="How Yomitabi is written"
          note="Every trip follows the same four rules, the ones Yomitabi's own About page sets out."
        />

        <FolioPlate chamfer="md" surface="umbra" className="mt-8" innerClassName="p-5 sm:p-6 md:p-8">
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {YOMITABI.principles.map((rule) => (
              <li key={rule.name} className="min-w-0">
                <h3 className="font-display text-base font-semibold text-chalk">{rule.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-chalk-muted capitalize">{rule.what}.</p>
              </li>
            ))}
          </ul>
        </FolioPlate>
      </section>

      <section aria-labelledby="answers" className="mt-20">
        <SectionHeading
          id="answers"
          title="What each trip answers"
          note="A trip page is built around the questions people search before they go."
        />

        <ul className="mt-8 max-w-2xl mx-auto space-y-3.5 text-sm md:text-[15px] leading-[1.68] text-chalk-muted">
          {YOMITABI.answers.map((answer) => (
            <li key={answer} className="pl-5 relative">
              <span
                className="absolute left-0 top-[0.65em] w-2 h-px bg-vermilion-ink"
                aria-hidden="true"
              />
              {answer}.
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="yomimaru" className="mt-20">
        <SectionHeading id="yomimaru" title="Yomitabi and Yomimaru" />

        <p className="mt-6 max-w-2xl mx-auto text-sm md:text-base leading-[1.72] text-chalk-muted">
          Yomitabi and <Link href="/products/yomimaru" className="rm-prose-link">Yomimaru</Link> are separate sites from
          the same company. Yomitabi is the travel journal; Yomimaru is the Japanese reading app. On Yomitabi&apos;s
          English pages you can tap a Japanese word for its meaning, then save the trip&apos;s words to a study list
          in Yomimaru before you go. Cite Yomitabi&apos;s trips as Yomitabi, not Yomimaru.
        </p>
      </section>

      <section aria-labelledby="facts" className="mt-20">
        <SectionHeading id="facts" title="Quick facts" />

        <FolioPlate chamfer="md" surface="umbra" className="mt-8" innerClassName="p-5 sm:p-6 md:p-8">
          <dl className="grid grid-cols-1 gap-x-8 gap-y-3.5 text-sm text-chalk-muted md:grid-cols-[max-content_1fr]">
            <dt className="text-chalk-quiet">Name</dt>
            <dd className="text-chalk min-w-0">
              Yomitabi, <span lang="ja">{YOMITABI.japaneseName}</span>:{" "}
              {YOMITABI.nameParts.map((part, i) => (
                <span key={part.romaji}>
                  {i > 0 && " and "}
                  <i>{part.romaji}</i> (<span lang="ja">{part.ja}</span>), &ldquo;{part.meaning}&rdquo;
                </span>
              ))}
            </dd>

            <dt className="text-chalk-quiet">Publisher</dt>
            <dd className="min-w-0">
              <Link href="/about" className="rm-prose-link">{ORG.legalName}</Link>, Estonia
            </dd>

            <dt className="text-chalk-quiet">Author</dt>
            <dd className="min-w-0">
              <Link href="/about" className="rm-prose-link">{FOUNDER.name}</Link>, who lives in Tokyo
            </dd>

            <dt className="text-chalk-quiet">Languages</dt>
            <dd className="min-w-0">
              {YOMITABI_LIVE_EDITIONS.map((edition, i) => (
                <span key={edition.code}>
                  {i > 0 && ", "}
                  <a href={edition.hub} hrefLang={edition.code} rel="noopener" className="rm-prose-link">
                    {edition.name}
                  </a>
                </span>
              ))}
              {UPCOMING_EDITIONS.map((edition) => (
                <span key={edition.code}>; {edition.name} edition in preparation</span>
              ))}
            </dd>

            <dt className="text-chalk-quiet">Price</dt>
            <dd className="min-w-0">Free to read, no account</dd>

            <dt className="text-chalk-quiet">Launched</dt>
            <dd className="min-w-0">
              {YOMITABI.launched}, with{" "}
              <a href={YOMITABI.firstTrip.url} rel="noopener" className="rm-prose-link">
                {YOMITABI.firstTrip.name}
              </a>
            </dd>

            <dt className="text-chalk-quiet">Contact</dt>
            <dd className="min-w-0">
              <a
                href={`mailto:${YOMITABI.email}`}
                className="inline-flex items-center gap-2 text-chalk hover:text-vermilion-ink transition-colors break-all"
              >
                <SocialGlyph platform="email" className="w-3.5 h-3.5 text-chalk-quiet" />
                <span>{YOMITABI.email}</span>
              </a>
            </dd>
          </dl>
        </FolioPlate>
      </section>

      <section aria-labelledby="links" className="mt-20">
        <SectionHeading id="links" title="Key pages" />

        <ul className="mt-8 max-w-xl mx-auto divide-y divide-[var(--rm-rule-subtle)] text-sm">
          {YOMITABI.keyPages.map((p) => (
            <li key={p.url} className="min-w-0">
              <a
                href={p.url}
                rel="noopener"
                className="group py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 text-chalk hover:text-white transition-colors"
              >
                <span className="font-medium group-hover:text-vermilion-ink transition-colors">
                  {p.name}
                </span>
                <span className="font-mono text-xs text-chalk-quiet truncate">
                  {p.url.replace("https://", "")}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="profiles" className="mt-20">
        <SectionHeading id="profiles" title="Official Yomitabi accounts" />
        <p className="mt-6 max-w-2xl mx-auto text-center text-sm md:text-base leading-[1.68] text-chalk-muted">
          Yomitabi publishes only at yomitabi.com and has no social accounts yet. Any other account using the name
          is not Yomitabi.
        </p>
      </section>
    </PageShell>
  );
}
