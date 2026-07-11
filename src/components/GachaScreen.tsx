import React, { useState } from 'react';
import { Character, RarityType, GachaHistory } from '../types';
import { sound } from '../utils/sound';
import CardFrame, { getRarityStyles } from './CardFrame';
import { Sparkles, Trophy, History, Shield, Flame, Compass, RefreshCw, Zap, Star } from 'lucide-react';

interface GachaScreenProps {
  scrolls: number;
  crystals: number;
  allCharacters: Character[];
  unlockedCharacterIds: string[];
  history: GachaHistory[];
  onSummon: (summoned: Character[], scrollsSpent: number, crystalsSpent: number) => void;
}

export default function GachaScreen({ 
  scrolls, 
  crystals, 
  allCharacters, 
  unlockedCharacterIds, 
  history, 
  onSummon 
}: GachaScreenProps) {
  
  const [isSummoning, setIsSummoning] = useState<boolean>(false);
  const [summonResults, setSummonResults] = useState<Character[]>([]);
  const [revealIndex, setRevealIndex] = useState<number>(-1);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  // Gacha probability handler
  const pullCharacter = (): Character => {
    const roll = Math.random() * 100;
    let targetRarity: RarityType = 'COMMON';

    if (roll < 4) targetRarity = 'LEGENDARY';      // 4%
    else if (roll < 16) targetRarity = 'EPIC';      // 12%
    else if (roll < 50) targetRarity = 'RARE';      // 34%
    else if (roll < 80) targetRarity = 'UNCOMMON';  // 30%
    else targetRarity = 'COMMON';                   // 20%

    // Filter characters of this rarity
    let pool = allCharacters.filter(c => c.rarity === targetRarity);
    
    // Fallback if no matching rarity pool (e.g. customized)
    if (pool.length === 0) {
      pool = allCharacters;
    }

    // Pick random
    const selectedTemplate = pool[Math.floor(Math.random() * pool.length)];
    
    // Return clone with level 1
    return {
      ...selectedTemplate,
      id: `${selectedTemplate.id}_pull_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      level: 1,
      xp: 0,
      evolution: 0,
      isFavorite: false,
    };
  };

  const handleSummon = (count: number) => {
    // Check cost requirements
    const costScrolls = Math.min(count, scrolls);
    const scrollDeficit = count - costScrolls;
    const crystalCost = scrollDeficit * 150;

    if (crystals < crystalCost) {
      sound.playClick();
      alert('⚠️ No tienes suficientes Pergaminos ni Cristales para invocar.');
      return;
    }

    // Trigger summon epic sounds
    sound.playSummon();
    setIsSummoning(true);
    setRevealIndex(0);

    const pulled: Character[] = [];
    for (let i = 0; i < count; i++) {
      pulled.push(pullCharacter());
    }

    setSummonResults(pulled);
    onSummon(pulled, costScrolls, crystalCost);
  };

  const handleNextReveal = () => {
    sound.playClick();
    if (revealIndex < summonResults.length - 1) {
      setRevealIndex(prev => prev + 1);
    } else {
      // Completed reveal
      setRevealIndex(-1);
      setIsSummoning(false);
    }
  };

  const handleRevealAll = () => {
    sound.playHeal();
    setRevealIndex(-1);
    setIsSummoning(false);
  };

  const activeRevealChar = revealIndex >= 0 ? summonResults[revealIndex] : null;

  return (
    <div className="relative min-h-[85vh] bg-slate-950 text-slate-100 rounded-3xl overflow-hidden border border-slate-850 p-6 flex flex-col justify-between">
      
      {/* BACKGROUND EFFECTS */}
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15)_0%,transparent_100%)] animate-pulse" />

      {/* TOP HEADER */}
      <div className="relative z-10 flex flex-col sm:flex-row justify-between items-center border-b border-slate-850 pb-4 gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <Compass className="h-6 w-6 text-indigo-400 animate-spin-slow" /> Portal de Invocación Astral
          </h2>
          <p className="text-xs text-slate-400 mt-1">Invoca héroes originales de alta rareza para complementar tu escuadrón.</p>
        </div>

        {/* CURRENCIES BAR */}
        <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-mono">PERGAMINOS</span>
            <span className="font-mono text-sm font-black text-amber-400">{scrolls} 📜</span>
          </div>
          <div className="h-5 w-px bg-slate-800" />
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-mono">CRISTALES</span>
            <span className="font-mono text-sm font-black text-cyan-400">{crystals} 💎</span>
          </div>
        </div>
      </div>

      {/* PORTAL INTERACTIVE CORE */}
      {!isSummoning && summonResults.length === 0 && !showHistory && (
        <div className="relative z-10 flex-grow flex flex-col justify-center items-center py-12 text-center">
          {/* Glowing summoning circle graphic with CSS */}
          <div className="relative h-60 w-60 rounded-full border-4 border-dashed border-indigo-500/40 flex items-center justify-center mb-8 animate-spin-slow shadow-[0_0_50px_rgba(99,102,241,0.2)]">
            <div className="absolute inset-6 rounded-full border-2 border-double border-cyan-500/30 flex items-center justify-center animate-pulse">
              <div className="absolute inset-8 rounded-full bg-indigo-950/40 border border-indigo-400/20 flex items-center justify-center">
                <Sparkles className="h-12 w-12 text-indigo-400 animate-bounce" />
              </div>
            </div>
          </div>

          <h3 className="text-xl font-bold mb-2 text-slate-200">Reclama el Poder del Vacío</h3>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-8">
            Cada invocación cuesta <span className="text-amber-400">1 Pergamino</span> o <span className="text-cyan-400">150 Cristales</span>. Héroes legendarios garantizan aumento de poder destructivo inmediato.
          </p>

          {/* Probability Cheat Sheet */}
          <div className="flex flex-wrap gap-2 justify-center mb-8 bg-slate-900/60 p-3 rounded-xl border border-slate-850 text-[10px]">
            <span className="text-slate-400">Probabilidades:</span>
            <span className="text-amber-400 font-bold">LEGENDARY 4%</span> • 
            <span className="text-fuchsia-400 font-bold">EPIC 12%</span> • 
            <span className="text-blue-400 font-bold">RARE 34%</span> • 
            <span className="text-emerald-400 font-bold">UNCOMMON 30%</span> • 
            <span className="text-slate-400 font-bold">COMMON 20%</span>
          </div>

          {/* Summon Actions */}
          <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md justify-center">
            <button 
              onClick={() => handleSummon(1)}
              className="flex-1 py-4 px-6 rounded-2xl bg-slate-900 border border-slate-750 hover:border-slate-500 text-slate-100 font-bold shadow-lg hover:shadow-indigo-500/5 transition flex items-center justify-center gap-2 group"
            >
              Invocar x1 <span className="font-mono text-xs text-amber-400">(1 Scroll / 150 💎)</span>
            </button>
            <button 
              onClick={() => handleSummon(10)}
              className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-850 hover:from-indigo-500 hover:to-indigo-750 text-white font-black shadow-xl hover:shadow-indigo-500/20 hover:scale-[1.01] transition flex items-center justify-center gap-2 group"
            >
              Invocar x10 <span className="font-mono text-xs text-amber-200">(10 Scrolls / 1500 💎)</span>
            </button>
          </div>
        </div>
      )}

      {/* SUMMON REVEALING SCREEN (ANIMATED POPUP SEQUENCE) */}
      {isSummoning && activeRevealChar && (
        <div className="relative z-40 flex-grow flex flex-col justify-center items-center py-6">
          <div className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-4 font-mono animate-pulse">
            Invocación {revealIndex + 1} de {summonResults.length}
          </div>

          <div className="w-72 md:w-80 animate-fade-in relative">
            {/* Glowing background burst based on rarity */}
            <div className={`absolute -inset-4 rounded-3xl opacity-30 blur-3xl ${
              activeRevealChar.rarity === 'LEGENDARY' ? 'bg-amber-500 shadow-amber-500' :
              activeRevealChar.rarity === 'EPIC' ? 'bg-purple-600 shadow-purple-600' :
              activeRevealChar.rarity === 'RARE' ? 'bg-blue-600 shadow-blue-600' : 'bg-slate-600'
            }`} />
            
            <CardFrame character={activeRevealChar} isDetailed={true} />
          </div>

          {/* Sparkle text */}
          <p className="text-center italic text-xs text-indigo-300 max-w-sm mt-4 leading-relaxed px-4">
            "{activeRevealChar.voiceLine || 'He respondido a tu llamada, Cazador.'}"
          </p>

          {/* Reveal Controls */}
          <div className="flex gap-4 mt-8 w-full max-w-xs">
            <button 
              onClick={handleRevealAll}
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-600 text-xs font-semibold text-slate-300 transition"
            >
              Revelar Todo
            </button>
            <button 
              onClick={handleNextReveal}
              className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg transition flex items-center justify-center gap-1"
            >
              Siguiente <Sparkles className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      {/* ALL SUMMON RESULTS SUMMARY VIEW */}
      {!isSummoning && summonResults.length > 0 && (
        <div className="relative z-10 flex-grow flex flex-col justify-center py-6">
          <div className="text-center mb-6">
            <h3 className="text-xl font-bold text-slate-100 flex items-center justify-center gap-2">
              <Trophy className="h-5 w-5 text-amber-400 animate-bounce" /> Resultados de Invocación
            </h3>
            <p className="text-xs text-slate-400">Tus nuevos reclutas originales han sido añadidos a tu colección de Inventario.</p>
          </div>

          {/* Cards grid scroll */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 max-h-[50vh] overflow-y-auto p-2 mb-6">
            {summonResults.map((char, index) => (
              <div key={index} className="scale-95 hover:scale-100 transition-transform duration-300">
                <CardFrame character={char} />
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <button 
              onClick={() => {
                sound.playClick();
                setSummonResults([]);
              }}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-xl shadow-lg transition"
            >
              Aceptar Colección
            </button>
          </div>
        </div>
      )}

      {/* HISTORY SHEET TAB VIEW */}
      {showHistory && (
        <div className="relative z-10 flex-grow flex flex-col justify-between py-6">
          <div>
            <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
              <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                <History className="h-4.5 w-4.5 text-indigo-400" /> Historial de Invocaciones Astrales
              </h3>
              <button 
                onClick={() => {
                  sound.playClick();
                  setShowHistory(false);
                }}
                className="text-xs text-slate-400 hover:text-white"
              >
                Cerrar Historial
              </button>
            </div>

            {history.length === 0 ? (
              <p className="text-sm text-slate-500 italic text-center py-12">No has realizado ninguna invocación todavía.</p>
            ) : (
              <div className="max-h-[45vh] overflow-y-auto divide-y divide-slate-900 pr-1">
                {history.slice().reverse().map((h, idx) => (
                  <div key={h.id || idx} className="py-3 flex items-center justify-between hover:bg-slate-900/40 px-2 rounded transition">
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(h.timestamp).toLocaleDateString()}
                      </span>
                      <span className="font-bold text-sm text-slate-200">
                        {h.characterName}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {h.isNew && (
                        <span className="bg-emerald-950 text-emerald-400 text-[8px] font-bold px-1.5 py-0.5 rounded border border-emerald-500/20">
                          NUEVO
                        </span>
                      )}
                      <span className={`text-[10px] font-bold ${
                        h.rarity === 'LEGENDARY' ? 'text-amber-400' :
                        h.rarity === 'EPIC' ? 'text-fuchsia-400' :
                        h.rarity === 'RARE' ? 'text-blue-400' : 'text-slate-400'
                      }`}>
                        {h.rarity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 flex justify-center">
            <button 
              onClick={() => {
                sound.playClick();
                setShowHistory(false);
              }}
              className="bg-slate-900 hover:bg-slate-850 text-slate-300 font-medium py-2 px-6 rounded-xl border border-slate-800 transition text-xs"
            >
              Volver al Portal
            </button>
          </div>
        </div>
      )}

      {/* FOOTER ACTIONS */}
      {!isSummoning && summonResults.length === 0 && (
        <div className="relative z-10 border-t border-slate-900 pt-4 flex justify-between items-center text-xs text-slate-500">
          <span>Colección Actual: {unlockedCharacterIds.length} héroes desbloqueados</span>
          <button 
            onClick={() => {
              sound.playClick();
              setShowHistory(!showHistory);
            }}
            className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1.5"
          >
            <History className="h-3.5 w-3.5" /> Ver Historial
          </button>
        </div>
      )}

    </div>
  );
}
