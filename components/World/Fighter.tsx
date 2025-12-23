
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store';
import { FighterState, STAGE_WIDTH, CHARACTERS, GameStatus } from '../../types';

interface FighterProps {
  isPlayer: boolean;
}

export const Fighter: React.FC<FighterProps> = ({ isPlayer }) => {
  const meshRef = useRef<THREE.Group>(null);
  const swordRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  const { status, player, enemy, updatePos, applyDamage, addKi, setUltActive, winner } = useStore();
  
  const stats = isPlayer ? player : enemy;
  const opponent = isPlayer ? enemy : player;
  const charData = CHARACTERS.find(c => c.id === stats.charId)!;
  const targetKey = isPlayer ? 'PLAYER' : 'ENEMY';
  const oppKey = isPlayer ? 'ENEMY' : 'PLAYER';

  const [state, setState] = useState<FighterState>(FighterState.IDLE);
  const cooldown = useRef(0);
  const jumpRef = useRef({ vel: 0, active: false });
  const lastHp = useRef(stats.hp);

  // Keyboard Mapping
  const controls = isPlayer 
    ? { l: 'a', r: 'd', u: 'w', atk1: 'f', atk2: 'g', ult: 'h' }
    : { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', atk1: 'k', atk2: 'l', ult: ';' };

  // Hit Reaction & KO Detection
  useEffect(() => {
    if (stats.hp < lastHp.current) {
        setState(FighterState.HIT);
        cooldown.current = 15;
        // Knockback
        const dir = stats.pos < opponent.pos ? -1 : 1;
        updatePos(targetKey, THREE.MathUtils.clamp(stats.pos + dir * 0.5, -STAGE_WIDTH/2, STAGE_WIDTH/2));
    }
    lastHp.current = stats.hp;
    if (stats.hp <= 0) setState(FighterState.HIT); // KO state handles in useFrame
  }, [stats.hp]);

  useEffect(() => {
    if (status !== GameStatus.BATTLE) return;
    const handleDown = (e: KeyboardEvent) => {
        if (cooldown.current > 0 || stats.hp <= 0) return;
        if (e.key === controls.u && !jumpRef.current.active) {
            jumpRef.current.active = true;
            jumpRef.current.vel = 0.25;
        }
        if (e.key === controls.atk1) performAttack(FighterState.ATTACK_LIGHT);
        if (e.key === controls.atk2) performAttack(FighterState.ATTACK_HEAVY);
        if (e.key === controls.ult && stats.ki >= 100) performUltimate();
    };
    window.addEventListener('keydown', handleDown);
    return () => window.removeEventListener('keydown', handleDown);
  }, [status, stats.ki, stats.charId, stats.hp]);

  const performAttack = (type: FighterState) => {
    setState(type);
    cooldown.current = type === FighterState.ATTACK_LIGHT ? 18 : 32;
    
    // Slight Dash Forward
    const dir = stats.pos < opponent.pos ? 1 : -1;
    updatePos(targetKey, THREE.MathUtils.clamp(stats.pos + dir * 0.4, -STAGE_WIDTH/2, STAGE_WIDTH/2));

    const dist = Math.abs(stats.pos - opponent.pos);
    const range = stats.charId === 'KAGETORA' ? 3.8 : 2.5;
    
    if (dist < range) {
        setTimeout(() => {
            const dmg = type === FighterState.ATTACK_LIGHT ? 8 : 18;
            applyDamage(oppKey, dmg);
            addKi(targetKey, 12);
            window.dispatchEvent(new CustomEvent('hit-spark', { detail: { pos: [(stats.pos+opponent.pos)/2, 1.2, 0] } }));
        }, 120);
    }
  };

  const performUltimate = () => {
    setState(FighterState.ULTIMATE);
    setUltActive(true);
    cooldown.current = 120;
    addKi(targetKey, -100);
    
    // Dramatic Pause & Strike
    setTimeout(() => {
        const dist = Math.abs(stats.pos - opponent.pos);
        if (dist < 7) {
            applyDamage(oppKey, 50);
            window.dispatchEvent(new CustomEvent('hit-spark', { detail: { pos: [opponent.pos, 1.2, 0] } }));
        }
        setUltActive(false);
    }, 1500);
  };

  useFrame((stateObj, delta) => {
    if (!meshRef.current || !torsoRef.current) return;
    const t = stateObj.clock.elapsedTime;
    const keys = (window as any).keys || {};

    // 1. Logic for KO / Victory
    if (stats.hp <= 0) {
        // KO Falling Animation
        meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, Math.PI / 2, 0.1);
        meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, -0.8, 0.1);
        return;
    }

    if (status === GameStatus.KO || status === GameStatus.VICTORY) {
        if (winner === (isPlayer ? 'PLAYER' : 'ENEMY')) {
            // Victory Pose
            const victoryAnim = Math.sin(t * 5) * 0.1;
            torsoRef.current.position.y = 0.2 + victoryAnim;
            rightArmRef.current!.rotation.x = -2.5;
            leftArmRef.current!.rotation.x = -2.5;
            return;
        }
    }

    // 2. Movement & Stance logic
    if (status === GameStatus.BATTLE && cooldown.current <= 0) {
        let move = 0;
        if (keys[controls.l]) move -= 0.14;
        if (keys[controls.r]) move += 0.14;
        const nextPos = THREE.MathUtils.clamp(stats.pos + move, -STAGE_WIDTH/2, STAGE_WIDTH/2);
        updatePos(targetKey, nextPos);
        if (Math.abs(move) > 0.01) setState(FighterState.WALK);
        else setState(FighterState.IDLE);
    }

    if (jumpRef.current.active) {
        meshRef.current.position.y += jumpRef.current.vel;
        jumpRef.current.vel -= 0.015;
        if (meshRef.current.position.y <= 0) {
            meshRef.current.position.y = 0;
            jumpRef.current.active = false;
        }
    }

    if (cooldown.current > 0) cooldown.current--;

    // 3. Facing
    const targetRot = stats.pos < opponent.pos ? 0 : Math.PI;
    meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRot, 0.2);

    // 4. Procedural Animations based on State and Character
    const resetLimbs = () => {
        leftArmRef.current!.rotation.set(0,0,0);
        rightArmRef.current!.rotation.set(0,0,0);
        leftLegRef.current!.rotation.set(0,0,0);
        rightLegRef.current!.rotation.set(0,0,0);
        torsoRef.current!.rotation.set(0,0,0);
    };

    if (state === FighterState.IDLE) {
        const breathe = Math.sin(t * 3) * 0.05;
        torsoRef.current.position.y = breathe;
        
        // Character Specific Stances
        if (stats.charId === 'HAYATE') {
            leftArmRef.current!.rotation.x = 0.8;
            rightArmRef.current!.rotation.x = 0.8;
            torsoRef.current.rotation.x = 0.3; // Low stance
        } else if (stats.charId === 'KAGETORA') {
            rightArmRef.current!.rotation.x = -1.2;
            torsoRef.current.rotation.y = 0.4;
        } else if (stats.charId === 'KITSUNE') {
            leftArmRef.current!.rotation.z = -0.5;
            rightArmRef.current!.rotation.z = 0.5;
        } else if (stats.charId === 'ONIMARU') {
            torsoRef.current.position.y = -0.1 + breathe;
            rightArmRef.current!.rotation.x = 0.5;
        }
    } else if (state === FighterState.WALK) {
        const walkS = 12;
        leftLegRef.current!.rotation.x = Math.sin(t * walkS) * 0.6;
        rightLegRef.current!.rotation.x = Math.sin(t * walkS + Math.PI) * 0.6;
        leftArmRef.current!.rotation.x = Math.sin(t * walkS + Math.PI) * 0.5;
        rightArmRef.current!.rotation.x = Math.sin(t * walkS) * 0.5;
    } else if (state === FighterState.HIT) {
        torsoRef.current.rotation.x = -0.6;
        torsoRef.current.position.z = -0.2;
        leftArmRef.current!.rotation.x = 1.0;
        rightArmRef.current!.rotation.x = 1.0;
    } else if (state === FighterState.ULTIMATE) {
        const charge = Math.sin(t * 40) * 0.1;
        torsoRef.current.position.y = 0.5 + charge;
        torsoRef.current.rotation.y += delta * 10;
    }

    // Weapon Sync
    if (swordRef.current) {
        if (state.includes('ATTACK')) {
            swordRef.current.rotation.z = -Math.PI / 2 + Math.sin(t * 40) * 2.5;
        }
    }
  });

  return (
    <group ref={meshRef} position={[stats.pos, 0, 0]}>
      <group ref={torsoRef}>
        {/* Main Body */}
        <mesh position={[0, 1.2, 0]} castShadow>
          <capsuleGeometry args={[0.22, 0.6, 4, 8]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.9} roughness={0.1} />
        </mesh>
        
        {/* Character Visuals */}
        <group position={[0, 1.75, 0]}>
            <mesh><sphereGeometry args={[0.18]} /><meshStandardMaterial color="#050505" /></mesh>
            {stats.charId === 'KITSUNE' && (
                <mesh position={[0, 0, 0.12]}>
                    <boxGeometry args={[0.25, 0.25, 0.05]} />
                    <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
                </mesh>
            )}
            {stats.charId === 'HAYATE' && (
                <mesh position={[0, 0.15, 0]}>
                    <boxGeometry args={[0.4, 0.05, 0.3]} />
                    <meshStandardMaterial color={charData.color} />
                </mesh>
            )}
        </group>

        {/* Limbs for Animation */}
        <group ref={leftArmRef} position={[-0.3, 1.4, 0]}>
             <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[0.06, 0.05, 0.5]} /><meshStandardMaterial color="#222" /></mesh>
        </group>
        
        <group ref={rightArmRef} position={[0.3, 1.4, 0]}>
             <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[0.06, 0.05, 0.5]} /><meshStandardMaterial color="#222" /></mesh>
             {/* Weapon System */}
             <group ref={swordRef} position={[0, -0.4, 0.2]} rotation={[0, Math.PI/2, 0]}>
                {stats.charId === 'HAYATE' && (
                    <group>
                        <mesh position={[0, 0, 0.15]}><boxGeometry args={[0.02, 1.3, 0.06]} /><meshStandardMaterial color={charData.color} emissive={charData.color} emissiveIntensity={3} /></mesh>
                        <mesh position={[0, 0, -0.15]}><boxGeometry args={[0.02, 1.3, 0.06]} /><meshStandardMaterial color={charData.color} emissive={charData.color} emissiveIntensity={3} /></mesh>
                    </group>
                )}
                {stats.charId === 'KAGETORA' && <mesh scale={[1, 2.2, 1]}><boxGeometry args={[0.04, 1.6, 0.1]} /><meshStandardMaterial color={charData.color} emissive={charData.color} emissiveIntensity={3} /></mesh>}
                {stats.charId === 'KITSUNE' && <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.05, 0.05, 2.8]} /><meshStandardMaterial color={charData.color} emissive={charData.color} emissiveIntensity={2} /></mesh>}
                {stats.charId === 'ONIMARU' && <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.18, 0.12, 1.8]} /><meshStandardMaterial color={charData.color} emissive={charData.color} emissiveIntensity={2} /></mesh>}
             </group>
        </group>

        <group ref={leftLegRef} position={[-0.15, 0.8, 0]}>
             <mesh position={[0, -0.4, 0]}><cylinderGeometry args={[0.09, 0.07, 0.8]} /><meshStandardMaterial color="#111" /></mesh>
        </group>
        <group ref={rightLegRef} position={[0.15, 0.8, 0]}>
             <mesh position={[0, -0.4, 0]}><cylinderGeometry args={[0.09, 0.07, 0.8]} /><meshStandardMaterial color="#111" /></mesh>
        </group>
      </group>

      {/* Aura Effect for Ultimate */}
      <mesh position={[0, 1, 0]} visible={stats.ki >= 100}>
        <sphereGeometry args={[1.2, 16, 16]} />
        <meshBasicMaterial color={charData.color} transparent opacity={0.1} wireframe />
      </mesh>
    </group>
  );
};
