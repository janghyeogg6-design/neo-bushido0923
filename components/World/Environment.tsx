
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Sparkles, Float } from '@react-three/drei';

export const Environment: React.FC = () => {
  return (
    <>
      <color attach="background" args={['#050011']} />
      <fog attach="fog" args={['#050011', 10, 50]} />
      
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#00ccff" />
      <pointLight position={[-10, 10, 10]} intensity={1.5} color="#ff0055" />

      {/* Main Stage: Floating Wooden Dojo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[20, 10]} />
        <meshStandardMaterial color="#1a120b" roughness={0.1} metalness={0.5} />
      </mesh>
      
      {/* Stage Grid / Border */}
      <gridHelper args={[20, 10, '#00ffff', '#333']} position={[0, 0, 0]} />

      {/* Background: Neon Cyber Tokyo Silhouettes */}
      {[...Array(20)].map((_, i) => (
        <mesh key={i} position={[(Math.random() - 0.5) * 60, Math.random() * 20, -20 - Math.random() * 20]}>
          <boxGeometry args={[2 + Math.random() * 5, 10 + Math.random() * 30, 2]} />
          <meshStandardMaterial color="#050011" emissive="#ff00ff" emissiveIntensity={0.05} />
        </mesh>
      ))}

      {/* Floating Particles: Sakura Petals */}
      <Sparkles count={100} scale={20} size={2} speed={0.5} color="#ffb7c5" />

      {/* Giant Retro Sun */}
      <Float speed={1} rotationIntensity={0.1} floatIntensity={0.5}>
        <mesh position={[0, 15, -40]}>
          <circleGeometry args={[15, 64]} />
          <meshBasicMaterial color="#ff0077" />
        </mesh>
      </Float>
    </>
  );
};
