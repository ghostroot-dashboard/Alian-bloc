import React, { useState } from 'react';
import { Mission } from '../types';
import { sound } from '../utils/sound';
import { ShieldCheck, Trophy, Sparkles, CheckCircle2, Circle } from 'lucide-react';

interface MissionsScreenProps {
  missions: Mission[];
  onClaimReward: (missionId: string, rewardGold: number, rewardCrystals: number) => void;
}

export default function MissionsScreen({ missions, onClaimReward }: MissionsScreenProps) {
  const [activeTab, setActiveTab] = useState<'DAILY' | 'WEEKLY' | 'ACHIEVEMENT'>('DAILY');

  const filteredMissions = missions.filter(m => m.type === activeTab);

  const handleClaim = (mission: Mission) => {
    sound.playHeal();
    onClaimReward(mission.id, mission.rewardGold, mission.rewardCrystals);
  };

  return (
    <div className="relative min-h-[85vh] bg-slate-950 text-slate-100 rounded-3xl overflow-hidden border border-slate-850 p-6 flex flex-col justify-between">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-center border-b border-slate-850 pb-4 mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-indigo-400" /> Registro de Misiones y Logros
          </h2>
          <p className="text-xs text-slate-400 mt-1">Completa desafíos de combate e invocaciones para asegurar un flujo constante de recursos valiosos.</p>
        </div>

        {/* TAB BUTTONS */}
        <div className="bg-slate-900 p-1 rounded-xl border border-slate-800 flex gap-1">
          {(['DAILY', 'WEEKLY', 'ACHIEVEMENT'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                sound.playClick();
                setActiveTab(tab);
              }}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-bold tracking-wider uppercase transition-all ${
                activeTab === tab 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab === 'DAILY' ? 'Diarias' : tab === 'WEEKLY' ? 'Semanales' : 'Logros'}
            </button>
          ))}
        </div>
      </div>

      {/* MISSIONS GRID */}
      <div className="space-y-4 flex-grow max-h-[55vh] overflow-y-auto pr-1">
        {filteredMissions.length === 0 ? (
          <p className="text-sm text-slate-505 italic text-center py-12">No hay misiones disponibles de este tipo.</p>
        ) : (
          filteredMissions.map((m) => {
            const progressPct = Math.min(100, (m.currentCount / m.targetCount) * 100);
            const isFinished = m.currentCount >= m.targetCount;
            
            return (
              <div 
                key={m.id}
                className={`p-5 rounded-2xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition duration-300 ${
                  m.isClaimed 
                    ? 'bg-slate-950/40 border-slate-950 opacity-50' 
                    : isFinished 
                    ? 'bg-indigo-950/10 border-indigo-900/40 hover:border-indigo-800' 
                    : 'bg-slate-900/60 border-slate-850 hover:border-slate-800'
                }`}
              >
                {/* Details */}
                <div className="flex-grow space-y-2 w-full">
                  <div className="flex items-center gap-2">
                    {m.isClaimed ? (
                      <CheckCircle2 className="h-4 w-4 text-slate-500 shrink-0" />
                    ) : isFinished ? (
                      <Trophy className="h-4 w-4 text-indigo-400 animate-bounce shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-650 shrink-0" />
                    )}

                    <h4 className={`font-bold text-sm leading-none ${m.isClaimed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                      {m.title}
                    </h4>
                  </div>

                  <p className="text-xs text-slate-400 leading-normal">{m.description}</p>

                  {/* Progress Bar slider */}
                  <div className="flex items-center gap-3 w-full max-w-md">
                    <div className="h-2 bg-slate-950 rounded-full flex-grow overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${
                          isFinished ? 'bg-indigo-550' : 'bg-slate-700'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-300 shrink-0">
                      {m.currentCount}/{m.targetCount}
                    </span>
                  </div>
                </div>

                {/* Rewards and Actions */}
                <div className="flex sm:flex-col items-end gap-3 shrink-0 justify-between w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-0 border-slate-800">
                  <div className="text-right flex sm:flex-col gap-2 sm:gap-1">
                    <span className="text-[9px] text-slate-500 block uppercase font-mono leading-none">Recompensas</span>
                    <div className="flex gap-2 text-xs font-mono font-bold">
                      <span className="text-amber-400">{m.rewardGold} Gold 🪙</span>
                      <span className="text-cyan-400">{m.rewardCrystals} Cry 💎</span>
                    </div>
                  </div>

                  {m.isClaimed ? (
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest px-3 py-1.5 bg-slate-900 border border-slate-950 rounded-xl cursor-default">
                      Reclamado
                    </span>
                  ) : isFinished ? (
                    <button 
                      onClick={() => handleClaim(m)}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-1.5 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/25 transition animate-pulse"
                    >
                      Reclamar
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-slate-500 bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-xl cursor-not-allowed">
                      En Progreso
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-slate-900 pt-6 mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <span>Las misiones diarias se reinician de manera automatizada al completar victorias.</span>
        <span className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" /> ¡Maximiza tus recursos!
        </span>
      </div>

    </div>
  );
}
