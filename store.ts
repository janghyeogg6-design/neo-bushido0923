
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { create } from 'zustand';
import { GameStatus, MAX_HP, MAX_KI, CharacterId } from './types';

interface FighterStats {
  hp: number;
  ki: number;
  pos: number;
  charId: CharacterId;
}

interface GameState {
  status: GameStatus;
  player: FighterStats;
  enemy: FighterStats;
  winner: 'PLAYER' | 'ENEMY' | null;
  ultActive: boolean;
  
  // Runner-specific state
  speed: number;
  level: number;
  distance: number;
  collectedLetters: number[];
  laneCount: number;
  hasDoubleJump: boolean;
  isImmortalityActive: boolean;
  score: number;

  setSelect: () => void;
  selectChar: (p: 'PLAYER' | 'ENEMY', id: CharacterId) => void;
  startGame: () => void;
  applyDamage: (target: 'PLAYER' | 'ENEMY', amount: number) => void;
  updatePos: (target: 'PLAYER' | 'ENEMY', pos: number) => void;
  addKi: (target: 'PLAYER' | 'ENEMY', amount: number) => void;
  setUltActive: (active: boolean) => void;

  // Runner-specific actions
  collectGem: (points: number) => void;
  collectLetter: (index: number) => void;
  setDistance: (d: number) => void;
  openShop: () => void;
  takeDamage: () => void;
  activateImmortality: () => void;
}

export const useStore = create<GameState>((set, get) => ({
  status: GameStatus.MENU,
  winner: null,
  ultActive: false,
  player: { hp: MAX_HP, ki: 0, pos: -3, charId: 'HAYATE' },
  enemy: { hp: MAX_HP, ki: 0, pos: 3, charId: 'KAGETORA' },

  // Runner-specific state defaults
  speed: 20,
  level: 1,
  distance: 0,
  collectedLetters: [],
  laneCount: 3,
  hasDoubleJump: true,
  isImmortalityActive: false,
  score: 0,

  setSelect: () => set({ status: GameStatus.SELECT }),
  
  selectChar: (p, id) => set(state => ({
    [p === 'PLAYER' ? 'player' : 'enemy']: { 
        ...state[p === 'PLAYER' ? 'player' : 'enemy'], 
        charId: id 
    }
  })),

  startGame: () => set({ 
    status: GameStatus.BATTLE,
    winner: null,
    player: { ...get().player, hp: MAX_HP, ki: 0, pos: -4 },
    enemy: { ...get().enemy, hp: MAX_HP, ki: 0, pos: 4 },
    // Reset runner state on game start
    speed: 20,
    level: 1,
    distance: 0,
    collectedLetters: [],
    score: 0,
    isImmortalityActive: false
  }),

  applyDamage: (target, amount) => {
    const key = target === 'PLAYER' ? 'player' : 'enemy';
    const current = get()[key];
    const newHp = Math.max(0, current.hp - amount);
    
    set({ [key]: { ...current, hp: newHp } });

    if (newHp <= 0) {
      set({ status: GameStatus.KO, winner: target === 'PLAYER' ? 'ENEMY' : 'PLAYER' });
    }
  },

  updatePos: (target, pos) => {
    const key = target === 'PLAYER' ? 'player' : 'enemy';
    set(state => ({ [key]: { ...state[key], pos } }));
  },

  addKi: (target, amount) => {
    const key = target === 'PLAYER' ? 'player' : 'enemy';
    set(state => ({ [key]: { ...state[key], ki: Math.min(MAX_KI, state[key].ki + amount) } }));
  },

  setUltActive: (active) => set({ ultActive: active }),

  // Runner-specific actions implementation
  collectGem: (points) => set(state => ({ score: state.score + points })),
  
  collectLetter: (index) => set(state => {
    if (state.collectedLetters.includes(index)) return state;
    const newLetters = [...state.collectedLetters, index];
    if (newLetters.length === 6) {
        return {
            collectedLetters: [],
            level: state.level + 1,
            speed: state.speed + 2
        };
    }
    return { collectedLetters: newLetters };
  }),

  setDistance: (d) => set({ distance: d }),
  
  openShop: () => set({ status: GameStatus.SHOP }),
  
  takeDamage: () => {
    const currentStatus = get().status;
    if (currentStatus === GameStatus.BATTLE) {
        get().applyDamage('PLAYER', 10);
    } else {
        set(state => ({ speed: Math.max(15, state.speed - 3) }));
    }
  },

  activateImmortality: () => {
      if (get().isImmortalityActive) return;
      set({ isImmortalityActive: true });
      setTimeout(() => set({ isImmortalityActive: false }), 3000);
  }
}));
