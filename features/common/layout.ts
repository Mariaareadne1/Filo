import { CONTROL, SPACE } from '../../design/tokens';

/** Gap between stacked buttons in a pinned footer. */
export const FOOTER_BUTTON_GAP = SPACE.xs;

/**
 * Bottom padding a scroll view needs so its last row clears a footer pinned
 * to the bottom: paddingTop md + N large buttons (xs apart) + paddingBottom
 * (safe-area inset + md). Replaces hand-tuned `insets.bottom + 120`.
 */
export function footerClearance(bottomInset: number, buttons = 1): number {
  const count = Math.max(1, Math.floor(buttons));
  return SPACE.md + count * CONTROL.lg + (count - 1) * FOOTER_BUTTON_GAP + SPACE.md + Math.max(0, bottomInset);
}
