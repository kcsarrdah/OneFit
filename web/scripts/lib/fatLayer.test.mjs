import { describe, expect, it } from 'vitest';
import { FAT_WEIGHT_MAX, bakeFatWeights, fatAreas, fatLandmarks, fatWeight } from './fatLayer.mjs';

// Joint positions roughly matching the built model (metres); see rig.test.mjs.
const joints = {
  'shoulder-l': [0.153, 1.383, -0.03],
  'elbow-l': [0.209, 1.116, -0.04],
  'wrist-l': [0.251, 0.885, 0.005],
  'shoulder-r': [-0.153, 1.383, -0.03],
  'hip-l': [0.081, 0.886, -0.03],
  'knee-l': [0.075, 0.446, -0.034],
  'ankle-l': [0.069, 0.077, -0.035],
  'hip-r': [-0.081, 0.886, -0.03],
};
const marks = fatLandmarks(joints, 1.5);
const FRONT = [0, 0, 1];
const BACK = [0, 0, -1];

describe('fatLandmarks', () => {
  it('averages left and right hip and shoulder heights', () => {
    expect(marks.hipY).toBeCloseTo(0.886);
    expect(marks.shoulderY).toBeCloseTo(1.383);
    expect(marks.headBottomY).toBe(1.5);
  });
});

describe('fatWeight', () => {
  it('stores the most on the lower belly, with a visceral share there only', () => {
    const belly = fatWeight('trunk', [0, marks.hipY + 0.09, 0.1], FRONT, marks);
    const chest = fatWeight('trunk', [0.09, marks.shoulderY - 0.15, 0.1], FRONT, marks);
    expect(belly.w).toBeGreaterThan(chest.w);
    expect(belly.visceral).toBeGreaterThan(0.5);
    expect(fatWeight('trunk', [0, marks.hipY + 0.09, -0.1], BACK, marks).visceral).toBe(0);
  });

  it('keeps the skull nearly bare', () => {
    expect(fatWeight('trunk', [0, 1.65, 0.05], FRONT, marks).w).toBeLessThan(0.2);
  });

  it('puts more on the back of the upper arm than on the hand', () => {
    const triceps = fatWeight('arm-l', [0.2, 1.25, -0.05], BACK, marks).w;
    const hand = fatWeight('arm-l', [0.25, 0.8, 0], FRONT, marks).w;
    expect(triceps).toBeGreaterThan(hand * 4);
  });

  it('puts more on the thigh than on the foot', () => {
    const thigh = fatWeight('leg-l', [0.08, 0.7, 0.05], FRONT, marks).w;
    const foot = fatWeight('leg-l', [0.07, 0.02, 0.05], FRONT, marks).w;
    expect(thigh).toBeGreaterThan(foot * 4);
  });
});

describe('bakeFatWeights', () => {
  it('stores weights as bytes of weight / FAT_WEIGHT_MAX, and the visceral share', () => {
    const p = [0, marks.hipY + 0.09, 0.1];
    const env = { positions: p, normals: FRONT };
    const { w, visc } = bakeFatWeights('trunk', env, marks);
    const f = fatWeight('trunk', p, FRONT, marks);
    expect(w[0]).toBe(Math.round((f.w / FAT_WEIGHT_MAX) * 255));
    expect(visc[0]).toBe(Math.round(Math.min(1, f.visceral) * 255));
  });
});

describe('fatAreas', () => {
  // Two triangles making a 1 × 1 square.
  const pos = [0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0];
  const idx = [0, 1, 2, 0, 2, 3];

  it('measures the area and weights it by the baked bytes', () => {
    const full = fatAreas(pos, [255, 255, 255, 255], [0, 0, 0, 0], idx);
    expect(full).toEqual({ area: 1, weightedArea: FAT_WEIGHT_MAX, visceralArea: 0, weightMax: FAT_WEIGHT_MAX });
  });

  it('averages the three corners of each triangle', () => {
    const half = fatAreas(pos, [255, 0, 0, 0], [255, 255, 0, 0], idx);
    expect(half.weightedArea).toBeCloseTo((0.5 * FAT_WEIGHT_MAX) / 3 + (0.5 * FAT_WEIGHT_MAX) / 3);
    expect(half.visceralArea).toBeCloseTo(0.5 * (2 / 3) + 0.5 * (1 / 3));
  });
});
