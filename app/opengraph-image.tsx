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
          justifyContent: "center",
          alignItems: "flex-start",
          padding: "80px",
          background: "linear-gradient(135deg, #0A0A0A 0%, #171b25 100%)",
          color: "#E0E0E0",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 999,
              background: "#FF2A2A",
              boxShadow: "0 0 60px rgba(255,42,42,0.6)",
            }}
          />
          <div style={{ display: "flex", fontSize: 88, fontWeight: 700, letterSpacing: 14, color: "#FFFFFF" }}>REDMOON</div>
        </div>
        <div style={{ display: "flex", marginTop: 40, fontSize: 40, color: "#E0E0E0" }}>{ORG.tagline}</div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 26, color: "#6B7280" }}>
          {`${ORG.legalName} · Makers of Yomimaru, Yomitabi and Tangence · redmoon.red`}
        </div>
      </div>
    ),
    { ...size },
  );
}
