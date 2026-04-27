import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere as DreiSphere, MeshDistortMaterial, useTexture } from '@react-three/drei';
import * as THREE from 'three';

interface SceneProps {
  distance: number;
}

export const Scene3D = ({ distance }: SceneProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const colorMap = useTexture('/earth_texture.jpg');

  useFrame(() => {
    if (meshRef.current) {
      // Smooth interpolation for the scale
      meshRef.current.scale.lerp(new THREE.Vector3(distance, distance, distance), 0.1);
      // Continuous rotation
      meshRef.current.rotation.y += 0.01;
      meshRef.current.rotation.x += 0.005;
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
      
      <DreiSphere ref={meshRef} args={[1, 64, 64]}>
        <MeshDistortMaterial
          map={colorMap}
          color="#ffffff"
          speed={2}
          distort={0.4}
          roughness={0.5}
          metalness={0.1}
        />
      </DreiSphere>
      
      <gridHelper args={[20, 20, 0x888888, 0x444444]} position={[0, -2, 0]} />
    </>
  );
};
