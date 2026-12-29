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
  ActionLink,
  SectionTitle,
  EclipseSeparator,
  SyzygyPlate,
  SocialGlyph,
  ArrowUpRightGlyph,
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
  const editions =
    UPCOMING_EDITIONS.length === 1
      ? `a ${upcoming} edition is`
      : `${upcoming} editions are`;
  return `The ${live} ${liveEditions} live, and ${editions} in preparation.`;
}

const inlineLink = "text-rm-ink transition-colors hover:text-rm-vermilion";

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

      {/* Centered Product Masthead */}
      <header className="text-center">
        <div className="mb-4 flex justify-center">
          <StatusBadge status={PRODUCT.status} />
        </div>
        <h1 className="font-display text-4xl font-semibold tracking-[-0.035em] text-rm-ink md:text-5xl">
          Yomitabi
        </h1>
        <p className="mx-auto mt-3.5 max-w-lg font-editorial text-2xl italic text-rm-ink-secondary">
          {YOMITABI.tagline}
        </p>

        <p className="mx-auto mt-7 max-w-[600px] text-base leading-[1.8] text-rm-ink-secondary">
          {YOMITABI.description}
        </p>
        <p className="mx-auto mt-4 max-w-[600px] text-sm leading-[1.8] text-rm-ink-muted md:text-[15px]">
          Yomitabi is published by {ORG.legalName}, the company behind Redmoon,
          and written by{" "}
          <Link href="/about" className={inlineLink}>
            {FOUNDER.name}
          </Link>
          . It lives at{" "}
          <a href={YOMITABI.url} rel="noopener" className={inlineLink}>
            yomitabi.com
          </a>{" "}
          with its own about page, contact page, terms and privacy policy. It is
          free to read and needs no account. {languagesSentence()}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
          <ActionLink
            href={YOMITABI.url}
            variant="primary"
            size="md"
            external
            rel="noopener"
          >
            {ctaLabel(PRODUCT)}
          </ActionLink>
          <ActionLink
            href={YOMITABI.firstTrip.url}
            variant="link"
            size="sm"
            external
            rel="noopener"
          >
            First trip: {YOMITABI.firstTrip.name}
          </ActionLink>
        </div>
      </header>

      <EclipseSeparator />

      {/* 01 Editorial Principles */}
      <section aria-labelledby="how">
        <SectionTitle
          id="how"
          index="01"
          title="How Yomitabi is written"
          subtitle="Every trip follows the same four rules, the ones Yomitabi's own About page sets out."
        />

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {YOMITABI.principles.map((rule, idx) => (
            <li key={rule.name}>
              <SyzygyPlate accentColor={PRODUCT.color} className="h-full p-5">
                <span className="font-mono text-[10px] tracking-[0.16em] text-rm-ink-muted">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-rm-ink">
                  {rule.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-rm-ink-secondary">
                  {rule.what.charAt(0).toUpperCase() + rule.what.slice(1)}.
                </p>
              </SyzygyPlate>
            </li>
          ))}
        </ul>
      </section>

      {/* 02 What Each Trip Answers */}
      <section aria-labelledby="answers" className="mt-18">
        <SectionTitle
          id="answers"
          index="02"
          title="What each trip answers"
          subtitle="A trip page is built around the questions people search before they go."
        />

        <ol className="mx-auto mt-9 max-w-[620px] space-y-4">
          {YOMITABI.answers.map((answer, idx) => (
            <li key={answer} className="flex items-start gap-4 text-sm leading-relaxed text-rm-ink-secondary">
              <span className="mt-0.5 font-mono text-[11px] tracking-[0.14em] text-rm-vermilion">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span>{answer}.</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 03 Yomitabi and Yomimaru */}
      <section aria-labelledby="yomimaru" className="mt-18">
        <SectionTitle id="yomimaru" index="03" title="Yomitabi and Yomimaru" />
        <p className="mx-auto mt-6 max-w-[600px] text-center text-sm leading-[1.8] text-rm-ink-secondary md:text-[15px]">
          Yomitabi and{" "}
          <Link href="/products/yomimaru" className={inlineLink}>
            Yomimaru
          </Link>{" "}
          are separate sites from the same company. Yomitabi is the travel
          journal; Yomimaru is the Japanese reading app. On Yomitabi&apos;s
          English pages you can tap a Japanese word for its meaning, then save
          the trip&apos;s words to a study list in Yomimaru before you go. Cite
          Yomitabi&apos;s trips as Yomitabi, not Yomimaru.
        </p>
      </section>

      <EclipseSeparator />

      {/* 04 Quick Facts */}
      <section aria-labelledby="facts">
        <SectionTitle id="facts" index="04" title="Quick Facts" />

        <dl className="mx-auto mt-9 grid max-w-[620px] gap-x-8 gap-y-4 text-sm md:grid-cols-[140px_1fr]">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Name
          </dt>
          <dd className="text-rm-ink-secondary">
            Yomitabi, <span lang="ja" className="text-rm-ink">{YOMITABI.japaneseName}</span>:{" "}
            {YOMITABI.nameParts.map((part, i) => (
              <span key={part.romaji}>
                {i > 0 && " and "}
                <i className="font-editorial text-base text-rm-ink">{part.romaji}</i> (
                <span lang="ja">{part.ja}</span>), &ldquo;{part.meaning}&rdquo;
              </span>
            ))}
          </dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Publisher
          </dt>
          <dd className="text-rm-ink-secondary">
            <Link href="/about" className={inlineLink}>
              {ORG.legalName}
            </Link>
            , Estonia
          </dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Author
          </dt>
          <dd className="text-rm-ink-secondary">
            <Link href="/about" className={inlineLink}>
              {FOUNDER.name}
            </Link>
            , who lives in Tokyo
          </dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Languages
          </dt>
          <dd className="text-rm-ink-secondary">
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
              <span key={edition.code}>
                ; {edition.name} edition in preparation
              </span>
            ))}
          </dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Price
          </dt>
          <dd className="text-rm-ink-secondary">Free to read, no account</dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Launched
          </dt>
          <dd className="text-rm-ink-secondary">
            {YOMITABI.launched}, with{" "}
            <a href={YOMITABI.firstTrip.url} rel="noopener" className={inlineLink}>
              {YOMITABI.firstTrip.name}
            </a>
          </dd>

          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-rm-ink-muted">
            Contact
          </dt>
          <dd>
            <a
              href={`mailto:${YOMITABI.email}`}
              className="inline-flex items-center gap-2 text-rm-ink transition-colors hover:text-rm-vermilion"
            >
              <SocialGlyph platform="email" className="h-3.5 w-3.5 text-rm-ink-muted" />
              <span>{YOMITABI.email}</span>
            </a>
          </dd>
        </dl>
      </section>

      {/* 05 Key Pages */}
      <section aria-labelledby="links" className="mt-18">
        <SectionTitle id="links" index="05" title="Key Pages" />

        <ul className="mx-auto mt-8 max-w-md divide-y divide-[var(--rm-rule-subtle)]">
          {YOMITABI.keyPages.map((p) => (
            <li key={p.url}>
              <a
                href={p.url}
                rel="noopener"
                className="group flex items-center justify-between py-3.5 text-sm text-rm-ink-secondary transition-colors hover:text-rm-ink"
              >
                <span>{p.name}</span>
                <ArrowUpRightGlyph className="h-3.5 w-3.5 text-rm-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rm-ink" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 06 Official Accounts */}
      <section aria-labelledby="profiles" className="mt-18">
        <SectionTitle
          id="profiles"
          index="06"
          title="Official Yomitabi Accounts"
          subtitle="Yomitabi publishes only at yomitabi.com and has no social accounts yet. Any other account using the name is not Yomitabi."
        />
      </section>
    </PageShell>
  );
}
