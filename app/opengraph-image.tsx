import { ImageResponse } from "next/og";
import { ORG } from "@/lib/seo/entities";
import { BrandWordmark } from "@/components/ds/BrandMark";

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
          padding: "80px",
          backgroundColor: "#08080A",
          color: "#F5F5F7",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <BrandWordmark width={540} height={102} className="" />

        <div
          style={{
            display: "flex",
            marginTop: 42,
            fontSize: 36,
            fontWeight: 500,
            color: "#B4B4BE",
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
            color: "#858594",
            textAlign: "center",
          }}
        >
          {`${ORG.legalName} · Makers of Yomimaru, Yomitabi and Tangence · redmoon.red`}
        </div>

        {/* Lower-right lunar occultation architectural corner mark */}
        <svg
          width="88"
          height="88"
          viewBox="0 0 88 88"
          xmlns="http://www.w3.org/2000/svg"
          style={{ position: "absolute", right: 0, bottom: 0 }}
        >
          <path d="M 88 26 A 62 62 0 0 0 26 88" stroke="#24242C" strokeWidth="2" fill="none" />
          <path d="M 88 52 A 36 36 0 0 0 52 88 L 88 88 Z" fill="#E4191C" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
