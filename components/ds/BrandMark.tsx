import type { SVGProps } from "react";

/**
 * Exact vector master geometry derived directly from the Redmoon brand mark.
 * Coordinate system: 948 × 172 (full with TM) or 894 × 172 (compact without TM).
 * Twin crescents are exact analytical circular arcs with a lower-right (+33.5°)
 * lunar occultation bite (outer R=60.86, inner occulting R=58.10).
 */
export const REDMOON_BRAND_RED = "#E4191C";

export const REDMOON_WORDMARK_PATHS = {
  redLetters:
    "M43.2 44.9L31.1 46.8L24.1 48.8L16.1 51.7L7.2 55.8L2.2 58.8L1.5 60.0L0.7 93.0L0.6 163.0L1.0 165.7L2.0 166.4L22.0 166.7L24.3 165.8L24.5 76.0L24.8 73.2L25.4 72.0L28.6 69.1L33.0 67.3L40.0 65.6L46.0 64.7L52.0 64.7L59.0 65.6L65.2 67.2L67.3 67.0L68.3 63.0L68.4 50.0L67.8 47.5L63.6 46.0L53.0 44.7Z M124.2 44.9L113.1 46.8L107.3 48.9L97.1 54.6L89.1 62.6L82.7 73.1L79.4 81.0L77.7 87.0L75.6 100.0L75.7 115.0L76.8 123.9L78.7 131.0L81.0 137.6L84.1 143.4L91.6 153.8L98.2 159.3L107.1 164.3L119.1 168.2L125.0 169.4L135.0 170.3L150.0 169.3L163.8 166.2L171.8 163.2L174.2 161.8L174.8 159.0L175.4 145.0L175.3 143.1L174.0 141.3L161.8 146.2L154.0 148.4L146.0 149.4L140.0 149.5L133.0 149.3L127.0 148.4L117.1 144.4L110.6 139.9L107.0 135.5L102.6 127.9L100.7 121.0L100.5 119.0L101.0 116.4L103.0 115.3L108.0 114.9L115.0 115.2L118.0 114.8L128.0 115.2L159.0 115.2L163.0 114.7L176.0 115.2L178.9 114.8L180.8 115.1L183.2 113.8L183.2 101.0L182.1 89.2L180.3 81.1L176.0 70.4L170.9 62.6L162.3 54.2L152.9 48.8L146.9 46.8L135.0 44.8Z M127.4 64.0L133.0 63.7L138.9 64.7L143.9 66.7L149.7 70.9L153.9 76.6L156.7 82.0L158.4 87.0L159.4 92.0L159.5 95.0L158.6 97.1L156.0 98.2L153.0 98.5L107.0 98.5L103.2 98.1L100.0 96.5L99.6 95.0L99.8 92.1L102.8 82.1L104.6 78.1L108.4 73.0L112.4 69.0L117.1 66.6L122.1 64.7Z M287.2 0.7L286.6 3.0L286.4 47.0L285.6 49.1L284.6 50.0L283.0 50.5L271.9 46.7L255.0 44.6L243.2 45.9L233.1 48.7L222.6 54.1L212.1 64.7L207.1 72.6L202.8 83.1L200.6 93.0L199.7 102.0L199.6 112.0L201.5 127.0L205.0 137.6L211.1 148.4L217.1 155.5L225.8 161.7L232.6 164.9L242.3 168.0L248.0 169.3L262.0 170.3L271.9 169.3L287.0 165.4L292.8 163.2L298.5 159.9L303.4 155.9L307.3 150.8L309.6 145.0L310.4 139.0L310.2 3.0L309.5 1.1L308.0 0.5Z M252.4 65.0L256.0 64.5L264.0 64.6L273.0 66.5L279.0 68.6L283.6 71.0L285.1 72.3L286.2 74.2L286.6 81.0L286.4 139.0L286.0 140.5L282.6 144.0L276.4 147.0L272.0 148.4L266.0 149.4L256.0 149.4L249.2 148.2L241.4 145.1L235.6 140.9L233.1 138.4L227.4 129.0L224.7 121.0L223.5 113.0L223.7 98.0L225.9 88.2L228.9 81.4L233.1 75.5L237.5 71.0L241.9 68.2Z",
  whiteLetters:
    "M388.9 45.0L373.0 45.6L366.2 46.9L355.2 49.8L340.2 55.8L335.7 58.2L335.6 166.9L337.0 167.4L358.0 167.4L358.9 167.3L359.9 166.3L359.8 74.0L361.2 70.7L366.1 68.7L375.0 66.4L383.0 65.5L389.9 65.7L397.0 67.6L398.9 68.6L403.0 71.5L405.0 73.6L408.4 81.0L409.7 91.0L409.6 164.0L409.8 165.9L410.5 167.0L415.0 167.4L432.9 167.0L434.1 166.7L434.6 166.0L434.7 90.0L433.6 73.1L434.4 71.9L436.2 70.8L445.0 67.6L453.2 65.9L459.0 65.6L468.0 66.5L475.0 69.5L480.0 74.6L482.2 79.2L483.3 83.1L484.5 94.0L484.8 166.8L486.0 167.2L495.0 167.3L507.0 167.2L509.2 166.8L509.5 163.0L509.4 89.0L508.3 80.0L505.3 69.1L500.9 60.7L497.7 56.9L493.4 53.1L487.8 49.8L482.9 47.7L475.0 45.6L458.0 45.1L448.1 45.8L439.3 47.9L434.2 49.8L424.9 54.3L423.0 54.7L421.1 54.4L411.6 49.0L405.8 46.9L400.0 45.6Z M828.1 45.8L822.1 46.8L808.1 50.7L793.1 56.6L791.3 57.9L790.7 59.0L790.8 166.8L793.0 167.4L814.0 167.2L815.2 166.8L815.7 72.1L817.7 70.1L825.2 67.8L830.0 66.5L839.0 65.5L845.0 65.7L849.0 66.4L852.9 67.6L857.5 70.0L862.0 74.6L864.3 79.2L865.4 83.0L866.5 92.0L866.8 166.8L868.0 167.2L890.8 167.2L891.6 166.0L891.7 163.0L891.4 87.0L889.3 75.0L886.4 66.1L883.9 61.6L879.3 56.2L872.3 51.2L864.7 47.9L856.0 45.6L842.0 45.0Z",
  crescentOne:
    "M645.45 80.20 A60.86 60.86 0 1 0 587.94 167.04 A58.10 58.10 0 0 1 645.45 80.20 Z",
  crescentTwo:
    "M773.45 80.20 A60.86 60.86 0 1 0 715.94 167.04 A58.10 58.10 0 0 1 773.45 80.20 Z",
  trademark:
    "M894.1 26.7L893.6 27.0L894.2 28.3L900.3 29.0L902.2 30.2L902.5 52.0L903.0 53.6L903.9 53.4L904.7 52.0L904.6 30.1L907.1 28.8L913.0 28.4L913.9 28.0L914.0 27.0L910.0 26.4Z M921.1 26.7L920.2 28.0L919.7 31.0L920.5 52.9L922.0 53.7L922.5 52.0L922.7 37.0L924.0 32.6L926.5 35.1L933.0 44.6L936.4 40.8L942.0 32.4L943.3 33.2L943.5 34.0L943.9 52.8L946.0 53.8L946.6 52.0L946.7 34.0L946.5 28.0L946.0 26.4L944.1 26.7L942.5 28.0L934.5 39.0L933.0 39.6L924.5 28.1L922.8 26.8Z",
} as const;

/** Standalone single crescent normalized inside 0 0 100 100 (outer R=44, centered at 50,50). */
export const REDMOON_CRESCENT_PATH =
  "M89.77 31.18 A44.00 44.00 0 1 0 48.19 93.96 A42.00 42.00 0 0 1 89.77 31.18 Z";

export interface BrandWordmarkProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  variant?: "tritone" | "white" | "crimson";
  showTrademark?: boolean;
  label?: string;
}

export function BrandWordmark({
  variant = "tritone",
  showTrademark = true,
  label = "Redmoon",
  className = "h-7 w-auto",
  ...props
}: BrandWordmarkProps) {
  const redFill = variant === "white" ? "#FFFFFF" : REDMOON_BRAND_RED;
  const whiteFill = variant === "crimson" ? REDMOON_BRAND_RED : "#FFFFFF";
  const viewBox = showTrademark ? "0 0 948 172" : "0 0 894 172";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={className}
      {...props}
    >
      <path d={REDMOON_WORDMARK_PATHS.redLetters} fill={redFill} fillRule="evenodd" />
      <path d={REDMOON_WORDMARK_PATHS.whiteLetters} fill={whiteFill} />
      <path d={REDMOON_WORDMARK_PATHS.crescentOne} fill={redFill} />
      <path d={REDMOON_WORDMARK_PATHS.crescentTwo} fill={redFill} />
      {showTrademark && <path d={REDMOON_WORDMARK_PATHS.trademark} fill={whiteFill} />}
    </svg>
  );
}

export interface MarkProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  tone?: "crimson" | "white" | "current";
  label?: string;
}

/** Single lower-right-occulted Redmoon crescent mark. */
export function CrescentMark({
  tone = "crimson",
  label,
  className = "h-6 w-6",
  ...props
}: MarkProps) {
  const fill = tone === "crimson" ? REDMOON_BRAND_RED : tone === "white" ? "#FFFFFF" : "currentColor";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={className}
      {...props}
    >
      <path d={REDMOON_CRESCENT_PATH} fill={fill} />
    </svg>
  );
}

/** Twin Redmoon crescents preserving the exact horizontal pitch of the wordmark (2.103R). */
export function TwinCrescentMark({
  tone = "crimson",
  label,
  className = "h-6 w-auto",
  ...props
}: MarkProps) {
  const fill = tone === "crimson" ? REDMOON_BRAND_RED : tone === "white" ? "#FFFFFF" : "currentColor";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 194 100"
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={className}
      {...props}
    >
      <path d={REDMOON_CRESCENT_PATH} fill={fill} />
      <g transform="translate(92.54 0)">
        <path d={REDMOON_CRESCENT_PATH} fill={fill} />
      </g>
    </svg>
  );
}
