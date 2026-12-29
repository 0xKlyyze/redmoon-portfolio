import { ImageResponse } from "next/og";
import { ORG } from "@/lib/seo/entities";
import { WORDMARK_PATHS } from "@/components/ds/Logo";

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
          position: "relative",
          padding: "72px 84px",
          background: "#08090A",
          color: "#F4F5F7",
          fontFamily: "sans-serif",
        }}
      >
        {/* Subtle structural frame */}
        <div
          style={{
            position: "absolute",
            top: 28,
            right: 28,
            bottom: 28,
            left: 28,
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 20,
            display: "flex",
          }}
        />

        {/* Flat vector Redmoon wordmark */}
        <svg width="560" height="102" viewBox="0 0 948 172" fill="none">
          <path d={WORDMARK_PATHS.r} fill="#E4191C" />
          <path d={WORDMARK_PATHS.e} fill="#E4191C" fillRule="evenodd" />
          <path d={WORDMARK_PATHS.d} fill="#E4191C" fillRule="evenodd" />
          <path d={WORDMARK_PATHS.m} fill="#FFFFFF" />
          <path d={WORDMARK_PATHS.o1} fill="#E4191C" />
          <path d={WORDMARK_PATHS.o2} fill="#E4191C" />
          <path d={WORDMARK_PATHS.n} fill="#FFFFFF" />
          <path d={WORDMARK_PATHS.tm} fill="#FFFFFF" />
        </svg>

        <div
          style={{
            display: "flex",
            marginTop: 42,
            fontSize: 34,
            fontWeight: 500,
            letterSpacing: "-0.02em",
            color: "#F4F5F7",
            textAlign: "center",
          }}
        >
          {ORG.tagline}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 18,
            fontSize: 22,
            color: "#9A9FA8",
            textAlign: "center",
          }}
        >
          {`${ORG.legalName} · Yomimaru, Yomitabi, Tangence · redmoon.red`}
        </div>

        {/* Bottom-right lunar occultation corner arc */}
        <svg
          width="68"
          height="68"
          viewBox="0 0 68 68"
          fill="none"
          style={{
            position: "absolute",
            right: 28,
            bottom: 28,
          }}
        >
          <path d="M67 16 A51 51 0 0 1 16 67" stroke="#E4191C" strokeWidth="2.5" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
