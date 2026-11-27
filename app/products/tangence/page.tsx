import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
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
        <h1 className="font-orbitron text-3xl font-bold tracking-[0.1em] text-white md:text-4xl">Tangence</h1>
        <StatusBadge status={STATUS} />
      </div>
      <p className="mt-2 font-orbitron text-sm text-hud-silver/70">{TANGENCE.tagline}</p>

      <p className="mt-6 max-w-2xl text-base leading-relaxed text-hud-silver/90 md:text-lg">{TANGENCE.description}</p>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey md:text-base">
        Tangence is made and operated by {ORG.legalName}, the company behind Redmoon, and built by{" "}
        <Link href="/about" className="text-hud-silver hover:text-white">{FOUNDER.name}</Link>. It lives at{" "}
        <a href={TANGENCE.url} rel="noopener" className="text-hud-silver hover:text-white">tangence.app</a> with its
        own account, pricing, terms and privacy policy.
        {STATUS === "Beta" && <> It is in private beta and opens to everyone on {TANGENCE.launchDate}.</>}
      </p>

      <p className="mt-6">
        <a href={TANGENCE.url} rel="noopener" className="btn-primary inline-block rounded-xl px-6 py-3 text-xs">
          Open Tangence
        </a>
      </p>

      <section aria-labelledby="loop" className="mt-12">
        <h2 id="loop" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">HOW TANGENCE WORKS</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey md:text-base">
          When a coding agent can build almost anything you ask for, the hard part is choosing what to ask for.
          Tangence is built around one loop that keeps your attention on those choices.
        </p>
        <ul className="mt-4 space-y-2 text-sm text-orbital-grey">
          {TANGENCE.loop.map((step) => (
            <li key={step.name}>
              <span className="text-hud-silver">{step.name}</span>: {step.what}.
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey md:text-base">
          The tasks sit next to the context behind them: the founder docs, specs and live UI previews that both you
          and your agent need to know what is being built and why.
        </p>
      </section>

      <section aria-labelledby="who" className="mt-12">
        <h2 id="who" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">WHO IT IS FOR</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey md:text-base">
          Solo founders who ship real products by directing Claude Code, Cursor or Codex. A cofounder or a few
          collaborators can join a project, but one person stays in charge. Teams running a shared engineering
          process are better served by Linear.
        </p>
      </section>

      <section aria-labelledby="forge" className="mt-12">
        <h2 id="forge" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">FORMERLY FORGE</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey md:text-base">
          Tangence started in {TANGENCE.startedAs} as {TANGENCE.formerName}, a tool {FOUNDER.givenName} built to
          run his own products, Yomimaru included. It was renamed Tangence in {TANGENCE.renamed}, before its public
          launch. {TANGENCE.formerName} and Tangence are the same product, and the old address,{" "}
          {TANGENCE.formerUrl.replace("https://", "")}, now redirects to tangence.app.
        </p>
      </section>

      <section aria-labelledby="links" className="mt-12">
        <h2 id="links" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">KEY PAGES</h2>
        <ul className="mt-4 space-y-2 text-sm text-orbital-grey">
          {TANGENCE.keyPages.map((p) => (
            <li key={p.url}>
              <a href={p.url} rel="noopener" className="text-hud-silver hover:text-white">{p.name}</a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="profiles" className="mt-12">
        <h2 id="profiles" className="font-orbitron text-lg font-bold tracking-[0.2em] text-white">OFFICIAL TANGENCE PROFILES</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-orbital-grey">
          These are the only accounts that belong to Tangence. Tangence at tangence.app is not the Tangence design
          agency at tangence.com, Tangence.AI, a &ldquo;Tangent&rdquo; note app or a coding agent.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-wider">
          {TANGENCE.sameAs.map((url) => (
            <li key={url}>
              <a href={url} rel="noopener" className="text-redmoon-crimson hover:text-white">{PROFILE_LABELS[url] ?? url}</a>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
