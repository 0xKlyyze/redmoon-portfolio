import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, PlusCircle, SlidersHorizontal, Send, Target } from "lucide-react";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import StatusBadge from "@/components/Site/StatusBadge";
import { tangenceProductGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { ORG, FOUNDER, TANGENCE, PRODUCTS } from "@/lib/seo/entities";
import {
  ActionLink,
  FeatureRow,
  PageHeader,
  Rule,
  SectionHeading,
  SocialIcon,
  inferSocialKind,
} from "@/components/ds";

export const metadata: Metadata = pageMetadata("/products/tangence");

const PROFILE_LABELS: Record<string, string> = {
  "https://x.com/TangenceApp": "X @TangenceApp",
  "https://www.linkedin.com/company/tangenceapp/": "LinkedIn",
  "https://github.com/tangence-app": "GitHub",
};

const LOOP_ICONS = [PlusCircle, SlidersHorizontal, Send, Target];
const STATUS = PRODUCTS.find((p) => p.slug === "tangence")!.status;

const inlineLink =
  "text-ink-primary underline underline-offset-4 decoration-white/25 transition-colors hover:text-white hover:decoration-crimson";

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

      <PageHeader
        title="Tangence"
        badge={<StatusBadge status={STATUS} />}
        subtitle={TANGENCE.tagline}
        actions={
          <ActionLink
            href={TANGENCE.url}
            variant="primary"
            size="md"
            external
            rel="noopener"
            iconRight={<ArrowUpRight className="w-4 h-4" />}
          >
            Open Tangence
          </ActionLink>
        }
      />

      <div className="mt-12 space-y-4 text-base leading-relaxed text-ink-secondary">
        <p className="text-ink-primary/90">{TANGENCE.description}</p>
        <p>
          Tangence is made and operated by {ORG.legalName}, the company behind Redmoon, and built
          by{" "}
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

      <Rule className="my-14" />

      <section aria-labelledby="loop">
        <SectionHeading
          id="loop"
          title="How Tangence works"
          description="When a coding agent can build almost anything you ask for, the hard part is choosing what to ask for. Tangence is built around one loop that keeps your attention on those choices."
        />
        <ul className="mt-8 space-y-6">
          {TANGENCE.loop.map((step, idx) => {
            const Icon = LOOP_ICONS[idx] ?? Target;
            return (
              <li key={step.name}>
                <FeatureRow
                  icon={<Icon className="w-4 h-4" />}
                  title={step.name}
                  description={`${step.what.charAt(0).toUpperCase()}${step.what.slice(1)}.`}
                />
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-sm md:text-base leading-relaxed text-ink-secondary">
          The tasks sit next to the context behind them: the founder docs, specs and live UI
          previews that both you and your agent need to know what is being built and why.
        </p>
      </section>

      <section aria-labelledby="who" className="mt-14">
        <SectionHeading id="who" title="Who it is for" />
        <p className="mt-3 text-sm md:text-base leading-relaxed text-ink-secondary">
          Solo founders who ship real products by directing Claude Code, Cursor or Codex. A
          cofounder or a few collaborators can join a project, but one person stays in charge. Teams
          running a shared engineering process are better served by Linear.
        </p>
      </section>

      <section aria-labelledby="forge" className="mt-14">
        <SectionHeading id="forge" title="Formerly Forge" />
        <p className="mt-3 text-sm md:text-base leading-relaxed text-ink-secondary">
          Tangence started in {TANGENCE.startedAs} as {TANGENCE.formerName}, a tool{" "}
          {FOUNDER.givenName} built to run his own products, Yomimaru included. It was renamed
          Tangence in {TANGENCE.renamed}, before its public launch. {TANGENCE.formerName} and
          Tangence are the same product, and the old address,{" "}
          {TANGENCE.formerUrl.replace("https://", "")}, now redirects to tangence.app.
        </p>
      </section>

      <section aria-labelledby="links" className="mt-14">
        <SectionHeading id="links" title="Key pages" />
        <ul className="mt-5 space-y-3 text-sm">
          {TANGENCE.keyPages.map((p) => (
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
        <SectionHeading
          id="profiles"
          title="Official Tangence profiles"
          description='These are the only accounts that belong to Tangence. Tangence at tangence.app is not the Tangence design agency at tangence.com, Tangence.AI, a "Tangent" note app or a coding agent.'
        />
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm">
          {TANGENCE.sameAs.map((url) => (
            <li key={url}>
              <a
                href={url}
                rel="noopener"
                className="inline-flex items-center gap-2 text-ink-primary transition-colors hover:text-crimson"
              >
                <SocialIcon kind={inferSocialKind(url)} className="w-4 h-4 text-ink-muted" />
                <span>{PROFILE_LABELS[url] ?? url}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
