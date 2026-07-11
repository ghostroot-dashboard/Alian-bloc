import React from 'react';
import { UserProfile, Character } from '../types';
import { sound } from '../utils/sound';
import { User, Trophy, BarChart3, Clock, Sparkles, LogOut, Swords, Settings, ShieldAlert } from 'lucide-react';

interface ProfileScreenProps {
  profile: UserProfile;
  charactersCount: number;
  unlockedCount: number;
  totalStagesCount: number;
  onLogout: () => void;
  onResetData: () => void;
}

export default function ProfileScreen({
  profile,
  charactersCount,
  unlockedCount,
  totalStagesCount,
  onLogout,
  onResetData
}: ProfileScreenProps) {

  const winRate = profile.wins + profile.losses > 0 
    ? Math.round((profile.wins / (profile.wins + profile.losses)) * 100) 
    : 100;

  // Format play time in hh:mm:ss
  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const xpPercentage = Math.min(100, (profile.xp / profile.xpToNextLevel) * 100);

  return (
    <div className="relative min-h-[85vh] bg-slate-950 text-slate-100 rounded-3xl overflow-hidden border border-slate-850 p-6 flex flex-col justify-between">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-center border-b border-slate-850 pb-4 mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <User className="h-6 w-6 text-indigo-400" /> Perfil del Gran Cazador
          </h2>
          <p className="text-xs text-slate-400 mt-1">Inspecciona tus estadísticas globales de combate, ratios de victorias y nivel de cazador.</p>
        </div>

        {/* LOGOUT */}
        <button 
          onClick={() => {
            sound.playClick();
            onLogout();
          }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-rose-500 hover:text-rose-400 transition text-xs font-bold"
        >
          <LogOut className="h-4 w-4" /> Cerrar Sesión (Anónimo)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch flex-grow">
        
        {/* CHARACTER AVATAR & LEVEL (1 COL) */}
        <div className="bg-slate-900/40 rounded-2xl border border-slate-850 p-6 flex flex-col justify-between items-center text-center">
          <div className="w-full">
            {/* Round Avatar ring */}
            <div className="relative h-28 w-28 rounded-full border-4 border-indigo-500/40 p-1 mx-auto mb-4 bg-slate-950 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
              <div className="h-full w-full rounded-full bg-slate-900 overflow-hidden flex items-center justify-center border border-indigo-400">
                <User className="h-14 w-14 text-indigo-400" />
              </div>
              <span className="absolute bottom-0 right-0 bg-indigo-600 border border-indigo-400 text-white font-mono text-xs font-bold h-7 w-7 rounded-full flex items-center justify-center shadow-lg">
                {profile.level}
              </span>
            </div>

            <h3 className="font-extrabold text-lg text-slate-200 truncate">{profile.displayName || 'Gran Cazador'}</h3>
            <p className="text-xs text-slate-500 font-mono mt-1 uppercase tracking-wider">Cazador Rango {profile.level}</p>

            {/* XP PROGRESS BAR */}
            <div className="mt-6 space-y-2 text-left bg-slate-950/80 p-4 border border-slate-850 rounded-xl">
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Rango XP Experiencia</span>
                <span>{profile.xp}/{profile.xpToNextLevel}</span>
              </div>
              <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-550 transition-all duration-500" style={{ width: `${xpPercentage}%` }} />
              </div>
              <span className="text-[9px] text-slate-500 block leading-none">Gana combates en el modo Campaña para acumular experiencia.</span>
            </div>
          </div>

          {/* QUICK CREDENTIAL INFO */}
          <div className="text-[10px] text-slate-500 font-mono break-all px-2 w-full">
            <span className="block text-slate-400 uppercase font-bold text-[8px] tracking-wider mb-0.5">UID de Cuenta</span>
            {profile.uid}
          </div>
        </div>

        {/* COMBAT STATISTICS (2 COLS) */}
        <div className="md:col-span-2 flex flex-col gap-6">
          
          <div className="grid grid-cols-2 gap-4">
            {/* Wins Card */}
            <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-850 flex items-center gap-4">
              <div className="p-3 bg-emerald-950/40 border border-emerald-900/20 rounded-xl shrink-0 text-emerald-400">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Victorias</span>
                <h4 className="text-2xl font-black font-mono text-emerald-400 mt-1">{profile.wins}</h4>
              </div>
            </div>

            {/* Defeats Card */}
            <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-850 flex items-center gap-4">
              <div className="p-3 bg-rose-950/40 border border-rose-900/20 rounded-xl shrink-0 text-rose-400">
                <Swords className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Derrotas</span>
                <h4 className="text-2xl font-black font-mono text-rose-400 mt-1">{profile.losses}</h4>
              </div>
            </div>

            {/* Win rate Card */}
            <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-850 flex items-center gap-4">
              <div className="p-3 bg-indigo-950/40 border border-indigo-900/20 rounded-xl shrink-0 text-indigo-400">
                <BarChart3 className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Ratio Victoria</span>
                <h4 className="text-2xl font-black font-mono text-indigo-400 mt-1">{winRate}%</h4>
              </div>
            </div>

            {/* Playtime Card */}
            <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-850 flex items-center gap-4">
              <div className="p-3 bg-cyan-950/40 border border-cyan-900/20 rounded-xl shrink-0 text-cyan-400">
                <Clock className="h-6 w-6 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Tiempo de Juego</span>
                <h4 className="text-2xl font-black font-mono text-cyan-400 mt-1">{formatTime(profile.playTime)}</h4>
              </div>
            </div>
          </div>

          {/* Collection completion indicators */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-850 space-y-4">
            <h4 className="font-bold text-sm text-slate-200">Progreso de la Colección</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Héroes Originales</span>
                  <span className="text-indigo-400 font-bold">{unlockedCount} / {charactersCount}</span>
                </div>
                <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500" style={{ width: `${(unlockedCount / charactersCount) * 100}%` }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Fases de Campaña</span>
                  <span className="text-cyan-400 font-bold">{profile.maxStageReached} / {totalStagesCount}</span>
                </div>
                <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-500" style={{ width: `${(profile.maxStageReached / totalStagesCount) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Developer diagnostics section */}
          <div className="bg-rose-950/10 border border-rose-900/30 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4 mt-auto">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-rose-950/60 border border-rose-900/50 rounded-xl text-rose-400">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <h5 className="font-bold text-xs text-rose-300">Restablecer datos de juego</h5>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">Esto recargará el conjunto inicial predeterminado de 16 personajes y reiniciará tu monedero de oro y cristales.</p>
              </div>
            </div>

            <button 
              onClick={() => {
                if (confirm('⚠️ ¿Estás seguro de que quieres restablecer tu cuenta a los valores iniciales predeterminados? Perderás todo el progreso de cartas mejoradas.')) {
                  sound.playUltimate();
                  onResetData();
                }
              }}
              className="bg-rose-950 border border-rose-900 hover:border-rose-500 hover:bg-rose-900 text-rose-300 px-4 py-2 rounded-xl text-xs font-bold transition shrink-0"
            >
              Resetear Cuenta
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
