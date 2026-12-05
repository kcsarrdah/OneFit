import { describe, expect, it } from 'vitest';
import { VISCERAL_BULGE, easeFactor, fatLayerTargets, revealHeight, sweepAt } from './figureMotion';

describe('easeFactor', () => {
  it('is 0 for no time and approaches 1 for long frames', () => {
    expect(easeFactor(0, 10)).toBe(0);
    expect(easeFactor(10, 10)).toBeCloseTo(1, 6);
  });

  it('compounds across frames the same way at any frame rate', () => {
    const left = (frames: number, dt: number) => (1 - easeFactor(dt, 10)) ** frames;
    expect(left(60, 1 / 60)).toBeCloseTo(left(30, 1 / 30), 10);
  });
});

describe('revealHeight', () => {
  it('starts just below the pedestal', () => {
    expect(revealHeight(0, 1)).toBeCloseTo(-0.05);
  });

  it('is halfway at the midpoint and reaches the top of the figure', () => {
    expect(revealHeight(0.5, 1)).toBeCloseTo(-0.05 + 0.5 * 1.85);
    expect(revealHeight(0.9999, 1)).toBeCloseTo(1.8, 3);
  });

  it('scales with the figure height', () => {
    expect(revealHeight(0.5, 1.2)).toBeGreaterThan(revealHeight(0.5, 1));
  });

  it('jumps far above the head once done', () => {
    expect(revealHeight(1, 1)).toBe(99);
  });
});

describe('sweepAt', () => {
  it('runs from bottom to top with no strength at either end', () => {
    expect(sweepAt(0.2, 1.2, 0)).toEqual({ height: 0.2, amount: 0 });
    const end = sweepAt(0.2, 1.2, 1);
    expect(end.height).toBeCloseTo(1.2);
    expect(end.amount).toBeCloseTo(0);
  });

  it('peaks in the middle and eases out', () => {
    const mid = sweepAt(0, 1, 0.5);
    expect(mid.amount).toBeCloseTo(3);
    expect(mid.height).toBeCloseTo(0.75);
  });
});

describe('fatLayerTargets', () => {
  const areas = { weightedArea: 2, visceralArea: 0.5, weightMax: 4 };
  const fat = { subcutaneousL: 10, visceralL: 2 };

  it('spreads the volume over the weighted area', () => {
    const { fatScale, visc } = fatLayerTargets(areas, fat, 1, 1);
    expect(fatScale).toBeCloseTo((0.01 * 4) / 2);
    expect(visc).toBeCloseTo((0.002 * VISCERAL_BULGE) / 0.5);
  });

  it('thins the layer on a bigger figure', () => {
    const base = fatLayerTargets(areas, fat, 1, 1).fatScale;
    expect(fatLayerTargets(areas, fat, 1.1, 1.1).fatScale).toBeCloseTo(base / 1.1 ** 3);
  });

  it('is 0 when the model has no fat envelopes', () => {
    expect(fatLayerTargets({ weightedArea: 0, visceralArea: 0, weightMax: 1 }, fat, 1, 1)).toEqual({
      fatScale: 0,
      visc: 0,
    });
  });
});
