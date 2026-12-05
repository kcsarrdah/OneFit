// Builds the subcutaneous fat layer: a smooth envelope around the muscles
// and bones, separate from them, which the app thickens with body fat.
//
// Each body part (trunk with neck and head, each arm, each leg) is voxelized,
// morphologically closed so the envelope bridges the grooves between muscles
// (fat fills those first), and meshed with surface nets. Parts are meshed
// separately so arms don't fuse to the torso, nor the thighs to each other;
// they overlap at the shoulders and hips.
//
// Every vertex also gets a distribution weight: how much of the fat ends up
// there relative to the body's average, following the typical male pattern
// (abdomen and flanks first, then lower back, chest and thighs; little on
// the forearms, hands, feet and head). Abdominal ultrasound sites make up
// about half of men's subcutaneous fat; legs and arms much less.
//
// Coordinates are metres, Y up, figure facing +Z, body's left on +X.

/** Voxel size. */
const H = 0.005;
/** Closing radius: grooves up to about twice this wide are bridged. */
const R = 0.012;
/**
 * The solid includes the thickened surface shell (about a voxel proud of
 * the real surface); pull the envelope back in by about that much so it
 * starts snug on the muscles.
 */
const SHELL = 0.002;

import { blur, dilate, distanceTransform, largestComponent, surfaceNets, taubin, vertexNormals } from './meshing.mjs';

const gauss = (x, c, s) => Math.exp(-0.5 * ((x - c) / s) ** 2);
const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/**
 * @param {{positions: ArrayLike<number>, indices: ArrayLike<number>}[]} meshes
 *   the part's source geometry
 * @returns {{positions: Float32Array, normals: Float32Array, indices: Uint32Array}}
 */
export function envelope(meshes) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const { positions } of meshes)
    for (let i = 0; i < positions.length; i += 3)
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], positions[i + k]);
        hi[k] = Math.max(hi[k], positions[i + k]);
      }
  const pad = R + 4 * H;
  const origin = lo.map((v) => v - pad);
  const dims = hi.map((v, k) => Math.ceil((v + pad - origin[k]) / H) + 1);
  const [NX, NY, NZ] = dims;
  const N = NX * NY * NZ;
  const at = (x, y, z) => (z * NY + y) * NX + x;

  // 1. Splat every triangle's surface into the grid.
  const surface = new Uint8Array(N);
  const mark = (x, y, z) => {
    const i = Math.round((x - origin[0]) / H);
    const j = Math.round((y - origin[1]) / H);
    const k = Math.round((z - origin[2]) / H);
    surface[at(i, j, k)] = 1;
  };
  for (const { positions: p, indices } of meshes) {
    for (let t = 0; t < indices.length; t += 3) {
      const a = indices[t] * 3;
      const b = indices[t + 1] * 3;
      const c = indices[t + 2] * 3;
      const edge = Math.max(
        Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]),
        Math.hypot(p[b] - p[c], p[b + 1] - p[c + 1], p[b + 2] - p[c + 2]),
        Math.hypot(p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]),
      );
      const n = Math.max(1, Math.ceil(edge / (H * 0.5)));
      for (let u = 0; u <= n; u++)
        for (let v = 0; v <= n - u; v++) {
          const wu = u / n;
          const wv = v / n;
          const ww = 1 - wu - wv;
          mark(
            p[a] * ww + p[b] * wu + p[c] * wv,
            p[a + 1] * ww + p[b + 1] * wu + p[c + 1] * wv,
            p[a + 2] * ww + p[b + 2] * wu + p[c + 2] * wv,
          );
        }
    }
  }

  // 2. Solid = everything the outside can't reach. The shell is thickened
  // by a voxel first so the 6-connected flood can't slip through diagonals.
  const shell = dilate(surface, dims);
  const outside = new Uint8Array(N);
  const stack = [at(0, 0, 0)];
  outside[stack[0]] = 1;
  while (stack.length) {
    const v = stack.pop();
    const x = v % NX;
    const y = Math.floor(v / NX) % NY;
    const z = Math.floor(v / (NX * NY));
    const visit = (nx, ny, nz) => {
      if (nx < 0 || ny < 0 || nz < 0 || nx >= NX || ny >= NY || nz >= NZ) return;
      const w = at(nx, ny, nz);
      if (outside[w] || shell[w]) return;
      outside[w] = 1;
      stack.push(w);
    };
    visit(x - 1, y, z);
    visit(x + 1, y, z);
    visit(x, y - 1, z);
    visit(x, y + 1, z);
    visit(x, y, z - 1);
    visit(x, y, z + 1);
  }

  // 3. Closing: dilate by R, then measure how deep inside the dilated set
  // each voxel is. The envelope is where that depth reaches R.
  const toSolid = distanceTransform(outside, dims, (v) => v === 0);
  const dilated = new Uint8Array(N);
  for (let i = 0; i < N; i++) dilated[i] = toSolid[i] <= R / H ? 1 : 0;
  const depth = distanceTransform(dilated, dims, (v) => v === 0);
  const phi = new Float32Array(N);
  for (let i = 0; i < N; i++) phi[i] = depth[i] * H - R - SHELL; // > 0 inside
  blur(phi, dims);
  blur(phi, dims);

  const mesh = surfaceNets(phi, dims, origin, H);
  const kept = largestComponent(mesh);
  taubin(kept, 12);
  kept.normals = vertexNormals(kept.positions, kept.indices);
  return kept;
}

/**
 * Landmarks for the distribution, from the rig joints (lib/rig.mjs) and the
 * bottom of the head.
 */
export function fatLandmarks(joints, headBottomY) {
  const avg = (a, b) => a.map((v, k) => (v + b[k]) / 2);
  return {
    hipY: avg(joints['hip-l'], joints['hip-r'])[1],
    shoulderY: avg(joints['shoulder-l'], joints['shoulder-r'])[1],
    headBottomY,
    joints,
  };
}

/** _FATW stores weight / FAT_WEIGHT_MAX as a normalized byte. */
export const FAT_WEIGHT_MAX = 4;

/**
 * Per-vertex fat weights of an envelope as normalized bytes: `w` is the
 * distribution weight (÷ FAT_WEIGHT_MAX, clamped) and `visc` the visceral
 * bulge share (0..1).
 *
 * @param {string} part one of FAT_PARTS
 * @param {{positions: ArrayLike<number>, normals: ArrayLike<number>}} env
 * @param {ReturnType<typeof fatLandmarks>} marks
 * @returns {{w: Uint8Array, visc: Uint8Array}}
 */
export function bakeFatWeights(part, env, marks) {
  const n = env.positions.length / 3;
  const w = new Uint8Array(n);
  const visc = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const p = [env.positions[i * 3], env.positions[i * 3 + 1], env.positions[i * 3 + 2]];
    const nn = [env.normals[i * 3], env.normals[i * 3 + 1], env.normals[i * 3 + 2]];
    const f = fatWeight(part, p, nn, marks);
    w[i] = Math.min(255, Math.round((f.w / FAT_WEIGHT_MAX) * 255));
    visc[i] = Math.round(Math.min(1, f.visceral) * 255);
  }
  return { w, visc };
}

/**
 * Surface area of an envelope and its fat-weighted and visceral-weighted
 * areas (m²), from the baked bytes. The app divides a fat volume by
 * `weightedArea` and multiplies by a vertex's weight to get its thickness;
 * these become the node's extras.
 *
 * @param {ArrayLike<number>} pos vertex positions
 * @param {ArrayLike<number>} fw `_FATW` bytes (see bakeFatWeights)
 * @param {ArrayLike<number>} vs `_VISC` bytes
 * @param {ArrayLike<number>} idx triangle indices
 */
export function fatAreas(pos, fw, vs, idx) {
  let area = 0;
  let weightedArea = 0;
  let visceralArea = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]];
    const u = [0, 1, 2].map((k) => pos[b * 3 + k] - pos[a * 3 + k]);
    const v = [0, 1, 2].map((k) => pos[c * 3 + k] - pos[a * 3 + k]);
    const ar = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2;
    area += ar;
    weightedArea += (ar * FAT_WEIGHT_MAX * (fw[a] + fw[b] + fw[c])) / (3 * 255);
    visceralArea += (ar * (vs[a] + vs[b] + vs[c])) / (3 * 255);
  }
  return { area, weightedArea, visceralArea, weightMax: FAT_WEIGHT_MAX };
}

/** Parts the fat layer is built from. */
export const FAT_PARTS = ['trunk', 'arm-l', 'arm-r', 'leg-l', 'leg-r'];

/**
 * Relative fat thickness at a point of a part's envelope (1 ≈ the body's
 * average), plus how much visceral (belly) bulge it takes.
 *
 * @param {string} part one of FAT_PARTS
 * @param {number[]} p position
 * @param {number[]} n outward normal
 */
export function fatWeight(part, p, n, { hipY, shoulderY, headBottomY, joints }) {
  const [x, y] = p;
  const ax = Math.abs(x);
  const front = smooth(-0.1, 0.5, n[2]);
  const back = smooth(-0.1, 0.5, -n[2]);

  if (part === 'trunk') {
    let w =
      0.55 +
      // Lower belly, the first place men store fat and the last to lose it.
      2.8 * gauss(y, hipY + 0.09, 0.08) * gauss(ax, 0, 0.12) * front +
      // Flanks ("love handles") and lower back.
      2.2 * gauss(y, hipY + 0.13, 0.06) * gauss(ax, 0.15, 0.05) +
      1.5 * gauss(y, hipY + 0.12, 0.08) * gauss(ax, 0, 0.12) * back +
      // Chest and upper back.
      1.1 * gauss(y, shoulderY - 0.15, 0.07) * gauss(ax, 0.09, 0.06) * front +
      0.8 * gauss(y, shoulderY - 0.12, 0.09) * back +
      // Buttocks.
      1.2 * gauss(y, hipY - 0.06, 0.07) * back +
      // Under the chin and the back of the neck.
      1.1 * gauss(y, headBottomY + 0.01, 0.03) * front +
      0.5 * gauss(y, shoulderY + 0.07, 0.04) * back;
    // Very little over the skull and face.
    w *= 1 - 0.85 * smooth(headBottomY + 0.02, headBottomY + 0.07, y);
    const visceral = gauss(y, hipY + 0.11, 0.08) * gauss(ax, 0, 0.1) * front;
    return { w, visceral };
  }

  const s = part.endsWith('-l') ? 'l' : 'r';
  const medial = smooth(0.1, 0.6, -n[0] * (s === 'l' ? 1 : -1));
  const lateral = smooth(0.1, 0.6, n[0] * (s === 'l' ? 1 : -1));
  if (part.startsWith('arm')) {
    const E = joints[`elbow-${s}`];
    const W = joints[`wrist-${s}`];
    const upper = smooth(E[1] - 0.03, E[1] + 0.03, y);
    const hand = smooth(W[1], W[1] - 0.03, y);
    // Back of the upper arm holds the most; forearms and hands little.
    const w = (0.55 + 0.55 * back) * upper + 0.3 * (1 - upper) * (1 - hand) + 0.12 * hand;
    return { w, visceral: 0 };
  }
  const H = joints[`hip-${s}`];
  const K = joints[`knee-${s}`];
  const A = joints[`ankle-${s}`];
  const thigh = smooth(K[1] - 0.03, K[1] + 0.05, y);
  const foot = smooth(A[1] + 0.01, A[1] - 0.03, y);
  const w =
    (0.95 + 0.5 * medial + 0.6 * gauss(y, H[1] - 0.08, 0.06) * lateral) * thigh +
    0.3 * medial * gauss(y, K[1], 0.04) +
    (0.45 + 0.15 * back) * (1 - thigh) * (1 - foot) +
    0.12 * foot;
  return { w, visceral: 0 };
}
