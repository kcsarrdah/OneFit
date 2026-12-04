/**
 * @file Fonts.ts
 * @description Font families. Oswald is the display voice (headings, big
 * numbers, the swipe label), matching the OneFit web app's iron theme; body
 * text stays in the platform sans. Loaded in app/_layout.tsx.
 */

export const Fonts = {
  display: 'Oswald_600SemiBold',
  displayBold: 'Oswald_700Bold',
} as const;

/**
 * Line height for large Oswald numbers. Oswald's digits are taller than a
 * tight line box: below ~1.12x the font size iOS clips their tops (web
 * doesn't), so big numbers always use 1.25x.
 */
export const displayLineHeight = (fontSize: number) => Math.round(fontSize * 1.25);
