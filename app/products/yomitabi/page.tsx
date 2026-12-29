import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MapPin, Camera, CalendarCheck, Languages } from "lucide-react";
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
  CornerCard,
  FeatureRow,
  PageHeader,
  Rule,
  SectionHeading,
  SocialIcon,
} from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products/yomitabi");

const PRODUCT = PRODUCTS.find((p) => p.slug === "yomitabi")!;
const UPCOMING_EDITIONS = YOMITABI.editions.filter((e) => !e.live);
const PRINCIPLE_ICONS = [MapPin, Camera, CalendarCheck, Languages];

function languagesSentence(): string {
  const live = joinAnd(YOMITABI_LIVE_EDITIONS.map((e) => e.name));
  if (UPCOMING_EDITIONS.length === 0) return `It is published in ${live}.`;
  const upcoming = joinAnd(UPCOMING_EDITIONS.map((e) => e.name));
  const liveEditions = YOMITABI_LIVE_EDITIONS.length === 1 ? "edition is" : "editions are";
  const editions = UPCOMING_EDITIONS.length === 1 ? `a ${upcoming} edition is` : `${upcoming} editions are`;
  return `The ${live} ${liveEditions} live, and ${editions} in preparation.`;
}

const inlineLink =
  "text-ink-primary underline underline-offset-4 decoration-white/25 transition-colors hover:text-white hover:decoration-crimson";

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

      <PageHeader
        title="Yomitabi"
        badge={<StatusBadge status={PRODUCT.status} />}
        subtitle={YOMITABI.tagline}
        actions={
          <>
            <ActionLink
              href={YOMITABI.url}
              variant="primary"
              size="md"
              external
              rel="noopener"
              iconRight={<ArrowUpRight className="w-4 h-4" />}
            >
              {ctaLabel(PRODUCT)}
            </ActionLink>
            <ActionLink href={YOMITABI.firstTrip.url} variant="secondary" size="md" external rel="noopener">
              First trip: {YOMITABI.firstTrip.name}
            </ActionLink>
          </>
        }
      />

      <div className="mt-12 space-y-4 text-base leading-relaxed text-ink-secondary">
        <p className="text-ink-primary/90">{YOMITABI.description}</p>
        <p>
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

      <Rule className="my-14" />

      <section aria-labelledby="how">
        <SectionHeading
          id="how"
          title="How Yomitabi is written"
          description="Every trip follows the same four rules set out on Yomitabi's own About page."
        />
        <ul className="mt-8 space-y-6">
          {YOMITABI.principles.map((rule, idx) => {
            const Icon = PRINCIPLE_ICONS[idx] ?? MapPin;
            return (
              <li key={rule.name}>
                <FeatureRow
                  icon={<Icon className="w-4 h-4" />}
                  title={rule.name}
                  description={`${rule.what.charAt(0).toUpperCase()}${rule.what.slice(1)}.`}
                />
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="answers" className="mt-14">
        <SectionHeading
          id="answers"
          title="What each trip answers"
          description="A trip page is built around the questions people search before they go."
        />
        <ul className="mt-6 list-disc space-y-2.5 pl-5 text-sm md:text-base leading-relaxed text-ink-secondary">
          {YOMITABI.answers.map((answer) => (
            <li key={answer}>{answer}.</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="yomimaru" className="mt-14">
        <SectionHeading id="yomimaru" title="Yomitabi and Yomimaru" />
        <p className="mt-4 text-sm md:text-base leading-relaxed text-ink-secondary">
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

      <section aria-labelledby="facts" className="mt-14">
        <SectionHeading id="facts" title="Quick facts" />
        <CornerCard className="mt-6 p-6 md:p-7">
          <dl className="grid gap-x-8 gap-y-3.5 text-sm text-ink-secondary md:grid-cols-[max-content_1fr]">
            <dt className="text-ink-muted">Name</dt>
            <dd className="text-ink-primary">
              Yomitabi, <span lang="ja">{YOMITABI.japaneseName}</span>:{" "}
              {YOMITABI.nameParts.map((part, i) => (
                <span key={part.romaji}>
                  {i > 0 && " and "}
                  <i>{part.romaji}</i> (<span lang="ja">{part.ja}</span>), &ldquo;{part.meaning}&rdquo;
                </span>
              ))}
            </dd>

            <dt className="text-ink-muted">Publisher</dt>
            <dd>
              <Link href="/about" className={inlineLink}>
                {ORG.legalName}
              </Link>
              , Estonia
            </dd>

            <dt className="text-ink-muted">Author</dt>
            <dd>
              <Link href="/about" className={inlineLink}>
                {FOUNDER.name}
              </Link>
              , who lives in Tokyo
            </dd>

            <dt className="text-ink-muted">Languages</dt>
            <dd>
              {YOMITABI_LIVE_EDITIONS.map((edition, i) => (
                <span key={edition.code}>
                  {i > 0 && ", "}
                  <a href={edition.hub} hrefLang={edition.code} rel="noopener" className={inlineLink}>
                    {edition.name}
                  </a>
                </span>
              ))}
              {UPCOMING_EDITIONS.map((edition) => (
                <span key={edition.code}>; {edition.name} edition in preparation</span>
              ))}
            </dd>

            <dt className="text-ink-muted">Price</dt>
            <dd className="text-ink-primary">Free to read, no account</dd>

            <dt className="text-ink-muted">Launched</dt>
            <dd>
              {YOMITABI.launched}, with{" "}
              <a href={YOMITABI.firstTrip.url} rel="noopener" className={inlineLink}>
                {YOMITABI.firstTrip.name}
              </a>
            </dd>

            <dt className="text-ink-muted">Contact</dt>
            <dd>
              <a
                href={`mailto:${YOMITABI.email}`}
                className="inline-flex items-center gap-2 text-ink-primary transition-colors hover:text-crimson"
              >
                <SocialIcon kind="email" className="w-3.5 h-3.5 text-ink-muted" />
                <span>{YOMITABI.email}</span>
              </a>
            </dd>
          </dl>
        </CornerCard>
      </section>

      <section aria-labelledby="links" className="mt-14">
        <SectionHeading id="links" title="Key pages" />
        <ul className="mt-5 space-y-3 text-sm">
          {YOMITABI.keyPages.map((p) => (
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
        <SectionHeading id="profiles" title="Official Yomitabi accounts" />
        <p className="mt-3 text-sm md:text-base leading-relaxed text-ink-secondary">
          Yomitabi publishes only at yomitabi.com and has no social accounts yet. Any other account
          using the name is not Yomitabi.
        </p>
      </section>
    </PageShell>
  );
}
