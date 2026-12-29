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
          padding: "76px 88px",
          backgroundColor: "#0B0A0A",
          color: "#F5F2EC",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top architectural hairline + registry stamp */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(245, 242, 236, 0.14)",
            paddingBottom: "22px",
            fontSize: 20,
            color: "#9A9289",
          }}
        >
          <div style={{ display: "flex" }}>{ORG.legalName}</div>
          <div style={{ display: "flex" }}>redmoon.red</div>
        </div>

        {/* Center: Official twin-crescent Redmoon wordmark + tagline */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <svg width="560" height="105" viewBox="0 0 960 180" fill="none">
            <path
              d="M6 65C15 56 31 50 51 50C60 50 67 51 73 52.5V72C65 70 59 69.8 53 69.8C42 69.8 34 72.5 30 76.5V172H6V65Z"
              fill="#E4191C"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M188.5 112C188.5 115.5 188.2 118.2 187.8 120.4H105.5C106.8 142 121.5 154.5 144 154.5C157 154.5 168 151.4 179.5 146.2V167.8C168.5 172.8 155 175.4 140 175.4C102.5 175.4 80.5 150.5 80.5 112.8C80.5 74.5 102.5 49.8 135.5 49.8C168.5 49.8 188.5 73.5 188.5 112ZM105.2 103.2H164.2C163.5 82.5 152.5 69.2 135 69.2C117.5 69.2 107.2 81.8 105.2 103.2Z"
              fill="#E4191C"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M291.5 5.5H315.5V145C315.5 156 310.5 163 298 168.5C288.5 172.8 276 175.3 263.5 175.3C227.5 175.3 204.5 150.5 204.5 112.5C204.5 74.5 227 49.6 261.5 49.6C274 49.6 283.5 52.2 291.5 56V5.5ZM291.5 78.5C284 72.5 274 69.6 263 69.6C241.5 69.6 228.5 86.2 228.5 112.5C228.5 138.8 242 154.5 264.5 154.5C275.5 154.5 285 151.5 291.5 145V78.5Z"
              fill="#E4191C"
            />
            <path
              d="M340.5 64C354 55 371 50 391.5 50C407 50 419 53.5 428 60.2C438 53.5 451 50 467 50C496.5 50 514.5 67 514.5 96V172H490V98C490 79.5 480.5 70.6 463.5 70.6C453 70.6 444.5 73 438.5 77.5C439.3 83 439.8 89 439.8 96V172H415.2V98C415.2 79.5 405.5 70.6 389 70.6C379 70.6 371 72.8 365 76.5V172H340.5V64Z"
              fill="#FFFFFF"
            />
            <path
              d="M650.65 85.17A61 61 0 1 0 593.19 172.09A58.1 58.1 0 0 1 650.65 85.17Z"
              fill="#E4191C"
            />
            <path
              d="M778.65 85.17A61 61 0 1 0 721.19 172.09A58.1 58.1 0 0 1 778.65 85.17Z"
              fill="#E4191C"
            />
            <path
              d="M795.5 64C809 55 826.5 50 848 50C878.5 50 896.8 67 896.8 96V172H872V98C872 79.5 862 70.6 845 70.6C834 70.6 826 72.8 820 76.5V172H795.5V64Z"
              fill="#FFFFFF"
            />
          </svg>

          <div
            style={{
              display: "flex",
              marginTop: 34,
              fontSize: 40,
              fontWeight: 600,
              color: "#F5F2EC",
              letterSpacing: "-0.02em",
            }}
          >
            {ORG.tagline}
          </div>
        </div>

        {/* Bottom makers line */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(245, 242, 236, 0.14)",
            paddingTop: "22px",
            fontSize: 24,
            color: "#B7B0A8",
          }}
        >
          <div style={{ display: "flex" }}>Makers of Yomimaru, Yomitabi and Tangence</div>
          <div style={{ display: "flex", color: "#F24D47" }}>Tallinn · Tokyo</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
