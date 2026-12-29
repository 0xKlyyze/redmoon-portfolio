import { ImageResponse } from "next/og";
import { ORG } from "@/lib/seo/entities";
import { REDMOON_BRAND_RED, REDMOON_WORDMARK_PATHS } from "@/components/ds/BrandMark";

export const alt = "Redmoon, design-led software studio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Site-wide Open Graph card. Rendered at build time by next/og. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "72px 88px",
          backgroundColor: "#080809",
          color: "#F5F5F7",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Architectural outer frame */}
        <div
          style={{
            position: "absolute",
            top: 32,
            right: 32,
            bottom: 32,
            left: 32,
            border: "1px solid rgba(255, 255, 255, 0.12)",
            display: "flex",
          }}
        />
        {/* Bottom-right signature Redmoon corner detail */}
        <div
          style={{
            position: "absolute",
            right: 31,
            bottom: 31,
            width: 36,
            height: 36,
            borderRight: `4px solid ${REDMOON_BRAND_RED}`,
            borderBottom: `4px solid ${REDMOON_BRAND_RED}`,
            display: "flex",
          }}
        />

        {/* Exact flat vector Redmoon wordmark */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 948 172"
          width="560"
          height="102"
        >
          <path d={REDMOON_WORDMARK_PATHS.redLetters} fill={REDMOON_BRAND_RED} fillRule="evenodd" />
          <path d={REDMOON_WORDMARK_PATHS.whiteLetters} fill="#FFFFFF" />
          <path d={REDMOON_WORDMARK_PATHS.crescentOne} fill={REDMOON_BRAND_RED} />
          <path d={REDMOON_WORDMARK_PATHS.crescentTwo} fill={REDMOON_BRAND_RED} />
          <path d={REDMOON_WORDMARK_PATHS.trademark} fill="#FFFFFF" />
        </svg>

        <div
          style={{
            display: "flex",
            marginTop: 44,
            fontSize: 38,
            fontWeight: 500,
            color: "#F5F5F7",
            letterSpacing: -0.5,
            textAlign: "center",
          }}
        >
          {ORG.tagline}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 22,
            fontSize: 22,
            color: "#8A8A94",
            letterSpacing: 0.4,
            textAlign: "center",
          }}
        >
          {`${ORG.legalName} · Makers of Yomimaru, Yomitabi and Tangence · redmoon.red`}
        </div>
      </div>
    ),
    { ...size },
  );
}
