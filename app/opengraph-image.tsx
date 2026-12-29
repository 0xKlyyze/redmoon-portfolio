import { ImageResponse } from "next/og";
import { ORG } from "@/lib/seo/entities";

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
          justifyContent: "space-between",
          padding: "76px 84px",
          background: "#0B0B0D",
          color: "#F3F4F6",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none">
            <path
              d="M16.9 4.1A8.8 8.8 0 1 0 19.6 17.6A7.15 7.15 0 0 1 16.9 4.1Z"
              fill="#D11F24"
            />
          </svg>
          <div style={{ display: "flex", fontSize: 56, fontWeight: 600, letterSpacing: -1.5 }}>
            <span style={{ color: "#D11F24" }}>red</span>
            <span style={{ color: "#D8DCE3" }}>moon</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              fontSize: 48,
              fontWeight: 500,
              lineHeight: 1.15,
              letterSpacing: -1.2,
              color: "#F3F4F6",
            }}
          >
            {ORG.tagline}.
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#9EA3AE" }}>
            {`${ORG.legalName} · Makers of Yomimaru, Yomitabi and Tangence · redmoon.red`}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
