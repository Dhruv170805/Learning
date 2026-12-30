export interface SmartPlacement {
  vertical: 'bottom' | 'top';
  horizontal: 'left' | 'right';
}

/**
 * Measures trigger element against viewport bounds and flips popovers upward
 * or right-aligned when there isn't enough space below or to the right.
 */
export function computeSmartPlacement(
  triggerEl: HTMLElement | null,
  estimatedHeight: number = 240,
  estimatedWidth: number = 220
): SmartPlacement {
  if (typeof window === 'undefined' || !triggerEl) {
    return { vertical: 'bottom', horizontal: 'left' };
  }

  const rect = triggerEl.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom;
  const spaceAbove = rect.top;
  const spaceRight = window.innerWidth - rect.left;
  const spaceLeft = rect.right;

  const vertical: 'bottom' | 'top' =
    spaceBelow < estimatedHeight && spaceAbove > spaceBelow ? 'top' : 'bottom';
  const horizontal: 'left' | 'right' =
    spaceRight < estimatedWidth && spaceLeft > spaceRight ? 'right' : 'left';

  return { vertical, horizontal };
}
