import { jsonLdPayload, type JsonLdNode } from "@/lib/seo/jsonld";

/** Renders one JSON-LD @graph. Server component; no client JS. */
export default function JsonLd({ graph }: { graph: JsonLdNode[] }) {
  return (
    <script
      type="application/ld+json"
      // The payload is generated from constants and escapes "<", so it cannot
      // break out of the script element.
      dangerouslySetInnerHTML={{ __html: jsonLdPayload(graph) }}
    />
  );
}
