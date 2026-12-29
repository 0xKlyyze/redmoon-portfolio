import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
  ButtonLink,
  CornerCard,
  EditorialHero,
  FeatureItem,
  KeyValueList,
  SectionHeader,
  SocialIcon,
} from "@/components/ds";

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

const inlineLink =
  "text-ink-primary underline decoration-white/20 underline-offset-4 transition-colors hover:decoration-white";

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

      <EditorialHero
        meta={<StatusBadge status={PRODUCT.status} />}
        title="Yomitabi"
        subtitle={YOMITABI.tagline}
        actions={
          <>
            <ButtonLink href={YOMITABI.url} rel="noopener" variant="primary" size="md">
              <span>{ctaLabel(PRODUCT)}</span>
              <ArrowUpRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href={YOMITABI.firstTrip.url} rel="noopener" variant="secondary" size="md">
              <span>First trip: {YOMITABI.firstTrip.name}</span>
            </ButtonLink>
          </>
        }
      />

      <div className="mx-auto mt-10 max-w-2xl space-y-4 text-center text-[15px] leading-[1.7] text-ink-secondary sm:text-[16px]">
        <p>{YOMITABI.description}</p>
        <p className="text-[14.5px] text-ink-tertiary sm:text-[15px]">
          Yomitabi is published by {ORG.legalName}, the company behind Redmoon, and written by{" "}
          <Link href="/about" className={inlineLink}>
            {FOUNDER.name}
          </Link>
          . It lives at{" "}
          <a href={YOMITABI.url} rel="noopener" className={inlineLink}>
            yomitabi.com
          </a>{" "}
          with its own about page, contact page, terms and privacy policy. It is free to read and
          needs no account. {languagesSentence()}
        </p>
      </div>

      <section aria-labelledby="how" className="mt-16">
        <SectionHeader
          id="how"
          title="How Yomitabi is written"
          description="Every trip follows the same four rules set out on Yomitabi's own About page."
        />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {YOMITABI.principles.map((rule) => (
            <CornerCard key={rule.name} className="p-5">
              <FeatureItem
                title={rule.name}
                description={`${rule.what.charAt(0).toUpperCase()}${rule.what.slice(1)}.`}
              />
            </CornerCard>
          ))}
        </div>
      </section>

      <section aria-labelledby="answers" className="mt-16">
        <SectionHeader
          id="answers"
          title="What each trip answers"
          description="A trip page is built around the questions people search before they go."
        />
        <ul className="mt-5 space-y-3 rounded-xl border border-white/[0.06] bg-plane p-6 text-[14px] leading-[1.65] text-ink-secondary">
          {YOMITABI.answers.map((answer, index) => (
            <li key={answer} className="flex items-start gap-3">
              <span className="mt-0.5 font-mono text-[11px] text-ink-tertiary tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{answer}.</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="yomimaru" className="mt-16">
        <SectionHeader id="yomimaru" title="Yomitabi and Yomimaru" />
        <p className="mt-3 text-[14.5px] leading-[1.7] text-ink-secondary sm:text-[15px]">
          Yomitabi and{" "}
          <Link href="/products/yomimaru" className={inlineLink}>
            Yomimaru
          </Link>{" "}
          are separate sites from the same company. Yomitabi is the travel journal; Yomimaru is the
          Japanese reading app. On Yomitabi&apos;s English pages you can tap a Japanese word for its
          meaning, then save the trip&apos;s words to a study list in Yomimaru before you go. Cite
          Yomitabi&apos;s trips as Yomitabi, not Yomimaru.
        </p>
      </section>

      <section aria-labelledby="facts" className="mt-16">
        <SectionHeader id="facts" title="Quick facts" />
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
                      <i>{part.romaji}</i> (<span lang="ja">{part.ja}</span>), &ldquo;
                      {part.meaning}&rdquo;
                    </span>
                  ))}
                </>
              ),
            },
            {
              label: "Publisher",
              value: (
                <>
                  <Link href="/about" className={inlineLink}>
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
                  <Link href="/about" className={inlineLink}>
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
                      <a
                        href={edition.hub}
                        hrefLang={edition.code}
                        rel="noopener"
                        className={inlineLink}
                      >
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
                  <a href={YOMITABI.firstTrip.url} rel="noopener" className={inlineLink}>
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
                  className="inline-flex items-center gap-1.5 text-ink-primary transition-colors hover:text-vermilion-bright"
                >
                  <SocialIcon kind="email" size={14} className="text-ink-tertiary" />
                  <span>{YOMITABI.email}</span>
                </a>
              ),
            },
          ]}
        />
      </section>

      <section aria-labelledby="links" className="mt-16">
        <SectionHeader id="links" title="Key pages" />
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {YOMITABI.keyPages.map((page) => (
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
          title="Official Yomitabi accounts"
          description="Yomitabi publishes only at yomitabi.com and has no social accounts yet. Any other account using the name is not Yomitabi."
        />
      </section>
    </PageShell>
  );
}
