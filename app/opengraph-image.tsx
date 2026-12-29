import { ImageResponse } from "next/og";
import { ORG } from "@/lib/seo/entities";

export const alt = "Redmoon, design-led software studio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Site-wide Open Graph card featuring the new flat vector Redmoon wordmark. Rendered at build time by next/og. */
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
          padding: "72px 84px",
          background: "#08080A",
          color: "#F5F2EB",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top vermilion lacquer edge */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 6,
            background: "#DB1A1C",
            display: "flex",
          }}
        />

        {/* Top register */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 18,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#78746C",
          }}
        >
          <span>TOKYO · TALLINN</span>
          <span>REDMOON.RED</span>
        </div>

        {/* Center Wordmark + Tagline */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <svg
            width="520"
            height="94"
            viewBox="0 0 952 172"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M 0 168 L 0 56 C 14 48 33 44 50 44 C 57 44 64 45 69 47 L 69 70 C 62 67 54 66 46 66 C 36 66 29 69 24 74 L 24 168 Z"
              fill="#DB1A1C"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M 184 114 L 184 103 C 184 67 163 44 131 44 C 97 44 75 70 75 107 C 75 145 97 170 133 170 C 151 170 166 165 177 158 L 177 137 C 166 144 152 149 135 149 C 113 149 101 136 100 114 Z M 100 97 L 160 97 C 159 77 148 64 131 64 C 113 64 102 77 100 97 Z"
              fill="#DB1A1C"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M 287 0 L 311 0 L 311 149 C 311 155 308 160 301 163 C 288 168 273 170 258 170 C 221 170 199 145 199 107 C 199 69 222 44 257 44 C 269 44 280 47 287 53 Z M 287 72 C 280 67 270 64 259 64 C 236 64 223 81 223 107 C 223 133 236 150 259 150 C 271 150 281 147 287 141 Z"
              fill="#DB1A1C"
            />
            <path
              d="M 335 168 L 335 56 C 349 48 368 44 385 44 C 402 44 415 49 422.5 57 C 430 49 444 44 461 44 C 492 44 510 61 510 92 L 510 168 L 485 168 L 485 95 C 485 75 474 65 458 65 C 446 65 438 70 435 77 L 435 168 L 410 168 L 410 95 C 410 75 399 65 383 65 C 372 65 364 69 360 75 L 360 168 Z"
              fill="#F5F2EB"
            />
            <path
              d="M 645.59 78.17 A 61.5 61.5 0 1 0 588.14 167.93 A 60.5 60.5 0 0 1 645.59 78.17 Z"
              fill="#DB1A1C"
            />
            <path
              d="M 772.59 78.17 A 61.5 61.5 0 1 0 715.14 167.93 A 60.5 60.5 0 0 1 772.59 78.17 Z"
              fill="#DB1A1C"
            />
            <path
              d="M 790 168 L 790 56 C 805 48 824 44 843 44 C 874 44 892 61 892 92 L 892 168 L 867 168 L 867 95 C 867 75 856 65 839 65 C 828 65 820 69 815 75 L 815 168 Z"
              fill="#F5F2EB"
            />
            <path d="M 894 26 L 914 26 L 914 29 L 905.5 29 L 905.5 54 L 902.5 54 L 902.5 29 L 894 29 Z" fill="#F5F2EB" />
            <path d="M 920 54 L 920 26 L 923.6 26 L 934 46.8 L 944.4 26 L 948 26 L 948 54 L 945 54 L 945 31.8 L 935.4 51 L 932.6 51 L 923 31.8 L 923 54 Z" fill="#F5F2EB" />
          </svg>

          <div
            style={{
              display: "flex",
              marginTop: 34,
              fontSize: 38,
              color: "#F5F2EB",
              letterSpacing: -0.5,
            }}
          >
            {ORG.tagline}
          </div>
        </div>

        {/* Bottom Colophon */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(245, 242, 235, 0.14)",
            paddingTop: 24,
            fontSize: 22,
            color: "#B3AEA5",
          }}
        >
          <span>{`${ORG.legalName} · Makers of Yomimaru, Yomitabi & Tangence`}</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
