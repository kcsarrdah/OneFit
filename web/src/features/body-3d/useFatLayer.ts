import { useEffect, useMemo, useRef } from 'react';
import { SkinnedMesh } from 'three';
import { createFatMaterials, createFatUniforms, type SharedUniforms } from './bodyMaterials';
import type { Figure } from './figure';

/**
 * Dresses the fat envelopes in their two-pass materials. A depth-only twin
 * of each envelope renders first, so the translucent colour pass only shows
 * the nearest fat surface. Both draw after everything else.
 *
 * Returns the fat uniforms (eased every frame by BodyModel) and the twins,
 * whose visibility follows the envelopes'.
 */
export function useFatLayer(figure: Figure, shared: SharedUniforms) {
  const uniforms = useMemo(() => createFatUniforms(), []);
  const twins = useRef<SkinnedMesh[]>([]);
  useEffect(() => {
    const { depth, color } = createFatMaterials(shared, uniforms);
    const list: SkinnedMesh[] = [];
    for (const m of figure.fat) {
      m.material = color;
      m.renderOrder = 21;
      const twin = new SkinnedMesh(m.geometry, depth);
      twin.bind(m.skeleton, m.bindMatrix);
      twin.renderOrder = 20;
      twin.frustumCulled = false;
      twin.raycast = () => {};
      m.parent?.add(twin);
      list.push(twin);
    }
    twins.current = list;
    return () => {
      list.forEach((t) => t.removeFromParent());
      twins.current = [];
      depth.dispose();
      color.dispose();
    };
  }, [figure, shared, uniforms]);
  return { uniforms, twins };
}
