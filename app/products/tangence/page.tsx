import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { tangenceProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, TANGENCE, PRODUCTS } from "@/lib/seo/entities";
import {
  ButtonLink,
  CornerCard,
  EditorialHero,
  FeatureItem,
  SectionHeader,
  SocialIcon,
  socialKindFromUrl,
} from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products/tangence");

const PROFILE_LABELS: Record<string, string> = {
  "https://x.com/TangenceApp": "X @TangenceApp",
  "https://www.linkedin.com/company/tangenceapp/": "LinkedIn",
  "https://github.com/tangence-app": "GitHub",
};

const STATUS = PRODUCTS.find((p) => p.slug === "tangence")!.status;

const inlineLink =
  "text-ink-primary underline decoration-white/20 underline-offset-4 transition-colors hover:decoration-white";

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

      <EditorialHero
        meta={<StatusBadge status={STATUS} />}
        title="Tangence"
        subtitle={TANGENCE.tagline}
        actions={
          <ButtonLink href={TANGENCE.url} rel="noopener" variant="primary" size="md">
            <span>Open Tangence</span>
            <ArrowUpRight className="h-4 w-4" />
          </ButtonLink>
        }
      />

      <div className="mx-auto mt-10 max-w-2xl space-y-4 text-center text-[15px] leading-[1.7] text-ink-secondary sm:text-[16px]">
        <p>{TANGENCE.description}</p>
        <p className="text-[14.5px] text-ink-tertiary sm:text-[15px]">
          Tangence is made and operated by {ORG.legalName}, the company behind Redmoon, and built by{" "}
          <Link href="/about" className={inlineLink}>
            {FOUNDER.name}
          </Link>
          . It lives at{" "}
          <a href={TANGENCE.url} rel="noopener" className={inlineLink}>
            tangence.app
          </a>{" "}
          with its own account, pricing, terms and privacy policy.
          {STATUS === "Beta" && (
            <> It is in private beta and opens to everyone on {TANGENCE.launchDate}.</>
          )}
        </p>
      </div>

      <section aria-labelledby="loop" className="mt-16">
        <SectionHeader
          id="loop"
          title="How Tangence works"
          description="When a coding agent can build almost anything you ask for, the hard part is choosing what to ask for. Tangence is built around one loop that keeps your attention on those choices."
        />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {TANGENCE.loop.map((step) => (
            <CornerCard key={step.name} className="p-5">
              <FeatureItem
                title={step.name}
                description={`${step.what.charAt(0).toUpperCase()}${step.what.slice(1)}.`}
              />
            </CornerCard>
          ))}
        </div>
        <p className="mt-5 text-[14.5px] leading-[1.7] text-ink-secondary">
          The tasks sit next to the context behind them: the founder docs, specs and live UI
          previews that both you and your agent need to know what is being built and why.
        </p>
      </section>

      <section aria-labelledby="who" className="mt-16">
        <SectionHeader id="who" title="Who it is for" />
        <p className="mt-3 text-[14.5px] leading-[1.7] text-ink-secondary sm:text-[15px]">
          Solo founders who ship real products by directing Claude Code, Cursor or Codex. A
          cofounder or a few collaborators can join a project, but one person stays in charge. Teams
          running a shared engineering process are better served by Linear.
        </p>
      </section>

      <section aria-labelledby="forge" className="mt-16">
        <SectionHeader id="forge" title="Formerly Forge" />
        <p className="mt-3 text-[14.5px] leading-[1.7] text-ink-secondary sm:text-[15px]">
          Tangence started in {TANGENCE.startedAs} as {TANGENCE.formerName}, a tool{" "}
          {FOUNDER.givenName} built to run his own products, Yomimaru included. It was renamed
          Tangence in {TANGENCE.renamed}, before its public launch. {TANGENCE.formerName} and
          Tangence are the same product, and the old address,{" "}
          {TANGENCE.formerUrl.replace("https://", "")}, now redirects to tangence.app.
        </p>
      </section>

      <section aria-labelledby="links" className="mt-16">
        <SectionHeader id="links" title="Key pages" />
        <ul className="mt-5 grid gap-2 sm:grid-cols-3">
          {TANGENCE.keyPages.map((page) => (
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
          title="Official Tangence profiles"
          description='These are the only accounts that belong to Tangence. Tangence at tangence.app is not the Tangence design agency at tangence.com, Tangence.AI, a "Tangent" note app or a coding agent.'
        />
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {TANGENCE.sameAs.map((url) => (
            <li key={url}>
              <a
                href={url}
                rel="noopener"
                className="rm-occult-item inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-plane px-3.5 py-2 text-[13px] text-ink-secondary transition-colors hover:border-white/[0.16] hover:text-ink-primary"
              >
                <SocialIcon kind={socialKindFromUrl(url)} size={14} />
                <span>{PROFILE_LABELS[url] ?? url}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
