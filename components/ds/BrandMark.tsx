import type { SVGProps } from "react";

export type BrandMarkVariant = "color" | "bone" | "vermilion" | "obsidian";

interface RedmoonWordmarkProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  variant?: BrandMarkVariant;
  showTm?: boolean;
}

/**
 * Faithful flat vector reproduction of the Redmoon wordmark with twin
 * eclipsing crescents ("oo"). Server-safe, zero masks/IDs, crisp at any size.
 */
export function RedmoonWordmark({
  variant = "color",
  showTm = true,
  className = "h-7 w-auto",
  ...rest
}: RedmoonWordmarkProps) {
  const redFill =
    variant === "bone"
      ? "#F5F2EB"
      : variant === "obsidian"
        ? "#08080A"
        : "#DB1A1C";

  const whiteFill =
    variant === "vermilion"
      ? "#DB1A1C"
      : variant === "obsidian"
        ? "#08080A"
        : "#F5F2EB";

  return (
    <svg
      viewBox={showTm ? "0 0 952 172" : "0 0 896 172"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Redmoon"
      className={className}
      {...rest}
    >
      {/* r */}
      <path
        d="M 0 168 L 0 56 C 14 48 33 44 50 44 C 57 44 64 45 69 47 L 69 70 C 62 67 54 66 46 66 C 36 66 29 69 24 74 L 24 168 Z"
        fill={redFill}
      />
      {/* e */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 184 114 L 184 103 C 184 67 163 44 131 44 C 97 44 75 70 75 107 C 75 145 97 170 133 170 C 151 170 166 165 177 158 L 177 137 C 166 144 152 149 135 149 C 113 149 101 136 100 114 Z M 100 97 L 160 97 C 159 77 148 64 131 64 C 113 64 102 77 100 97 Z"
        fill={redFill}
      />
      {/* d */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 287 0 L 311 0 L 311 149 C 311 155 308 160 301 163 C 288 168 273 170 258 170 C 221 170 199 145 199 107 C 199 69 222 44 257 44 C 269 44 280 47 287 53 Z M 287 72 C 280 67 270 64 259 64 C 236 64 223 81 223 107 C 223 133 236 150 259 150 C 271 150 281 147 287 141 Z"
        fill={redFill}
      />
      {/* m */}
      <path
        d="M 335 168 L 335 56 C 349 48 368 44 385 44 C 402 44 415 49 422.5 57 C 430 49 444 44 461 44 C 492 44 510 61 510 92 L 510 168 L 485 168 L 485 95 C 485 75 474 65 458 65 C 446 65 438 70 435 77 L 435 168 L 410 168 L 410 95 C 410 75 399 65 383 65 C 372 65 364 69 360 75 L 360 168 Z"
        fill={whiteFill}
      />
      {/* o1 — first eclipsing lunar crescent */}
      <path
        d="M 645.59 78.17 A 61.5 61.5 0 1 0 588.14 167.93 A 60.5 60.5 0 0 1 645.59 78.17 Z"
        fill={redFill}
      />
      {/* o2 — second eclipsing lunar crescent */}
      <path
        d="M 772.59 78.17 A 61.5 61.5 0 1 0 715.14 167.93 A 60.5 60.5 0 0 1 772.59 78.17 Z"
        fill={redFill}
      />
      {/* n */}
      <path
        d="M 790 168 L 790 56 C 805 48 824 44 843 44 C 874 44 892 61 892 92 L 892 168 L 867 168 L 867 95 C 867 75 856 65 839 65 C 828 65 820 69 815 75 L 815 168 Z"
        fill={whiteFill}
      />
      {/* TM */}
      {showTm && (
        <g fill={whiteFill}>
          <path d="M 894 26 L 914 26 L 914 29 L 905.5 29 L 905.5 54 L 902.5 54 L 902.5 29 L 894 29 Z" />
          <path d="M 920 54 L 920 26 L 923.6 26 L 934 46.8 L 944.4 26 L 948 26 L 948 54 L 945 54 L 945 31.8 L 935.4 51 L 932.6 51 L 923 31.8 L 923 54 Z" />
        </g>
      )}
    </svg>
  );
}

interface SyzygyMarkProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  color?: string;
}

/**
 * Compact Redmoon monogram: the twin eclipsing crescents ("oo") extracted
 * directly from the new wordmark geometry.
 */
export function RedmoonSyzygyMark({
  color = "#DB1A1C",
  className = "h-5 w-auto",
  ...rest
}: SyzygyMarkProps) {
  return (
    <svg
      viewBox="0 0 48 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      <path
        d="M 22.76 7.93 A 11 11 0 1 0 12.49 23.99 A 10.82 10.82 0 0 1 22.76 7.93 Z"
        fill={color}
      />
      <path
        d="M 45.48 7.93 A 11 11 0 1 0 35.21 23.99 A 10.82 10.82 0 0 1 45.48 7.93 Z"
        fill={color}
      />
    </svg>
  );
}

/**
 * Single geometric lunar crescent matching the exact outer/inner circle
 * proportions of the logo's "o" glyph.
 */
export function LunarCrescent({
  color = "currentColor",
  className = "h-4 w-4",
  ...rest
}: SyzygyMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      <path
        d="M 20.88 7.39 A 10 10 0 1 0 11.53 21.99 A 9.84 9.84 0 0 1 20.88 7.39 Z"
        fill={color}
      />
    </svg>
  );
}
