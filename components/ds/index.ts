// Server-safe barrel export — intentionally contains NO "use client" directive.
// Import interactive client primitives (OccultationTabs, AsteroidTagView) from "@/components/ds/OccultationTabs".

export {
  BrandWordmark,
  CrescentMark,
  TwinCrescentMark,
  CRESCENT_UNIT_PATH,
  type BrandWordmarkProps,
  type CrescentMarkProps,
  type TwinCrescentMarkProps,
} from "./BrandMark";

export {
  Button,
  ButtonLink,
  buttonClasses,
  type ButtonProps,
  type ButtonLinkProps,
  type ButtonVariant,
  type ButtonSize,
} from "./Button";

export { CornerCard, type CornerCardProps } from "./CornerCard";
export { StatusIndicator, type StatusIndicatorProps } from "./StatusIndicator";
export {
  SocialIcon,
  TechIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  resolveSocialPlatform,
  resolveTechKey,
  type SocialPlatform,
  type TechKey,
} from "./Icons";
export {
  PageHero,
  SectionHeading,
  EditorialBreak,
  FeatureList,
  SpecList,
  type PageHeroProps,
  type SectionHeadingProps,
  type FeatureListItem,
  type SpecListRow,
} from "./Editorial";
