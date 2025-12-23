
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export enum GameStatus {
  MENU = 'MENU',
  SELECT = 'SELECT',
  BATTLE = 'BATTLE',
  KO = 'KO',
  VICTORY = 'VICTORY',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  SHOP = 'SHOP'
}

export enum FighterState {
  IDLE = 'IDLE',
  WALK = 'WALK',
  ATTACK_LIGHT = 'ATTACK_LIGHT',
  ATTACK_HEAVY = 'ATTACK_HEAVY',
  ULTIMATE = 'ULTIMATE',
  HIT = 'HIT',
  JUMP = 'JUMP'
}

export type CharacterId = 'HAYATE' | 'KAGETORA' | 'KITSUNE' | 'ONIMARU';

export interface CharData {
  id: CharacterId;
  name: string;
  jpName: string;
  color: string;
  weapon: string;
}

export const CHARACTERS: CharData[] = [
  { id: 'HAYATE', name: 'HAYATE', jpName: '疾風', color: '#00ccff', weapon: 'DUAL_BLADE' },
  { id: 'KAGETORA', name: 'KAGETORA', jpName: '景虎', color: '#ff0055', weapon: 'ODACHI' },
  { id: 'KITSUNE', name: 'KITSUNE', jpName: '天狐', color: '#ffd700', weapon: 'SPIRIT_STAFF' },
  { id: 'ONIMARU', name: 'ONIMARU', jpName: '鬼丸', color: '#00ff66', weapon: 'KANABO' }
];

export const STAGE_WIDTH = 12;
export const MAX_HP = 100;
export const MAX_KI = 100;

export const FIGHTER_COLORS = {
  PLAYER: '#00ccff',
  ENEMY: '#ff0055',
  GOLD: '#ffd700'
};

// --- Runner Specific Types & Constants ---

export enum ObjectType {
  OBSTACLE = 'OBSTACLE',
  GEM = 'GEM',
  LETTER = 'LETTER',
  ALIEN = 'ALIEN',
  MISSILE = 'MISSILE',
  SHOP_PORTAL = 'SHOP_PORTAL'
}

export interface GameObject {
  id: string;
  type: ObjectType;
  position: [number, number, number];
  active: boolean;
  color?: string;
  value?: string;
  points?: number;
  targetIndex?: number;
  hasFired?: boolean;
}

export const LANE_WIDTH = 3;
export const SPAWN_DISTANCE = 200;
export const REMOVE_DISTANCE = 20;
export const GEMINI_COLORS = ['#4285F4', '#EA4335', '#FBBC05', '#4285F4', '#34A853', '#EA4335'];
