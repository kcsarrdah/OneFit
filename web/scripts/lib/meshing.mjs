// Generic voxel and triangle-mesh routines for the model build: binary
// dilation, exact distance transforms, blurring, surface nets meshing, and
// mesh cleanup (largest component, Taubin smoothing, normals, volume).
// Grids are flat arrays indexed (z * NY + y) * NX + x; meshes are flat
// position and index arrays.

/** 3×3×3 binary dilation. */
export function dilate(src, [NX, NY, NZ]) {
  const out = new Uint8Array(src.length);
  for (let z = 0; z < NZ; z++)
    for (let y = 0; y < NY; y++)
      for (let x = 0; x < NX; x++) {
        if (!src[(z * NY + y) * NX + x]) continue;
        for (let dz = -1; dz <= 1; dz++)
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              const a = x + dx;
              const b = y + dy;
              const c = z + dz;
              if (a >= 0 && b >= 0 && c >= 0 && a < NX && b < NY && c < NZ) out[(c * NY + b) * NX + a] = 1;
            }
      }
  return out;
}

/**
 * Exact Euclidean distance (in voxels) from each voxel to the nearest voxel
 * where `isFeature(grid[i])`, by Felzenszwalb & Huttenlocher's separable
 * squared-distance transform.
 */
export function distanceTransform(grid, [NX, NY, NZ], isFeature) {
  const INF = 1e20;
  const d = new Float64Array(grid.length);
  for (let i = 0; i < grid.length; i++) d[i] = isFeature(grid[i]) ? 0 : INF;
  const n = Math.max(NX, NY, NZ);
  const f = new Float64Array(n);
  const out = new Float64Array(n);
  const vtx = new Int32Array(n);
  const zb = new Float64Array(n + 1);
  const pass = (len, index) => {
    for (let q = 0; q < len; q++) f[q] = d[index(q)];
    let k = 0;
    vtx[0] = 0;
    zb[0] = -INF;
    zb[1] = INF;
    for (let q = 1; q < len; q++) {
      let s;
      do {
        const p = vtx[k];
        s = (f[q] + q * q - (f[p] + p * p)) / (2 * q - 2 * p);
        if (s <= zb[k]) k--;
        else break;
      } while (k >= 0);
      k++;
      vtx[k] = q;
      zb[k] = s;
      zb[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < len; q++) {
      while (zb[k + 1] < q) k++;
      const p = vtx[k];
      out[q] = (q - p) * (q - p) + f[p];
    }
    for (let q = 0; q < len; q++) d[index(q)] = out[q];
  };
  for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) pass(NX, (q) => (z * NY + y) * NX + q);
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) pass(NY, (q) => (z * NY + q) * NX + x);
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) pass(NZ, (q) => (q * NY + y) * NX + x);
  const r = new Float32Array(grid.length);
  for (let i = 0; i < grid.length; i++) r[i] = Math.sqrt(d[i]);
  return r;
}

/** Separable 1-2-1 blur, in place. */
export function blur(a, [NX, NY, NZ]) {
  const tmp = new Float32Array(a.length);
  const strides = [1, NX, NX * NY];
  const sizes = [NX, NY, NZ];
  for (let axis = 0; axis < 3; axis++) {
    const s = strides[axis];
    tmp.set(a);
    for (let i = 0; i < a.length; i++) {
      const c = Math.floor(i / s) % sizes[axis];
      if (c === 0 || c === sizes[axis] - 1) continue;
      a[i] = 0.25 * tmp[i - s] + 0.5 * tmp[i] + 0.25 * tmp[i + s];
    }
  }
}

/**
 * Naive surface nets on the zero level set of phi (positive inside), for a
 * grid of voxel size `h` whose first voxel sits at `origin`.
 */
export function surfaceNets(phi, [NX, NY, NZ], origin, h) {
  const at = (x, y, z) => (z * NY + y) * NX + x;
  const cellVertex = new Int32Array((NX - 1) * (NY - 1) * (NZ - 1)).fill(-1);
  const cell = (x, y, z) => (z * (NY - 1) + y) * (NX - 1) + x;
  const positions = [];
  const corners = [
    [0, 0, 0],
    [1, 0, 0],
    [0, 1, 0],
    [1, 1, 0],
    [0, 0, 1],
    [1, 0, 1],
    [0, 1, 1],
    [1, 1, 1],
  ];
  const edges = [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
    [0, 2],
    [1, 3],
    [4, 6],
    [5, 7],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];
  const v = new Float32Array(8);
  for (let z = 0; z < NZ - 1; z++)
    for (let y = 0; y < NY - 1; y++)
      for (let x = 0; x < NX - 1; x++) {
        let inside = 0;
        for (let c = 0; c < 8; c++) {
          v[c] = phi[at(x + corners[c][0], y + corners[c][1], z + corners[c][2])];
          if (v[c] > 0) inside++;
        }
        if (inside === 0 || inside === 8) continue;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let n = 0;
        for (const [a, b] of edges) {
          if (v[a] > 0 === v[b] > 0) continue;
          const t = v[a] / (v[a] - v[b]);
          sx += corners[a][0] + (corners[b][0] - corners[a][0]) * t;
          sy += corners[a][1] + (corners[b][1] - corners[a][1]) * t;
          sz += corners[a][2] + (corners[b][2] - corners[a][2]) * t;
          n++;
        }
        cellVertex[cell(x, y, z)] = positions.length / 3;
        positions.push(origin[0] + (x + sx / n) * h, origin[1] + (y + sy / n) * h, origin[2] + (z + sz / n) * h);
      }

  // One quad per grid edge that crosses the surface, wound so the normal
  // points from inside (phi > 0) to outside.
  const indices = [];
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) indices.push(a, d, c, a, c, b);
    else indices.push(a, b, c, a, c, d);
  };
  for (let z = 1; z < NZ - 1; z++)
    for (let y = 1; y < NY - 1; y++)
      for (let x = 1; x < NX - 1; x++) {
        const p0 = phi[at(x, y, z)] > 0;
        if (x < NX - 1 && p0 !== phi[at(x + 1, y, z)] > 0)
          quad(
            cellVertex[cell(x, y - 1, z - 1)],
            cellVertex[cell(x, y, z - 1)],
            cellVertex[cell(x, y, z)],
            cellVertex[cell(x, y - 1, z)],
            !p0,
          );
        if (y < NY - 1 && p0 !== phi[at(x, y + 1, z)] > 0)
          quad(
            cellVertex[cell(x - 1, y, z - 1)],
            cellVertex[cell(x - 1, y, z)],
            cellVertex[cell(x, y, z)],
            cellVertex[cell(x, y, z - 1)],
            !p0,
          );
        if (z < NZ - 1 && p0 !== phi[at(x, y, z + 1)] > 0)
          quad(
            cellVertex[cell(x - 1, y - 1, z)],
            cellVertex[cell(x, y - 1, z)],
            cellVertex[cell(x, y, z)],
            cellVertex[cell(x - 1, y, z)],
            !p0,
          );
      }
  return { positions: Float32Array.from(positions), indices: Uint32Array.from(indices) };
}

/** Keeps the largest connected piece (drops cavities inside the body). */
export function largestComponent({ positions, indices }) {
  const n = positions.length / 3;
  const parent = Int32Array.from({ length: n }, (_, i) => i);
  const find = (i) => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  for (let t = 0; t < indices.length; t += 3) {
    const a = find(indices[t]);
    parent[find(indices[t + 1])] = a;
    parent[find(indices[t + 2])] = a;
  }
  const count = new Map();
  for (let t = 0; t < indices.length; t += 3) {
    const r = find(indices[t]);
    count.set(r, (count.get(r) ?? 0) + 1);
  }
  const best = [...count].sort((a, b) => b[1] - a[1])[0][0];
  const remap = new Int32Array(n).fill(-1);
  const pos = [];
  const idx = [];
  for (let t = 0; t < indices.length; t += 3) {
    if (find(indices[t]) !== best) continue;
    for (let k = 0; k < 3; k++) {
      const i = indices[t + k];
      if (remap[i] < 0) {
        remap[i] = pos.length / 3;
        pos.push(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
      }
      idx.push(remap[i]);
    }
  }
  return { positions: Float32Array.from(pos), indices: Uint32Array.from(idx) };
}

/** Taubin smoothing: removes voxel stair-steps without shrinking. */
export function taubin(mesh, iterations) {
  const { positions, indices } = mesh;
  const n = positions.length / 3;
  const neighbours = Array.from({ length: n }, () => new Set());
  for (let t = 0; t < indices.length; t += 3)
    for (let k = 0; k < 3; k++) {
      const a = indices[t + k];
      const b = indices[t + ((k + 1) % 3)];
      neighbours[a].add(b);
      neighbours[b].add(a);
    }
  const tmp = new Float32Array(positions.length);
  const step = (lambda) => {
    for (let i = 0; i < n; i++) {
      let x = 0;
      let y = 0;
      let z = 0;
      for (const j of neighbours[i]) {
        x += positions[j * 3];
        y += positions[j * 3 + 1];
        z += positions[j * 3 + 2];
      }
      const m = neighbours[i].size || 1;
      for (const [k, s] of [
        [0, x],
        [1, y],
        [2, z],
      ])
        tmp[i * 3 + k] = positions[i * 3 + k] + lambda * (s / m - positions[i * 3 + k]);
    }
    positions.set(tmp);
  };
  for (let it = 0; it < iterations; it++) {
    step(0.5);
    step(-0.53);
  }
}

export function vertexNormals(positions, indices) {
  const normals = new Float32Array(positions.length);
  for (let t = 0; t < indices.length; t += 3) {
    const [a, b, c] = [indices[t] * 3, indices[t + 1] * 3, indices[t + 2] * 3];
    const ux = positions[b] - positions[a];
    const uy = positions[b + 1] - positions[a + 1];
    const uz = positions[b + 2] - positions[a + 2];
    const vx = positions[c] - positions[a];
    const vy = positions[c + 1] - positions[a + 1];
    const vz = positions[c + 2] - positions[a + 2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    for (const i of [a, b, c]) {
      normals[i] += nx;
      normals[i + 1] += ny;
      normals[i + 2] += nz;
    }
  }
  for (let i = 0; i < normals.length; i += 3) {
    const l = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= l;
    normals[i + 1] /= l;
    normals[i + 2] /= l;
  }
  return normals;
}

/** Signed volume of a closed mesh (positive when normals point outward). */
export function signedVolume(positions, indices) {
  let v = 0;
  for (let t = 0; t < indices.length; t += 3) {
    const [a, b, c] = [indices[t] * 3, indices[t + 1] * 3, indices[t + 2] * 3];
    v +=
      (positions[a] * (positions[b + 1] * positions[c + 2] - positions[b + 2] * positions[c + 1]) -
        positions[a + 1] * (positions[b] * positions[c + 2] - positions[b + 2] * positions[c]) +
        positions[a + 2] * (positions[b] * positions[c + 1] - positions[b + 1] * positions[c])) /
      6;
  }
  return v;
}
