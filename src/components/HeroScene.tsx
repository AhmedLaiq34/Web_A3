'use client';

import { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';

function CityScape() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  // Create an abstract, brutalist city layout representing "properties"
  const buildings = [];
  const gridSize = 10;
  const spacing = 1.2;
  const offset = (gridSize * spacing) / 2 - (spacing / 2);

  for (let x = 0; x < gridSize; x++) {
    for (let z = 0; z < gridSize; z++) {
      // Leave some empty lots
      if (Math.random() > 0.85) continue;

      // Make buildings taller near the center to form a skyline
      const distFromCenter = Math.sqrt(Math.pow(x - gridSize / 2, 2) + Math.pow(z - gridSize / 2, 2));
      const maxH = Math.max(1, 7 - distFromCenter);
      const height = Math.max(0.5, Math.random() * maxH + 0.5);
      
      const isYellow = Math.random() > 0.7;
      const isWireframe = Math.random() > 0.8;

      buildings.push(
        <mesh 
          key={`b_${x}_${z}`} 
          position={[x * spacing - offset, height / 2, z * spacing - offset]}
        >
          <boxGeometry args={[0.8, height, 0.8]} />
          <meshStandardMaterial 
            color={isYellow ? '#DFE104' : '#18181B'} 
            roughness={0.2}
            metalness={0.8}
            emissive={isYellow && !isWireframe ? '#DFE104' : '#000000'}
            emissiveIntensity={0.2}
            wireframe={isWireframe}
            wireframeLinewidth={2}
          />
        </mesh>
      );

      // Add a glowing "penthouse" or antenna to some buildings
      if (Math.random() > 0.7 && !isYellow) {
        buildings.push(
          <mesh 
            key={`roof_${x}_${z}`} 
            position={[x * spacing - offset, height + 0.1, z * spacing - offset]}
          >
            <boxGeometry args={[0.4, 0.2, 0.4]} />
            <meshStandardMaterial 
              color="#DFE104"
              emissive="#DFE104"
              emissiveIntensity={0.6}
            />
          </mesh>
        );
      }
    }
  }

  return (
    <group ref={groupRef} position={[0, -1, 0]}>
      {/* City Base Plate */}
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[offset + 2, offset + 1, 0.5, 32]} />
        <meshStandardMaterial color="#09090B" roughness={0.9} metalness={0.1} />
      </mesh>
      
      {/* Outer Neon Ring */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[offset + 1.2, offset + 1.3, 64]} />
        <meshBasicMaterial color="#DFE104" side={THREE.DoubleSide} />
      </mesh>
      
      {buildings}
    </group>
  );
}

export default function HeroScene() {
  return (
    <div className="w-full h-full min-h-[400px] absolute inset-0">
      <Canvas camera={{ position: [0, 16, 24], fov: 45 }} className="w-full h-full">
        <Suspense fallback={null}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 20, 5]} intensity={1.5} color="#ffffff" />
          <directionalLight position={[-10, 5, -5]} intensity={0.5} color="#DFE104" />
          
          <Float speed={1.5} rotationIntensity={0.1} floatIntensity={1}>
            <CityScape />
          </Float>
          
          <OrbitControls 
            enableZoom={false} 
            enablePan={false}
            autoRotate 
            autoRotateSpeed={0.5}
            maxPolarAngle={Math.PI / 2 - 0.1} 
          />
          <Environment preset="city" />
        </Suspense>
      </Canvas>
    </div>
  );
}
