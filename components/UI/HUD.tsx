
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { useStore } from '../../store';
import { GameStatus, MAX_HP, MAX_KI, CHARACTERS, CharacterId } from '../../types';
import { RotateCcw, Swords, Users, Info } from 'lucide-react';

export const HUD: React.FC = () => {
  const { status, player, enemy, startGame, winner, setSelect, selectChar, ultActive } = useStore();

  if (status === GameStatus.MENU) {
    return (
      <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-black/90">
        <h1 className="text-9xl font-black text-white italic tracking-tighter mb-12 drop-shadow-2xl">NEO BUSHIDO</h1>
        <button onClick={setSelect} className="px-12 py-5 bg-cyan-400 text-black font-black text-3xl hover:bg-white transition-all skew-x-[-12deg]">
            BATTLE START
        </button>
      </div>
    );
  }

  if (status === GameStatus.SELECT) {
    return (
      <div className="absolute inset-0 z-[100] bg-black p-20 flex flex-col items-center justify-center font-cyber">
        <h2 className="text-5xl font-black text-white italic mb-12">SELECT YOUR WARRIOR</h2>
        <div className="grid grid-cols-2 gap-40 w-full max-w-6xl">
            {/* P1 Select */}
            <div className="flex flex-col gap-4">
                <div className="text-cyan-400 font-bold mb-4">P1 SELECTION [W/S]</div>
                {CHARACTERS.map(c => (
                    <button 
                        key={c.id}
                        onClick={() => selectChar('PLAYER', c.id)}
                        className={`p-6 text-left border-2 transition-all ${player.charId === c.id ? 'bg-cyan-500 border-white text-black translate-x-4' : 'border-cyan-500/30 text-white/50'}`}
                    >
                        <div className="text-2xl font-black">{c.name}</div>
                        <div className="text-xs opacity-70">{c.jpName} | {c.weapon}</div>
                    </button>
                ))}
            </div>
            {/* P2 Select */}
            <div className="flex flex-col gap-4 items-end">
                <div className="text-red-400 font-bold mb-4">P2 SELECTION [ARROWS]</div>
                {CHARACTERS.map(c => (
                    <button 
                        key={c.id}
                        onClick={() => selectChar('ENEMY', c.id)}
                        className={`p-6 text-right border-2 transition-all w-full ${enemy.charId === c.id ? 'bg-red-500 border-white text-black -translate-x-4' : 'border-red-500/30 text-white/50'}`}
                    >
                        <div className="text-2xl font-black">{c.name}</div>
                        <div className="text-xs opacity-70">{c.jpName} | {c.weapon}</div>
                    </button>
                ))}
            </div>
        </div>
        <button onClick={startGame} className="mt-20 px-20 py-6 bg-white text-black font-black text-4xl hover:bg-yellow-400 transition-all">
            FIGHT!
        </button>
      </div>
    );
  }

  return (
    <div className={`absolute inset-0 pointer-events-none p-10 flex flex-col justify-between transition-all duration-500 ${ultActive ? 'bg-black/40 scale-105' : ''}`}>
      {/* Top HUD (Health Bars) - 생략 없이 핵심 기능 유지 */}
      <div className="flex justify-between items-start w-full max-w-7xl mx-auto">
        {/* P1 Bar */}
        <div className="w-[40%]">
            <div className="text-cyan-400 text-xl font-black mb-1 italic">P1: {player.charId}</div>
            <div className="w-full h-8 bg-black border-2 border-white/20 skew-x-[-15deg] overflow-hidden">
                <div className="h-full bg-cyan-500 transition-all duration-300" style={{ width: `${(player.hp/MAX_HP)*100}%` }} />
            </div>
            <div className="w-full h-2 mt-2 bg-black/50 overflow-hidden">
                <div className="h-full bg-yellow-400" style={{ width: `${(player.ki/MAX_KI)*100}%` }} />
            </div>
        </div>

        <div className="text-6xl font-black text-white italic drop-shadow-xl">VS</div>

        {/* P2 Bar */}
        <div className="w-[40%] text-right flex flex-col items-end">
            <div className="text-red-400 text-xl font-black mb-1 italic">P2: {enemy.charId}</div>
            <div className="w-full h-8 bg-black border-2 border-white/20 skew-x-[15deg] overflow-hidden">
                <div className="h-full bg-red-500 transition-all duration-300 float-right" style={{ width: `${(enemy.hp/MAX_HP)*100}%` }} />
            </div>
            <div className="w-[100%] h-2 mt-2 bg-black/50 overflow-hidden">
                <div className="h-full bg-yellow-400 float-right" style={{ width: `${(enemy.ki/MAX_KI)*100}%` }} />
            </div>
        </div>
      </div>

      {ultActive && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 pointer-events-none">
              <div className="text-[12rem] font-black text-white italic animate-ping opacity-20 uppercase">ULTIMATE</div>
          </div>
      )}

      {(status === GameStatus.KO || status === GameStatus.VICTORY) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-xl pointer-events-auto">
            <div className="text-9xl font-black text-white font-cyber italic mb-4">{winner === 'PLAYER' ? 'P1 WINS' : 'P2 WINS'}</div>
            <button onClick={setSelect} className="px-12 py-4 bg-white text-black font-black text-2xl">BACK TO SELECTION</button>
        </div>
      )}
    </div>
  );
};
