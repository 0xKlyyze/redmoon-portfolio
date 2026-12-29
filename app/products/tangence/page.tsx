import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import { Button, InlineLink } from "@/components/ds/Button";
import { SectionHeading } from "@/components/ds/KeyValue";
import { StatusLabel } from "@/components/ds/StatusLabel";
import { tangenceProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, TANGENCE, PRODUCTS } from "@/lib/seo/entities";

export const metadata: Metadata = pageMetadata("/products/tangence");

const PROFILE_LABELS: Record<string, string> = {
  "https://x.com/TangenceApp": "X @TangenceApp",
  "https://www.linkedin.com/company/tangenceapp/": "LinkedIn",
  "https://github.com/tangence-app": "GitHub",
};

const STATUS = PRODUCTS.find((p) => p.slug === "tangence")!.status;
const linkClass = "text-ink hover:text-crimson transition-colors duration-160 ease-optical";
const bodyClass = "mt-4 max-w-2xl text-[15px] leading-[1.7] text-ink-secondary";

export default function TangencePage() {
  return (
    <PageShell>
      <JsonLd graph={tangenceProductGraph()} />
      <Breadcrumbs
        items={[
          { name: "Redmoon", href: "/" },
          { name: "Products", href: "/products" },
          { name: "Tangence", href: "/products/tangence" },
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink md:text-4xl">
          Tangence
        </h1>
        <StatusLabel status={STATUS} />
      </div>
      <p className="mt-2 text-base text-ink-secondary md:text-lg">{TANGENCE.tagline}</p>

      <p className="mt-6 max-w-2xl text-[15.5px] leading-[1.7] text-ink-secondary">{TANGENCE.description}</p>
      <p className={bodyClass}>
        Tangence is made and operated by {ORG.legalName}, the company behind Redmoon, and built by{" "}
        <Link href="/about" className={linkClass}>{FOUNDER.name}</Link>. It lives at{" "}
        <a href={TANGENCE.url} rel="noopener" className={linkClass}>tangence.app</a> with its
        own account, pricing, terms and privacy policy.
        {STATUS === "Beta" && <> It is in private beta and opens to everyone on {TANGENCE.launchDate}.</>}
      </p>

      <div className="mt-7">
        <Button href={TANGENCE.url} rel="noopener" variant="primary" size="md" arrow="up-right">
          Open Tangence
        </Button>
      </div>

      <section aria-labelledby="loop" className="mt-14">
        <SectionHeading id="loop">How Tangence works</SectionHeading>
        <p className={bodyClass}>
          When a coding agent can build almost anything you ask for, the hard part is choosing what to ask for.
          Tangence is built around one loop that keeps your attention on those choices.
        </p>
        <ul className="mt-5 space-y-3.5 max-w-2xl">
          {TANGENCE.loop.map((step) => (
            <li key={step.name}>
              <div className="text-[14.5px] font-medium text-ink">{step.name}</div>
              <p className="mt-0.5 text-[14px] leading-relaxed text-ink-muted">{step.what}.</p>
            </li>
          ))}
        </ul>
        <p className={bodyClass}>
          The tasks sit next to the context behind them: the founder docs, specs and live UI previews that both you
          and your agent need to know what is being built and why.
        </p>
      </section>

      <section aria-labelledby="who" className="mt-14">
        <SectionHeading id="who">Who it is for</SectionHeading>
        <p className={bodyClass}>
          Solo founders who ship real products by directing Claude Code, Cursor or Codex. A cofounder or a few
          collaborators can join a project, but one person stays in charge. Teams running a shared engineering
          process are better served by Linear.
        </p>
      </section>

      <section aria-labelledby="forge" className="mt-14">
        <SectionHeading id="forge">Formerly Forge</SectionHeading>
        <p className={bodyClass}>
          Tangence started in {TANGENCE.startedAs} as {TANGENCE.formerName}, a tool {FOUNDER.givenName} built to
          run his own products, Yomimaru included. It was renamed Tangence in {TANGENCE.renamed}, before its public
          launch. {TANGENCE.formerName} and Tangence are the same product, and the old address,{" "}
          {TANGENCE.formerUrl.replace("https://", "")}, now redirects to tangence.app.
        </p>
      </section>

      <section aria-labelledby="links" className="mt-14">
        <SectionHeading id="links">Key pages</SectionHeading>
        <ul className="mt-4 space-y-2.5 text-sm">
          {TANGENCE.keyPages.map((p) => (
            <li key={p.url}>
              <InlineLink href={p.url} rel="noopener" arrow="up-right">
                {p.name}
              </InlineLink>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="profiles" className="mt-14">
        <SectionHeading id="profiles">Official Tangence profiles</SectionHeading>
        <p className="mt-4 max-w-2xl text-[14px] leading-[1.7] text-ink-muted">
          These are the only accounts that belong to Tangence. Tangence at tangence.app is not the Tangence design
          agency at tangence.com, Tangence.AI, a &ldquo;Tangent&rdquo; note app or a coding agent.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2.5 font-mono text-xs">
          {TANGENCE.sameAs.map((url) => (
            <li key={url}>
              <InlineLink href={url} rel="noopener" tone="accent" arrow="up-right">
                {PROFILE_LABELS[url] ?? url}
              </InlineLink>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
