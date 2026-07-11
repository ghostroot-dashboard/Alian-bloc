import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Shield, Award, UserPlus, LogOut, CheckCircle, Send, PlusCircle, Bookmark, Star, ArrowRight } from 'lucide-react';
import { UserProfile } from '../types';
import { sound } from '../utils/sound';

interface GuildScreenProps {
  profile: UserProfile;
  gold: number;
  onUpdateGold: (amount: number) => void;
  onSyncProfile: (profile: UserProfile) => void;
}

interface Guild {
  id: string;
  name: string;
  emblem: string;
  level: number;
  membersCount: number;
  maxMembers: number;
  totalPower: number;
  description: string;
  leader: string;
}

export default function GuildScreen({ profile, gold, onUpdateGold, onSyncProfile }: GuildScreenProps) {
  const [userGuildId, setUserGuildId] = useState<string | null>(() => {
    return localStorage.getItem(`user_guild_id_${profile.uid}`) || null;
  });

  const [guildList, setGuildList] = useState<Guild[]>(() => {
    const saved = localStorage.getItem('global_guilds_list');
    if (saved) return JSON.parse(saved);

    const initialGuilds: Guild[] = [
      { id: 'g_soles', name: 'Soles de Fuego', emblem: '🔥', level: 5, membersCount: 24, maxMembers: 30, totalPower: 45000, description: 'Clan oficial de cazadores de elemento fuego. ¡Quemamos la oscuridad!', leader: 'Ignisrex_Pro' },
      { id: 'g_sombra', name: 'Alianza de las Sombras', emblem: '⚔️', level: 8, membersCount: 28, maxMembers: 30, totalPower: 72000, description: 'Solo cazadores rango diamante o superior. Guerras territoriales diarias.', leader: 'ShadowMaster' },
      { id: 'g_glacia', name: 'Frente Glacial', emblem: '❄️', level: 3, membersCount: 12, maxMembers: 25, totalPower: 18500, description: 'Gremio amigable enfocado en ayudar a nuevos cazadores e intercambiar runas.', leader: 'MarinaSummons' }
    ];
    localStorage.setItem('global_guilds_list', JSON.stringify(initialGuilds));
    return initialGuilds;
  });

  // State for creating a guild
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createEmblem, setCreateEmblem] = useState('🔥');
  const [createDesc, setCreateDesc] = useState('');

  // Daily check-in status
  const [isCheckedIn, setIsCheckedIn] = useState(() => {
    const todayStr = new Date().toDateString();
    return localStorage.getItem(`guild_checkin_${profile.uid}`) === todayStr;
  });

  // Simulated live guild chat
  const [chatMessages, setChatMessages] = useState<any[]>(() => {
    const saved = localStorage.getItem(`guild_chat_messages_${userGuildId}`);
    return saved ? JSON.parse(saved) : [
      { id: 1, sender: 'Valkyria_99', text: '¡Buen día cazadores! ¿Quién tiene cupo para hacer calabozo de fuego hoy?', time: '09:12' },
      { id: 2, sender: 'Zeldris_PRO', text: 'Yo me uno, mi Ignis ya está en nivel 45 con 4 estrellas.', time: '09:14' },
      { id: 3, sender: 'Ignisrex_Pro', text: 'No olviden hacer su Check-in diario para subir el gremio a nivel 6.', time: '09:20' }
    ];
  });

  const [inputMessage, setInputMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (userGuildId) {
      localStorage.setItem(`user_guild_id_${profile.uid}`, userGuildId);
    } else {
      localStorage.removeItem(`user_guild_id_${profile.uid}`);
    }
  }, [userGuildId, profile.uid]);

  // Save chat to local storage
  useEffect(() => {
    if (userGuildId) {
      localStorage.setItem(`guild_chat_messages_${userGuildId}`, JSON.stringify(chatMessages));
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, userGuildId]);

  // Find active user guild
  const activeGuild = guildList.find(g => g.id === userGuildId);

  const handleJoinGuild = (guildId: string) => {
    sound.playClick();
    const updated = guildList.map(g => {
      if (g.id === guildId) {
        return { ...g, membersCount: Math.min(g.maxMembers, g.membersCount + 1) };
      }
      return g;
    });
    setGuildList(updated);
    localStorage.setItem('global_guilds_list', JSON.stringify(updated));
    setUserGuildId(guildId);
    
    // Add join message to chat
    const joinMsg = {
      id: Date.now(),
      sender: 'SISTEMA',
      text: `👋 ¡El cazador ${profile.displayName} se ha unido al gremio!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages([joinMsg]);
  };

  const handleLeaveGuild = () => {
    if (!confirm('¿Estás seguro de que deseas abandonar este gremio?')) return;
    sound.playClick();
    
    if (activeGuild) {
      const updated = guildList.map(g => {
        if (g.id === activeGuild.id) {
          return { ...g, membersCount: Math.max(1, g.membersCount - 1) };
        }
        return g;
      });
      setGuildList(updated);
      localStorage.setItem('global_guilds_list', JSON.stringify(updated));
    }
    
    setUserGuildId(null);
    setChatMessages([]);
  };

  const handleCreateGuild = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();
    
    if (!createName.trim()) {
      alert('Ingresa un nombre válido para tu gremio.');
      return;
    }
    if (gold < 2000) {
      alert('Necesitas al menos 2,000 monedas de oro para registrar un gremio.');
      return;
    }

    // Deduct gold
    onUpdateGold(-2000);

    const newGuild: Guild = {
      id: `g_custom_${Date.now()}`,
      name: createName,
      emblem: createEmblem,
      level: 1,
      membersCount: 1,
      maxMembers: 30,
      totalPower: 12000,
      description: createDesc || 'Sin descripción.',
      leader: profile.displayName
    };

    const updated = [...guildList, newGuild];
    setGuildList(updated);
    localStorage.setItem('global_guilds_list', JSON.stringify(updated));
    setUserGuildId(newGuild.id);
    setShowCreateForm(false);
    
    const initMsg = {
      id: Date.now(),
      sender: 'SISTEMA',
      text: `🏰 ¡Gremio "${createName}" fundado con éxito por ${profile.displayName}!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages([initMsg]);
  };

  const handleCheckIn = () => {
    if (isCheckedIn) return;
    sound.playHeal();
    
    setIsCheckedIn(true);
    const todayStr = new Date().toDateString();
    localStorage.setItem(`guild_checkin_${profile.uid}`, todayStr);

    // Reward gold and update
    onUpdateGold(500);

    // Update guild level/points
    if (activeGuild) {
      const updated = guildList.map(g => {
        if (g.id === activeGuild.id) {
          return { ...g, totalPower: g.totalPower + 500 };
        }
        return g;
      });
      setGuildList(updated);
      localStorage.setItem('global_guilds_list', JSON.stringify(updated));
    }

    // Append to chat
    const checkinMsg = {
      id: Date.now(),
      sender: 'SISTEMA',
      text: `✅ ${profile.displayName} ha completado su Check-in diario (+500 Oro para el jugador).`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, checkinMsg]);
    alert('🎁 ¡Check-In completado! Has recibido 500 Oro como incentivo del Clan.');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;
    sound.playClick();

    const newMsg = {
      id: Date.now(),
      sender: profile.displayName,
      text: inputMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, newMsg]);
    setInputMessage('');

    // Trigger funny simulated reply after 2 seconds
    setTimeout(() => {
      const replies = [
        '¡Genial! Yo también acabo de recolectar mis recompensas del pase.',
        '¿Quién está listo para asaltar el dungeon abisal más tarde?',
        'Buen golpe. ¡A seguir subiendo ese poder de escuadrón!',
        'No olviden invocar en el portal hoy, hay bono de elemento fuego.',
        'Siiii, ¡este clan cada día es más fuerte!'
      ];
      const randomSender = ['ShadowMaster', 'Valkyria_99', 'Zeldris_PRO', 'MarinaSummons'][Math.floor(Math.random() * 4)];
      const botMsg = {
        id: Date.now() + 1,
        sender: randomSender,
        text: replies[Math.floor(Math.random() * replies.length)],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, botMsg]);
    }, 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-1 text-slate-100">
      
      {/* NO GUILD VIEW */}
      {!activeGuild ? (
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 rounded-2xl border border-slate-800 p-6 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.06)_0%,transparent_70%)] pointer-events-none" />
            <div className="flex items-center gap-4 z-10">
              <div className="h-14 w-14 bg-gradient-to-br from-indigo-500 to-indigo-800 rounded-2xl border border-indigo-400 shadow-md flex items-center justify-center shrink-0">
                <Shield className="h-8 w-8 text-white animate-pulse" />
              </div>
              <div>
                <h2 className="text-2xl font-black uppercase tracking-wider text-slate-100">Gremio de Invocadores</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Únete a clanes legendarios, participa en check-ins conjuntos y conversa en tiempo real con otros cazadores.
                </p>
              </div>
            </div>

            <button
              onClick={() => { sound.playClick(); setShowCreateForm(!showCreateForm); }}
              className="bg-indigo-650 hover:bg-indigo-500 text-white font-extrabold py-2.5 px-5 rounded-xl text-xs flex items-center gap-2 shadow-lg transition active:scale-95 shrink-0 z-10"
            >
              <PlusCircle className="h-4 w-4" /> Fundar Nuevo Gremio
            </button>
          </div>

          <AnimatePresence>
            {showCreateForm && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-2xl overflow-hidden"
              >
                <form onSubmit={handleCreateGuild} className="space-y-4 max-w-xl">
                  <h3 className="text-sm font-black text-slate-300 uppercase tracking-widest flex items-center gap-2 border-b border-slate-800 pb-2">
                    📄 Formulario de Registro de Gremio (Costo: 2,000 Oro)
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase text-slate-400 font-bold mb-1">Nombre del Gremio</label>
                      <input 
                        type="text" 
                        value={createName}
                        onChange={(e) => setCreateName(e.target.value)}
                        placeholder="Ej. Guerreros Celestiales"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                        maxLength={24}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase text-slate-400 font-bold mb-1">Emblema del Clan</label>
                      <select 
                        value={createEmblem}
                        onChange={(e) => setCreateEmblem(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="🔥">🔥 Fuego Eterno</option>
                        <option value="⚔️">⚔️ Acero Cruzado</option>
                        <option value="❄️">❄️ Escudo Glacial</option>
                        <option value="👑">👑 Corona Imperial</option>
                        <option value="🐉">🐉 Furia Dragón</option>
                        <option value="🛡️">🛡️ Guardia Estelar</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase text-slate-400 font-bold mb-1">Descripción o Requisitos</label>
                    <textarea 
                      value={createDesc}
                      onChange={(e) => setCreateDesc(e.target.value)}
                      placeholder="Ej. Gremio activo para cazadores que busquen completar misiones semanales."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 h-20 resize-none"
                      maxLength={140}
                    />
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button 
                      type="button" 
                      onClick={() => setShowCreateForm(false)}
                      className="bg-slate-850 hover:bg-slate-800 text-slate-400 font-bold py-2 px-4 rounded-xl text-xs transition"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit" 
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-black py-2 px-5 rounded-xl text-xs shadow-md transition"
                    >
                      Registrar y Pagar 2K Oro 🪙
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* List of active guilds to join */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 px-1">
              <Star className="h-4 w-4 text-amber-500 shrink-0" /> Lista de Clanes Disponibles
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guildList.map((guild) => (
                <div 
                  key={guild.id}
                  className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-700 transition duration-300"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="text-3xl bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 shrink-0 select-none">
                          {guild.emblem}
                        </span>
                        <div>
                          <h4 className="font-extrabold text-slate-200 text-sm flex items-center gap-2">{guild.name}</h4>
                          <span className="text-[9px] text-indigo-400 bg-indigo-950/40 border border-indigo-900/30 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                            Nivel {guild.level}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 font-mono block">Miembros</span>
                        <span className="text-xs font-mono font-bold text-slate-300">{guild.membersCount}/{guild.maxMembers}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 leading-normal line-clamp-2 pt-2 border-t border-slate-800/40">
                      {guild.description}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                      <span>Líder: <strong className="text-slate-400">{guild.leader}</strong></span>
                      <span>Poder Total: <strong className="text-indigo-400 font-mono">⚔️ {guild.totalPower} POW</strong></span>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleJoinGuild(guild.id)}
                    className="w-full bg-slate-950 hover:bg-indigo-650 border border-slate-800 hover:border-indigo-500 text-slate-200 hover:text-white font-extrabold py-2 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5"
                  >
                    Unirse al Gremio <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      ) : (
        /* ACTIVE GUILD USER DASHBOARD */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Guild Header and Stats */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Guild Card */}
            <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden text-center">
              <span className="text-6xl block my-2 select-none">{activeGuild.emblem}</span>
              <h2 className="text-xl font-black text-slate-100 uppercase tracking-wide">{activeGuild.name}</h2>
              <p className="text-xs text-indigo-400 font-bold uppercase tracking-wider mt-1">Nivel {activeGuild.level} Clan</p>
              
              <p className="text-xs text-slate-400 leading-normal italic mt-4 bg-slate-950/50 p-3 rounded-xl border border-slate-850">
                "{activeGuild.description}"
              </p>

              <div className="grid grid-cols-2 gap-3 mt-4 border-t border-slate-800/60 pt-4 text-left">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">Miembros</span>
                  <span className="text-xs font-mono font-bold text-slate-300">{activeGuild.membersCount}/{activeGuild.maxMembers}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">Poder Total</span>
                  <span className="text-xs font-mono font-black text-indigo-300">⚔️ {activeGuild.totalPower} POW</span>
                </div>
                <div className="col-span-2 mt-2">
                  <span className="text-[10px] text-slate-500 block uppercase">Líder Gremial</span>
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 mt-0.5">
                    👑 {activeGuild.leader}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 mt-6">
                <button
                  onClick={handleCheckIn}
                  disabled={isCheckedIn}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow ${
                    isCheckedIn 
                      ? 'bg-slate-950 border border-slate-850 text-slate-500 cursor-not-allowed' 
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  <CheckCircle className="h-4 w-4" /> 
                  {isCheckedIn ? 'Check-In Realizado' : 'Check-In Diario (+500 Oro)'}
                </button>

                <button 
                  onClick={handleLeaveGuild}
                  className="w-full bg-slate-950 border border-slate-850 hover:bg-rose-950/20 hover:border-rose-500 text-slate-400 hover:text-rose-400 font-semibold py-2 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5"
                >
                  <LogOut className="h-4 w-4" /> Abandonar Clan
                </button>
              </div>
            </div>

            {/* Simulated Events */}
            <div className="bg-slate-900/65 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <Award className="h-4 w-4 text-amber-500" /> Eventos Gremiales Activos
              </h3>
              
              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-850 text-xs">
                <div className="flex justify-between font-bold text-slate-300">
                  <span>⚔️ Invasión Sombra</span>
                  <span className="text-[9px] bg-amber-500 text-black px-1.5 rounded uppercase font-black">Activo</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Colabora con el daño global para ganar fragmentos legendarios.</p>
                <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden mt-3.5">
                  <div className="bg-indigo-500 h-full w-4/5" />
                </div>
                <span className="text-[9px] text-slate-500 font-mono mt-1.5 block">Progreso Global: 80% completado</span>
              </div>
            </div>

          </div>

          {/* Right Column (2/3): Live Chat Room */}
          <div className="lg:col-span-2 bg-slate-900/85 border border-slate-800 rounded-2xl flex flex-col justify-between h-[520px] shadow-lg overflow-hidden">
            
            {/* Chat Header */}
            <div className="bg-slate-950/80 p-4 border-b border-slate-850 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
                <h3 className="text-sm font-black text-slate-200 uppercase tracking-wider">Sala de Chat del Clan</h3>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Simulación en Vivo</span>
            </div>

            {/* Chat list */}
            <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-slate-950/30 scrollbar-thin">
              {chatMessages.map((msg) => {
                const isSystem = msg.sender === 'SISTEMA';
                const isMe = msg.sender === profile.displayName;
                
                if (isSystem) {
                  return (
                    <div key={msg.id} className="text-center py-1.5">
                      <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950/50 border border-indigo-900/20 px-4 py-1 rounded-full">
                        {msg.text}
                      </span>
                    </div>
                  );
                }

                return (
                  <div 
                    key={msg.id} 
                    className={`flex flex-col max-w-[85%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                  >
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`text-[10px] font-black ${isMe ? 'text-indigo-400' : 'text-slate-400'}`}>
                        {msg.sender}
                      </span>
                      <span className="text-[8px] text-slate-600 font-mono">{msg.time}</span>
                    </div>
                    
                    <div 
                      className={`p-3 rounded-2xl text-xs leading-normal ${
                        isMe 
                          ? 'bg-indigo-650 text-white rounded-tr-none' 
                          : 'bg-slate-800/80 border border-slate-800 text-slate-200 rounded-tl-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Sender Form */}
            <form onSubmit={handleSendMessage} className="p-3 bg-slate-950/80 border-t border-slate-850 flex gap-2 shrink-0">
              <input 
                type="text" 
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Escribe un mensaje en el chat..."
                className="flex-grow bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
                maxLength={100}
              />
              <button 
                type="submit"
                className="bg-indigo-650 hover:bg-indigo-500 text-white p-2.5 rounded-xl transition shrink-0 active:scale-95 flex items-center justify-center shadow"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

          </div>

        </div>
      )}

    </div>
  );
}
