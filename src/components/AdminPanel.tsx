import React, { useState } from 'react';
import { Character, Enemy, Scenario, ShopItem, Mission, ElementType, RarityType, Skill } from '../types';
import { sound } from '../utils/sound';
import { 
  Settings, 
  Plus, 
  Trash2, 
  Edit, 
  Save, 
  Sparkles, 
  ShieldAlert, 
  Swords, 
  ShoppingBag, 
  Award, 
  Users, 
  Grid,
  TrendingUp,
  Image as ImageIcon
} from 'lucide-react';

interface AdminPanelProps {
  characters: Character[];
  enemies: Enemy[];
  scenarios: Scenario[];
  shopItems: ShopItem[];
  missions: Mission[];
  onSaveCharacter: (char: Character) => void;
  onDeleteCharacter: (id: string) => void;
  onSaveScenario: (stage: Scenario) => void;
  onSaveShopItem: (item: ShopItem) => void;
  onSaveMission: (mission: Mission) => void;
}

export default function AdminPanel({
  characters,
  enemies,
  scenarios,
  shopItems,
  missions,
  onSaveCharacter,
  onDeleteCharacter,
  onSaveScenario,
  onSaveShopItem,
  onSaveMission
}: AdminPanelProps) {

  const [activeTab, setActiveTab] = useState<'heroes' | 'stages' | 'shop' | 'missions'>('heroes');
  const [editingChar, setEditingChar] = useState<Partial<Character> | null>(null);
  const [editingStage, setEditingStage] = useState<Partial<Scenario> | null>(null);
  const [editingShopItem, setEditingShopItem] = useState<Partial<ShopItem> | null>(null);
  const [editingMission, setEditingMission] = useState<Partial<Mission> | null>(null);

  // Default character template for quick adds
  const handleAddNewCharacter = () => {
    sound.playClick();
    const newChar: Character = {
      id: `char_custom_${Date.now()}`,
      name: 'Nuevo Cazador Custom',
      description: 'Una breve biografía descriptiva de tu nuevo héroe original creado desde el panel.',
      rarity: 'RARE',
      element: 'FIRE',
      level: 1,
      xp: 0,
      evolution: 0,
      baseHp: 800,
      baseAtk: 120,
      baseDef: 70,
      baseSpd: 110,
      hp: 800,
      atk: 120,
      def: 70,
      spd: 110,
      maxEnergy: 100,
      skills: [
        { id: `s1_${Date.now()}`, name: 'Corte Ígneo', description: 'Golpe básico elemental', damageMultiplier: 1.1, energyCost: 0 },
        { id: `s2_${Date.now()}`, name: 'Llama Creciente', description: 'Fuego devorador', damageMultiplier: 1.3, energyCost: 15, effect: 'BURN', effectChance: 0.5, effectDuration: 2 },
        { id: `s3_${Date.now()}`, name: 'Barrera Caliente', description: 'Escudo protector', damageMultiplier: 0, energyCost: 20, effect: 'SHIELD' },
        { id: `s4_${Date.now()}`, name: 'Zarpazo Veloz', description: 'Corte rápido', damageMultiplier: 1.2, energyCost: 10 }
      ],
      ultimate: {
        id: `ult_${Date.now()}`,
        name: 'Supernova Explosiva',
        description: 'Explosión ultimate devastadora contra todos los enemigos en el combate.',
        damageMultiplier: 2.5,
        energyCost: 100,
        effect: 'BURN',
        effectChance: 0.8,
        effectDuration: 3
      },
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=400',
      voiceLine: '¡El fuego de la justicia me acompaña!'
    };
    setEditingChar(newChar);
  };

  const handleSaveCharacter = () => {
    if (!editingChar || !editingChar.id || !editingChar.name) return;
    // Guarantee 4 skills and 1 ultimate
    const finalChar: Character = {
      id: editingChar.id,
      name: editingChar.name,
      description: editingChar.description || 'Sin descripción',
      rarity: editingChar.rarity || 'COMMON',
      element: editingChar.element || 'FIRE',
      level: editingChar.level || 1,
      xp: 0,
      evolution: 0,
      baseHp: Number(editingChar.baseHp) || 800,
      baseAtk: Number(editingChar.baseAtk) || 120,
      baseDef: Number(editingChar.baseDef) || 70,
      baseSpd: Number(editingChar.baseSpd) || 110,
      hp: Number(editingChar.baseHp) || 800,
      atk: Number(editingChar.baseAtk) || 120,
      def: Number(editingChar.baseDef) || 70,
      spd: Number(editingChar.baseSpd) || 110,
      maxEnergy: 100,
      skills: editingChar.skills || [],
      ultimate: editingChar.ultimate || { id: 'g_ult', name: 'Explosión Solar', description: '', damageMultiplier: 2.0, energyCost: 100 },
      imageUrl: editingChar.imageUrl || 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=400',
      voiceLine: editingChar.voiceLine,
    };

    sound.playHeal();
    onSaveCharacter(finalChar);
    setEditingChar(null);
  };

  const handleDeleteChar = (charId: string) => {
    if (confirm('⚠️ ¿Estás completamente seguro de que quieres eliminar este personaje original permanentemente de la base de datos?')) {
      sound.playUltimate();
      onDeleteCharacter(charId);
    }
  };

  // Campaigns Add/Edit triggers
  const handleAddNewStage = () => {
    sound.playClick();
    const newStage: Scenario = {
      id: `sc_custom_${Date.now()}`,
      name: 'Nueva Guarida del Abismo',
      description: 'Una etapa inexplorada llena de horrores esperando a ser purificados.',
      stageNumber: scenarios.length + 1,
      storyIntro: 'Caminas sobre fragmentos de cristales rotos. El jefe te acecha.',
      storyOutro: 'La entrada se colapsa, abriendo paso a niveles inferiores.',
      rewards: { gold: 300, crystals: 30, playerXp: 120 },
      enemies: [
        {
          id: `e1_${Date.now()}`,
          name: 'Duendecillo Corrupto',
          element: 'EARTH',
          level: 5,
          hp: 800,
          maxHp: 800,
          atk: 60,
          def: 40,
          spd: 100,
          imageUrl: 'https://images.unsplash.com/photo-1500485035595-cbe6f645feb1?auto=format&fit=crop&q=80&w=200',
          skills: []
        },
        {
          id: `eb_${Date.now()}`,
          name: 'General Golem de Hierro',
          element: 'EARTH',
          level: 8,
          hp: 3000,
          maxHp: 3000,
          atk: 105,
          def: 110,
          spd: 85,
          isBoss: true,
          imageUrl: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&q=80&w=200',
          skills: [
            { id: 'eb_1', name: 'Golpe Demoledor', description: 'Daño masivo', damageMultiplier: 1.4, energyCost: 0 }
          ]
        }
      ]
    };
    setEditingStage(newStage);
  };

  const handleSaveStage = () => {
    if (!editingStage || !editingStage.id || !editingStage.name) return;
    sound.playHeal();
    onSaveScenario(editingStage as Scenario);
    setEditingStage(null);
  };

  return (
    <div className="relative min-h-[85vh] bg-slate-950 text-slate-100 rounded-3xl overflow-hidden border border-slate-850 p-6 flex flex-col justify-between">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-850 pb-4 mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <Settings className="h-6 w-6 text-indigo-400 animate-spin-slow" /> Panel de Control Administrativo
          </h2>
          <p className="text-xs text-slate-400 mt-1">Inserta, edita o elimina héroes, enemigos, misiones y suministros de tienda en tiempo real sin tocar código.</p>
        </div>

        {/* ADMIN CATEGORY TABS */}
        <div className="bg-slate-900 p-1 rounded-xl border border-slate-800 flex gap-1 shrink-0 font-mono text-[10px]">
          <button 
            onClick={() => { sound.playClick(); setActiveTab('heroes'); }}
            className={`px-3 py-1.5 rounded-lg font-bold uppercase transition ${activeTab === 'heroes' ? 'bg-indigo-650 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Héroes Originales
          </button>
          <button 
            onClick={() => { sound.playClick(); setActiveTab('stages'); }}
            className={`px-3 py-1.5 rounded-lg font-bold uppercase transition ${activeTab === 'stages' ? 'bg-indigo-650 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Escenarios Campaña
          </button>
        </div>
      </div>

      {/* CORE CMS SECTION */}
      <div className="flex-grow">
        
        {/* HEROES PANEL */}
        {activeTab === 'heroes' && !editingChar && (
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-slate-900/60 p-4 border border-slate-850 rounded-2xl">
              <div>
                <span className="text-indigo-400 font-bold text-xs uppercase tracking-wider">Creador de Personajes</span>
                <p className="text-xs text-slate-400 mt-0.5">Actualmente existen {characters.length} personajes cargados en Firestore / LocalStorage.</p>
              </div>

              <button 
                onClick={handleAddNewCharacter}
                className="bg-indigo-650 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" /> Crear Nuevo Héroe
              </button>
            </div>

            {/* List with edit and delete */}
            <div className="grid md:grid-cols-2 gap-4 max-h-[50vh] overflow-y-auto pr-1">
              {characters.map((char) => (
                <div key={char.id} className="bg-slate-900/40 border border-slate-850 p-4 rounded-2xl flex items-center justify-between gap-4 hover:border-slate-800 transition">
                  <div className="flex items-center gap-3">
                    <img 
                      src={
                        ['char_kaelen', 'char_ignis', 'char_aria', 'char_talon', 'char_marina', 'char_aurelia', 'char_balthazar', 'char_valerie'].includes(char.id)
                          ? `/characters/${char.id}.jpg`
                          : `/characters/${char.id}.png`
                      } 
                      alt={char.name} 
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%230c111c"/><path d="M25,85 C25,65 35,60 50,60 C65,60 75,65 75,85 Z" fill="%23a855f7" opacity="0.9"/><circle cx="50" cy="40" r="16" fill="%23a855f7" opacity="0.9"/></svg>`;
                      }}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 rounded-xl object-cover border border-slate-800" 
                    />
                    <div>
                      <h4 className="font-bold text-sm text-slate-200">{char.name}</h4>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">{char.rarity} • {char.element} • Lv.{char.level}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button 
                      onClick={() => { sound.playClick(); setEditingChar(char); }}
                      className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500 text-slate-400 hover:text-indigo-400 rounded-xl transition"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteChar(char.id)}
                      className="p-2 bg-slate-950 hover:bg-rose-950/40 border border-slate-800 hover:border-rose-500 text-slate-400 hover:text-rose-400 rounded-xl transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* HERO FORM BUILDER */}
        {activeTab === 'heroes' && editingChar && (
          <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-6 max-h-[60vh] overflow-y-auto pr-2 space-y-6">
            <h3 className="font-black text-sm text-indigo-400 uppercase tracking-widest border-b border-slate-800 pb-2">Formulario de Edición de Cazador</h3>
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* Left Text */}
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Nombre Completo</label>
                  <input 
                    type="text" 
                    value={editingChar.name || ''} 
                    onChange={(e) => setEditingChar({ ...editingChar, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-250 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Rareza de Invocación</label>
                  <select 
                    value={editingChar.rarity || 'COMMON'} 
                    onChange={(e) => setEditingChar({ ...editingChar, rarity: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="COMMON">COMMON</option>
                    <option value="UNCOMMON">UNCOMMON</option>
                    <option value="RARE">RARE</option>
                    <option value="EPIC">EPIC</option>
                    <option value="LEGENDARY">LEGENDARY</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Elemento Alquímico</label>
                  <select 
                    value={editingChar.element || 'FIRE'} 
                    onChange={(e) => setEditingChar({ ...editingChar, element: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="FIRE">FIRE</option>
                    <option value="WATER">WATER</option>
                    <option value="EARTH">EARTH</option>
                    <option value="WIND">WIND</option>
                    <option value="LIGHT">LIGHT</option>
                    <option value="DARK">DARK</option>
                  </select>
                </div>
              </div>

              {/* Stats Numerical inputs */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">HP Base</label>
                    <input 
                      type="number" 
                      value={editingChar.baseHp || 0} 
                      onChange={(e) => setEditingChar({ ...editingChar, baseHp: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Ataque Base</label>
                    <input 
                      type="number" 
                      value={editingChar.baseAtk || 0} 
                      onChange={(e) => setEditingChar({ ...editingChar, baseAtk: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-mono text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Defensa Base</label>
                    <input 
                      type="number" 
                      value={editingChar.baseDef || 0} 
                      onChange={(e) => setEditingChar({ ...editingChar, baseDef: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Velocidad Base</label>
                    <input 
                      type="number" 
                      value={editingChar.baseSpd || 0} 
                      onChange={(e) => setEditingChar({ ...editingChar, baseSpd: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-mono text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Línea de Voz</label>
                  <input 
                    type="text" 
                    value={editingChar.voiceLine || ''} 
                    onChange={(e) => setEditingChar({ ...editingChar, voiceLine: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200"
                  />
                </div>
              </div>

              {/* Graphic Art selector */}
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1 flex items-center gap-1">
                    <ImageIcon className="h-3 w-3" /> Imagen de Carta (Art URL)
                  </label>
                  <input 
                    type="text" 
                    value={editingChar.imageUrl || ''} 
                    onChange={(e) => setEditingChar({ ...editingChar, imageUrl: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-300 font-mono"
                  />
                </div>

                <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-center gap-3">
                  <img 
                    src={
                      ['char_kaelen', 'char_ignis', 'char_aria', 'char_talon', 'char_marina', 'char_aurelia', 'char_balthazar', 'char_valerie'].includes(editingChar.id)
                        ? `/characters/${editingChar.id}.jpg`
                        : editingChar.imageUrl || ''
                    } 
                    alt="preview" 
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%230c111c"/><path d="M25,85 C25,65 35,60 50,60 C65,60 75,65 75,85 Z" fill="%23a855f7" opacity="0.9"/><circle cx="50" cy="40" r="16" fill="%23a855f7" opacity="0.9"/></svg>`;
                    }}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 rounded-xl object-cover border border-slate-800 shrink-0" 
                  />
                  <p className="text-[9px] text-slate-500 leading-normal">Se recomienda usar enlaces HTTPS válidos de Unsplash o Imgur que correspondan a imágenes en alta definición 2D.</p>
                </div>
              </div>
            </div>

            {/* Description row */}
            <div>
              <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Biografía Historia</label>
              <textarea 
                rows={2}
                value={editingChar.description || ''}
                onChange={(e) => setEditingChar({ ...editingChar, description: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
              />
            </div>

            {/* Actions for form */}
            <div className="pt-4 border-t border-slate-850 flex justify-end gap-3">
              <button 
                onClick={() => { sound.playClick(); setEditingChar(null); }}
                className="py-2 px-5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-400 transition"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveCharacter}
                className="bg-indigo-650 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-6 rounded-xl shadow-lg transition flex items-center gap-1.5"
              >
                <Save className="h-4 w-4" /> Guardar Cambios
              </button>
            </div>
          </div>
        )}

        {/* CAMPAIGNS PANEL */}
        {activeTab === 'stages' && !editingStage && (
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-slate-900/60 p-4 border border-slate-850 rounded-2xl">
              <div>
                <span className="text-indigo-400 font-bold text-xs uppercase tracking-wider">Creador de Escenarios</span>
                <p className="text-xs text-slate-400 mt-0.5">Actualmente existen {scenarios.length} escenarios configurados en la Campaña.</p>
              </div>

              <button 
                onClick={handleAddNewStage}
                className="bg-indigo-650 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" /> Crear Nuevo Escenario
              </button>
            </div>

            {/* Scenarios lists */}
            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
              {scenarios.map((stage) => (
                <div key={stage.id} className="bg-slate-900/40 border border-slate-850 p-4 rounded-2xl flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-sm text-slate-200">
                      Fase {stage.stageNumber}: {stage.name}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-1 leading-normal">{stage.description}</p>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <button 
                      onClick={() => { sound.playClick(); setEditingStage(stage); }}
                      className="p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500 text-slate-400 hover:text-indigo-400 rounded-xl transition"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STAGES FORM BUILDER */}
        {activeTab === 'stages' && editingStage && (
          <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-6 max-h-[60vh] overflow-y-auto pr-2 space-y-6">
            <h3 className="font-black text-sm text-indigo-400 uppercase tracking-widest border-b border-slate-800 pb-2">Formulario de Edición de Escenario</h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Nombre del Escenario</label>
                <input 
                  type="text" 
                  value={editingStage.name || ''} 
                  onChange={(e) => setEditingStage({ ...editingStage, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-250 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Índice del Escenario (Fase #)</label>
                <input 
                  type="number" 
                  value={editingStage.stageNumber || 1} 
                  onChange={(e) => setEditingStage({ ...editingStage, stageNumber: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-mono text-slate-100 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Descripción Introductoria</label>
              <textarea 
                rows={2}
                value={editingStage.description || ''} 
                onChange={(e) => setEditingStage({ ...editingStage, description: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-300 focus:outline-none"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4 border-t border-slate-800 pt-4">
              <div>
                <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Recompensa Oro</label>
                <input 
                  type="number" 
                  value={editingStage.rewards?.gold || 0} 
                  onChange={(e) => setEditingStage({
                    ...editingStage,
                    rewards: { ...(editingStage.rewards || { gold: 0, crystals: 0, playerXp: 0 }), gold: Number(e.target.value) }
                  })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-mono text-slate-100"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Recompensa Cristales</label>
                <input 
                  type="number" 
                  value={editingStage.rewards?.crystals || 0} 
                  onChange={(e) => setEditingStage({
                    ...editingStage,
                    rewards: { ...(editingStage.rewards || { gold: 0, crystals: 0, playerXp: 0 }), crystals: Number(e.target.value) }
                  })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-mono text-slate-100"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-mono block uppercase mb-1">Recompensa Player XP</label>
                <input 
                  type="number" 
                  value={editingStage.rewards?.playerXp || 0} 
                  onChange={(e) => setEditingStage({
                    ...editingStage,
                    rewards: { ...(editingStage.rewards || { gold: 0, crystals: 0, playerXp: 0 }), playerXp: Number(e.target.value) }
                  })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs font-mono text-slate-100"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-850 flex justify-end gap-3">
              <button 
                onClick={() => { sound.playClick(); setEditingStage(null); }}
                className="py-2 px-5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-400 transition"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveStage}
                className="bg-indigo-650 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-6 rounded-xl shadow-lg transition flex items-center gap-1.5"
              >
                <Save className="h-4 w-4" /> Guardar Escenario
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
