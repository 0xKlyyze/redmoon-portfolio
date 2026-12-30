import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { tangenceProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, TANGENCE, PRODUCTS } from "@/lib/seo/entities";
import { ActionLink, FolioPlate, SectionHeading, SocialGlyph } from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products/tangence");

const PROFILE_LABELS: Record<string, string> = {
  "https://x.com/TangenceApp": "X @TangenceApp",
  "https://www.linkedin.com/company/tangenceapp/": "LinkedIn",
  "https://github.com/tangence-app": "GitHub",
};

const STATUS = PRODUCTS.find((p) => p.slug === "tangence")!.status;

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

      <header className="text-center">
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <h1 className="font-display text-4xl md:text-5xl font-bold tracking-[-0.03em] text-chalk">
            Tangence
          </h1>
          <StatusBadge status={STATUS} />
        </div>
        <p className="mt-3 text-lg md:text-xl font-medium text-chalk-muted">{TANGENCE.tagline}</p>

        <div className="mt-8 max-w-2xl mx-auto space-y-4 text-left text-base leading-[1.72] text-chalk-muted">
          <p className="text-chalk/95">{TANGENCE.description}</p>
          <p>
            Tangence is made and operated by {ORG.legalName}, the company behind Redmoon, and built by{" "}
            <Link href="/about" className="rm-prose-link">{FOUNDER.name}</Link>. It lives at{" "}
            <a href={TANGENCE.url} rel="noopener" className="rm-prose-link">tangence.app</a> with its own account,
            pricing, terms and privacy policy.
            {STATUS === "Beta" && <> It is in private beta and opens to everyone on {TANGENCE.launchDate}.</>}
          </p>
        </div>

        <div className="mt-9 flex justify-center">
          <ActionLink href={TANGENCE.url} rel="noopener" variant="primary" size="lg" external trailingArrow>
            Open Tangence
          </ActionLink>
        </div>
      </header>

      <section aria-labelledby="loop" className="mt-20">
        <SectionHeading
          id="loop"
          title="How Tangence works"
          note="When a coding agent can build almost anything you ask for, the hard part is choosing what to ask for. Tangence is built around one loop that keeps your attention on those choices."
        />

        <FolioPlate chamfer="md" surface="umbra" className="mt-8" innerClassName="p-5 sm:p-6 md:p-8">
          <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {TANGENCE.loop.map((step) => (
              <li key={step.name} className="min-w-0">
                <h3 className="font-display text-base font-semibold text-chalk">{step.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-chalk-muted capitalize">{step.what}.</p>
              </li>
            ))}
          </ol>

          <p className="mt-7 pt-6 border-t border-[var(--rm-rule-subtle)] text-sm md:text-[15px] leading-[1.68] text-chalk-muted">
            The tasks sit next to the context behind them: the founder docs, specs and live UI previews that both
            you and your agent need to know what is being built and why.
          </p>
        </FolioPlate>
      </section>

      <section aria-labelledby="who" className="mt-20">
        <SectionHeading id="who" title="Who it is for" />
        <p className="mt-6 max-w-2xl mx-auto text-sm md:text-base leading-[1.72] text-chalk-muted">
          Solo founders who ship real products by directing Claude Code, Cursor or Codex. A cofounder or a few
          collaborators can join a project, but one person stays in charge. Teams running a shared engineering
          process are better served by Linear.
        </p>
      </section>

      <section aria-labelledby="forge" className="mt-20">
        <SectionHeading id="forge" title="Formerly Forge" />
        <p className="mt-6 max-w-2xl mx-auto text-sm md:text-base leading-[1.72] text-chalk-muted">
          Tangence started in {TANGENCE.startedAs} as {TANGENCE.formerName}, a tool {FOUNDER.givenName} built to
          run his own products, Yomimaru included. It was renamed Tangence in {TANGENCE.renamed}, before its public
          launch. {TANGENCE.formerName} and Tangence are the same product, and the old address,{" "}
          {TANGENCE.formerUrl.replace("https://", "")}, now redirects to tangence.app.
        </p>
      </section>

      <section aria-labelledby="links" className="mt-20">
        <SectionHeading id="links" title="Key pages" />

        <ul className="mt-8 max-w-xl mx-auto divide-y divide-[var(--rm-rule-subtle)] text-sm">
          {TANGENCE.keyPages.map((p) => (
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
        <SectionHeading
          id="profiles"
          title="Official Tangence profiles"
          note={`These are the only accounts that belong to Tangence. Tangence at tangence.app is not the Tangence design agency at tangence.com, Tangence.AI, a "Tangent" note app or a coding agent.`}
        />

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3.5 text-sm">
          {TANGENCE.sameAs.map((url) => (
            <li key={url}>
              <a
                href={url}
                rel="noopener"
                className="inline-flex items-center gap-2 text-chalk-muted hover:text-chalk transition-colors py-1"
              >
                <SocialGlyph platform={url} className="w-4 h-4 text-chalk-quiet" />
                <span>{PROFILE_LABELS[url] ?? url}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
