import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { tangenceProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, TANGENCE, PRODUCTS } from "@/lib/seo/entities";
import {
  PageHero,
  SectionHeading,
  FeatureList,
  ButtonLink,
  SocialIcon,
  ArrowUpRightIcon,
} from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products/tangence");

const PROFILE_LABELS: Record<string, string> = {
  "https://x.com/TangenceApp": "X @TangenceApp",
  "https://www.linkedin.com/company/tangenceapp/": "LinkedIn",
  "https://github.com/tangence-app": "GitHub",
};

const STATUS = PRODUCTS.find((p) => p.slug === "tangence")!.status;

const inlineLinkClass =
  "text-rm-ink underline decoration-rm-border-strong underline-offset-4 transition-colors hover:decoration-rm-crimson";

export default function TangencePage() {
  return (
    <PageShell>
      <JsonLd graph={tangenceProductGraph()} />

      <PageHero
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: "Redmoon", href: "/" },
              { name: "Products", href: "/products" },
              { name: "Tangence", href: "/products/tangence" },
            ]}
          />
        }
        title="Tangence"
        status={<StatusBadge status={STATUS} />}
        subtitle={TANGENCE.tagline}
        actions={
          <ButtonLink href={TANGENCE.url} variant="primary" size="md" external>
            <span>Open Tangence</span>
            <ArrowUpRightIcon size={15} />
          </ButtonLink>
        }
      />

      <div className="mt-12 space-y-4 text-[15px] leading-relaxed text-rm-ink-secondary md:text-base">
        <p>{TANGENCE.description}</p>
        <p className="text-rm-ink-muted">
          Tangence is made and operated by {ORG.legalName}, the company behind Redmoon, and built by{" "}
          <Link href="/about" className={inlineLinkClass}>
            {FOUNDER.name}
          </Link>
          . It lives at{" "}
          <a href={TANGENCE.url} rel="noopener" className={inlineLinkClass}>
            tangence.app
          </a>{" "}
          with its own account, pricing, terms and privacy policy.
          {STATUS === "Beta" && <> It is in private beta and opens to everyone on {TANGENCE.launchDate}.</>}
        </p>
      </div>

      <section aria-labelledby="loop" className="mt-14">
        <SectionHeading
          id="loop"
          description="When a coding agent can build almost anything you ask for, the hard part is choosing what to ask for. Tangence is built around one loop that keeps your attention on those choices."
        >
          How Tangence works
        </SectionHeading>

        <FeatureList
          className="mt-6"
          columns={2}
          items={TANGENCE.loop.map((step) => ({
            title: step.name,
            description: `${step.what.charAt(0).toUpperCase()}${step.what.slice(1)}.`,
          }))}
        />

        <p className="mt-6 text-sm leading-relaxed text-rm-ink-muted md:text-[15px]">
          The tasks sit next to the context behind them: the founder docs, specs and live UI previews that both
          you and your agent need to know what is being built and why.
        </p>
      </section>

      <section aria-labelledby="who" className="mt-14">
        <SectionHeading id="who">Who it is for</SectionHeading>
        <p className="mt-4 text-sm leading-relaxed text-rm-ink-secondary md:text-[15px]">
          Solo founders who ship real products by directing Claude Code, Cursor or Codex. A cofounder or a few
          collaborators can join a project, but one person stays in charge. Teams running a shared engineering
          process are better served by Linear.
        </p>
      </section>

      <section aria-labelledby="forge" className="mt-14">
        <SectionHeading id="forge">Formerly Forge</SectionHeading>
        <p className="mt-4 text-sm leading-relaxed text-rm-ink-secondary md:text-[15px]">
          Tangence started in {TANGENCE.startedAs} as {TANGENCE.formerName}, a tool {FOUNDER.givenName} built
          to run his own products, Yomimaru included. It was renamed Tangence in {TANGENCE.renamed}, before its
          public launch. {TANGENCE.formerName} and Tangence are the same product, and the old address,{" "}
          {TANGENCE.formerUrl.replace("https://", "")}, now redirects to tangence.app.
        </p>
      </section>

      <section aria-labelledby="links" className="mt-14">
        <SectionHeading id="links">Key pages</SectionHeading>
        <ul className="mt-5 grid gap-2.5 text-sm sm:grid-cols-2">
          {TANGENCE.keyPages.map((p) => (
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
          description='These are the only accounts that belong to Tangence. Tangence at tangence.app is not the Tangence design agency at tangence.com, Tangence.AI, a "Tangent" note app or a coding agent.'
        >
          Official Tangence profiles
        </SectionHeading>

        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
          {TANGENCE.sameAs.map((url) => (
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
