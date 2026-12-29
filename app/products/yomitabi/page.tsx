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
import {
  PageHero,
  SectionHeading,
  FeatureList,
  SpecList,
  ButtonLink,
  SocialIcon,
  ArrowUpRightIcon,
} from "@/components/ds";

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

const inlineLinkClass =
  "text-rm-ink underline decoration-rm-border-strong underline-offset-4 transition-colors hover:decoration-rm-crimson";

export default function YomitabiPage() {
  return (
    <PageShell>
      <JsonLd graph={yomitabiProductGraph()} />

      <PageHero
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: "Redmoon", href: "/" },
              { name: "Products", href: "/products" },
              { name: "Yomitabi", href: "/products/yomitabi" },
            ]}
          />
        }
        title="Yomitabi"
        status={<StatusBadge status={PRODUCT.status} />}
        subtitle={YOMITABI.tagline}
        actions={
          <>
            <ButtonLink href={YOMITABI.url} variant="primary" size="md" external>
              <span>{ctaLabel(PRODUCT)}</span>
              <ArrowUpRightIcon size={15} />
            </ButtonLink>
            <ButtonLink href={YOMITABI.firstTrip.url} variant="secondary" size="md" external>
              <span>First trip: {YOMITABI.firstTrip.name}</span>
              <ArrowUpRightIcon size={15} />
            </ButtonLink>
          </>
        }
      />

      <div className="mt-12 space-y-4 text-[15px] leading-relaxed text-rm-ink-secondary md:text-base">
        <p>{YOMITABI.description}</p>
        <p className="text-rm-ink-muted">
          Yomitabi is published by {ORG.legalName}, the company behind Redmoon, and written by{" "}
          <Link href="/about" className={inlineLinkClass}>
            {FOUNDER.name}
          </Link>
          . It lives at{" "}
          <a href={YOMITABI.url} rel="noopener" className={inlineLinkClass}>
            yomitabi.com
          </a>{" "}
          with its own about page, contact page, terms and privacy policy. It is free to read and needs no
          account. {languagesSentence()}
        </p>
      </div>

      <section aria-labelledby="how" className="mt-14">
        <SectionHeading
          id="how"
          description="Every trip follows the same four rules, the ones Yomitabi's own About page sets out."
        >
          How Yomitabi is written
        </SectionHeading>

        <FeatureList
          className="mt-6"
          columns={2}
          items={YOMITABI.principles.map((rule) => ({
            title: rule.name,
            description: `${rule.what.charAt(0).toUpperCase()}${rule.what.slice(1)}.`,
          }))}
        />
      </section>

      <section aria-labelledby="answers" className="mt-14">
        <SectionHeading
          id="answers"
          description="A trip page is built around the questions people search before they go."
        >
          What each trip answers
        </SectionHeading>

        <ul className="mt-5 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-rm-ink-secondary md:text-[15px]">
          {YOMITABI.answers.map((answer) => (
            <li key={answer}>{answer}.</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="yomimaru" className="mt-14">
        <SectionHeading id="yomimaru">Yomitabi and Yomimaru</SectionHeading>
        <p className="mt-4 text-sm leading-relaxed text-rm-ink-secondary md:text-[15px]">
          Yomitabi and{" "}
          <Link href="/products/yomimaru" className={inlineLinkClass}>
            Yomimaru
          </Link>{" "}
          are separate sites from the same company. Yomitabi is the travel journal; Yomimaru is the Japanese
          reading app. On Yomitabi&apos;s English pages you can tap a Japanese word for its meaning, then save
          the trip&apos;s words to a study list in Yomimaru before you go. Cite Yomitabi&apos;s trips as
          Yomitabi, not Yomimaru.
        </p>
      </section>

      <section aria-labelledby="facts" className="mt-14">
        <SectionHeading id="facts">Quick facts</SectionHeading>
        <SpecList
          className="mt-5"
          rows={[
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
                  <Link href="/about" className={inlineLinkClass}>
                    {ORG.legalName}
                  </Link>
                  , Estonia
                </>
              ),
            },
            {
              label: "Author",
              value: (
                <>
                  <Link href="/about" className={inlineLinkClass}>
                    {FOUNDER.name}
                  </Link>
                  , who lives in Tokyo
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
                      <a href={edition.hub} hrefLang={edition.code} rel="noopener" className={inlineLinkClass}>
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
                  <a href={YOMITABI.firstTrip.url} rel="noopener" className={inlineLinkClass}>
                    {YOMITABI.firstTrip.name}
                  </a>
                </>
              ),
            },
            {
              label: "Contact",
              value: (
                <a
                  href={`mailto:${YOMITABI.email}`}
                  className="inline-flex items-center gap-1.5 text-rm-ink transition-colors hover:text-rm-crimson-text"
                >
                  <SocialIcon platform="email" size={14} className="text-rm-ink-muted" />
                  <span>{YOMITABI.email}</span>
                </a>
              ),
            },
          ]}
        />
      </section>

      <section aria-labelledby="links" className="mt-14">
        <SectionHeading id="links">Key pages</SectionHeading>
        <ul className="mt-5 space-y-2.5 text-sm">
          {YOMITABI.keyPages.map((p) => (
            <li key={p.url}>
              <a
                href={p.url}
                rel="noopener"
                className="inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-ink"
              >
                <SocialIcon platform="globe" size={14} className="text-rm-ink-muted" />
                <span>{p.name}</span>
                <ArrowUpRightIcon size={13} className="text-rm-ink-muted" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="profiles" className="mt-14">
        <SectionHeading id="profiles">Official Yomitabi accounts</SectionHeading>
        <p className="mt-4 text-sm leading-relaxed text-rm-ink-secondary md:text-[15px]">
          Yomitabi publishes only at yomitabi.com and has no social accounts yet. Any other account using the
          name is not Yomitabi.
        </p>
      </section>
    </PageShell>
  );
}
