/** Spacing, radius and breakpoint tokens for the redesign (brief: 16-20dp margins,
 * 12-16dp gaps, 18-24dp card radii, 48dp touch targets). */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;
export const radius = { tile: 16, card: 20, pill: 999 } as const;
export const touch = { min: 48 } as const;
export const screenPadding = 20;

/** Wide enough for 4 shortcuts in a row and side-by-side lower cards. Below this,
 * or with a large system font, layouts reflow (2x2 grid, stacked cards) instead
 * of shrinking text. */
export function isRoomy(width: number, fontScale: number): boolean {
  return width >= 390 && fontScale <= 1.15;
}

/** Narrow-but-normal phones (>= 340dp, default-ish text): fit 4 compact shortcuts and
 * two slim tiles per row. Below this, or with large text, they stack. */
export function fitsCompactRow(width: number, fontScale: number): boolean {
  return width >= 340 && fontScale <= 1.15;
}
