import React, { useState } from 'react';
import { Character, ElementType, RarityType } from '../types';
import { sound } from '../utils/sound';
import CardFrame, { getElementColor } from './CardFrame';
import { calculateStats } from '../data/initialData';
import { 
  Users, 
  Search, 
  ArrowUpCircle, 
  Sparkles, 
  CheckCircle, 
  Star, 
  Sword, 
  Shield, 
  Heart, 
  Zap,
  Tag,
  SlidersHorizontal
} from 'lucide-react';

interface InventoryScreenProps {
  characters: Character[];
  activeTeamIds: string[];
  gold: number;
  evoStones: number;
  onUpdateTeam: (teamIds: string[]) => void;
  onUpgradeCharacter: (characterId: string, goldCost: number, newLevel: number, newXp: number) => void;
  onEvolveCharacter: (characterId: string, stonesCost: number, newEvo: number) => void;
  onFavoriteToggle: (characterId: string) => void;
  selectedCharId?: string;
  onSelectCharacter?: (id: string) => void;
}

export default function InventoryScreen({
  characters,
  activeTeamIds,
  gold,
  evoStones,
  onUpdateTeam,
  onUpgradeCharacter,
  onEvolveCharacter,
  onFavoriteToggle,
  selectedCharId: propSelectedCharId,
  onSelectCharacter
}: InventoryScreenProps) {

  const [localSelectedCharId, setLocalSelectedCharId] = useState<string>(characters[0]?.id || '');
  const selectedCharId = propSelectedCharId !== undefined ? propSelectedCharId : localSelectedCharId;

  const handleSelectCharacter = (id: string) => {
    setLocalSelectedCharId(id);
    if (onSelectCharacter) {
      onSelectCharacter(id);
    }
  };
  const [search, setSearch] = useState<string>('');
  const [selectedElement, setSelectedElement] = useState<ElementType | 'ALL'>('ALL');
  const [selectedRarity, setSelectedRarity] = useState<RarityType | 'ALL'>('ALL');

  // Filter & Sort characters
  const filteredChars = characters.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchesElem = selectedElement === 'ALL' || c.element === selectedElement;
    const matchesRarity = selectedRarity === 'ALL' || c.rarity === selectedRarity;
    return matchesSearch && matchesElem && matchesRarity;
  });

  const selectedChar = characters.find(c => c.id === selectedCharId);

  // Manage squad membership (toggle character into team of exactly 3)
  const handleToggleTeamMember = (charId: string) => {
    sound.playClick();
    if (activeTeamIds.includes(charId)) {
      // Remove
      if (activeTeamIds.length <= 1) {
        alert('⚠️ Debes mantener al menos 1 personaje en tu equipo activo.');
        return;
      }
      onUpdateTeam(activeTeamIds.filter(id => id !== charId));
    } else {
      // Add
      if (activeTeamIds.length >= 3) {
        // Replace first
        onUpdateTeam([...activeTeamIds.slice(1), charId]);
      } else {
        onUpdateTeam([...activeTeamIds, charId]);
      }
    }
  };

  // Upgrading level: increases level by 1. Cost is Level * 100 gold
  const handleLevelUp = () => {
    if (!selectedChar) return;
    const cost = selectedChar.level * 150;
    if (gold < cost) {
      sound.playClick();
      alert('⚠️ No tienes suficiente Oro para mejorar el nivel.');
      return;
    }
    sound.playHeal();
    onUpgradeCharacter(selectedChar.id, cost, selectedChar.level + 1, 0);
  };

  // Star Evolution: increases stars up to 3. Costs 1 stone per star index
  const handleEvolve = () => {
    if (!selectedChar) return;
    if (selectedChar.evolution >= 3) {
      sound.playClick();
      alert('⚠️ El personaje ya ha alcanzado la Evolución Máxima (3 Estrellas).');
      return;
    }
    const stonesCost = selectedChar.evolution + 1;
    if (evoStones < stonesCost) {
      sound.playClick();
      alert(`⚠️ No tienes suficientes Piedras de Evolución (Necesitas ${stonesCost}).`);
      return;
    }
    sound.playUltimate();
    onEvolveCharacter(selectedChar.id, stonesCost, selectedChar.evolution + 1);
  };

  return (
    <div className="relative min-h-[85vh] bg-slate-950 text-slate-100 rounded-3xl overflow-hidden border border-slate-850 p-6 flex flex-col justify-between">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-850 pb-4 mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <Users className="h-6 w-6 text-indigo-400" /> Colección de Cazadores Sombra
          </h2>
          <p className="text-xs text-slate-400 mt-1">Mejora tus cartas, evoluciona su rango estrella y forma tu escuadrón ideal de 3 combatientes.</p>
        </div>

        {/* CURRENCY BAR */}
        <div className="flex gap-4 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs shrink-0 font-mono">
          <div>
            <span className="text-slate-400 mr-1.5">ORO:</span>
            <span className="text-amber-400 font-bold">{gold} 🪙</span>
          </div>
          <div className="h-4 w-px bg-slate-800" />
          <div>
            <span className="text-slate-400 mr-1.5">PIEDRAS EVO:</span>
            <span className="text-emerald-400 font-bold">{evoStones} 💎</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch flex-grow">
        
        {/* LEFT & MID PANELS (CHARACTERS GRID & FILTERS) - 2 COLS */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          
          {/* SEARCH & FILTER CONTROLS */}
          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-850 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Buscar cazador por nombre..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs font-medium text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            {/* ELEMENT SELECTOR */}
            <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0">
              <select 
                value={selectedElement}
                onChange={(e) => setSelectedElement(e.target.value as any)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="ALL">Todos los Elementos</option>
                <option value="FIRE">🔥 Fuego</option>
                <option value="WATER">💧 Agua</option>
                <option value="EARTH">⛰️ Tierra</option>
                <option value="WIND">💨 Viento</option>
                <option value="LIGHT">☀️ Luz</option>
                <option value="DARK">🌑 Oscuridad</option>
              </select>

              <select 
                value={selectedRarity}
                onChange={(e) => setSelectedRarity(e.target.value as any)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="ALL">Todas las Rarezas</option>
                <option value="COMMON">COMMON</option>
                <option value="UNCOMMON">UNCOMMON</option>
                <option value="RARE">RARE</option>
                <option value="EPIC">EPIC</option>
                <option value="LEGENDARY">LEGENDARY</option>
              </select>
            </div>
          </div>

          {/* SQUAD BUILDER STATUS */}
          <div className="bg-indigo-950/20 border border-indigo-900/60 p-3 rounded-xl flex items-center justify-between text-xs">
            <span className="text-indigo-300 font-semibold flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" /> Equipo de Batalla Activo (3 héroes)
            </span>
            <div className="flex gap-2">
              {activeTeamIds.map((id, index) => {
                const char = characters.find(c => c.id === id);
                return (
                  <span 
                    key={index} 
                    className="bg-slate-900 border border-slate-800 rounded px-2 py-0.5 font-bold font-mono text-indigo-400"
                  >
                    {char ? char.name.split(',')[0] : 'Vacío'}
                  </span>
                );
              })}
            </div>
          </div>

          {/* GRID OF OWNED CARDS */}
          {filteredChars.length === 0 ? (
            <div className="flex-grow flex flex-col justify-center items-center text-center p-8 bg-slate-900/40 rounded-3xl border border-dashed border-slate-800">
              <p className="text-slate-500 text-sm italic">No se encontraron cazadores con los filtros seleccionados.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 flex-grow max-h-[50vh] overflow-y-auto pr-1">
              {filteredChars.map((char) => {
                const isActiveSquad = activeTeamIds.includes(char.id);
                return (
                  <div key={char.id} className="relative">
                    <CardFrame 
                      character={char} 
                      isSelected={char.id === selectedCharId}
                      onClick={() => handleSelectCharacter(char.id)}
                      onFavoriteToggle={() => onFavoriteToggle(char.id)}
                      isActiveSquad={isActiveSquad}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT PANEL (DETAILS, LEVEL UP, SKILLS) - 1 COL */}
        <div className="bg-slate-900/50 rounded-2xl border border-slate-850 p-6 flex flex-col justify-between">
          {selectedChar ? (
            <div className="flex flex-col justify-between h-full gap-4">
              {/* Top Summary */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Detalles de Carta</span>
                    <h3 className="text-lg font-black text-slate-100">{selectedChar.name}</h3>
                  </div>

                  <button 
                    onClick={() => handleToggleTeamMember(selectedChar.id)}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-xl border transition ${
                      activeTeamIds.includes(selectedChar.id)
                        ? 'bg-indigo-950 text-indigo-400 border-indigo-800'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500 shadow-md'
                    }`}
                  >
                    {activeTeamIds.includes(selectedChar.id) ? 'Retirar del Equipo' : 'Asignar al Equipo'}
                  </button>
                </div>

                {/* Level upgrade stats box */}
                <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 mb-4">
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-850">
                    <span className="text-slate-400">Nivel de Carta:</span>
                    <span className="font-mono font-bold text-amber-400">Lv.{selectedChar.level}</span>
                  </div>

                  <div className="space-y-2 mt-3 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 flex items-center gap-1.5"><Heart className="h-3.5 w-3.5 text-rose-500" /> HP de Vida</span>
                      <span className="font-mono font-bold text-slate-200">{selectedChar.hp}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 flex items-center gap-1.5"><Sword className="h-3.5 w-3.5 text-amber-500" /> Daño de Ataque</span>
                      <span className="font-mono font-bold text-slate-200">{selectedChar.atk}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 flex items-center gap-1.5"><Shield className="h-3.5 w-3.5 text-sky-400" /> Defensa de Armadura</span>
                      <span className="font-mono font-bold text-slate-200">{selectedChar.def}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-emerald-400" /> Velocidad de Turno</span>
                      <span className="font-mono font-bold text-slate-200">{selectedChar.spd}</span>
                    </div>
                  </div>
                </div>

                {/* Skills list */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Habilidades Básicas</span>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedChar.skills.map((s, idx) => (
                      <div key={s.id || idx} className="bg-slate-950/60 p-2 border border-slate-850 rounded-xl text-left">
                        <div className="font-bold text-[11px] truncate text-slate-350">{s.name}</div>
                        <div className="text-[9px] text-slate-500 font-mono mt-0.5">{s.damageMultiplier * 100}% ATK • {s.energyCost} E</div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-amber-950/20 p-2.5 border border-amber-900/30 rounded-xl text-left mt-2">
                    <div className="text-[9px] text-amber-500 font-bold uppercase tracking-wider mb-0.5 flex items-center gap-1">
                      <Sparkles className="h-3 w-3" /> Habilidad Ultimate
                    </div>
                    <div className="font-bold text-[12px] text-slate-100">{selectedChar.ultimate?.name}</div>
                    <p className="text-[10px] text-slate-400 leading-tight mt-1">{selectedChar.ultimate?.description}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons to Upgrade or Evolve */}
              <div className="space-y-2 border-t border-slate-800 pt-4">
                {/* Level Up Button */}
                <button 
                  onClick={handleLevelUp}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold py-2.5 px-4 rounded-xl shadow-lg transition text-xs flex items-center justify-center gap-2"
                >
                  <ArrowUpCircle className="h-4 w-4" /> Mejorar Nivel <span className="font-mono text-[10px] bg-slate-200 text-slate-700 py-0.5 px-2 rounded-md font-bold">-{selectedChar.level * 150} Oro 🪙</span>
                </button>

                {/* Evolve Button */}
                <button 
                  onClick={handleEvolve}
                  disabled={selectedChar.evolution >= 3}
                  className={`w-full font-bold py-2.5 px-4 rounded-xl transition text-xs flex items-center justify-center gap-2 border ${
                    selectedChar.evolution >= 3
                      ? 'bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed'
                      : 'bg-slate-900 hover:bg-slate-850 text-emerald-400 border-slate-800 hover:border-emerald-800 shadow-md'
                  }`}
                >
                  <Star className="h-4 w-4 text-emerald-400" /> Evolucionar Estrella <span className="font-mono text-[10px] text-emerald-400">({selectedChar.evolution}/3 ★) {selectedChar.evolution < 3 && `-${selectedChar.evolution + 1} Shards 💎`}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500 italic text-sm">Selecciona una carta para visualizar o mejorar estadísticas.</div>
          )}
        </div>

      </div>

    </div>
  );
}
