import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, Swords, User, Shield, Zap, Medal, TrendingUp, RefreshCw, Star } from 'lucide-react';
import { Character, UserProfile, Enemy } from '../types';
import HeroPortrait from './HeroPortrait';
import { sound } from '../utils/sound';

interface ArenaScreenProps {
  profile: UserProfile;
  allCharacters: Character[];
  onStartPvP: (rivalTeam: Enemy[], rivalName: string, rewards: { gold: number; crystals: number; xp: number }) => void;
}

interface Rival {
  id: string;
  name: string;
  rank: string;
  points: number;
  power: number;
  avatarId: string;
  team: Character[];
}

export default function ArenaScreen({ profile, allCharacters, onStartPvP }: ArenaScreenProps) {
  const [pvpPoints, setPvpPoints] = useState<number>(() => {
    const saved = localStorage.getItem(`pvp_points_${profile.uid}`);
    return saved ? parseInt(saved, 10) : 1000;
  });
  
  const [pvpHistory, setPvpHistory] = useState<any[]>(() => {
    const saved = localStorage.getItem(`pvp_history_${profile.uid}`);
    return saved ? JSON.parse(saved) : [
      { id: 'h1', opponent: 'NovaSlayer', result: 'VICTORY', points: '+15', time: 'Hace 2 horas' },
      { id: 'h2', opponent: 'GolgothApprentice', result: 'DEFEAT', points: '-10', time: 'Hace 5 horas' },
      { id: 'h3', opponent: 'Ryu_Fire', result: 'VICTORY', points: '+18', time: 'Ayer' }
    ];
  });

  const [rivals, setRivals] = useState<Rival[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Get player team characters
  const playerTeamChars = allCharacters.filter(c => profile.team.includes(c.id));
  const playerTeamPower = playerTeamChars.reduce((sum, c) => sum + (c.atk + c.def + c.hp / 10), 0);

  // Persist points
  useEffect(() => {
    localStorage.setItem(`pvp_points_${profile.uid}`, pvpPoints.toString());
  }, [pvpPoints, profile.uid]);

  // Persist history
  useEffect(() => {
    localStorage.setItem(`pvp_history_${profile.uid}`, JSON.stringify(pvpHistory));
  }, [pvpHistory, profile.uid]);

  // Determine Rank Name and Icon based on points
  const getRankInfo = (points: number) => {
    if (points >= 2000) return { name: 'Leyenda Viviente', color: 'text-rose-400 border-rose-500 bg-rose-950/20', badge: '🏆' };
    if (points >= 1700) return { name: 'Diamante I', color: 'text-cyan-400 border-cyan-500 bg-cyan-950/20', badge: '💎' };
    if (points >= 1400) return { name: 'Platino II', color: 'text-indigo-400 border-indigo-500 bg-indigo-950/20', badge: '🌟' };
    if (points >= 1200) return { name: 'Oro III', color: 'text-amber-400 border-amber-500 bg-amber-950/20', badge: '🥇' };
    if (points >= 1000) return { name: 'Plata II', color: 'text-slate-300 border-slate-500 bg-slate-900/20', badge: '🥈' };
    return { name: 'Bronce I', color: 'text-amber-600 border-amber-800 bg-orange-950/20', badge: '🥉' };
  };

  const rankInfo = getRankInfo(pvpPoints);

  // Generate three interesting random rivals
  const generateRivals = () => {
    setIsRefreshing(true);
    sound.playClick();
    
    setTimeout(() => {
      const firstNames = ['Zeldris', 'Valkyria', 'Kaelen', 'Talon', 'Xerxes', 'Aethelgard', 'Golgoth', 'Phoenix', 'Raiden', 'Kage'];
      const suffixes = ['_PRO', 'Shadow', 'Slayer', 'Hunter', '99', '_Summoner', 'Fire', 'Nova', 'Legend'];
      
      const generated: Rival[] = Array.from({ length: 3 }).map((_, idx) => {
        const rName = `${firstNames[Math.floor(Math.random() * firstNames.length)]}${suffixes[Math.floor(Math.random() * suffixes.length)]}`;
        const rivalPoints = Math.max(800, pvpPoints - 150 + Math.floor(Math.random() * 300) + idx * 40);
        
        // Select random 3 characters from database
        const shuffled = [...allCharacters].sort(() => 0.5 - Math.random());
        const rivalTeam = shuffled.slice(0, 3);
        const rPower = Math.round(rivalTeam.reduce((sum, c) => sum + (c.atk + c.def + c.hp / 10), 0) * (0.9 + Math.random() * 0.2));
        
        return {
          id: `rival_${Date.now()}_${idx}`,
          name: rName,
          rank: getRankInfo(rivalPoints).name,
          points: rivalPoints,
          power: rPower,
          avatarId: rivalTeam[0]?.id || 'char_kaelen',
          team: rivalTeam
        };
      });
      
      setRivals(generated);
      setIsRefreshing(false);
    }, 600);
  };

  // Generate rivals on load
  useEffect(() => {
    if (allCharacters.length > 0 && rivals.length === 0) {
      // Just mock initial or delay slightly to populate
      const firstNames = ['Ryu_Dark', 'AriaSummons', 'GolgothMaster'];
      const initialRivals = firstNames.map((rName, idx) => {
        const rivalPoints = pvpPoints - 80 + idx * 60;
        const shuffled = [...allCharacters].sort(() => 0.5 - Math.random());
        const rivalTeam = shuffled.slice(0, 3);
        const rPower = Math.round(rivalTeam.reduce((sum, c) => sum + (c.atk + c.def + c.hp / 10), 0));
        
        return {
          id: `rival_init_${idx}`,
          name: rName,
          rank: getRankInfo(rivalPoints).name,
          points: rivalPoints,
          power: rPower,
          avatarId: rivalTeam[0]?.id || 'char_kaelen',
          team: rivalTeam
        };
      });
      setRivals(initialRivals);
    }
  }, [allCharacters]);

  const handleChallenge = (rival: Rival) => {
    sound.playClick();
    
    // Map rival characters to Enemy type for the Combat screen
    const enemyTeam: Enemy[] = rival.team.map((char, index) => ({
      id: `arena_rival_${char.id}_${index}`,
      name: `${char.name.split(',')[0]} (Rival)`,
      element: char.element,
      level: char.level,
      hp: Math.round(char.hp * 1.15), // slightly buffed for fun PvP
      maxHp: Math.round(char.hp * 1.15),
      atk: char.atk,
      def: char.def,
      spd: char.spd,
      imageUrl: char.imageUrl,
      skills: char.skills
    }));

    // Trigger PvP Combat in main app
    onStartPvP(
      enemyTeam, 
      rival.name,
      { gold: 400, crystals: 60, xp: 25 } // Rewards on victory
    );
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-1 text-slate-100">
      
      {/* Banner / Title */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-rose-950 rounded-2xl border border-slate-800 p-6 shadow-xl flex flex-col md:flex-row justify-between items-center gap-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.06)_0%,transparent_80%)] pointer-events-none" />
        
        <div className="flex items-center gap-4 z-10">
          <div className="h-14 w-14 bg-gradient-to-br from-amber-400 to-rose-600 rounded-2xl flex items-center justify-center border border-amber-300 shadow-lg shrink-0">
            <Trophy className="h-8 w-8 text-white animate-bounce" />
          </div>
          <div>
            <h2 className="text-2xl font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
              Arena de Leyendas PvP
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Enfréntate a las defensas de otros invocadores. ¡Sube tu Rango de Combate y gana Cristales semanales!
            </p>
          </div>
        </div>

        <button 
          onClick={generateRivals}
          disabled={isRefreshing}
          className="bg-slate-900 border border-slate-700 hover:border-indigo-500 text-slate-200 text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-2 transition active:scale-95 shrink-0 z-10 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Buscar Nuevos Rivales
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Player Stats and Defense Team */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Profile Card */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 text-5xl opacity-10 font-black">{rankInfo.badge}</div>
            
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <User className="h-4 w-4 text-indigo-400" /> Tu Estado de Combate
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Rango de Arena</span>
                <span className={`text-sm font-black uppercase tracking-wider px-2 py-0.5 rounded border ${rankInfo.color}`}>
                  {rankInfo.badge} {rankInfo.name}
                </span>
              </div>
              
              <div className="flex justify-between items-center border-t border-slate-800/60 pt-3">
                <span className="text-xs text-slate-400">Puntos de Honor</span>
                <span className="font-mono text-base font-extrabold text-amber-400">{pvpPoints} PTS</span>
              </div>

              <div className="flex justify-between items-center border-t border-slate-800/60 pt-3">
                <span className="text-xs text-slate-400">Victorias / Derrotas</span>
                <span className="font-mono text-xs font-bold text-slate-200">
                  <span className="text-emerald-400 font-bold">{profile.wins}W</span> / <span className="text-rose-400 font-bold">{profile.losses}L</span>
                </span>
              </div>

              <div className="flex justify-between items-center border-t border-slate-800/60 pt-3">
                <span className="text-xs text-slate-400">Poder de Escuadrón</span>
                <span className="font-mono text-xs font-black text-indigo-300">⚔️ {Math.round(playerTeamPower)} POW</span>
              </div>
            </div>
          </div>

          {/* Defense Team Display */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Shield className="h-4 w-4 text-indigo-400" /> Escuadrón Defensivo
            </h3>
            
            <div className="grid grid-cols-3 gap-2">
              {playerTeamChars.map(char => (
                <div key={char.id} className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-1.5 flex flex-col items-center">
                  <div className="h-12 w-12 rounded-lg overflow-hidden border border-slate-800 relative bg-slate-900">
                    <HeroPortrait character={char} className="scale-110" />
                  </div>
                  <span className="text-[9px] font-black text-slate-200 truncate w-full text-center mt-1 uppercase">{char.name.split(',')[0]}</span>
                  <span className="text-[8px] font-mono text-amber-500 mt-0.5">Lv.{char.level}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Honor Log */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg h-56 overflow-y-auto">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2 sticky top-0 bg-slate-900/90 py-1">
              <Medal className="h-4 w-4 text-indigo-400" /> Registro de Historial
            </h3>
            <div className="space-y-2.5">
              {pvpHistory.map((h, i) => (
                <div key={h.id || i} className="flex justify-between items-center text-xs py-2 border-b border-slate-800/50 last:border-0">
                  <div>
                    <span className="font-semibold text-slate-200">{h.opponent}</span>
                    <span className="text-[9px] text-slate-500 block">{h.time}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`font-black uppercase text-[10px] px-1.5 py-0.2 rounded border ${
                      h.result === 'VICTORY' ? 'bg-emerald-950/60 border-emerald-500/20 text-emerald-400' : 'bg-rose-950/60 border-rose-500/20 text-rose-400'
                    }`}>
                      {h.result === 'VICTORY' ? 'Win' : 'Loss'}
                    </span>
                    <span className={`font-mono font-bold ${h.result === 'VICTORY' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {h.points}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Matchmaking Rivals List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-base font-black text-slate-300 uppercase tracking-wider flex items-center gap-2 px-1">
            <Swords className="h-5 w-5 text-rose-500" /> Adversarios Disponibles
          </h3>

          <div className="space-y-4">
            {rivals.map((rival) => (
              <motion.div 
                key={rival.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition duration-300"
              >
                {/* Rival Bio */}
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className="h-14 w-14 rounded-2xl bg-slate-950 border border-indigo-500/30 overflow-hidden relative shrink-0">
                    {rival.team[0] ? (
                      <HeroPortrait character={rival.team[0]} className="scale-120" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-xl">👤</div>
                    )}
                  </div>
                  
                  <div>
                    <h4 className="font-black text-slate-200 flex items-center gap-2">
                      {rival.name}
                      <span className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700 font-mono">
                        {rival.points} PTS
                      </span>
                    </h4>
                    <p className="text-xs text-indigo-400 mt-1 uppercase font-bold tracking-wider">
                      Rango: {rival.rank}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 font-mono text-[10px] text-slate-400">
                      <span>Poder: <strong className="text-rose-400 font-extrabold">⚔️ {rival.power}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Rival Team miniatures */}
                <div className="flex items-center gap-2 bg-slate-950/40 border border-slate-800/50 p-2 rounded-xl">
                  {rival.team.map((char, index) => (
                    <div key={index} className="h-10 w-10 rounded-lg overflow-hidden border border-slate-800 relative bg-slate-900" title={char.name}>
                      <HeroPortrait character={char} className="scale-110" />
                    </div>
                  ))}
                </div>

                {/* Challenge button */}
                <button 
                  onClick={() => handleChallenge(rival)}
                  className="bg-gradient-to-r from-indigo-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white font-extrabold py-2.5 px-6 rounded-xl text-xs shadow-lg transition active:scale-95 flex items-center justify-center gap-1.5 md:self-center"
                >
                  <Swords className="h-4 w-4" /> Desafiar
                </button>

              </motion.div>
            ))}
          </div>

          {/* Leaderboard summary card */}
          <div className="bg-gradient-to-r from-slate-950 to-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Medal className="h-4 w-4 text-amber-400 shrink-0" />
              <span>Próxima recompensa de temporada en <strong>3 días</strong>. Rango actual estimado: <strong className="text-slate-200 font-bold">Top 15%</strong></span>
            </div>
            <span className="text-indigo-400 font-extrabold hover:underline cursor-pointer flex items-center gap-0.5">Ver Tabla completo <TrendingUp className="h-3 w-3" /></span>
          </div>

        </div>

      </div>

    </div>
  );
}
