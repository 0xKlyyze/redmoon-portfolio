// Server-safe design system barrel.
// Client-interactive primitives (such as OccultationSwitcher) are imported directly
// from their module path so Server Components never pull in client bundles by accident.

export {
  RedmoonWordmark,
  RedmoonCrescent,
  RedmoonDoubleCrescent,
  WORDMARK_PATHS,
  CRESCENT_UNIT_PATH,
} from "./Logo";
export type { RedmoonWordmarkProps, RedmoonMarkProps } from "./Logo";

export {
  SocialIcon,
  TechIcon,
  socialKindFromKey,
  socialKindFromUrl,
  techKindFromName,
} from "./Icons";
export type { SocialKind, TechKind } from "./Icons";

export { Button, ButtonLink, buttonClasses } from "./Button";
export type { ButtonProps, ButtonLinkProps, ButtonVariant, ButtonSize } from "./Button";

export { StatusTag } from "./StatusTag";
export type { StatusTagProps } from "./StatusTag";

export { CornerCard } from "./CornerCard";
export type { CornerCardProps } from "./CornerCard";

export {
  EditorialHero,
  SectionHeader,
  FeatureItem,
  KeyValueList,
  Kbd,
  Hairline,
} from "./Editorial";
export type {
  EditorialHeroProps,
  SectionHeaderProps,
  FeatureItemProps,
  KeyValueItem,
} from "./Editorial";
