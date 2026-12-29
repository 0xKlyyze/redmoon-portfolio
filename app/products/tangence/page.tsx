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
  ActionLink,
  SectionTitle,
  EclipseSeparator,
  SyzygyPlate,
  SocialGlyph,
  ArrowUpRightGlyph,
} from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products/tangence");

const PROFILE_META: Record<string, { label: string; platform: string }> = {
  "https://x.com/TangenceApp": { label: "X @TangenceApp", platform: "x" },
  "https://www.linkedin.com/company/tangenceapp/": { label: "LinkedIn", platform: "linkedin" },
  "https://github.com/tangence-app": { label: "GitHub", platform: "github" },
};

const PRODUCT = PRODUCTS.find((p) => p.slug === "tangence")!;
const STATUS = PRODUCT.status;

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

      {/* Centered Product Masthead */}
      <header className="text-center">
        <div className="mb-4 flex justify-center">
          <StatusBadge status={STATUS} />
        </div>
        <h1 className="font-display text-4xl font-semibold tracking-[-0.035em] text-rm-ink md:text-5xl">
          Tangence
        </h1>
        <p className="mx-auto mt-3.5 max-w-lg font-editorial text-2xl italic text-rm-ink-secondary">
          {TANGENCE.tagline}
        </p>

        <p className="mx-auto mt-7 max-w-[600px] text-base leading-[1.8] text-rm-ink-secondary">
          {TANGENCE.description}
        </p>
        <p className="mx-auto mt-4 max-w-[600px] text-sm leading-[1.8] text-rm-ink-muted md:text-[15px]">
          Tangence is made and operated by {ORG.legalName}, the company behind
          Redmoon, and built by{" "}
          <Link href="/about" className="text-rm-ink transition-colors hover:text-rm-vermilion">
            {FOUNDER.name}
          </Link>
          . It lives at{" "}
          <a
            href={TANGENCE.url}
            rel="noopener"
            className="text-rm-ink transition-colors hover:text-rm-vermilion"
          >
            tangence.app
          </a>{" "}
          with its own account, pricing, terms and privacy policy.
          {STATUS === "Beta" && (
            <> It is in private beta and opens to everyone on {TANGENCE.launchDate}.</>
          )}
        </p>

        <div className="mt-8 flex justify-center">
          <ActionLink href={TANGENCE.url} variant="primary" size="md" external rel="noopener">
            Open Tangence
          </ActionLink>
        </div>
      </header>

      <EclipseSeparator />

      {/* 01 The Focus Loop */}
      <section aria-labelledby="loop">
        <SectionTitle
          id="loop"
          index="01"
          title="How Tangence works"
          subtitle="When a coding agent can build almost anything you ask for, the hard part is choosing what to ask for. Tangence is built around one loop that keeps your attention on those choices."
        />

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {TANGENCE.loop.map((step, idx) => (
            <li key={step.name}>
              <SyzygyPlate accentColor={PRODUCT.color} className="h-full p-5">
                <span className="font-mono text-[10px] tracking-[0.16em] text-rm-ink-muted">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-rm-ink">
                  {step.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-rm-ink-secondary">
                  {step.what.charAt(0).toUpperCase() + step.what.slice(1)}.
                </p>
              </SyzygyPlate>
            </li>
          ))}
        </ul>

        <p className="mx-auto mt-8 max-w-[600px] text-center text-sm leading-[1.8] text-rm-ink-muted md:text-[15px]">
          The tasks sit next to the context behind them: the founder docs, specs
          and live UI previews that both you and your agent need to know what is
          being built and why.
        </p>
      </section>

      {/* 02 Who it is for */}
      <section aria-labelledby="who" className="mt-18">
        <SectionTitle id="who" index="02" title="Who it is for" />
        <p className="mx-auto mt-6 max-w-[600px] text-center text-sm leading-[1.8] text-rm-ink-secondary md:text-[15px]">
          Solo founders who ship real products by directing Claude Code, Cursor
          or Codex. A cofounder or a few collaborators can join a project, but
          one person stays in charge. Teams running a shared engineering process
          are better served by Linear.
        </p>
      </section>

      {/* 03 Formerly Forge */}
      <section aria-labelledby="forge" className="mt-18">
        <SectionTitle id="forge" index="03" title="Formerly Forge" />
        <p className="mx-auto mt-6 max-w-[600px] text-center text-sm leading-[1.8] text-rm-ink-secondary md:text-[15px]">
          Tangence started in {TANGENCE.startedAs} as {TANGENCE.formerName}, a
          tool {FOUNDER.givenName} built to run his own products, Yomimaru
          included. It was renamed Tangence in {TANGENCE.renamed}, before its
          public launch. {TANGENCE.formerName} and Tangence are the same product,
          and the old address, {TANGENCE.formerUrl.replace("https://", "")}, now
          redirects to tangence.app.
        </p>
      </section>

      <EclipseSeparator />

      {/* 04 Key Pages */}
      <section aria-labelledby="links">
        <SectionTitle id="links" index="04" title="Key Pages" />

        <ul className="mx-auto mt-8 max-w-md divide-y divide-[var(--rm-rule-subtle)]">
          {TANGENCE.keyPages.map((p) => (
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

      {/* 05 Official Profiles */}
      <section aria-labelledby="profiles" className="mt-18">
        <SectionTitle
          id="profiles"
          index="05"
          title="Official Tangence Profiles"
          subtitle='These are the only accounts that belong to Tangence. Tangence at tangence.app is not the Tangence design agency at tangence.com, Tangence.AI, a "Tangent" note app or a coding agent.'
        />

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3.5 text-sm">
          {TANGENCE.sameAs.map((url) => {
            const meta = PROFILE_META[url] ?? { label: url, platform: "globe" };
            return (
              <li key={url}>
                <a
                  href={url}
                  rel="noopener"
                  className="group inline-flex items-center gap-2 text-rm-ink-secondary transition-colors hover:text-rm-ink"
                >
                  <SocialGlyph
                    platform={meta.platform}
                    className="h-4 w-4 text-rm-ink-muted transition-colors group-hover:text-rm-vermilion"
                  />
                  <span>{meta.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
    </PageShell>
  );
}
