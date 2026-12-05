import { describe, expect, it } from 'vitest';
import {
  dilate,
  distanceTransform,
  largestComponent,
  signedVolume,
  surfaceNets,
  taubin,
  vertexNormals,
} from './meshing.mjs';

// A unit right tetrahedron with outward-facing triangles (volume 1/6).
const tetra = {
  positions: Float32Array.from([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]),
  indices: Uint32Array.from([0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3]),
};

/** A sphere of radius r meshed from its signed distance on an h-sized grid. */
function sphere(r, h) {
  const n = Math.ceil((2 * r) / h) + 6;
  const origin = [-(n / 2) * h, -(n / 2) * h, -(n / 2) * h];
  const phi = new Float32Array(n * n * n);
  for (let z = 0; z < n; z++)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const p = [origin[0] + x * h, origin[1] + y * h, origin[2] + z * h];
        phi[(z * n + y) * n + x] = r - Math.hypot(...p);
      }
  return surfaceNets(phi, [n, n, n], origin, h);
}

describe('signedVolume', () => {
  it('is positive for outward triangles and flips with them', () => {
    expect(signedVolume(tetra.positions, tetra.indices)).toBeCloseTo(1 / 6);
    const flipped = Uint32Array.from(tetra.indices).reverse();
    expect(signedVolume(tetra.positions, flipped)).toBeCloseTo(-1 / 6);
  });
});

describe('vertexNormals', () => {
  it('gives unit normals pointing away from the solid', () => {
    const n = vertexNormals(tetra.positions, tetra.indices);
    for (let i = 0; i < n.length; i += 3) expect(Math.hypot(n[i], n[i + 1], n[i + 2])).toBeCloseTo(1);
    // The origin corner points back along (-1, -1, -1).
    expect(n[0]).toBeLessThan(0);
    expect(n[1]).toBeLessThan(0);
    expect(n[2]).toBeLessThan(0);
  });
});

describe('dilate', () => {
  it('grows a single voxel into its 3×3×3 neighbourhood, clipped at the edges', () => {
    const dims = [4, 4, 4];
    const src = new Uint8Array(64);
    src[(1 * 4 + 1) * 4 + 1] = 1;
    expect(dilate(src, dims).reduce((s, v) => s + v, 0)).toBe(27);
    const corner = new Uint8Array(64);
    corner[0] = 1;
    expect(dilate(corner, dims).reduce((s, v) => s + v, 0)).toBe(8);
  });
});

describe('distanceTransform', () => {
  it('measures exact Euclidean distance in voxels to the nearest feature', () => {
    const dims = [5, 5, 5];
    const grid = new Uint8Array(125);
    grid[0] = 1;
    const d = distanceTransform(grid, dims, (v) => v === 1);
    expect(d[0]).toBe(0);
    expect(d[4]).toBeCloseTo(4);
    expect(d[(4 * 5 + 4) * 5 + 4]).toBeCloseTo(Math.sqrt(48));
  });
});

describe('surfaceNets', () => {
  it('meshes a closed, outward-facing sphere of about the right volume', () => {
    const r = 0.08;
    const mesh = sphere(r, 0.01);
    const volume = signedVolume(mesh.positions, mesh.indices);
    expect(volume).toBeGreaterThan(0);
    expect(volume / ((4 / 3) * Math.PI * r ** 3)).toBeCloseTo(1, 1);
  });
});

describe('largestComponent', () => {
  it('keeps the biggest piece and drops the rest', () => {
    const big = sphere(0.08, 0.01);
    const offset = big.positions.length / 3;
    const positions = Float32Array.from([...big.positions, ...tetra.positions.map((v) => v + 1)]);
    const indices = Uint32Array.from([...big.indices, ...tetra.indices.map((i) => i + offset)]);
    const kept = largestComponent({ positions, indices });
    expect(kept.indices.length).toBe(big.indices.length);
    expect(Math.max(...kept.positions)).toBeLessThan(0.1);
  });
});

describe('taubin', () => {
  it('smooths without shrinking the volume much', () => {
    const mesh = sphere(0.08, 0.01);
    const before = signedVolume(mesh.positions, mesh.indices);
    taubin(mesh, 12);
    expect(signedVolume(mesh.positions, mesh.indices) / before).toBeCloseTo(1, 1);
  });
});
