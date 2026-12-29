import Image from "next/image";

interface BrandWordmarkProps {
  /** Height class controlling the wordmark size, e.g. "h-7" or "h-9". */
  className?: string;
  priority?: boolean;
  alt?: string;
}

/**
 * Redmoon wordmark rendered from public/redmoon-logo.png.
 * Clips 3.5% from the left edge to hide the stray red stroke artifact present in
 * the source PNG without altering the WebGL moon shader UVs.
 */
export function BrandWordmark({
  className = "h-7",
  priority = false,
  alt = "Redmoon",
}: BrandWordmarkProps) {
  return (
    <span className={`inline-flex items-center overflow-hidden ${className}`}>
      <Image
        src="/redmoon-logo.png"
        alt={alt}
        width={234}
        height={96}
        priority={priority}
        className="h-full w-auto object-contain select-none"
        style={{ clipPath: "inset(0 0 0 3.5%)", marginLeft: "-3.5%" }}
      />
    </span>
  );
}

interface CrimsonCrescentProps {
  className?: string;
  title?: string;
}

/**
 * Geometric crimson crescent emblem derived from the Redmoon app icon.
 */
export function CrimsonCrescent({ className = "w-5 h-5", title }: CrimsonCrescentProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id="rm-crescent-grad" x1="4" y1="3" x2="19" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2282E" />
          <stop offset="100%" stopColor="#A61117" />
        </linearGradient>
      </defs>
      <path
        d="M16.9 4.1A8.8 8.8 0 1 0 19.6 17.6A7.15 7.15 0 0 1 16.9 4.1Z"
        fill="url(#rm-crescent-grad)"
      />
    </svg>
  );
}
