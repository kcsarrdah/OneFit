import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';

/**
 * Studio lighting that turns with the camera, so whichever side you orbit
 * to gets a warm key light and a cool rim from behind.
 */
export function CameraRig() {
  const rig = useRef<Group>(null);
  useFrame(({ camera }) => {
    if (rig.current) rig.current.rotation.y = Math.atan2(camera.position.x, camera.position.z);
  });
  return (
    <group ref={rig}>
      <ambientLight intensity={0.3} />
      <directionalLight position={[2.2, 3.2, 3]} intensity={2.3} color="#fff1e6" />
      <directionalLight position={[-1.5, 1.2, 2.5]} intensity={0.6} color="#ffd9cc" />
      <directionalLight position={[-3, 2.2, -2.5]} intensity={2.6} color="#5fd3ff" />
      <directionalLight position={[3, 1, -2.5]} intensity={1.2} color="#7f9cff" />
      <directionalLight position={[0.5, -0.6, 2.5]} intensity={0.7} color="#ffcbb8" />
    </group>
  );
}
