import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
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

const linkClass = "text-hud-silver hover:text-white";
const h2Class = "font-orbitron text-lg font-bold tracking-[0.2em] text-white";
const bodyClass = "mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey md:text-base";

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
        <h1 className="font-orbitron text-3xl font-bold tracking-[0.1em] text-white md:text-4xl">Yomitabi</h1>
        <StatusBadge status={PRODUCT.status} />
      </div>
      <p className="mt-2 font-orbitron text-sm text-hud-silver/70">{YOMITABI.tagline}</p>

      <p className="mt-6 max-w-2xl text-base leading-relaxed text-hud-silver/90 md:text-lg">{YOMITABI.description}</p>
      <p className={bodyClass}>
        Yomitabi is published by {ORG.legalName}, the company behind Redmoon, and written by{" "}
        <Link href="/about" className={linkClass}>{FOUNDER.name}</Link>. It lives at{" "}
        <a href={YOMITABI.url} rel="noopener" className={linkClass}>yomitabi.com</a> with its own about page, contact
        page, terms and privacy policy. It is free to read and needs no account. {languagesSentence()}
      </p>

      <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a href={YOMITABI.url} rel="noopener" className="btn-primary inline-block rounded-xl px-6 py-3 text-xs">
          {ctaLabel(PRODUCT)}
        </a>
        <a href={YOMITABI.firstTrip.url} rel="noopener" className="text-sm text-hud-silver hover:text-white">
          Start with the first trip: {YOMITABI.firstTrip.name}
        </a>
      </p>

      <section aria-labelledby="how" className="mt-12">
        <h2 id="how" className={h2Class}>HOW YOMITABI IS WRITTEN</h2>
        <p className={bodyClass}>Every trip follows the same four rules, the ones Yomitabi&apos;s own About page sets out.</p>
        <ul className="mt-4 space-y-2 text-sm text-orbital-grey">
          {YOMITABI.principles.map((rule) => (
            <li key={rule.name}>
              <span className="text-hud-silver">{rule.name}</span>: {rule.what}.
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="answers" className="mt-12">
        <h2 id="answers" className={h2Class}>WHAT EACH TRIP ANSWERS</h2>
        <p className={bodyClass}>A trip page is built around the questions people search before they go.</p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-orbital-grey">
          {YOMITABI.answers.map((answer) => (
            <li key={answer}>{answer}.</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="yomimaru" className="mt-12">
        <h2 id="yomimaru" className={h2Class}>YOMITABI AND YOMIMARU</h2>
        <p className={bodyClass}>
          Yomitabi and <Link href="/products/yomimaru" className={linkClass}>Yomimaru</Link> are separate sites from
          the same company. Yomitabi is the travel journal; Yomimaru is the Japanese reading app. On Yomitabi&apos;s
          English pages you can tap a Japanese word for its meaning, then save the trip&apos;s words to a study list
          in Yomimaru before you go. Cite Yomitabi&apos;s trips as Yomitabi, not Yomimaru.
        </p>
      </section>

      <section aria-labelledby="facts" className="mt-12">
        <h2 id="facts" className={h2Class}>QUICK FACTS</h2>
        <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm text-orbital-grey md:grid-cols-[max-content_1fr]">
          <dt className="text-hud-silver/60">Name</dt>
          <dd>
            Yomitabi, <span lang="ja">{YOMITABI.japaneseName}</span>:{" "}
            {YOMITABI.nameParts.map((part, i) => (
              <span key={part.romaji}>
                {i > 0 && " and "}
                <i>{part.romaji}</i> (<span lang="ja">{part.ja}</span>), &ldquo;{part.meaning}&rdquo;
              </span>
            ))}
          </dd>
          <dt className="text-hud-silver/60">Publisher</dt>
          <dd>
            <Link href="/about" className={linkClass}>{ORG.legalName}</Link>, Estonia
          </dd>
          <dt className="text-hud-silver/60">Author</dt>
          <dd>
            <Link href="/about" className={linkClass}>{FOUNDER.name}</Link>, who lives in Tokyo
          </dd>
          <dt className="text-hud-silver/60">Languages</dt>
          <dd>
            {YOMITABI_LIVE_EDITIONS.map((edition, i) => (
              <span key={edition.code}>
                {i > 0 && ", "}
                <a href={edition.hub} hrefLang={edition.code} rel="noopener" className={linkClass}>{edition.name}</a>
              </span>
            ))}
            {UPCOMING_EDITIONS.map((edition) => (
              <span key={edition.code}>; {edition.name} edition in preparation</span>
            ))}
          </dd>
          <dt className="text-hud-silver/60">Price</dt>
          <dd>Free to read, no account</dd>
          <dt className="text-hud-silver/60">Launched</dt>
          <dd>
            {YOMITABI.launched}, with{" "}
            <a href={YOMITABI.firstTrip.url} rel="noopener" className={linkClass}>{YOMITABI.firstTrip.name}</a>
          </dd>
          <dt className="text-hud-silver/60">Contact</dt>
          <dd>
            <a href={`mailto:${YOMITABI.email}`} className={linkClass}>{YOMITABI.email}</a>
          </dd>
        </dl>
      </section>

      <section aria-labelledby="links" className="mt-12">
        <h2 id="links" className={h2Class}>KEY PAGES</h2>
        <ul className="mt-4 space-y-2 text-sm text-orbital-grey">
          {YOMITABI.keyPages.map((p) => (
            <li key={p.url}>
              <a href={p.url} rel="noopener" className={linkClass}>{p.name}</a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="profiles" className="mt-12">
        <h2 id="profiles" className={h2Class}>OFFICIAL YOMITABI ACCOUNTS</h2>
        <p className={bodyClass}>
          Yomitabi publishes only at yomitabi.com and has no social accounts yet. Any other account using the name is
          not Yomitabi.
        </p>
      </section>
    </PageShell>
  );
}
