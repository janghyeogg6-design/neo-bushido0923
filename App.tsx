
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from './components/World/Environment';
import { Fighter } from './components/World/Fighter';
import { Effects } from './components/World/Effects';
import { HUD } from './components/UI/HUD';
import { useStore } from './store';

// Key tracker for smooth movement
const keys: Record<string, boolean> = {};
window.addEventListener('keydown', (e) => keys[e.key] = true);
window.addEventListener('keyup', (e) => keys[e.key] = false);
(window as any).keys = keys;

function Scene() {
  return (
    <>
      <Environment />
      <Fighter isPlayer={true} />
      <Fighter isPlayer={false} />
      <Effects />
    </>
  );
}

function App() {
  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none">
      <HUD />
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 2, 8], fov: 45 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
            <Scene />
        </Suspense>
      </Canvas>
      {/* Post-processing effect for hits */}
      <div id="hit-flash" className="fixed inset-0 pointer-events-none z-[200] bg-white opacity-0 transition-opacity duration-75"></div>
    </div>
  );
}

export default App;
