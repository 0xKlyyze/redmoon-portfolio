import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import { Button, InlineLink } from "@/components/ds/Button";
import { KeyValueList, SectionHeading } from "@/components/ds/KeyValue";
import { StatusLabel } from "@/components/ds/StatusLabel";
import { yomitabiProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, YOMITABI, YOMITABI_LIVE_EDITIONS, PRODUCTS, joinAnd, ctaLabel } from "@/lib/seo/entities";

export const metadata: Metadata = pageMetadata("/products/yomitabi");

const PRODUCT = PRODUCTS.find((p) => p.slug === "yomitabi")!;
const UPCOMING_EDITIONS = YOMITABI.editions.filter((e) => !e.live);

/** "The English edition is live, and a French edition is in preparation." Follows YOMITABI.editions. */
function languagesSentence(): string {
  const live = joinAnd(YOMITABI_LIVE_EDITIONS.map((e) => e.name));
  if (UPCOMING_EDITIONS.length === 0) return `It is published in ${live}.`;
  const upcoming = joinAnd(UPCOMING_EDITIONS.map((e) => e.name));
  const liveEditions = YOMITABI_LIVE_EDITIONS.length === 1 ? `edition is` : `editions are`;
  const editions = UPCOMING_EDITIONS.length === 1 ? `a ${upcoming} edition is` : `${upcoming} editions are`;
  return `The ${live} ${liveEditions} live, and ${editions} in preparation.`;
}

const linkClass = "text-ink hover:text-crimson transition-colors duration-160 ease-optical";
const bodyClass = "mt-4 max-w-2xl text-[15px] leading-[1.7] text-ink-secondary";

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

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink md:text-4xl">
          Yomitabi
        </h1>
        <StatusLabel status={PRODUCT.status} />
      </div>
      <p className="mt-2 text-base text-ink-secondary md:text-lg">{YOMITABI.tagline}</p>

      <p className="mt-6 max-w-2xl text-[15.5px] leading-[1.7] text-ink-secondary">{YOMITABI.description}</p>
      <p className={bodyClass}>
        Yomitabi is published by {ORG.legalName}, the company behind Redmoon, and written by{" "}
        <Link href="/about" className={linkClass}>{FOUNDER.name}</Link>. It lives at{" "}
        <a href={YOMITABI.url} rel="noopener" className={linkClass}>yomitabi.com</a> with its own about page, contact
        page, terms and privacy policy. It is free to read and needs no account. {languagesSentence()}
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button href={YOMITABI.url} rel="noopener" variant="primary" size="md" arrow="up-right">
          {ctaLabel(PRODUCT)}
        </Button>
        <InlineLink href={YOMITABI.firstTrip.url} rel="noopener" arrow="up-right" className="text-sm">
          Start with the first trip: {YOMITABI.firstTrip.name}
        </InlineLink>
      </div>

      <section aria-labelledby="how" className="mt-14">
        <SectionHeading id="how">How Yomitabi is written</SectionHeading>
        <p className={bodyClass}>Every trip follows the same four rules, the ones Yomitabi&apos;s own About page sets out.</p>
        <ul className="mt-5 space-y-3.5 max-w-2xl">
          {YOMITABI.principles.map((rule) => (
            <li key={rule.name}>
              <div className="text-[14.5px] font-medium text-ink">{rule.name}</div>
              <p className="mt-0.5 text-[14px] leading-relaxed text-ink-muted">{rule.what}.</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="answers" className="mt-14">
        <SectionHeading id="answers">What each trip answers</SectionHeading>
        <p className={bodyClass}>A trip page is built around the questions people search before they go.</p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-[14.5px] leading-relaxed text-ink-secondary max-w-2xl">
          {YOMITABI.answers.map((answer) => (
            <li key={answer}>{answer}.</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="yomimaru" className="mt-14">
        <SectionHeading id="yomimaru">Yomitabi and Yomimaru</SectionHeading>
        <p className={bodyClass}>
          Yomitabi and <Link href="/products/yomimaru" className={linkClass}>Yomimaru</Link> are separate sites from
          the same company. Yomitabi is the travel journal; Yomimaru is the Japanese reading app. On Yomitabi&apos;s
          English pages you can tap a Japanese word for its meaning, then save the trip&apos;s words to a study list
          in Yomimaru before you go. Cite Yomitabi&apos;s trips as Yomitabi, not Yomimaru.
        </p>
      </section>

      <section aria-labelledby="facts" className="mt-14">
        <SectionHeading id="facts">Quick facts</SectionHeading>
        <KeyValueList
          className="mt-5"
          items={[
            {
              label: "Name",
              value: (
                <>
                  Yomitabi, <span lang="ja">{YOMITABI.japaneseName}</span>:{" "}
                  {YOMITABI.nameParts.map((part, i) => (
                    <span key={part.romaji}>
                      {i > 0 && " and "}
                      <i>{part.romaji}</i> (<span lang="ja">{part.ja}</span>), &ldquo;{part.meaning}&rdquo;
                    </span>
                  ))}
                </>
              ),
            },
            {
              label: "Publisher",
              value: (
                <>
                  <Link href="/about" className={linkClass}>{ORG.legalName}</Link>, Estonia
                </>
              ),
            },
            {
              label: "Author",
              value: (
                <>
                  <Link href="/about" className={linkClass}>{FOUNDER.name}</Link>, who lives in Tokyo
                </>
              ),
            },
            {
              label: "Languages",
              value: (
                <>
                  {YOMITABI_LIVE_EDITIONS.map((edition, i) => (
                    <span key={edition.code}>
                      {i > 0 && ", "}
                      <a href={edition.hub} hrefLang={edition.code} rel="noopener" className={linkClass}>
                        {edition.name}
                      </a>
                    </span>
                  ))}
                  {UPCOMING_EDITIONS.map((edition) => (
                    <span key={edition.code}>; {edition.name} edition in preparation</span>
                  ))}
                </>
              ),
            },
            { label: "Price", value: "Free to read, no account" },
            {
              label: "Launched",
              value: (
                <>
                  {YOMITABI.launched}, with{" "}
                  <a href={YOMITABI.firstTrip.url} rel="noopener" className={linkClass}>
                    {YOMITABI.firstTrip.name}
                  </a>
                </>
              ),
            },
            {
              label: "Contact",
              value: (
                <a href={`mailto:${YOMITABI.email}`} className={linkClass}>
                  {YOMITABI.email}
                </a>
              ),
            },
          ]}
        />
      </section>

      <section aria-labelledby="links" className="mt-14">
        <SectionHeading id="links">Key pages</SectionHeading>
        <ul className="mt-4 space-y-2.5 text-sm">
          {YOMITABI.keyPages.map((p) => (
            <li key={p.url}>
              <InlineLink href={p.url} rel="noopener" arrow="up-right">
                {p.name}
              </InlineLink>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="profiles" className="mt-14">
        <SectionHeading id="profiles">Official Yomitabi accounts</SectionHeading>
        <p className={bodyClass}>
          Yomitabi publishes only at yomitabi.com and has no social accounts yet. Any other account using the name is
          not Yomitabi.
        </p>
      </section>
    </PageShell>
  );
}
