// Per-frame maths for the figure's animation, kept free of three.js so it can
// be unit-tested: the intro reveal, the selection sweep and the fat layer.

export const REVEAL_SECONDS = 1.9;
export const SWEEP_SECONDS = 0.75;
/**
 * Visceral fat sits behind the abdominal wall and around the organs, so only
 * part of its volume shows as forward belly bulge.
 */
export const VISCERAL_BULGE = 0.3;

/** Totals of the fat envelopes' baked areas (see modelNodes.ts). */
export interface FatAreas {
  weightedArea: number;
  visceralArea: number;
  weightMax: number;
}

/** Fraction of the remaining distance to cover this frame (frame-rate independent). */
export function easeFactor(delta: number, rate: number): number {
  return 1 - Math.exp(-delta * rate);
}

/**
 * The `uReveal` height for reveal progress `t` (0..1): the figure appears
 * from the pedestal up with a cubic ease-in-out, scaled to its height. Once
 * done it is far above the head, so nothing can be left hidden.
 */
export function revealHeight(t: number, scaleY: number): number {
  if (t >= 1) return 99;
  const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  return -0.05 + e * (scaleY * 1.75 + 0.1);
}

/**
 * The light sweep over a newly selected muscle at progress `t` (0..1): the
 * band's height eases out from `from` to `to` while its strength rises and
 * falls.
 */
export function sweepAt(from: number, to: number, t: number): { height: number; amount: number } {
  return { height: from + (to - from) * (1 - (1 - t) ** 2), amount: 3 * Math.sin(Math.PI * t) };
}

/**
 * Shader targets for the fat layer. The subcutaneous volume is spread over
 * the envelope by its baked weights (thickness = volume × weight / weighted
 * area), corrected for the figure's scale; the visceral share bulges the belly.
 */
export function fatLayerTargets(
  areas: FatAreas,
  fat: { subcutaneousL: number; visceralL: number },
  scaleY: number,
  scaleXZ: number,
): { fatScale: number; visc: number } {
  const perArea = 1 / (scaleY * scaleXZ * scaleXZ);
  const fatScale =
    areas.weightedArea > 0 ? ((fat.subcutaneousL / 1000) * areas.weightMax * perArea) / areas.weightedArea : 0;
  const visc = areas.visceralArea > 0 ? ((fat.visceralL / 1000) * VISCERAL_BULGE * perArea) / areas.visceralArea : 0;
  return { fatScale, visc };
}
