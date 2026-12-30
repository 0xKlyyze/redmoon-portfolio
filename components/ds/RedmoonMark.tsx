import type { SVGProps } from "react";

export interface RedmoonWordmarkProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /** Render full two-tone brand colorway or single-ink currentColor monochrome. */
  variant?: "brand" | "monochrome";
  /** Include the superscript TM mark (default true). */
  showTrademark?: boolean;
  /** Accessible title when rendered standalone; omit if parent link supplies aria-label. */
  label?: string;
}

/**
 * Crisp flat vector reproduction of the Redmoon wordmark (`redm☾☾n™`).
 * Traced directly from the official brand geometry:
 * - Vermilion (`#E4191C`) for `red` and the twin eclipsing crescents (outer r=61, inner r=58.1)
 * - Crisp chalk white (`#FFFFFF`) for `m`, `n`, and hairline `TM`
 */
export function RedmoonWordmark({
  variant = "brand",
  showTrademark = true,
  label,
  className = "h-7 w-auto",
  ...props
}: RedmoonWordmarkProps) {
  const redFill = variant === "brand" ? "#E4191C" : "currentColor";
  const whiteFill = variant === "brand" ? "#FFFFFF" : "currentColor";

  return (
    <svg
      viewBox={showTrademark ? "0 0 960 180" : "0 0 906 180"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`max-w-full ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...props}
    >
      {/* r */}
      <path
        d="M6 65C15 56 31 50 51 50C60 50 67 51 73 52.5V72C65 70 59 69.8 53 69.8C42 69.8 34 72.5 30 76.5V172H6V65Z"
        fill={redFill}
      />
      {/* e */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M188.5 112C188.5 115.5 188.2 118.2 187.8 120.4H105.5C106.8 142 121.5 154.5 144 154.5C157 154.5 168 151.4 179.5 146.2V167.8C168.5 172.8 155 175.4 140 175.4C102.5 175.4 80.5 150.5 80.5 112.8C80.5 74.5 102.5 49.8 135.5 49.8C168.5 49.8 188.5 73.5 188.5 112ZM105.2 103.2H164.2C163.5 82.5 152.5 69.2 135 69.2C117.5 69.2 107.2 81.8 105.2 103.2Z"
        fill={redFill}
      />
      {/* d */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M291.5 5.5H315.5V145C315.5 156 310.5 163 298 168.5C288.5 172.8 276 175.3 263.5 175.3C227.5 175.3 204.5 150.5 204.5 112.5C204.5 74.5 227 49.6 261.5 49.6C274 49.6 283.5 52.2 291.5 56V5.5ZM291.5 78.5C284 72.5 274 69.6 263 69.6C241.5 69.6 228.5 86.2 228.5 112.5C228.5 138.8 242 154.5 264.5 154.5C275.5 154.5 285 151.5 291.5 145V78.5Z"
        fill={redFill}
      />
      {/* m */}
      <path
        d="M340.5 64C354 55 371 50 391.5 50C407 50 419 53.5 428 60.2C438 53.5 451 50 467 50C496.5 50 514.5 67 514.5 96V172H490V98C490 79.5 480.5 70.6 463.5 70.6C453 70.6 444.5 73 438.5 77.5C439.3 83 439.8 89 439.8 96V172H415.2V98C415.2 79.5 405.5 70.6 389 70.6C379 70.6 371 72.8 365 76.5V172H340.5V64Z"
        fill={whiteFill}
      />
      {/* First eclipsing crescent */}
      <path
        d="M650.65 85.17A61 61 0 1 0 593.19 172.09A58.1 58.1 0 0 1 650.65 85.17Z"
        fill={redFill}
      />
      {/* Second eclipsing crescent */}
      <path
        d="M778.65 85.17A61 61 0 1 0 721.19 172.09A58.1 58.1 0 0 1 778.65 85.17Z"
        fill={redFill}
      />
      {/* n */}
      <path
        d="M795.5 64C809 55 826.5 50 848 50C878.5 50 896.8 67 896.8 96V172H872V98C872 79.5 862 70.6 845 70.6C834 70.6 826 72.8 820 76.5V172H795.5V64Z"
        fill={whiteFill}
      />
      {/* Hairline TM */}
      {showTrademark && (
        <g stroke={whiteFill} strokeWidth="2.4" strokeLinecap="square" strokeLinejoin="miter">
          <path d="M899 32.5H919.5M909.25 32.5V58.5" />
          <path d="M926.2 58.5V32.8L938.8 48.2L951.4 32.8V58.5" />
        </g>
      )}
    </svg>
  );
}

export interface RedmoonMonogramProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  variant?: "brand" | "monochrome";
  label?: string;
}

/**
 * Twin eclipsing crescent emblem distilled directly from the `oo` in the Redmoon wordmark.
 * Used as the architectural colophon, loader anchor, and compact brand mark.
 */
export function RedmoonMonogram({
  variant = "brand",
  label,
  className = "h-6 w-auto",
  ...props
}: RedmoonMonogramProps) {
  const fill = variant === "brand" ? "#E4191C" : "currentColor";

  return (
    <svg
      viewBox="0 0 256 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`max-w-full ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...props}
    >
      <path
        d="M120.2 39.2A61 61 0 1 0 62.7 126.1A58.1 58.1 0 0 1 120.2 39.2Z"
        fill={fill}
      />
      <path
        d="M248.2 39.2A61 61 0 1 0 190.7 126.1A58.1 58.1 0 0 1 248.2 39.2Z"
        fill={fill}
      />
    </svg>
  );
}

/** Single geometric lunar crescent matching the exact 33.5deg eclipse inclination of the logo. */
export function LunarCrescent({
  className = "w-3.5 h-3.5",
  ...props
}: Omit<SVGProps<SVGSVGElement>, "children">) {
  return (
    <svg
      viewBox="0 0 132 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M120.2 39.2A61 61 0 1 0 62.7 126.1A58.1 58.1 0 0 1 120.2 39.2Z"
        fill="currentColor"
      />
    </svg>
  );
}
