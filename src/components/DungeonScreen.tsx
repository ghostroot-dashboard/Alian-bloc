import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Castle, Trophy, Swords, Zap, HelpCircle, Lock, RefreshCw, Sparkles, ShieldAlert, Coins, Gem } from 'lucide-react';
import { Character, UserProfile, Enemy } from '../types';
import { sound } from '../utils/sound';

interface DungeonScreenProps {
  profile: UserProfile;
  allCharacters: Character[];
  onStartDungeon: (enemies: Enemy[], dungeonName: string, rewards: { gold: number; crystals: number; xp: number }) => void;
}

interface Dungeon {
  id: string;
  name: string;
  bossName: string;
  element: 'FIRE' | 'WATER' | 'EARTH' | 'DARK';
  recommendedPower: number;
  level: number;
  rewards: { gold: number; crystals: number; xp: number };
  description: string;
  bossImageUrl: string;
  isUnlocked: boolean;
}

export default function DungeonScreen({ profile, allCharacters, onStartDungeon }: DungeonScreenProps) {
  // We can unlock dungeons based on the player's campaign maxStageReached
  const dungeons: Dungeon[] = [
    {
      id: 'dg_earth_titan',
      name: 'Templo del Titán Terrestre',
      bossName: 'Goliath el Destructor de Montañas',
      element: 'EARTH',
      recommendedPower: 1500,
      level: 15,
      rewards: { gold: 1200, crystals: 150, xp: 60 },
      description: 'Adéntrate en las raíces del mundo, donde un titán de roca inamovible custodia tesoros ancestrales.',
      bossImageUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=400&auto=format&fit=crop&q=80',
      isUnlocked: true
    },
    {
      id: 'dg_water_kraken',
      name: 'Abismo del Guardián Glacial',
      bossName: 'Leviathan, la Pesadilla Abisal',
      element: 'WATER',
      recommendedPower: 3500,
      level: 25,
      rewards: { gold: 2500, crystals: 300, xp: 120 },
      description: 'Fosas heladas donde los dragones marinos congelan a los intrusos que buscan el cristal eterno.',
      bossImageUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=400&auto=format&fit=crop&q=80',
      isUnlocked: profile.maxStageReached >= 3
    },
    {
      id: 'dg_fire_dragon',
      name: 'Caverna del Dragón Ígneo',
      bossName: 'Ignisrex, el Azote Celestial',
      element: 'FIRE',
      recommendedPower: 6000,
      level: 40,
      rewards: { gold: 5000, crystals: 600, xp: 250 },
      description: 'El núcleo de lava pura de la cordillera prohibida. ¡Ignisrex reducirá a cenizas a los débiles!',
      bossImageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80',
      isUnlocked: profile.maxStageReached >= 5
    },
    {
      id: 'dg_dark_emperor',
      name: 'Nexo de las Sombras Eternas',
      bossName: 'Emperador Golgoth Desatado',
      element: 'DARK',
      recommendedPower: 10000,
      level: 60,
      rewards: { gold: 12000, crystals: 1200, xp: 600 },
      description: 'El trono corrupto del mismísimo emperador Golgoth. Solo los invocadores divinos pueden salir con vida.',
      bossImageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=400&auto=format&fit=crop&q=80',
      isUnlocked: profile.maxStageReached >= 8
    }
  ];

  const handleChallengeDungeon = (dg: Dungeon) => {
    sound.playClick();
    
    // Construct the Boss Enemy profile with extreme stats & skills
    const bossEnemy: Enemy = {
      id: `${dg.id}_boss`,
      name: dg.bossName,
      element: dg.element,
      level: dg.level,
      hp: dg.level * 350 + 2000,
      maxHp: dg.level * 350 + 2000,
      atk: dg.level * 18 + 150,
      def: dg.level * 12 + 100,
      spd: dg.level * 2 + 105,
      isBoss: true,
      imageUrl: dg.bossImageUrl,
      skills: [
        {
          id: 'dg_boss_skill1',
          name: 'Ira del Guardián',
          description: 'Ataque pesado que ignora defensas',
          damageMultiplier: 1.4,
          energyCost: 20,
          effect: dg.element === 'FIRE' ? 'BURN' : dg.element === 'WATER' ? 'FREEZE' : 'STUN',
          effectChance: 0.6,
          effectDuration: 2
        },
        {
          id: 'dg_boss_skill2',
          name: 'Devastación Terrenal',
          description: 'Inflige daño destructivo de área',
          damageMultiplier: 1.9,
          energyCost: 60,
          effect: 'POISON',
          effectChance: 0.5,
          effectDuration: 3
        }
      ]
    };

    // Construct secondary element minions as support enemies
    const supportMinions: Enemy[] = [
      {
        id: `${dg.id}_minion_1`,
        name: `Acolito de ${dg.element === 'FIRE' ? 'Lava' : dg.element === 'WATER' ? 'Hielo' : 'Roca'}`,
        element: dg.element,
        level: dg.level - 4,
        hp: dg.level * 100 + 400,
        maxHp: dg.level * 100 + 400,
        atk: dg.level * 10 + 50,
        def: dg.level * 8 + 40,
        spd: dg.level + 95,
        imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&auto=format&fit=crop&q=80',
        skills: [{ id: 'm_skill_1', name: 'Zarpazo Elemental', description: 'Golpe directo que rasga la armadura enemiga.', damageMultiplier: 1.0, energyCost: 0 }]
      },
      {
        id: `${dg.id}_minion_2`,
        name: `Sombra Elite del Calabozo`,
        element: 'DARK',
        level: dg.level - 4,
        hp: dg.level * 100 + 400,
        maxHp: dg.level * 100 + 400,
        atk: dg.level * 11 + 50,
        def: dg.level * 8 + 40,
        spd: dg.level + 98,
        imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&auto=format&fit=crop&q=80',
        skills: [{ id: 'm_skill_2', name: 'Cuchilla de Sombras', description: 'Rápido corte infundido en magia negra.', damageMultiplier: 1.1, energyCost: 0 }]
      }
    ];

    // Combine into a full waves list (boss + minions)
    const allDungeonEnemies = [bossEnemy, ...supportMinions];

    // Trigger dungeon battle
    onStartDungeon(allDungeonEnemies, dg.name, dg.rewards);
  };

  const teamPower = allCharacters
    .filter(c => profile.team.includes(c.id))
    .reduce((sum, c) => sum + (c.atk + c.def + c.hp / 10), 0);

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-1 text-slate-100">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 rounded-2xl border border-slate-800 p-6 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.06)_0%,transparent_70%)] pointer-events-none" />
        <div className="flex items-center gap-4 z-10">
          <div className="h-14 w-14 bg-gradient-to-br from-indigo-500 to-indigo-800 rounded-2xl border border-indigo-400 shadow-md flex items-center justify-center shrink-0">
            <Castle className="h-8 w-8 text-white animate-pulse" />
          </div>
          <div>
            <h2 className="text-2xl font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
              Calabozos Elementales
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Desafía a los guardianes elementales supremos. ¡Derrotar a un jefe otorga cantidades masivas de Oro, Cristales y Experiencia!
            </p>
          </div>
        </div>

        {/* Team Power display widget */}
        <div className="bg-slate-950/80 rounded-xl px-4 py-2.5 border border-slate-800 shrink-0 font-mono text-center z-10">
          <span className="text-[10px] text-slate-400 uppercase tracking-widest block">Poder de tu Escuadrón</span>
          <span className="text-sm font-extrabold text-indigo-400">⚔️ {Math.round(teamPower)} POW</span>
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {dungeons.map((dg) => {
          const isPowerEnough = teamPower >= dg.recommendedPower;
          return (
            <div 
              key={dg.id}
              className={`bg-slate-900/60 border rounded-2xl overflow-hidden shadow-lg transition flex flex-col justify-between ${
                dg.isUnlocked 
                  ? 'border-slate-800 hover:border-indigo-500/50' 
                  : 'border-slate-950/40 opacity-50'
              }`}
            >
              {/* Image banner / Boss visual */}
              <div className="h-44 relative bg-slate-950 overflow-hidden">
                <img src={dg.bossImageUrl} alt={dg.bossName} className="w-full h-full object-cover brightness-[0.7] transform hover:scale-105 transition duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-black/60 pointer-events-none" />
                
                {/* Element Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                    dg.element === 'FIRE' ? 'bg-orange-950/80 border-orange-500 text-orange-400' :
                    dg.element === 'WATER' ? 'bg-cyan-950/80 border-cyan-500 text-cyan-400' :
                    dg.element === 'EARTH' ? 'bg-amber-950/80 border-amber-600 text-amber-500' :
                    'bg-purple-950/80 border-purple-500 text-purple-400'
                  }`}>
                    {dg.element}
                  </span>
                </div>

                {/* Lock icon overlay */}
                {!dg.isUnlocked && (
                  <div className="absolute inset-0 bg-black/80 flex flex-col justify-center items-center gap-2">
                    <Lock className="h-8 w-8 text-slate-500" />
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Desbloquea en Fase {dg.id === 'dg_water_kraken' ? '3' : dg.id === 'dg_fire_dragon' ? '5' : '8'} de Campaña</span>
                  </div>
                )}

                {/* Boss name banner bottom */}
                {dg.isUnlocked && (
                  <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                    <div>
                      <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Guardián Supremo</span>
                      <h4 className="font-extrabold text-sm text-white uppercase tracking-wide truncate max-w-[240px]">{dg.bossName}</h4>
                    </div>
                    <span className="font-mono text-[10px] text-amber-400 bg-amber-950/60 border border-amber-500/20 px-2 py-0.5 rounded font-bold">
                      Lv.{dg.level}
                    </span>
                  </div>
                )}
              </div>

              {/* Description & Details */}
              {dg.isUnlocked && (
                <div className="p-5 flex-grow flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <h3 className="font-extrabold text-slate-200 text-base">{dg.name}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{dg.description}</p>
                    
                    {/* Power rating */}
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-400">Poder Recomendado:</span>
                      <span className={`font-mono font-black ${isPowerEnough ? 'text-emerald-400' : 'text-rose-400 animate-pulse'}`}>
                        ⚔️ {dg.recommendedPower} POW
                      </span>
                    </div>
                  </div>

                  {/* Rewards row */}
                  <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl">
                    <span className="text-[9px] text-slate-500 block uppercase font-mono tracking-widest mb-2">Botín Reclamable al Ganar:</span>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Coins className="h-4 w-4 text-amber-400" />
                        <span className="font-mono text-xs text-amber-400 font-bold">+{dg.rewards.gold}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Gem className="h-4 w-4 text-cyan-400" />
                        <span className="font-mono text-xs text-cyan-400 font-bold">+{dg.rewards.crystals}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Trophy className="h-4 w-4 text-indigo-400" />
                        <span className="font-mono text-xs text-indigo-400 font-bold">+{dg.rewards.xp}</span>
                      </div>
                    </div>
                  </div>

                  {/* Play Action button */}
                  <button
                    onClick={() => handleChallengeDungeon(dg)}
                    className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider shadow-md transition flex items-center justify-center gap-2 ${
                      isPowerEnough 
                        ? 'bg-indigo-650 hover:bg-indigo-500 text-white shadow-indigo-600/10' 
                        : 'bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    <Swords className="h-4 w-4" /> 
                    {isPowerEnough ? 'Ingresar al Calabozo' : 'Peligro Extremo - Desafiar'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}
