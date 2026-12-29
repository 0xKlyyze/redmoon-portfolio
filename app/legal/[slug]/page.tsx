import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import JsonLd from "@/components/Seo/JsonLd";
import PageShell from "@/components/Site/PageShell";
import Breadcrumbs from "@/components/Site/Breadcrumbs";
import { legalGraph } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { LEGAL_SLUGS, LEGAL_TITLES } from "@/lib/seo/pages";
import { isLegalSlug, readLegalDoc } from "@/lib/content/legal";
import { PageHero } from "@/components/ds";

export const dynamicParams = false;

export function generateStaticParams() {
  return LEGAL_SLUGS.map((slug) => ({ slug }));
}

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  if (!isLegalSlug(slug)) return {};
  return pageMetadata(`/legal/${slug}`);
}

export default async function LegalPage({ params }: { params: Params }) {
  const { slug } = await params;
  if (!isLegalSlug(slug)) notFound();
  const doc = await readLegalDoc(slug);

  return (
    <PageShell>
      <JsonLd graph={legalGraph(slug)} />

      <PageHero
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: "Redmoon", href: "/" },
              { name: LEGAL_TITLES[slug], href: `/legal/${slug}` },
            ]}
          />
        }
        title={doc.title}
        subtitle={
          <span className="font-mono text-xs text-rm-ink-muted tabular-nums">
            Effective {doc.effectiveDate}
            {doc.version && <> · Version {doc.version}</>}
          </span>
        }
      />

      <article className="legal-prose mt-12">
        <Markdown
          components={{
            h2: ({ children }) => (
              <h2 className="mt-12 font-display text-xl font-semibold tracking-[-0.02em] text-rm-ink">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="mt-7 font-display text-base font-semibold text-rm-ink">
                {children}
              </h3>
            ),
            p: ({ children }) => (
              <p className="mt-4 text-[15px] leading-relaxed text-rm-ink-secondary md:text-base">
                {children}
              </p>
            ),
            ul: ({ children }) => (
              <ul className="mt-4 list-disc space-y-2 pl-6 text-[15px] leading-relaxed text-rm-ink-secondary md:text-base">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="mt-4 list-decimal space-y-2 pl-6 text-[15px] leading-relaxed text-rm-ink-secondary md:text-base">
                {children}
              </ol>
            ),
            a: ({ href, children }) => (
              <a
                href={href}
                className="text-rm-ink underline decoration-rm-border-strong underline-offset-4 transition-colors hover:decoration-rm-crimson"
              >
                {children}
              </a>
            ),
            strong: ({ children }) => (
              <strong className="font-semibold text-rm-ink">{children}</strong>
            ),
          }}
        >
          {doc.body}
        </Markdown>
      </article>
    </PageShell>
  );
}
