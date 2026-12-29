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
import { EditorialHero, Hairline } from "@/components/ds";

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
      <Breadcrumbs
        items={[
          { name: "Redmoon", href: "/" },
          { name: LEGAL_TITLES[slug], href: `/legal/${slug}` },
        ]}
      />

      <EditorialHero
        title={doc.title}
        subtitle={
          <span className="font-mono text-[13px] text-ink-tertiary">
            Effective {doc.effectiveDate}
            {doc.version && <> · Version {doc.version}</>}
          </span>
        }
      />

      <Hairline className="my-10" />

      <article className="legal-prose mx-auto max-w-[660px]">
        <Markdown
          components={{
            h2: ({ children }) => (
              <h2 className="mt-10 text-[19px] font-medium leading-snug tracking-[-0.02em] text-ink-primary">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="mt-6 text-[15.5px] font-medium tracking-[-0.01em] text-ink-primary">
                {children}
              </h3>
            ),
            p: ({ children }) => (
              <p className="mt-3.5 text-[14.5px] leading-[1.72] text-ink-secondary sm:text-[15px]">
                {children}
              </p>
            ),
            ul: ({ children }) => (
              <ul className="mt-3.5 list-disc space-y-2 pl-5 text-[14.5px] leading-[1.68] text-ink-secondary sm:text-[15px]">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="mt-3.5 list-decimal space-y-2 pl-5 text-[14.5px] leading-[1.68] text-ink-secondary sm:text-[15px]">
                {children}
              </ol>
            ),
            a: ({ href, children }) => (
              <a
                href={href}
                className="text-ink-primary underline decoration-white/25 underline-offset-4 transition-colors hover:decoration-white"
              >
                {children}
              </a>
            ),
            strong: ({ children }) => (
              <strong className="font-medium text-ink-primary">{children}</strong>
            ),
          }}
        >
          {doc.body}
        </Markdown>
      </article>
    </PageShell>
  );
}
