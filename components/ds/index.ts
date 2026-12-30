// Server-safe barrel for Redmoon design system primitives.
// Deliberately omits `"use client"` and keeps client-only interactive primitives
// (such as SegmentedSwitch) imported directly from their own module so Server
// Components never pull client animation runtimes into SSR bundles.

export {
  RedmoonWordmark,
  RedmoonMonogram,
  LunarCrescent,
  type RedmoonWordmarkProps,
  type RedmoonMonogramProps,
} from "./RedmoonMark";

export {
  SocialGlyph,
  TechGlyph,
  type SocialPlatform,
} from "./BrandIcons";

export { LunarStatus } from "./LunarStatus";

export {
  FolioPlate,
  ActionCard,
  SectionHeading,
  EclipseRule,
  ActionButton,
  ActionLink,
  TextActionLink,
  SpecTag,
  PricingTier,
  contrastInkForHex,
  formatTierPrice,
  formatBillingSuffix,
  type FolioPlateProps,
  type ActionCardProps,
  type SectionHeadingProps,
  type ActionButtonProps,
  type ActionLinkProps,
  type TextActionLinkProps,
  type PricingTierPlan,
} from "./FolioPrimitives";
