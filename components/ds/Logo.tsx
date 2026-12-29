import type { SVGProps } from "react";

/**
 * Exact flat vector paths faithfully reproduced from the Redmoon wordmark
 * (`redmoon™` in vermilion `#E4191C` and crisp white `#FFFFFF`, with paired
 * lower-right occultation crescents for `oo`).
 *
 * Coordinate system: `viewBox="0 0 948 172"` (with TM) or `"0 0 894 172"` (without TM).
 */
export const WORDMARK_PATHS = {
  r: "M68.0 47.5Q68.3 64.0 67.0 67.2L59.5 66.0Q52.0 64.7 46.0 65.2Q40.0 65.6 34.5 67.2Q29.0 68.8 27.2 70.4Q25.4 72.0 24.9 74.0Q24.5 76.0 24.4 121.0L24.4 166.0Q22.0 166.8 2.0 166.5Q0.6 164.0 1.4 60.0L4.2 58.0Q7.0 55.9 15.5 52.3Q24.0 48.7 33.5 46.9Q42.9 45.0 48.0 44.9Q53.0 44.7 58.5 45.4Q63.9 46.0 66.0 46.8L68.0 47.5Z",
  e: "M183.2 114.0L181.6 114.6Q180.0 115.2 141.5 115.2Q103.0 115.3 102.2 115.7L101.3 116.0L100.9 117.0Q100.6 118.0 101.5 123.0Q102.5 128.0 106.8 134.2Q111.0 140.3 115.0 142.8Q119.0 145.3 123.0 146.9Q127.0 148.4 133.5 148.9Q140.0 149.5 147.0 148.9Q154.0 148.4 164.0 144.8L174.0 141.2Q175.5 144.0 174.6 161.0L173.3 162.1Q172.0 163.2 168.0 164.7Q164.0 166.2 157.0 167.8Q150.0 169.4 142.5 169.9Q135.0 170.4 127.0 169.3Q119.0 168.2 113.0 166.2Q107.0 164.3 102.5 161.8Q98.0 159.3 94.8 156.7Q91.7 154.0 87.7 148.5Q83.7 143.0 81.2 137.0Q78.6 131.0 77.2 123.0Q75.7 115.0 75.7 107.5Q75.6 100.0 76.7 93.5Q77.7 87.0 80.2 80.0Q82.6 73.0 85.8 67.8Q89.0 62.7 93.0 58.7Q97.0 54.6 105.0 50.7Q113.0 46.7 118.3 45.9Q123.6 45.0 129.3 44.9Q135.0 44.8 144.0 46.8Q153.0 48.7 157.5 51.3Q162.0 53.9 166.5 58.3Q171.0 62.7 173.7 66.8Q176.4 71.0 178.4 76.0Q180.3 81.0 181.8 91.0Q183.3 101.0 183.2 107.5L183.2 114.0Z M100.0 96.4L103.0 97.4Q106.0 98.4 129.5 98.4Q153.0 98.4 155.8 97.7L158.7 97.0L159.1 94.5Q159.4 92.0 157.9 86.5Q156.4 81.0 153.1 76.0Q149.8 71.0 146.9 68.8Q144.0 66.7 141.5 65.8Q139.0 64.8 133.5 64.3Q128.0 63.8 122.5 65.2Q117.0 66.6 115.0 67.5Q113.0 68.5 110.7 70.8Q108.4 73.0 105.6 77.5Q102.8 82.0 101.3 87.0Q99.9 92.0 100.0 94.2L100.0 96.4Z",
  d: "M286.7 1.0L309.0 0.6L309.6 1.8Q310.3 3.0 310.0 74.0Q309.7 145.0 308.4 148.0Q307.2 151.0 305.2 153.5Q303.3 156.0 298.1 159.6Q293.0 163.2 290.0 164.3Q287.0 165.5 279.5 167.4Q272.0 169.4 267.0 169.9Q262.0 170.3 252.5 169.3Q243.0 168.3 234.0 164.9Q225.0 161.4 221.0 158.4Q217.0 155.5 213.9 151.8Q210.8 148.0 207.9 142.9Q205.0 137.8 203.3 132.9Q201.6 128.0 200.6 120.0Q199.6 112.0 200.1 102.5Q200.5 93.0 201.7 88.0Q202.8 83.0 204.8 78.0Q206.8 73.0 209.3 69.0Q211.8 65.0 217.4 59.4Q223.0 53.8 228.0 51.2Q233.0 48.7 238.5 47.2Q244.0 45.7 249.5 45.2Q255.0 44.6 263.5 45.6Q272.0 46.6 277.5 48.5L283.0 50.5L285.0 49.7Q286.4 47.0 286.7 1.0Z M286.5 139.0L286.4 107.0Q286.4 75.0 285.0 73.0Q283.6 71.0 278.3 68.8Q273.0 66.5 269.0 65.6Q265.0 64.7 259.0 64.8Q253.0 64.8 247.0 66.7Q241.0 68.5 238.5 70.5Q236.0 72.4 232.8 76.2Q229.6 80.0 227.8 84.0Q226.0 88.0 224.8 93.0Q223.7 98.0 224.1 109.0Q224.5 120.0 225.9 124.5Q227.4 129.0 230.1 133.5Q232.7 138.0 237.3 141.7Q242.0 145.4 248.5 147.4Q255.0 149.3 263.5 148.9Q272.0 148.4 277.0 146.4Q282.0 144.4 284.2 141.7L286.5 139.0Z",
  m: "M423.0 54.8L428.5 52.2Q434.0 49.7 441.0 47.7Q448.0 45.7 462.0 45.7Q476.0 45.6 483.0 48.2Q490.0 50.7 494.0 53.9Q498.0 57.0 501.7 63.0Q505.4 69.0 506.9 74.5Q508.5 80.0 509.0 84.5Q509.5 89.0 509.4 128.0L509.2 167.0L484.7 167.0L484.6 131.5Q484.5 96.0 483.9 89.5Q483.3 83.0 481.8 79.0Q480.2 75.0 477.6 72.2Q475.0 69.5 471.5 68.0Q468.0 66.5 463.5 66.1Q459.0 65.7 452.0 66.7Q445.0 67.6 441.0 69.0Q437.0 70.5 435.3 71.8L433.6 73.0Q434.8 89.0 434.9 166.0Q433.0 167.2 410.0 166.9L409.8 128.9Q409.6 91.0 409.1 86.0Q408.5 81.0 406.9 77.5Q405.2 74.0 402.1 71.3Q399.0 68.7 394.5 67.2Q390.0 65.8 386.5 65.7Q383.0 65.6 374.5 67.2Q366.0 68.8 363.5 69.8L361.0 70.9Q359.8 74.0 360.1 166.0Q358.0 167.5 335.4 167.0L335.6 58.0L347.3 53.2Q359.0 48.5 365.5 47.1Q372.0 45.7 377.4 45.4Q382.8 45.0 393.9 45.8Q405.0 46.6 414.0 50.7L423.0 54.8Z",
  o1: "M588.04 167.15 A60.93 60.93 0 1 1 645.51 80.11 A58.15 58.15 0 0 0 588.04 167.15 Z",
  o2: "M715.04 167.15 A60.93 60.93 0 1 1 772.51 80.11 A58.15 58.15 0 0 0 715.04 167.15 Z",
  n: "M891.0 167.3L866.7 167.0L866.6 130.0Q866.5 93.0 866.0 88.0Q865.4 83.0 863.8 79.0Q862.2 75.0 859.6 72.3Q857.0 69.6 853.0 68.0Q849.0 66.5 843.5 66.0Q838.0 65.6 832.0 66.6Q826.0 67.6 821.5 69.0Q817.0 70.5 816.4 71.2L815.7 72.0L815.3 167.0L790.7 167.0L790.5 59.0L792.8 57.3Q795.0 55.6 804.5 52.2Q814.0 48.7 821.5 47.2Q829.0 45.6 834.6 45.3Q840.2 45.0 848.6 45.3Q857.0 45.6 864.5 48.2Q872.0 50.8 876.1 53.9Q880.3 57.0 883.9 62.5Q887.5 68.0 889.5 77.5Q891.5 87.0 891.7 125.0Q891.9 163.0 891.5 165.2L891.0 167.3Z",
  tm: "M894.0 26.5H914.0V29.0H905.3V53.5H902.6V29.0H894.0V26.5Z M919.8 26.5H922.9L933.2 40.6L943.4 26.5H946.5V53.5H943.8V31.2L933.2 45.4L922.5 31.2V53.5H919.8V26.5Z",
} as const;

/** Analytical single crescent in a 100x100 square (outer R=46, inner R=43.88 offset +0.784R, +0.518R). */
export const CRESCENT_UNIT_PATH =
  "M48.17 95.96 A46.00 46.00 0 1 1 91.56 30.29 A43.88 43.88 0 0 0 48.17 95.96 Z";

export interface RedmoonWordmarkProps extends SVGProps<SVGSVGElement> {
  variant?: "default" | "mono-white" | "vermilion";
  showTm?: boolean;
}

/** Crisp flat SVG vector reproduction of the Redmoon wordmark. */
export function RedmoonWordmark({
  variant = "default",
  showTm = true,
  className = "h-6 w-auto",
  ...props
}: RedmoonWordmarkProps) {
  const redFill = variant === "mono-white" ? "#F4F5F7" : "#E4191C";
  const whiteFill = variant === "vermilion" ? "#E4191C" : "#FFFFFF";

  return (
    <svg
      viewBox={showTm ? "0 0 948 172" : "0 0 894 172"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Redmoon"
      className={className}
      {...props}
    >
      <path d={WORDMARK_PATHS.r} fill={redFill} />
      <path d={WORDMARK_PATHS.e} fill={redFill} fillRule="evenodd" />
      <path d={WORDMARK_PATHS.d} fill={redFill} fillRule="evenodd" />
      <path d={WORDMARK_PATHS.m} fill={whiteFill} />
      <path d={WORDMARK_PATHS.o1} fill={redFill} />
      <path d={WORDMARK_PATHS.o2} fill={redFill} />
      <path d={WORDMARK_PATHS.n} fill={whiteFill} />
      {showTm && <path d={WORDMARK_PATHS.tm} fill={whiteFill} />}
    </svg>
  );
}

export interface RedmoonMarkProps extends SVGProps<SVGSVGElement> {
  color?: string;
}

/** Single lunar crescent mark derived directly from the `o` geometry of the wordmark. */
export function RedmoonCrescent({
  color = "#E4191C",
  className = "h-6 w-6",
  ...props
}: RedmoonMarkProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d={CRESCENT_UNIT_PATH} fill={color} />
    </svg>
  );
}

/** Paired double-crescent emblem (`oo`) for compact avatars, headers, and favicons. */
export function RedmoonDoubleCrescent({
  color = "#E4191C",
  className = "h-6 w-auto",
  ...props
}: RedmoonMarkProps) {
  return (
    <svg
      viewBox="526 44 252 126"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Redmoon"
      className={className}
      {...props}
    >
      <path d={WORDMARK_PATHS.o1} fill={color} />
      <path d={WORDMARK_PATHS.o2} fill={color} />
    </svg>
  );
}
