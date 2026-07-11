import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import HeroPortrait from './components/HeroPortrait';
import { 
  Character, 
  UserProfile, 
  Scenario, 
  ShopItem, 
  Mission, 
  GachaHistory 
} from './types';
import { 
  defaultCharacters, 
  defaultScenarios, 
  defaultShopItems, 
  defaultMissions,
  calculateStats
} from './data/initialData';
import { 
  initAnonymousAuth, 
  saveUserDataToFirestore, 
  loadUserDataFromFirestore,
  loadAllCharactersFromFirestore,
  saveCharacterToFirestore,
  deleteCharacterFromFirestore,
  loadAllScenariosFromFirestore,
  saveCampaignToFirestore,
  loadAllShopItemsFromFirestore,
  saveShopItemToFirestore
} from './firebase';
import { sound } from './utils/sound';
import CardFrame, { getElementColor } from './components/CardFrame';
import CombatScreen from './components/CombatScreen';
import GachaScreen from './components/GachaScreen';
import InventoryScreen from './components/InventoryScreen';
import ShopScreen from './components/ShopScreen';
import MissionsScreen from './components/MissionsScreen';
import ProfileScreen from './components/ProfileScreen';
import AdminPanel from './components/AdminPanel';
import ArenaScreen from './components/ArenaScreen';
import DungeonScreen from './components/DungeonScreen';
import GuildScreen from './components/GuildScreen';

import { 
  Compass, 
  Swords, 
  ShoppingBag, 
  Award, 
  Users, 
  User as UserIcon, 
  Settings, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Coins, 
  Gem, 
  ScrollText,
  Play,
  Lock,
  MessageSquare,
  ArrowRight,
  Flame,
  Trophy,
  Castle,
  Clipboard,
  ChevronRight,
  ChevronLeft,
  Star,
  Shield,
  Heart,
  Sword
} from 'lucide-react';

export default function App() {
  // Authentication & Profile States
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [playTimeTicker, setPlayTimeTicker] = useState<number>(0);

  // Core Game Databases
  const [characters, setCharacters] = useState<Character[]>([]);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [shopItems, setShopItems] = useState<ShopItem[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [gachaHistory, setGachaHistory] = useState<GachaHistory[]>([]);

  // Navigation / Views
  const [activeView, setActiveView] = useState<'LOBBY' | 'STAGE_SELECT' | 'COMBAT' | 'PORTAL' | 'INVENTORY' | 'SHOP' | 'MISSIONS' | 'PROFILE' | 'ADMIN' | 'ARENA' | 'DUNGEON' | 'GUILD'>('LOBBY');
  const [isMuted, setIsMuted] = useState<boolean>(sound.getMuted());
  const [activeCombatScenario, setActiveCombatScenario] = useState<Scenario | null>(null);

  // Redesigned AAA Lobby selected hero state
  const [selectedHeroId, setSelectedHeroId] = useState<string>('char_kaelen');

  // Automatic selection default
  useEffect(() => {
    if (profile && profile.unlockedCharacters && profile.unlockedCharacters.length > 0) {
      if (!profile.unlockedCharacters.includes(selectedHeroId)) {
        setSelectedHeroId(profile.unlockedCharacters[0]);
      }
    }
  }, [profile, selectedHeroId]);

  // Authenticate and load profile on mount
  useEffect(() => {
    initAnonymousAuth(async (firebaseUser) => {
      setUser(firebaseUser);
      
      // Load custom database additions first
      const customChars = await loadAllCharactersFromFirestore();
      const customStages = await loadAllScenariosFromFirestore();
      const customShop = await loadAllShopItemsFromFirestore();

      // Merge databases with defaults
      const mergedChars = customChars.length > 0 
        ? [...defaultCharacters, ...customChars.filter(cc => !defaultCharacters.some(dc => dc.id === cc.id))]
        : defaultCharacters;

      const mergedStages = customStages.length > 0
        ? [...defaultScenarios, ...customStages.filter(cs => !defaultScenarios.some(ds => ds.id === cs.id))]
        : defaultScenarios;

      const mergedShop = customShop.length > 0
        ? [...defaultShopItems, ...customShop.filter(ci => !defaultShopItems.some(di => di.id === ci.id))]
        : defaultShopItems;

      // Ensure stats are calculated for all characters
      const initializedChars = mergedChars.map(c => ({
        ...c,
        ...calculateStats(c)
      }));

      setCharacters(initializedChars);
      setScenarios(mergedStages.sort((a, b) => a.stageNumber - b.stageNumber));
      setShopItems(mergedShop);

      // Load Profile Data from Firestore
      const userProfile = await loadUserDataFromFirestore(firebaseUser.uid);

      if (userProfile) {
        // Auto-unlock the legendary Alian so players can enjoy him immediately
        if (userProfile.unlockedCharacters && !userProfile.unlockedCharacters.includes('char_alian')) {
          userProfile.unlockedCharacters.push('char_alian');
          await saveUserDataToFirestore(firebaseUser.uid, userProfile);
        }
        setProfile(userProfile);
        // Load custom active states
        if (userProfile.missionsState) setMissions(userProfile.missionsState);
        else setMissions(defaultMissions);
        
        if (userProfile.gachaHistoryState) setGachaHistory(userProfile.gachaHistoryState);
      } else {
        // Build starter fresh profile
        const newProfile: UserProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || 'anonymous@shadowhunters.com',
          displayName: 'Cazador Novicio',
          level: 1,
          xp: 0,
          xpToNextLevel: 100,
          gold: 5000, // starting cash
          crystals: 2000, // starting premium crystals
          summonScrolls: 20, // starting scrolls
          wins: 0,
          losses: 0,
          playTime: 0,
          maxStageReached: 1,
          team: ['char_kaelen', 'char_ignis', 'char_aria'], // starter team of 3 characters
          unlockedCharacters: ['char_kaelen', 'char_ignis', 'char_aria', 'char_talon', 'char_marina', 'char_alian'], // unlocked
          unlockedScenarios: ['sc_1'],
          completedMissions: [],
        };
        
        setProfile(newProfile);
        setMissions(defaultMissions);
        await saveUserDataToFirestore(firebaseUser.uid, {
          ...newProfile,
          missionsState: defaultMissions,
          gachaHistoryState: []
        });
      }

      setLoading(false);
      // Auto-start ambient track loop
      sound.startMusic();
    });
  }, []);

  // Playtime track interval loop
  useEffect(() => {
    const interval = setInterval(() => {
      setPlayTimeTicker(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Periodic play time save
  useEffect(() => {
    if (playTimeTicker > 0 && playTimeTicker % 30 === 0 && profile && user) {
      const updatedProfile = {
        ...profile,
        playTime: profile.playTime + 30
      };
      setProfile(updatedProfile);
      saveUserDataToFirestore(user.uid, updatedProfile);
    }
  }, [playTimeTicker]);

  // Handle music state
  const handleToggleMute = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  const syncProfileData = async (updatedProfile: UserProfile, updatedMissions = missions, updatedHistory = gachaHistory) => {
    setProfile(updatedProfile);
    if (user) {
      await saveUserDataToFirestore(user.uid, {
        ...updatedProfile,
        missionsState: updatedMissions,
        gachaHistoryState: updatedHistory
      });
    }
  };

  // Upgrades Level up trigger
  const handleUpgradeCharacter = (characterId: string, goldCost: number, newLevel: number, newXp: number) => {
    if (!profile) return;
    
    // Deduct Gold and update characters list
    const updatedProfile = {
      ...profile,
      gold: profile.gold - goldCost
    };

    const updatedChars = characters.map(c => {
      if (c.id === characterId) {
        const temp = { ...c, level: newLevel, xp: newXp };
        return { ...temp, ...calculateStats(temp) };
      }
      return c;
    });

    setCharacters(updatedChars);
    
    // Mission Progression checking: UPGRADE_LEVEL
    const updatedMissions = missions.map(m => {
      if (m.requirementType === 'UPGRADE_LEVEL') {
        const currentCount = Math.max(m.currentCount, newLevel);
        const isCompleted = currentCount >= m.targetCount;
        return { ...m, currentCount, isCompleted };
      }
      return m;
    });
    setMissions(updatedMissions);

    syncProfileData(updatedProfile, updatedMissions);
  };

  // Evolve star rank trigger
  const handleEvolveCharacter = (characterId: string, stonesCost: number, newEvo: number) => {
    if (!profile) return;

    const updatedProfile = {
      ...profile,
      crystals: profile.crystals - stonesCost // uses shards/stones
    };

    const updatedChars = characters.map(c => {
      if (c.id === characterId) {
        const temp = { ...c, evolution: newEvo };
        return { ...temp, ...calculateStats(temp) };
      }
      return c;
    });

    setCharacters(updatedChars);

    // Mission Progression checking: EVOLVE_CHAR
    const updatedMissions = missions.map(m => {
      if (m.requirementType === 'EVOLVE_CHAR') {
        const currentCount = Math.max(m.currentCount, newEvo);
        const isCompleted = currentCount >= m.targetCount;
        return { ...m, currentCount, isCompleted };
      }
      return m;
    });
    setMissions(updatedMissions);

    syncProfileData(updatedProfile, updatedMissions);
  };

  // Gacha Summon Portal Trigger
  const handleSummonCharacters = (pulled: Character[], scrollsSpent: number, crystalsSpent: number) => {
    if (!profile) return;

    // Add unique templates to list
    const newTemplates = [...characters];
    pulled.forEach(p => {
      // If template not exists, append, but formv1 we keep unique template entries
      if (!newTemplates.some(t => t.id === p.id)) {
        newTemplates.push(p);
      }
    });
    setCharacters(newTemplates);

    // Track Unlocked ids
    const newUnlockedIds = [...profile.unlockedCharacters];
    const newHistoryRecords: GachaHistory[] = [...gachaHistory];

    pulled.forEach(p => {
      const baseId = p.id.split('_pull_')[0];
      const isNew = !newUnlockedIds.includes(baseId);
      if (isNew) {
        newUnlockedIds.push(baseId);
      }

      newHistoryRecords.push({
        id: `h_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        timestamp: Date.now(),
        characterId: baseId,
        characterName: p.name,
        rarity: p.rarity,
        isNew
      });
    });

    setGachaHistory(newHistoryRecords);

    const updatedProfile = {
      ...profile,
      summonScrolls: profile.summonScrolls - scrollsSpent,
      crystals: profile.crystals - crystalsSpent,
      unlockedCharacters: newUnlockedIds
    };

    // Mission Progression checking: SUMMON
    const updatedMissions = missions.map(m => {
      if (m.requirementType === 'SUMMON') {
        const currentCount = m.currentCount + pulled.length;
        const isCompleted = currentCount >= m.targetCount;
        return { ...m, currentCount, isCompleted };
      }
      return m;
    });
    setMissions(updatedMissions);

    syncProfileData(updatedProfile, updatedMissions, newHistoryRecords);
  };

  // Claim Mission rewards
  const handleClaimReward = (missionId: string, rewardGold: number, rewardCrystals: number) => {
    if (!profile) return;

    const updatedProfile = {
      ...profile,
      gold: profile.gold + rewardGold,
      crystals: profile.crystals + rewardCrystals
    };

    const updatedMissions = missions.map(m => {
      if (m.id === missionId) {
        return { ...m, isClaimed: true };
      }
      return m;
    });

    setMissions(updatedMissions);
    syncProfileData(updatedProfile, updatedMissions);
  };

  // Buy Shop inventory items
  const handleBuyShopItem = (itemId: string, goldCost: number, itemType: ShopItem['itemType'], amount: number) => {
    if (!profile) return;

    let updatedScrolls = profile.summonScrolls;
    // Potions are treated as profile items, if we need material counters we can expand
    if (itemType === 'SCROLL') {
      updatedScrolls += amount;
    }

    const updatedProfile = {
      ...profile,
      gold: profile.gold - goldCost,
      summonScrolls: updatedScrolls
    };

    syncProfileData(updatedProfile);
    alert(`🎉 ¡Compra exitosa! Has adquirido ${amount}x del artículo de la tienda.`);
  };

  // Favorite toggle helper
  const handleFavoriteToggle = (characterId: string) => {
    const updated = characters.map(c => {
      if (c.id === characterId) return { ...c, isFavorite: !c.isFavorite };
      return c;
    });
    setCharacters(updated);
    sound.playClick();
  };

  // End Combat loop calculations and saving
  const handleBattleEnd = (result: 'VICTORY' | 'DEFEAT', rewardsGained?: { gold: number; crystals: number; xp: number }) => {
    if (!profile) return;

    let updatedGold = profile.gold;
    let updatedCrystals = profile.crystals;
    let updatedXp = profile.xp;
    let updatedLevel = profile.level;
    let updatedWins = profile.wins;
    let updatedLosses = profile.losses;
    let updatedMaxStage = profile.maxStageReached;

    const isArena = activeCombatScenario?.id?.startsWith('arena_') || activeCombatScenario?.id?.startsWith('arena_pvp');
    const isDungeon = activeCombatScenario?.id?.startsWith('dg_') || activeCombatScenario?.id?.startsWith('dungeon_');

    if (result === 'VICTORY' && rewardsGained && activeCombatScenario) {
      updatedGold += rewardsGained.gold;
      updatedCrystals += rewardsGained.crystals;
      updatedXp += rewardsGained.xp;
      updatedWins += 1;

      // Handle Arena points and logs addition
      if (isArena) {
        const savedPoints = localStorage.getItem(`pvp_points_${profile.uid}`);
        const currentPoints = savedPoints ? parseInt(savedPoints, 10) : 1000;
        const rewardPoints = 15 + Math.floor(Math.random() * 5);
        localStorage.setItem(`pvp_points_${profile.uid}`, (currentPoints + rewardPoints).toString());

        // Append to history
        const savedHistory = localStorage.getItem(`pvp_history_${profile.uid}`);
        const historyList = savedHistory ? JSON.parse(savedHistory) : [];
        const opponentName = activeCombatScenario.description || 'Invocador Desafiante';
        historyList.unshift({
          id: `h_custom_${Date.now()}`,
          opponent: opponentName,
          result: 'VICTORY',
          points: `+${rewardPoints}`,
          time: 'Hace un momento'
        });
        localStorage.setItem(`pvp_history_${profile.uid}`, JSON.stringify(historyList.slice(0, 10)));
      }

      // Handle Player Level Up
      if (updatedXp >= profile.xpToNextLevel) {
        updatedXp -= profile.xpToNextLevel;
        updatedLevel += 1;
        sound.playHeal();
        alert(`🌟 ¡RANGO MEJORADO! Has alcanzado el Rango de Cazador ${updatedLevel}!`);
      }

      // Unlock next stage index
      if (!isArena && !isDungeon && activeCombatScenario.stageNumber === profile.maxStageReached) {
        updatedMaxStage = Math.min(scenarios.length, profile.maxStageReached + 1);
      }

      // Mission Progress ticking: WIN_COMBAT
      const updatedMissions = missions.map(m => {
        if (m.requirementType === 'WIN_COMBAT') {
          const currentCount = m.currentCount + 1;
          const isCompleted = currentCount >= m.targetCount;
          return { ...m, currentCount, isCompleted };
        }
        return m;
      });
      setMissions(updatedMissions);

      const updatedProfile = {
        ...profile,
        gold: updatedGold,
        crystals: updatedCrystals,
        xp: updatedXp,
        level: updatedLevel,
        wins: updatedWins,
        maxStageReached: updatedMaxStage
      };

      syncProfileData(updatedProfile, updatedMissions);
    } else {
      updatedLosses += 1;

      if (isArena) {
        const savedPoints = localStorage.getItem(`pvp_points_${profile.uid}`);
        const currentPoints = savedPoints ? parseInt(savedPoints, 10) : 1000;
        const penaltyPoints = 10;
        localStorage.setItem(`pvp_points_${profile.uid}`, Math.max(0, currentPoints - penaltyPoints).toString());

        // Append to history
        const savedHistory = localStorage.getItem(`pvp_history_${profile.uid}`);
        const historyList = savedHistory ? JSON.parse(savedHistory) : [];
        const opponentName = activeCombatScenario?.description || 'Invocador Desafiante';
        historyList.unshift({
          id: `h_custom_${Date.now()}`,
          opponent: opponentName,
          result: 'DEFEAT',
          points: `-${penaltyPoints}`,
          time: 'Hace un momento'
        });
        localStorage.setItem(`pvp_history_${profile.uid}`, JSON.stringify(historyList.slice(0, 10)));
      }

      const updatedProfile = {
        ...profile,
        losses: updatedLosses
      };
      syncProfileData(updatedProfile);
    }

    setActiveCombatScenario(null);
    if (isArena) {
      setActiveView('ARENA');
    } else if (isDungeon) {
      setActiveView('DUNGEON');
    } else {
      setActiveView('STAGE_SELECT');
    }
  };

  // Reset/Seed everything
  const handleResetData = async () => {
    if (!user) return;
    localStorage.clear();
    // Rebuild initial profile
    const starterProfile: UserProfile = {
      uid: user.uid,
      email: user.email || 'anonymous@shadowhunters.com',
      displayName: 'Cazador Novicio',
      level: 1,
      xp: 0,
      xpToNextLevel: 100,
      gold: 5000,
      crystals: 2000,
      summonScrolls: 20,
      wins: 0,
      losses: 0,
      playTime: 0,
      maxStageReached: 1,
      team: ['char_kaelen', 'char_ignis', 'char_aria'],
      unlockedCharacters: ['char_kaelen', 'char_ignis', 'char_aria', 'char_talon', 'char_marina'],
      unlockedScenarios: ['sc_1'],
      completedMissions: [],
    };
    
    setProfile(starterProfile);
    setMissions(defaultMissions);
    setGachaHistory([]);
    await saveUserDataToFirestore(user.uid, {
      ...starterProfile,
      missionsState: defaultMissions,
      gachaHistoryState: []
    });

    sound.playClick();
    alert('🔄 Los datos de tu cuenta han sido restablecidos con éxito.');
  };

  // Admin CMS actions triggers
  const handleAdminSaveCharacter = async (char: Character) => {
    const updated = [...characters];
    const index = updated.findIndex(c => c.id === char.id);
    if (index >= 0) {
      updated[index] = char;
    } else {
      updated.push(char);
    }
    setCharacters(updated);
    await saveCharacterToFirestore(char);
  };

  const handleAdminDeleteCharacter = async (charId: string) => {
    setCharacters(prev => prev.filter(c => c.id !== charId));
    await deleteCharacterFromFirestore(charId);
  };

  const handleAdminSaveScenario = async (stage: Scenario) => {
    const updated = [...scenarios];
    const index = updated.findIndex(s => s.id === stage.id);
    if (index >= 0) {
      updated[index] = stage;
    } else {
      updated.push(stage);
    }
    setScenarios(updated.sort((a, b) => a.stageNumber - b.stageNumber));
    await saveCampaignToFirestore(stage);
  };

  if (loading || !profile) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center text-slate-100 font-sans p-6">
        <div className="relative h-16 w-16 mb-4 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-slate-900 border-t-orange-500 animate-spin" />
          <Flame className="h-6 w-6 text-orange-400 animate-pulse" />
        </div>
        <h3 className="font-extrabold text-lg uppercase tracking-wider text-slate-200">FREE FIRE SUMMONERS</h3>
        <p className="text-xs text-slate-500 mt-1 font-mono">Conectando con bases de datos en la nube...</p>
      </div>
    );
  }

  // Get active combat cards
  const activeCombatSquad = characters.filter(c => profile.team.includes(c.id));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-between selection:bg-indigo-900 selection:text-indigo-100">
      
      {/* UNIVERSAL FREE FIRE SUMMONERS NAVIGATION HEADER */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/90 border-b border-slate-900/60 px-5 py-3">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          
          {/* Logo Free Fire Summoners */}
          <div 
            onClick={() => { sound.playClick(); setActiveView('LOBBY'); }}
            className="flex items-center gap-3 cursor-pointer select-none group"
          >
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-600 to-red-600 border border-orange-400/50 flex items-center justify-center shadow-lg shadow-orange-600/20 group-hover:scale-105 transition duration-300">
              <Flame className="h-6 w-6 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-wider text-white leading-none uppercase">FREE FIRE</h1>
              <p className="text-[10px] text-orange-500 uppercase font-bold tracking-widest leading-none mt-1">SUMMONERS</p>
            </div>
          </div>

          {/* Quick HUD values - Styled like the screenshot pills */}
          <div className="flex items-center gap-3">
            {/* Gold Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-950/30 border border-yellow-500/30 rounded-full text-xs font-mono">
              <div className="p-1 rounded-full bg-yellow-500/20">
                <Coins className="h-3.5 w-3.5 text-yellow-400" />
              </div>
              <span className="text-yellow-400 font-extrabold">
                {profile.gold >= 1000 ? `${(profile.gold / 1000).toFixed(0)}K` : profile.gold}
              </span>
            </div>

            {/* Crystals/Gem Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-950/30 border border-sky-500/30 rounded-full text-xs font-mono">
              <div className="p-1 rounded-full bg-sky-500/20">
                <Gem className="h-3.5 w-3.5 text-sky-400" />
              </div>
              <span className="text-sky-400 font-extrabold">{profile.crystals}</span>
            </div>

            {/* Scrolls Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-950/30 border border-purple-500/30 rounded-full text-xs font-mono">
              <div className="p-1 rounded-full bg-purple-500/20">
                <ScrollText className="h-3.5 w-3.5 text-purple-400" />
              </div>
              <span className="text-purple-400 font-extrabold">{profile.summonScrolls}</span>
            </div>
          </div>

          {/* Navigation links & Mute */}
          <div className="flex items-center gap-2">
            <button 
              onClick={handleToggleMute} 
              className="p-2 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-500 text-slate-400 hover:text-white transition"
              title={isMuted ? 'Desactivar Silencio' : 'Activar Silencio'}
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            {profile?.email === 'aliantheprogamer.15@gmail.com' && (
              <button 
                onClick={() => { sound.playClick(); setActiveView('ADMIN'); }}
                className={`p-2 rounded-xl border transition flex items-center gap-1 text-xs font-bold uppercase ${
                  activeView === 'ADMIN' 
                    ? 'bg-orange-650 border-orange-500 text-white shadow-md shadow-orange-500/10' 
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-500 text-slate-400 hover:text-white'
                }`}
              >
                <Settings className="h-4 w-4" /> Panel CMS
              </button>
            )}
          </div>
        </div>
      </header>

      {/* CORE VIEWPORT CAROUSEL ROUTER */}
      <main className="max-w-6xl mx-auto px-6 py-8 flex-grow w-full">
        
        {/* LOBBY VIEW - REDESIGNED FOR FREE FIRE SUMMONERS */}
        {activeView === 'LOBBY' && profile && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in text-white">
            {(() => {
              const selectedHero = characters.find(c => c.id === selectedHeroId) || characters[0] || defaultCharacters[0];
              const unlockedChars = characters.filter(c => profile.unlockedCharacters.includes(c.id));
              const currentIndex = unlockedChars.findIndex(c => c.id === selectedHero.id);
              const heroPower = Math.round(selectedHero.hp + selectedHero.atk * 4 + selectedHero.def * 2);

              const handlePrevHero = () => {
                sound.playClick();
                if (unlockedChars.length === 0) return;
                const prevIdx = (currentIndex - 1 + unlockedChars.length) % unlockedChars.length;
                const prevHero = unlockedChars[prevIdx];
                setSelectedHeroId(prevHero.id);
                sound.playVoice(prevHero.voiceLine);
              };

              const handleNextHero = () => {
                sound.playClick();
                if (unlockedChars.length === 0) return;
                const nextIdx = (currentIndex + 1) % unlockedChars.length;
                const nextHero = unlockedChars[nextIdx];
                setSelectedHeroId(nextHero.id);
                sound.playVoice(nextHero.voiceLine);
              };

              // Element theme details
              const getLobbyElementTheme = (element: string) => {
                switch (element) {
                  case 'FIRE':
                    return {
                      bgGradient: 'from-orange-950/40 via-slate-950 to-slate-950',
                      borderColor: 'border-orange-500/30',
                      textColor: 'text-orange-400',
                      badgeBg: 'bg-orange-500/10 border-orange-500/20 text-orange-400',
                      glowColor: 'rgba(249, 115, 22, 0.4)',
                      glowShadow: 'shadow-orange-500/10 hover:shadow-orange-500/20',
                      label: 'FUEGO',
                      emoji: '🔥',
                      particleEmojis: ['🔥', '✨', '⚡', '💥', '🔥'],
                      particleColor: 'text-orange-400/70',
                    };
                  case 'WATER':
                    return {
                      bgGradient: 'from-cyan-950/40 via-slate-950 to-slate-950',
                      borderColor: 'border-cyan-500/30',
                      textColor: 'text-cyan-400',
                      badgeBg: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400',
                      glowColor: 'rgba(6, 182, 212, 0.4)',
                      glowShadow: 'shadow-cyan-500/10 hover:shadow-cyan-500/20',
                      label: 'AGUA',
                      emoji: '💧',
                      particleEmojis: ['💧', '❄️', '✨', '🫧', '💧'],
                      particleColor: 'text-cyan-400/70',
                    };
                  case 'EARTH':
                    return {
                      bgGradient: 'from-amber-950/40 via-slate-950 to-slate-950',
                      borderColor: 'border-amber-600/30',
                      textColor: 'text-amber-500',
                      badgeBg: 'bg-amber-500/10 border-amber-500/20 text-amber-500',
                      glowColor: 'rgba(217, 119, 6, 0.4)',
                      glowShadow: 'shadow-amber-500/10 hover:shadow-amber-500/20',
                      label: 'TIERRA',
                      emoji: '⛰️',
                      particleEmojis: ['⛰️', '💎', '✨', '🪨', '💎'],
                      particleColor: 'text-amber-500/70',
                    };
                  case 'WIND':
                    return {
                      bgGradient: 'from-emerald-950/40 via-slate-950 to-slate-950',
                      borderColor: 'border-emerald-500/30',
                      textColor: 'text-emerald-400',
                      badgeBg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
                      glowColor: 'rgba(16, 185, 129, 0.4)',
                      glowShadow: 'shadow-emerald-500/10 hover:shadow-emerald-500/20',
                      label: 'VIENTO',
                      emoji: '💨',
                      particleEmojis: ['💨', '🍃', '✨', '🌪️', '🍃'],
                      particleColor: 'text-emerald-400/70',
                    };
                  case 'LIGHT':
                    return {
                      bgGradient: 'from-yellow-950/40 via-slate-950 to-slate-950',
                      borderColor: 'border-yellow-400/30',
                      textColor: 'text-yellow-400',
                      badgeBg: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400',
                      glowColor: 'rgba(234, 179, 8, 0.4)',
                      glowShadow: 'shadow-yellow-500/10 hover:shadow-yellow-500/20',
                      label: 'LUZ',
                      emoji: '☀️',
                      particleEmojis: ['☀️', '⭐', '✨', '💫', '☀️'],
                      particleColor: 'text-yellow-400/70',
                    };
                  case 'DARK':
                  default:
                    return {
                      bgGradient: 'from-purple-950/40 via-slate-950 to-slate-950',
                      borderColor: 'border-purple-500/30',
                      textColor: 'text-purple-400',
                      badgeBg: 'bg-purple-500/10 border-purple-500/20 text-purple-400',
                      glowColor: 'rgba(168, 85, 247, 0.4)',
                      glowShadow: 'shadow-purple-500/10 hover:shadow-purple-500/20',
                      label: 'OSCURIDAD',
                      emoji: '🌑',
                      particleEmojis: ['🌑', '👿', '✨', '🔮', '🌑'],
                      particleColor: 'text-purple-400/70',
                    };
                }
              };

              const theme = getLobbyElementTheme(selectedHero.element);

              const getRarityGlow = (rarity: string) => {
                switch (rarity) {
                  case 'LEGENDARY': return 'border-yellow-400/50 shadow-yellow-500/20 text-yellow-400';
                  case 'EPIC': return 'border-purple-400/50 shadow-purple-500/20 text-purple-400';
                  case 'RARE': return 'border-cyan-400/50 shadow-cyan-500/20 text-cyan-400';
                  default: return 'border-slate-400/50 shadow-slate-500/20 text-slate-300';
                }
              };

              const getRarityLabel = (rarity: string) => {
                switch (rarity) {
                  case 'LEGENDARY': return 'LEGENDARIO';
                  case 'EPIC': return 'ÉPICO';
                  case 'RARE': return 'RARO';
                  default: return 'COMÚN';
                }
              };

              return (
                <>
                  {/* LEFT COLUMN: PLAYER STATUS & QUICK NAVIGATION (3 / 12) */}
                  <div className="lg:col-span-3 space-y-4">
                    {/* INVOCADOR PROFILE HUD */}
                    <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/60 shadow-xl space-y-3 backdrop-blur-sm">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-slate-900 to-slate-800 border border-slate-700/50 flex items-center justify-center font-black text-lg text-orange-500 shadow-inner">
                          {profile.displayName ? profile.displayName.charAt(0).toUpperCase() : 'C'}
                        </div>
                        <div className="flex-grow min-w-0">
                          <h3 className="text-sm font-black tracking-wide truncate text-slate-100">
                            {profile.displayName || 'Cazador anónimo'}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[8px] font-black bg-orange-500/10 text-orange-400 border border-orange-500/20 px-1.5 py-0.2 rounded-full tracking-wider uppercase">
                              RANGO {profile.level}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono">
                              {profile.xp}/{profile.xpToNextLevel} XP
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* LEVEL XP PROGRESS BAR */}
                      <div className="space-y-1">
                        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                          <div 
                            className="bg-gradient-to-r from-orange-500 to-amber-400 h-full rounded-full shadow-inner transition-all duration-300"
                            style={{ width: `${Math.min(100, (profile.xp / profile.xpToNextLevel) * 100)}%` }}
                          />
                        </div>
                      </div>

                      {/* PLAYER STATISTICS FACT GRID */}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="bg-slate-950/40 border border-slate-900/60 rounded-xl p-2 flex items-center gap-2">
                          <Compass className="h-3.5 w-3.5 text-orange-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-wider">Etapa</span>
                            <span className="text-[10px] font-black font-mono text-white truncate block">
                              {profile.maxStageReached}/36
                            </span>
                          </div>
                        </div>

                        <div className="bg-slate-950/40 border border-slate-900/60 rounded-xl p-2 flex items-center gap-2">
                          <Users className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-wider">Héroes</span>
                            <span className="text-[10px] font-black font-mono text-white truncate block">
                              {profile.unlockedCharacters.length}/{characters.length}
                            </span>
                          </div>
                        </div>

                        <div className="bg-slate-950/40 border border-slate-900/60 rounded-xl p-2 flex items-center gap-2">
                          <Trophy className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-wider">Victorias</span>
                            <span className="text-[10px] font-black font-mono text-white truncate block">
                              {profile.wins}W
                            </span>
                          </div>
                        </div>

                        <div className="bg-slate-950/40 border border-slate-900/60 rounded-xl p-2 flex items-center gap-2">
                          <Play className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-wider">Tiempo</span>
                            <span className="text-[10px] font-black font-mono text-white block">
                              {(profile.playTime / 60).toFixed(0)} min
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* MENU DE ACCESO RAPIDO (MODERN BENTO BOX TILES) */}
                    <div className="space-y-2">
                      <h3 className="text-[9px] font-black tracking-widest text-slate-500 uppercase px-1">ACCESO RÁPIDO</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {/* INVOCAR */}
                        <div 
                          onClick={() => { sound.playClick(); setActiveView('PORTAL'); }}
                          className="relative overflow-hidden rounded-xl border border-purple-500/10 bg-purple-950/5 p-3 flex flex-col items-center justify-center text-center cursor-pointer hover:border-purple-500/30 hover:bg-purple-950/10 transition duration-150 group"
                        >
                          <Sparkles className="h-4.5 w-4.5 text-purple-400 group-hover:scale-110 transition duration-150" />
                          <span className="text-[9px] font-black tracking-wider text-purple-400 mt-1.5 uppercase">INVOCAR</span>
                        </div>

                        {/* HÉROES */}
                        <div 
                          onClick={() => { sound.playClick(); setActiveView('INVENTORY'); }}
                          className="relative overflow-hidden rounded-xl border border-cyan-500/10 bg-cyan-950/5 p-3 flex flex-col items-center justify-center text-center cursor-pointer hover:border-cyan-500/30 hover:bg-cyan-950/10 transition duration-150 group"
                        >
                          <Users className="h-4.5 w-4.5 text-cyan-400 group-hover:scale-110 transition duration-150" />
                          <span className="text-[9px] font-black tracking-wider text-cyan-400 mt-1.5 uppercase">HÉROES</span>
                        </div>

                        {/* TIENDA */}
                        <div 
                          onClick={() => { sound.playClick(); setActiveView('SHOP'); }}
                          className="relative overflow-hidden rounded-xl border border-amber-500/10 bg-amber-950/5 p-3 flex flex-col items-center justify-center text-center cursor-pointer hover:border-amber-500/30 hover:bg-amber-950/10 transition duration-150 group"
                        >
                          <ShoppingBag className="h-4.5 w-4.5 text-amber-400 group-hover:scale-110 transition duration-150" />
                          <span className="text-[9px] font-black tracking-wider text-amber-400 mt-1.5 uppercase">TIENDA</span>
                        </div>

                        {/* MISIONES */}
                        <div 
                          onClick={() => { sound.playClick(); setActiveView('MISSIONS'); }}
                          className="relative overflow-hidden rounded-xl border border-emerald-500/10 bg-emerald-950/5 p-3 flex flex-col items-center justify-center text-center cursor-pointer hover:border-emerald-500/30 hover:bg-emerald-950/10 transition duration-150 group"
                        >
                          <Clipboard className="h-4.5 w-4.5 text-emerald-400 group-hover:scale-110 transition duration-150" />
                          <span className="text-[9px] font-black tracking-wider text-emerald-400 mt-1.5 uppercase">MISIONES</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CENTER COLUMN: HERO PORTRAIT SHOWCASE (6 / 12) - THE ABSOLUTE CENTERPIECE */}
                  <div className="lg:col-span-6 flex flex-col gap-4">
                    
                    {/* MAJESTIC PORTRAIT VIEWPORT */}
                    <div 
                      className={`relative rounded-3xl overflow-hidden border bg-gradient-to-b aspect-[4/5] sm:h-[480px] w-full flex items-center justify-center shadow-2xl ${theme.bgGradient} ${theme.borderColor} ${theme.glowShadow} transition-all duration-500`}
                    >
                      {/* Grid background pattern */}
                      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

                      {/* Ambient background glow circle */}
                      <div 
                        className="absolute h-96 w-96 rounded-full opacity-20 filter blur-3xl pointer-events-none"
                        style={{ background: theme.glowColor }}
                      />

                      {/* Rotating elemental seal */}
                      <motion.div
                        className="absolute h-80 w-80 rounded-full border border-dashed border-white/5 flex items-center justify-center opacity-30 z-0 pointer-events-none"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                        style={{
                          background: `radial-gradient(circle, ${theme.glowColor} 0%, transparent 70%)`
                        }}
                      >
                        <div className="h-64 w-64 rounded-full border border-double border-white/10" />
                      </motion.div>

                      {/* Elemental Visual Particles floating upwards */}
                      {Array.from({ length: 15 }).map((_, idx) => {
                        const duration = 4 + (idx % 3) * 1.5;
                        const delay = (idx % 4) * 0.4;
                        const size = 12 + (idx % 3) * 6;
                        const left = `${(idx * 7) % 85 + 7}%`;
                        return (
                          <motion.span
                            key={idx}
                            className="absolute select-none pointer-events-none text-opacity-75 z-0"
                            style={{ left, fontSize: `${size}px`, bottom: '-5%' }}
                            animate={{
                              y: ['0px', '-450px'],
                              opacity: [0, 0.8, 0.8, 0],
                              x: [0, (idx % 2 === 0 ? 15 : -15) * Math.sin(idx), 0]
                            }}
                            transition={{ duration, repeat: Infinity, delay, ease: 'easeOut' }}
                          >
                            {theme.particleEmojis[idx % theme.particleEmojis.length]}
                          </motion.span>
                        );
                      })}

                      {/* Carousel Arrow Switchers */}
                      <button
                        onClick={(e) => { e.stopPropagation(); handlePrevHero(); }}
                        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 h-11 w-11 rounded-xl bg-slate-950/70 border border-white/10 text-white flex items-center justify-center hover:bg-slate-900 hover:border-white/20 transition active:scale-90 cursor-pointer"
                        title="Héroe anterior"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>

                      <button
                        onClick={(e) => { e.stopPropagation(); handleNextHero(); }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 h-11 w-11 rounded-xl bg-slate-950/70 border border-white/10 text-white flex items-center justify-center hover:bg-slate-900 hover:border-white/20 transition active:scale-90 cursor-pointer"
                        title="Siguiente héroe"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>

                      {/* Main Hero Portrait Wrapper (Subtle Idle breathing loop) */}
                      <motion.div
                        className="w-full h-full relative z-10 flex items-center justify-center p-8 select-none cursor-pointer"
                        animate={{
                          y: [0, -8, 0],
                          scale: [1, 1.015, 1],
                        }}
                        transition={{
                          duration: 5,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                        onClick={() => {
                          sound.playClick();
                          sound.playVoice(selectedHero.voiceLine);
                        }}
                        title="Haz clic para escuchar su voz"
                      >
                        <HeroPortrait 
                          character={selectedHero} 
                          className="w-full h-full object-contain filter drop-shadow-[0_20px_20px_rgba(0,0,0,0.85)]" 
                        />
                      </motion.div>
                    </div>

                    {/* BIG RED CTA BATTLE BUTTON - EPIC HERO DESIGN */}
                    <div className="w-full">
                      <button
                        onClick={() => {
                          sound.playClick();
                          setActiveView('STAGE_SELECT');
                        }}
                        className="w-full relative rounded-2xl overflow-hidden bg-gradient-to-r from-red-600 via-red-500 to-orange-600 border border-red-400/40 p-4 flex items-center justify-between text-left shadow-2xl hover:brightness-110 active:scale-[0.99] transition duration-200 group cursor-pointer"
                      >
                        {/* Shimmer gradient overlay */}
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.2)_0%,transparent_100%)] opacity-30 group-hover:scale-105 transition duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-white/15 to-orange-500/0 -translate-x-full group-hover:translate-x-full transition-all duration-1000 ease-out" />
                        
                        <div className="relative z-10 flex items-center gap-3">
                          {/* Glowing swords badge */}
                          <div className="h-10 w-10 rounded-xl bg-slate-950/40 border border-white/10 flex items-center justify-center shadow-inner group-hover:rotate-6 transition duration-300">
                            <Swords className="h-5 w-5 text-white animate-pulse" />
                          </div>
                          <div>
                            <h2 className="text-sm sm:text-base font-black tracking-wider text-white uppercase leading-none font-sans">
                              BATALLA DE CAMPAÑA
                            </h2>
                            <p className="text-[10px] text-red-100 font-medium tracking-wide mt-1 flex items-center gap-1.5">
                              <span>Bermuda • Etapa {profile.maxStageReached}</span>
                              <span className="h-1 w-1 rounded-full bg-red-200/50" />
                              <span>{profile.maxStageReached}/36 Completadas</span>
                            </p>
                          </div>
                        </div>

                        <div className="relative z-10 h-8 w-8 rounded-full bg-white/10 flex items-center justify-center text-white group-hover:bg-white/20 hover:scale-105 transition">
                          <ChevronRight className="h-4 w-4" />
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: HERO DETAILS, SELECTION TRAY & NOVEDADES (3 / 12) */}
                  <div className="lg:col-span-3 flex flex-col gap-4">
                    
                    {/* Glassmorphism Overlay HUD Card */}
                    <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800/60 rounded-2xl p-4 shadow-xl flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        {/* Rarity Pill */}
                        <span className={`text-[8px] font-black tracking-widest px-2 py-0.5 rounded border shadow-sm ${getRarityGlow(selectedHero.rarity)}`}>
                          {getRarityLabel(selectedHero.rarity)}
                        </span>

                        {/* Element Pill */}
                        <span className={`text-[8px] font-black tracking-wider px-2 py-0.5 rounded border ${theme.badgeBg}`}>
                          {theme.emoji} {theme.label}
                        </span>
                      </div>

                      {/* Name and subtitle */}
                      <div className="mt-1">
                        <h2 className="text-lg font-black tracking-tight text-white leading-none">
                          {selectedHero.name.split(',')[0]}
                        </h2>
                        {selectedHero.name.includes(',') && (
                          <p className="text-[9px] text-slate-400 font-bold tracking-wide mt-0.5 uppercase">
                            {selectedHero.name.substring(selectedHero.name.indexOf(',') + 1).trim()}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-white/5 pt-2 mt-1">
                        {/* Level Display */}
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-slate-400 font-bold uppercase font-mono">Nivel:</span>
                          <span className="text-xs text-yellow-400 font-black font-mono">{selectedHero.level}</span>
                        </div>

                        {/* Combat Power (Poder) */}
                        <div className="flex items-center gap-1 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-2 py-0.5">
                          <span className="text-[8px] text-yellow-400 font-black font-mono">PODER:</span>
                          <span className="text-xs text-yellow-400 font-black font-mono">{heroPower.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* QUICK SELECTOR HORIZONTAL TRAY */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[9px] font-black tracking-widest text-slate-500 uppercase">MIS CAZADORES</span>
                        <span className="text-[9px] text-slate-400 font-bold font-mono">
                          {currentIndex + 1}/{unlockedChars.length}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                        {unlockedChars.map((char) => {
                          const isSelected = char.id === selectedHero.id;
                          const charTheme = getLobbyElementTheme(char.element);
                          const charPower = Math.round(char.hp + char.atk * 4 + char.def * 2);

                          return (
                            <div 
                              key={char.id}
                              onClick={() => {
                                sound.playClick();
                                setSelectedHeroId(char.id);
                                sound.playVoice(char.voiceLine);
                              }}
                              className={`relative h-11 w-11 rounded-xl overflow-hidden border cursor-pointer flex-shrink-0 transition-all duration-300 ${
                                isSelected 
                                  ? `scale-105 border-white ring-2 ${charTheme.textColor} ${charTheme.glowShadow}` 
                                  : 'border-slate-800 hover:border-slate-500 opacity-60 hover:opacity-100'
                              }`}
                              title={`${char.name.split(',')[0]} (Poder: ${charPower})`}
                            >
                              <img 
                                src={
                                  ['char_kaelen', 'char_ignis', 'char_aria', 'char_talon', 'char_marina', 'char_aurelia', 'char_balthazar', 'char_valerie'].includes(char.id)
                                    ? `/characters/${char.id}.jpg`
                                    : `/characters/${char.id}.png`
                                } 
                                alt={char.name} 
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%230c111c"/><path d="M25,85 C25,65 35,60 50,60 C65,60 75,65 75,85 Z" fill="%23f97316" opacity="0.9"/><circle cx="50" cy="40" r="16" fill="%23f97316" opacity="0.9"/></svg>`;
                                }}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover" 
                              />
                              <div className="absolute top-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-slate-950/70 border border-white/10 flex items-center justify-center text-[7px]">
                                {charTheme.emoji}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* NEWS FLASH SYSTEM NOVEDADES */}
                    <div className="space-y-1.5">
                      <h3 className="text-[9px] font-black tracking-widest text-slate-500 uppercase px-1">NOVEDADES</h3>
                      <div className="space-y-1.5">
                        <div className="p-2.5 rounded-xl bg-slate-900/40 border border-slate-900/60 flex items-center gap-2 hover:border-orange-500/20 transition duration-150 cursor-pointer">
                          <Flame className="h-3.5 w-3.5 text-orange-400 shrink-0" />
                          <div className="min-w-0">
                            <h4 className="text-[10px] font-bold text-white truncate">¡Evento Activo!</h4>
                            <p className="text-[9px] text-slate-400 truncate mt-0.5">Completa misiones para ganar cristales.</p>
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl bg-slate-900/40 border border-slate-900/60 flex items-center gap-2 hover:border-sky-500/20 transition duration-150 cursor-pointer">
                          <Sparkles className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                          <div className="min-w-0">
                            <h4 className="text-[10px] font-bold text-white truncate">Cazador OVER</h4>
                            <p className="text-[9px] text-slate-400 truncate mt-0.5">Tanque glacial ya en el portal.</p>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* CAMPAIGN STAGE SELECT */}
        {activeView === 'STAGE_SELECT' && (
          <div className="space-y-8">
            <div className="border-b border-slate-900 pb-4">
              <h2 className="text-2xl font-black uppercase tracking-wider">Modo Campaña: El Origen de las Sombras</h2>
              <p className="text-xs text-slate-400 mt-1">Completa los 10 escenarios originales en orden para derrotar al Emperador Golgoth.</p>
            </div>

            {/* Vertically mapped timeline/path */}
            <div className="space-y-6 max-w-xl mx-auto">
              {scenarios.map((stage) => {
                const isUnlocked = stage.stageNumber <= profile.maxStageReached;
                const isCompleted = stage.stageNumber < profile.maxStageReached;
                return (
                  <div 
                    key={stage.id}
                    className={`relative p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition duration-300 ${
                      isUnlocked 
                        ? 'bg-slate-900/60 border-slate-800 hover:border-indigo-500/50' 
                        : 'bg-slate-950/20 border-slate-950/40 opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Round badge indicator */}
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold shrink-0 border ${
                        isCompleted ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-400' :
                        isUnlocked ? 'bg-indigo-950/60 border-indigo-500/30 text-indigo-400' : 'bg-slate-950 border-slate-900 text-slate-600'
                      }`}>
                        {stage.stageNumber}
                      </div>

                      <div>
                        <h4 className="font-bold text-sm text-slate-200 flex items-center gap-2">
                          {stage.name}
                          {isCompleted && (
                            <span className="text-[9px] bg-emerald-950 text-emerald-400 px-1.5 py-0.2 rounded border border-emerald-500/20 font-bold uppercase">
                              Completado
                            </span>
                          )}
                        </h4>
                        <p className="text-xs text-slate-400 mt-1 leading-normal max-w-sm">{stage.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between pt-3 sm:pt-0 border-t sm:border-0 border-slate-800">
                      <div className="text-left sm:text-right">
                        <span className="text-[9px] text-slate-500 block uppercase font-mono">Recompensa</span>
                        <span className="font-mono font-bold text-xs text-amber-400">+{stage.rewards.gold} Gold 🪙</span>
                      </div>

                      {isUnlocked ? (
                        <button 
                          onClick={() => {
                            sound.playClick();
                            setActiveCombatScenario(stage);
                            setActiveView('COMBAT');
                          }}
                          className="bg-indigo-650 hover:bg-indigo-500 text-white text-xs font-bold py-2 px-5 rounded-xl shadow-md transition flex items-center gap-1"
                        >
                          Luchar <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5 bg-slate-950 border border-slate-900 px-4 py-2 rounded-xl cursor-not-allowed">
                          <Lock className="h-3.5 w-3.5" /> Bloqueado
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ACTIVE COMBAT VIEWPORT */}
        {activeView === 'COMBAT' && activeCombatScenario && (
          <CombatScreen 
            playerTeam={activeCombatSquad} 
            enemies={activeCombatScenario.enemies} 
            storyIntro={activeCombatScenario.storyIntro}
            storyOutro={activeCombatScenario.storyOutro}
            stageName={activeCombatScenario.name}
            rewards={activeCombatScenario.rewards}
            onBattleEnd={handleBattleEnd}
          />
        )}

        {/* GACHA VIEWPORT */}
        {activeView === 'PORTAL' && (
          <GachaScreen 
            scrolls={profile.summonScrolls}
            crystals={profile.crystals}
            allCharacters={characters}
            unlockedCharacterIds={profile.unlockedCharacters}
            history={gachaHistory}
            onSummon={handleSummonCharacters}
          />
        )}

        {/* INVENTORY VIEWPORT */}
        {activeView === 'INVENTORY' && (
          <InventoryScreen 
            characters={characters.filter(c => profile.unlockedCharacters.includes(c.id))} 
            activeTeamIds={profile.team}
            gold={profile.gold}
            evoStones={profile.crystals} // uses crystals for evo
            onUpdateTeam={(teamIds) => syncProfileData({ ...profile, team: teamIds })}
            onUpgradeCharacter={handleUpgradeCharacter}
            onEvolveCharacter={handleEvolveCharacter}
            onFavoriteToggle={handleFavoriteToggle}
            selectedCharId={selectedHeroId}
            onSelectCharacter={(id) => {
              setSelectedHeroId(id);
              const char = characters.find(c => c.id === id);
              if (char) {
                sound.playVoice(char.voiceLine);
              }
            }}
          />
        )}

        {/* SHOP VIEWPORT */}
        {activeView === 'SHOP' && (
          <ShopScreen 
            items={shopItems}
            gold={profile.gold}
            onBuyItem={handleBuyShopItem}
          />
        )}

        {/* MISSIONS VIEWPORT */}
        {activeView === 'MISSIONS' && (
          <MissionsScreen 
            missions={missions}
            onClaimReward={handleClaimReward}
          />
        )}

        {/* PROFILE VIEWPORT */}
        {activeView === 'PROFILE' && (
          <ProfileScreen 
            profile={profile}
            charactersCount={characters.length}
            unlockedCount={profile.unlockedCharacters.length}
            totalStagesCount={scenarios.length}
            onLogout={() => {
              setUser(null);
              setProfile(null);
              alert('👋 Has cerrado sesión con éxito de tu perfil de Cazador.');
            }}
            onResetData={handleResetData}
          />
        )}

        {/* ADMIN VIEWPORT */}
        {activeView === 'ADMIN' && profile?.email === 'aliantheprogamer.15@gmail.com' && (
          <AdminPanel 
            characters={characters}
            enemies={defaultScenarios.flatMap(s => s.enemies)} // retrieve enemies
            scenarios={scenarios}
            shopItems={shopItems}
            missions={missions}
            onSaveCharacter={handleAdminSaveCharacter}
            onDeleteCharacter={handleAdminDeleteCharacter}
            onSaveScenario={handleAdminSaveScenario}
            onSaveShopItem={async (item) => {
              setShopItems(prev => prev.map(i => i.id === item.id ? item : i));
              await saveShopItemToFirestore(item);
            }}
            onSaveMission={(mission) => {
              setMissions(prev => prev.map(m => m.id === mission.id ? mission : m));
            }}
          />
        )}

        {/* ARENA VIEWPORT */}
        {activeView === 'ARENA' && (
          <ArenaScreen 
            profile={profile}
            allCharacters={characters}
            onStartPvP={(rivalTeam, rivalName, rewards) => {
              const arenaScenario: Scenario = {
                id: 'arena_pvp',
                name: 'Arena de Leyendas',
                description: rivalName,
                stageNumber: 999,
                enemies: rivalTeam,
                rewards: {
                  gold: rewards.gold,
                  crystals: rewards.crystals,
                  playerXp: rewards.xp
                },
                storyIntro: `¡Has ingresado a la arena para desafiar a ${rivalName}! Prepárate para el duelo del siglo.`,
                storyOutro: `¡Victoria absoluta! Has derrotado al escuadrón de ${rivalName} y reclamado tus puntos de honor.`
              };
              setActiveCombatScenario(arenaScenario);
              setActiveView('COMBAT');
            }}
          />
        )}

        {/* DUNGEON VIEWPORT */}
        {activeView === 'DUNGEON' && (
          <DungeonScreen 
            profile={profile}
            allCharacters={characters}
            onStartDungeon={(dungeonEnemies, dungeonName, rewards) => {
              const dungeonScenario: Scenario = {
                id: 'dg_combat',
                name: dungeonName,
                description: 'Desafío del Gremio de Cazadores',
                stageNumber: 888,
                enemies: dungeonEnemies,
                rewards: {
                  gold: rewards.gold,
                  crystals: rewards.crystals,
                  playerXp: rewards.xp
                },
                storyIntro: `¡Has penetrado las profundidades del ${dungeonName}! Los guardianes se alzan para detener tu avance...`,
                storyOutro: `¡El núcleo de poder del ${dungeonName} ha colapsado! El guardián supremo ha sido erradicado y has saqueado su tesoro.`
              };
              setActiveCombatScenario(dungeonScenario);
              setActiveView('COMBAT');
            }}
          />
        )}

        {/* GUILD VIEWPORT */}
        {activeView === 'GUILD' && (
          <GuildScreen 
            profile={profile}
            gold={profile.gold}
            onUpdateGold={(amount) => {
              const updatedProfile = { ...profile, gold: profile.gold + amount };
              syncProfileData(updatedProfile);
            }}
            onSyncProfile={(updatedProfile) => {
              syncProfileData(updatedProfile);
            }}
          />
        )}

      </main>

      {/* UNIVERSAL FLOATING GLASS FOOTER BAR - 10 PREMIUM TABS */}
      <footer className="sticky bottom-0 z-50 backdrop-blur-md bg-slate-950/95 border-t border-slate-900/80 px-2 py-2.5">
        <div className="max-w-6xl mx-auto overflow-x-auto flex items-center justify-start sm:justify-between gap-1 pb-1 sm:pb-0 scrollbar-none">
          
          {/* TAB 1: INICIO */}
          <button 
            onClick={() => { sound.playClick(); setActiveView('LOBBY'); }}
            className={`flex-shrink-0 min-w-[72px] sm:flex-1 flex flex-col items-center py-1 rounded-xl transition ${
              activeView === 'LOBBY' ? 'text-orange-500 font-black scale-105 drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Compass className="h-4.5 w-4.5 mb-1" />
            <span className="text-[8px] uppercase tracking-widest font-bold">INICIO</span>
          </button>

          {/* TAB 2: CAMPAÑA */}
          <button 
            onClick={() => { sound.playClick(); setActiveView('STAGE_SELECT'); }}
            className={`flex-shrink-0 min-w-[72px] sm:flex-1 flex flex-col items-center py-1 rounded-xl transition ${
              activeView === 'STAGE_SELECT' || activeView === 'COMBAT' ? 'text-orange-500 font-black scale-105 drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Swords className="h-4.5 w-4.5 mb-1" />
            <span className="text-[8px] uppercase tracking-widest font-bold">CAMPAÑA</span>
          </button>

          {/* TAB 3: HÉROES */}
          <button 
            onClick={() => { sound.playClick(); setActiveView('INVENTORY'); }}
            className={`flex-shrink-0 min-w-[72px] sm:flex-1 flex flex-col items-center py-1 rounded-xl transition ${
              activeView === 'INVENTORY' ? 'text-orange-500 font-black scale-105 drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="h-4.5 w-4.5 mb-1" />
            <span className="text-[8px] uppercase tracking-widest font-bold">HÉROES</span>
          </button>

          {/* TAB 4: INVOCAR */}
          <button 
            onClick={() => { sound.playClick(); setActiveView('PORTAL'); }}
            className={`flex-shrink-0 min-w-[72px] sm:flex-1 flex flex-col items-center py-1 rounded-xl transition ${
              activeView === 'PORTAL' ? 'text-orange-500 font-black scale-105 drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="h-4.5 w-4.5 mb-1" />
            <span className="text-[8px] uppercase tracking-widest font-bold">INVOCAR</span>
          </button>

          {/* TAB 5: DUNGEON */}
          <button 
            onClick={() => { sound.playClick(); setActiveView('DUNGEON'); }}
            className={`flex-shrink-0 min-w-[72px] sm:flex-1 flex flex-col items-center py-1 rounded-xl transition ${
              activeView === 'DUNGEON' ? 'text-orange-500 font-black scale-105 drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Castle className="h-4.5 w-4.5 mb-1" />
            <span className="text-[8px] uppercase tracking-widest font-bold">DUNGEON</span>
          </button>

          {/* TAB 6: ARENA */}
          <button 
            onClick={() => { sound.playClick(); setActiveView('ARENA'); }}
            className={`flex-shrink-0 min-w-[72px] sm:flex-1 flex flex-col items-center py-1 rounded-xl transition ${
              activeView === 'ARENA' ? 'text-orange-500 font-black scale-105 drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Trophy className="h-4.5 w-4.5 mb-1" />
            <span className="text-[8px] uppercase tracking-widest font-bold">ARENA</span>
          </button>

          {/* TAB 7: MISIONES */}
          <button 
            onClick={() => { sound.playClick(); setActiveView('MISSIONS'); }}
            className={`flex-shrink-0 min-w-[72px] sm:flex-1 flex flex-col items-center py-1 rounded-xl transition ${
              activeView === 'MISSIONS' ? 'text-orange-500 font-black scale-105 drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clipboard className="h-4.5 w-4.5 mb-1" />
            <span className="text-[8px] uppercase tracking-widest font-bold">MISIONES</span>
          </button>

          {/* TAB 8: TIENDA */}
          <button 
            onClick={() => { sound.playClick(); setActiveView('SHOP'); }}
            className={`flex-shrink-0 min-w-[72px] sm:flex-1 flex flex-col items-center py-1 rounded-xl transition ${
              activeView === 'SHOP' ? 'text-orange-500 font-black scale-105 drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShoppingBag className="h-4.5 w-4.5 mb-1" />
            <span className="text-[8px] uppercase tracking-widest font-bold">TIENDA</span>
          </button>

          {/* TAB 9: GUILD */}
          <button 
            onClick={() => { sound.playClick(); setActiveView('GUILD'); }}
            className={`flex-shrink-0 min-w-[72px] sm:flex-1 flex flex-col items-center py-1 rounded-xl transition ${
              activeView === 'GUILD' ? 'text-orange-500 font-black scale-105 drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="h-4.5 w-4.5 mb-1" />
            <span className="text-[8px] uppercase tracking-widest font-bold">GUILD</span>
          </button>

          {/* TAB 10: PASE */}
          <button 
            onClick={() => { sound.playClick(); setActiveView('PROFILE'); }}
            className={`flex-shrink-0 min-w-[72px] sm:flex-1 flex flex-col items-center py-1 rounded-xl transition ${
              activeView === 'PROFILE' ? 'text-orange-500 font-black scale-105 drop-shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserIcon className="h-4.5 w-4.5 mb-1" />
            <span className="text-[8px] uppercase tracking-widest font-bold">PERFIL</span>
          </button>

        </div>
      </footer>

    </div>
  );
}
