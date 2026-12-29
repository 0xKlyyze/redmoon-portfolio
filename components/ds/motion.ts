/**
 * M1 · Optical Precision motion language.
 * Fast, decelerated expo curves with zero overshoot and zero idle loops in 2D UI.
 */
export const EASE_OPTICAL = [0.16, 1, 0.3, 1] as const;

export const DURATION = {
  instant: 0.12,
  micro: 0.18,
  standard: 0.28,
  panel: 0.34,
  veil: 0.48,
} as const;

export const TRANSITION_MICRO = {
  duration: DURATION.micro,
  ease: EASE_OPTICAL,
} as const;

export const TRANSITION_PANEL = {
  duration: DURATION.panel,
  ease: EASE_OPTICAL,
} as const;

export const TRANSITION_VEIL = {
  duration: DURATION.veil,
  ease: EASE_OPTICAL,
} as const;

export const TRANSITION_LAYOUT = {
  duration: 0.42,
  ease: EASE_OPTICAL,
} as const;
