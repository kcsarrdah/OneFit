import { useEffect, useRef } from 'react';
import { Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import type { Figure } from './figure';
import { POSABLE_JOINTS } from './pose';

/**
 * Small accent spheres on every posable joint, shown in pose mode. Attached
 * to the bones in an effect so StrictMode's double render can't leave a
 * second set behind. They start hidden; BodyModel toggles them each frame.
 */
export function useJointHandles(figure: Figure, accent: string) {
  const handles = useRef<Mesh[]>([]);
  useEffect(() => {
    const geometry = new SphereGeometry(0.016, 16, 12);
    const material = new MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.9, depthTest: false });
    const list: Mesh[] = [];
    for (const name of POSABLE_JOINTS) {
      const bone = figure.joints.get(name);
      if (!bone) continue;
      const h = new Mesh(geometry, material);
      h.renderOrder = 10;
      h.visible = false;
      h.raycast = () => {};
      bone.add(h);
      list.push(h);
    }
    handles.current = list;
    return () => {
      list.forEach((h) => h.removeFromParent());
      geometry.dispose();
      material.dispose();
      handles.current = [];
    };
  }, [figure, accent]);
  return handles;
}
