import React, { useState, useEffect, useRef } from 'react';
import { Character, Enemy, Skill, ElementType } from '../types';
import { sound } from '../utils/sound';
import { 
  Sword, Shield, Heart, Zap, Play, Trophy, RotateCcw, Volume2, VolumeX, Eye, 
  ArrowLeft, MessageSquare, Sparkles, Coins, Gem, ArrowRight, ShieldCheck, 
  Flame, Droplet, Wind, Snowflake, Sun, Skull
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import HeroPortrait from './HeroPortrait';

interface CombatScreenProps {
  playerTeam: Character[];
  enemies: Enemy[];
  storyIntro: string;
  storyOutro: string;
  stageName: string;
  rewards: { gold: number; crystals: number; playerXp: number };
  onBattleEnd: (result: 'VICTORY' | 'DEFEAT', rewardsGained?: { gold: number; crystals: number; xp: number }) => void;
}

interface ActiveCombatant {
  uid: string; // unique combat id
  id: string; // template id
  name: string;
  isPlayer: boolean;
  element: ElementType;
  maxHp: number;
  hp: number;
  maxEnergy: number;
  energy: number;
  atk: number;
  def: number;
  spd: number;
  skills: Skill[];
  ultimate: Skill;
  imageUrl: string;
  // Status states
  shield: number;
  burnTurns: number;
  poisonTurns: number;
  freezeTurns: number;
  stunTurns: number;
  defending: boolean;
  dodging: boolean;
  // Visual states
  isAttacking: boolean;
  isHit: boolean;
  isHealed: boolean;
}

interface FloatingText {
  id: string;
  text: string;
  type: 'DAMAGE' | 'CRIT' | 'HEAL' | 'SHIELD' | 'MISS' | 'STATUS';
  x: number;
  y: number;
}

// Elemental affinity calculator
// FIRE -> WIND -> EARTH -> WATER -> FIRE
// LIGHT <-> DARK
export const getElementAffinity = (attacker: ElementType, defender: ElementType): number => {
  if (attacker === 'FIRE' && defender === 'WIND') return 1.3;
  if (attacker === 'WIND' && defender === 'EARTH') return 1.3;
  if (attacker === 'EARTH' && defender === 'WATER') return 1.3;
  if (attacker === 'WATER' && defender === 'FIRE') return 1.3;
  
  if (attacker === 'LIGHT' && defender === 'DARK') return 1.3;
  if (attacker === 'DARK' && defender === 'LIGHT') return 1.3;

  // Weaknesses
  if (attacker === 'WIND' && defender === 'FIRE') return 0.8;
  if (attacker === 'EARTH' && defender === 'WIND') return 0.8;
  if (attacker === 'WATER' && defender === 'EARTH') return 0.8;
  if (attacker === 'FIRE' && defender === 'WATER') return 0.8;

  return 1.0;
};

export default function CombatScreen({ 
  playerTeam, 
  enemies, 
  storyIntro, 
  storyOutro, 
  stageName,
  rewards, 
  onBattleEnd 
}: CombatScreenProps) {
  
  const [battleState, setBattleState] = useState<'INTRO' | 'BATTLE' | 'OUTRO' | 'VICTORY' | 'DEFEAT'>('INTRO');
  const [combatants, setCombatants] = useState<ActiveCombatant[]>([]);
  const [turnIndex, setTurnIndex] = useState<number>(0);
  const [selectedTargetUid, setSelectedTargetUid] = useState<string>('');
  const [actionLog, setActionLog] = useState<string[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [isMuted, setIsMuted] = useState(sound.getMuted());
  
  // Cinematic and game feel states
  const [shakeScreen, setShakeScreen] = useState(false);
  const [activeCinematicUlt, setActiveCinematicUlt] = useState<ActiveCombatant | null>(null);
  const [particles, setParticles] = useState<{ id: string; x: number; y: number; color: string; size: number; vx: number; vy: number }[]>([]);
  const [isChestOpen, setIsChestOpen] = useState(false);
  const [legendaryReward, setLegendaryReward] = useState<{ name: string; type: string; rarity: string; stat: string } | null>(null);
  
  const logEndRef = useRef<HTMLDivElement>(null);

  // Refs to always hold the absolute latest state and avoid stale closures in timeouts
  const combatantsRef = useRef<ActiveCombatant[]>([]);
  const turnIndexRef = useRef<number>(0);
  const initializedStageRef = useRef<string | null>(null);

  const updateCombatants = (newCombatants: ActiveCombatant[] | ((prev: ActiveCombatant[]) => ActiveCombatant[])) => {
    if (typeof newCombatants === 'function') {
      setCombatants(prev => {
        const updated = newCombatants(prev);
        combatantsRef.current = updated;
        return updated;
      });
    } else {
      combatantsRef.current = newCombatants;
      setCombatants(newCombatants);
    }
  };

  const updateTurnIndex = (newIndex: number | ((prev: number) => number)) => {
    if (typeof newIndex === 'function') {
      setTurnIndex(prev => {
        const updated = newIndex(prev);
        turnIndexRef.current = updated;
        return updated;
      });
    } else {
      turnIndexRef.current = newIndex;
      setTurnIndex(newIndex);
    }
  };

  // Initialize combatants
  useEffect(() => {
    if (initializedStageRef.current === stageName) {
      return;
    }
    initializedStageRef.current = stageName;

    // Play dark combat ambient track automatically
    sound.startMusic();
    
    const activePlayers: ActiveCombatant[] = playerTeam.map((c, index) => ({
      uid: `player_${c.id}_${index}`,
      id: c.id,
      name: c.name.split(',')[0],
      isPlayer: true,
      element: c.element,
      maxHp: c.hp,
      hp: c.hp,
      maxEnergy: c.maxEnergy,
      energy: 50, // Start battle with 50 energy
      atk: c.atk,
      def: c.def,
      spd: c.spd,
      skills: c.skills,
      ultimate: c.ultimate,
      imageUrl: c.imageUrl,
      shield: 0,
      burnTurns: 0,
      poisonTurns: 0,
      freezeTurns: 0,
      stunTurns: 0,
      defending: false,
      dodging: false,
      isAttacking: false,
      isHit: false,
      isHealed: false,
    }));

    const activeEnemies: ActiveCombatant[] = enemies.map((e, index) => ({
      uid: `enemy_${e.id}_${index}`,
      id: e.id,
      name: e.name,
      isPlayer: false,
      element: e.element,
      maxHp: e.hp,
      hp: e.hp,
      maxEnergy: 100,
      energy: 20, // Start with some energy
      atk: e.atk,
      def: e.def,
      spd: e.spd,
      skills: e.skills,
      ultimate: e.skills[0] || { id: 'generic_ult', name: 'Rage Burst', description: '', damageMultiplier: 1.8, energyCost: 50 }, // fallback
      imageUrl: e.imageUrl,
      shield: 0,
      burnTurns: 0,
      poisonTurns: 0,
      freezeTurns: 0,
      stunTurns: 0,
      defending: false,
      dodging: false,
      isAttacking: false,
      isHit: false,
      isHealed: false,
    }));

    // Combine and sort by speed descending
    const all = [...activePlayers, ...activeEnemies].sort((a, b) => b.spd - a.spd);
    updateCombatants(all);
    updateTurnIndex(0);
    
    // Choose first enemy as default target
    const firstEnemy = all.find(c => !c.isPlayer && c.hp > 0);
    if (firstEnemy) {
      setSelectedTargetUid(firstEnemy.uid);
    }
    
    setActionLog([`🔥 Batalla iniciada en ${stageName}!`, `⌛ Turno de acción ordenado por Velocidad.`]);
  }, [playerTeam, enemies]);

  // Scroll log to bottom
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [actionLog]);

  // Restart battle functionality
  const restartBattle = () => {
    sound.playClick();
    sound.startMusic();
    
    const activePlayers: ActiveCombatant[] = playerTeam.map((c, index) => ({
      uid: `player_${c.id}_${index}`,
      id: c.id,
      name: c.name.split(',')[0],
      isPlayer: true,
      element: c.element,
      maxHp: c.hp,
      hp: c.hp,
      maxEnergy: c.maxEnergy,
      energy: 50,
      atk: c.atk,
      def: c.def,
      spd: c.spd,
      skills: c.skills,
      ultimate: c.ultimate,
      imageUrl: c.imageUrl,
      shield: 0,
      burnTurns: 0,
      poisonTurns: 0,
      freezeTurns: 0,
      stunTurns: 0,
      defending: false,
      dodging: false,
      isAttacking: false,
      isHit: false,
      isHealed: false,
    }));

    const activeEnemies: ActiveCombatant[] = enemies.map((e, index) => ({
      uid: `enemy_${e.id}_${index}`,
      id: e.id,
      name: e.name,
      isPlayer: false,
      element: e.element,
      maxHp: e.hp,
      hp: e.hp,
      maxEnergy: 100,
      energy: 20,
      atk: e.atk,
      def: e.def,
      spd: e.spd,
      skills: e.skills,
      ultimate: e.skills[0] || { id: 'generic_ult', name: 'Rage Burst', description: '', damageMultiplier: 1.8, energyCost: 50 },
      imageUrl: e.imageUrl,
      shield: 0,
      burnTurns: 0,
      poisonTurns: 0,
      freezeTurns: 0,
      stunTurns: 0,
      defending: false,
      dodging: false,
      isAttacking: false,
      isHit: false,
      isHealed: false,
    }));

    const sorted = [...activePlayers, ...activeEnemies].sort((a, b) => b.spd - a.spd);
    updateCombatants(sorted);
    updateTurnIndex(0);
    setActionLog([`🔥 ¡La batalla por la supervivencia ha sido REINICIADA!`]);
    setFloatingTexts([]);
    setBattleState('BATTLE');
    setIsChestOpen(false);
    setLegendaryReward(null);

    const firstEnemy = sorted.find(c => !c.isPlayer && c.hp > 0);
    if (firstEnemy) {
      setSelectedTargetUid(firstEnemy.uid);
    }
  };

  const activeActor = combatants[turnIndex];

  // Enemy AI Logic loop (triggers when active actor is enemy)
  useEffect(() => {
    if (battleState !== 'BATTLE') return;
    if (!activeActor) return;

    if (!activeActor.isPlayer) {
      // Small timeout for enemy realistic action delay
      const timer = setTimeout(() => {
        executeEnemyTurn();
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [turnIndex, battleState, combatants]);

  const toggleMute = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  // Add floating message overlay
  const triggerFloatingText = (text: string, type: FloatingText['type'], isPlayerSide: boolean) => {
    const id = Math.random().toString();
    // Random offset on target side
    const x = isPlayerSide ? 25 + Math.random() * 20 : 65 + Math.random() * 20;
    const y = 30 + Math.random() * 25;
    
    setFloatingTexts(prev => [...prev, { id, text, type, x, y }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(t => t.id !== id));
    }, 1200);
  };

  // Turn transitions & Status Tick
  const advanceTurn = (currentCombatants: ActiveCombatant[]) => {
    // Check win/loss first
    const playersAlive = currentCombatants.filter(c => c.isPlayer && c.hp > 0);
    const enemiesAlive = currentCombatants.filter(c => !c.isPlayer && c.hp > 0);

    if (enemiesAlive.length === 0) {
      sound.playHeal();
      setBattleState('OUTRO');
      return;
    }
    
    if (playersAlive.length === 0) {
      setBattleState('DEFEAT');
      return;
    }

    // Find next turn index using the LATEST turnIndex ref to prevent skipping or double turns
    let nextIndex = (turnIndexRef.current + 1) % currentCombatants.length;
    
    // Skip dead actors or apply altered states ticks
    let attempts = 0;
    while (currentCombatants[nextIndex].hp <= 0 && attempts < currentCombatants.length) {
      nextIndex = (nextIndex + 1) % currentCombatants.length;
      attempts++;
    }

    updateTurnIndex(nextIndex);
    const nextActor = currentCombatants[nextIndex];

    // Reset temporary defenses / dodge
    let updated = currentCombatants.map((c, i) => {
      if (i === nextIndex) {
        return { ...c, defending: false, dodging: false };
      }
      return c;
    });

    // Apply Poison & Burn tick on next actor if active
    if (nextActor.burnTurns > 0 || nextActor.poisonTurns > 0) {
      let tickDamage = 0;
      let conditions: string[] = [];
      
      if (nextActor.burnTurns > 0) {
        const burnDmg = Math.round(nextActor.maxHp * 0.05);
        tickDamage += burnDmg;
        conditions.push(`Quemadura (🔥 -${burnDmg} HP)`);
      }
      if (nextActor.poisonTurns > 0) {
        const poisonDmg = Math.round(nextActor.maxHp * 0.08);
        tickDamage += poisonDmg;
        conditions.push(`Veneno (☠️ -${poisonDmg} HP)`);
      }

      updated = updated.map((c, idx) => {
        if (idx === nextIndex) {
          const newHp = Math.max(0, c.hp - tickDamage);
          return {
            ...c,
            hp: newHp,
            burnTurns: Math.max(0, c.burnTurns - 1),
            poisonTurns: Math.max(0, c.poisonTurns - 1),
            isHit: true
          };
        }
        return c;
      });

      setActionLog(prev => [...prev, `⚠️ ${nextActor.name} sufre ${conditions.join(' y ')}.`]);
      triggerFloatingText(`-${tickDamage} Daño de Estado`, 'DAMAGE', nextActor.isPlayer);
      sound.playHit(false);

      // Reset animation hit
      setTimeout(() => {
        updateCombatants(prev => prev.map(c => c.uid === nextActor.uid ? { ...c, isHit: false } : c));
      }, 500);

      // Check if actor died from status ticks
      const activeActorAfterTick = updated[nextIndex];
      if (activeActorAfterTick.hp <= 0) {
        setActionLog(prev => [...prev, `☠️ ${nextActor.name} ha sucumbido ante el daño de estado.`]);
        updateCombatants(updated);
        
        const checkedPlayersAlive = updated.filter(c => c.isPlayer && c.hp > 0);
        const checkedEnemiesAlive = updated.filter(c => !c.isPlayer && c.hp > 0);

        if (checkedEnemiesAlive.length === 0) {
          sound.playHeal();
          setBattleState('OUTRO');
          return;
        }
        if (checkedPlayersAlive.length === 0) {
          setBattleState('DEFEAT');
          return;
        }
        
        setTimeout(() => advanceTurn(updated), 1000);
        return;
      }
    }

    // Handle Freeze or Stun skip
    if (nextActor.freezeTurns > 0 || nextActor.stunTurns > 0) {
      updated = updated.map((c, idx) => {
        if (idx === nextIndex) {
          return {
            ...c,
            freezeTurns: Math.max(0, c.freezeTurns - 1),
            stunTurns: Math.max(0, c.stunTurns - 1)
          };
        }
        return c;
      });

      setActionLog(prev => [...prev, `❄️ ${nextActor.name} está congelado/aturdido y pierde su turno.`]);
      triggerFloatingText('ATURDIDO', 'STATUS', nextActor.isPlayer);
      
      updateCombatants(updated);
      // Recursively advance again since this actor skipped
      setTimeout(() => advanceTurn(updated), 1000);
      return;
    }

    // Auto update selected target if current target is dead
    const currentTarget = updated.find(c => c.uid === selectedTargetUid);
    if (!currentTarget || currentTarget.hp <= 0) {
      const newTarget = updated.find(c => c.isPlayer !== nextActor.isPlayer && c.hp > 0);
      if (newTarget) {
        setSelectedTargetUid(newTarget.uid);
      }
    }

    updateCombatants(updated);
  };

  // Helper to trigger premium 2D particles
  const triggerParticles = (elem: ElementType, isPlayerTarget: boolean) => {
    const count = 25;
    const newParticles = Array.from({ length: count }).map((_, i) => {
      const id = Math.random().toString();
      // Player characters stand on left side (approx 28% X), enemies on right (approx 72% X)
      const baseX = isPlayerTarget ? 28 : 72;
      const baseY = 55; // aligned to mid-body of the characters
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 120;
      const destX = baseX + Math.cos(angle) * (speed / 5);
      const destY = baseY + Math.sin(angle) * (speed / 5) - 15; // slightly upward drift
      
      let color = '#fbbf24'; // yellow gold
      if (elem === 'FIRE') color = '#f97316'; // orange-500
      else if (elem === 'WATER') color = '#06b6d4'; // cyan-500
      else if (elem === 'EARTH') color = '#d97706'; // amber-600
      else if (elem === 'WIND') color = '#10b981'; // emerald-500
      else if (elem === 'LIGHT') color = '#eab308'; // yellow-500
      else if (elem === 'DARK') color = '#a855f7'; // purple-500
      
      return { id, x: baseX, y: baseY, destX, destY, color, size: 6 + Math.random() * 8 };
    });
    setParticles(prev => [...prev, ...newParticles]);
    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
    }, 1000);
  };

  // Perform action formula
  const performSkillAction = (attackerUid: string, targetUid: string, skill: Skill) => {
    // Read from refs to guarantee accurate and latest data
    let updated = [...combatantsRef.current];
    const attacker = updated.find(c => c.uid === attackerUid);
    const target = updated.find(c => c.uid === targetUid);

    if (!attacker || !target) {
      advanceTurn(updated);
      return;
    }

    const isUlt = skill.energyCost >= 100;

    // Trigger visual strike animation flag
    updated = updated.map(c => {
      if (c.uid === attackerUid) {
        return { 
          ...c, 
          isAttacking: true, 
          energy: Math.min(c.maxEnergy, c.energy - skill.energyCost) 
        };
      }
      return c;
    });
    updateCombatants(updated);

    // Ultimate Cut-In Cinematic Zoom
    if (isUlt) {
      setActiveCinematicUlt(attacker);
      sound.playUltimate();
    } else if (skill.effect === 'HEAL') {
      sound.playHeal();
    } else {
      sound.playHit(skill.damageMultiplier > 1.4);
    }

    // Set delay for hit impact (ult gets longer dramatic pause)
    const hitImpactDelay = isUlt ? 1600 : 650;

    setTimeout(() => {
      // Clear cinematic camera cuts
      if (isUlt) {
        setActiveCinematicUlt(null);
      }

      // Always pull fresh list from ref in the delayed action execution frame
      let nextCombatants = [...combatantsRef.current];
      const currentAttacker = nextCombatants.find(c => c.uid === attackerUid);
      const currentTarget = nextCombatants.find(c => c.uid === targetUid);

      if (!currentAttacker || !currentTarget || currentTarget.hp <= 0) {
        // If target or attacker became invalid/dead in those ms, reset flags and advance
        nextCombatants = nextCombatants.map(c => c.uid === attackerUid ? { ...c, isAttacking: false } : c);
        updateCombatants(nextCombatants);
        advanceTurn(nextCombatants);
        return;
      }

      // 1. BENEFICIAL SKILL: HEALING
      if (skill.effect === 'HEAL') {
        const baseHeal = Math.round(currentAttacker.atk * skill.damageMultiplier * 1.5);
        setActionLog(prev => [
          ...prev, 
          `💚 ${currentAttacker.name} usó [${skill.name}] restaurando vida a sus aliados.`
        ]);

        nextCombatants = nextCombatants.map(c => {
          if (c.uid === attackerUid) {
            return { 
              ...c, 
              isAttacking: false, 
              energy: Math.min(c.maxEnergy, c.energy + 10) // Small energy refund for casting HEAL
            };
          }
          if (c.isPlayer === currentAttacker.isPlayer && c.hp > 0) {
            const isTarget = c.uid === targetUid;
            const multiplier = isTarget ? 1.0 : 0.45; // target gets full heal, others get splash heal
            const healAmount = Math.round(baseHeal * multiplier);
            const healedHp = Math.min(c.maxHp, c.hp + healAmount);
            triggerFloatingText(`+${healAmount}`, 'HEAL', c.isPlayer);
            return { ...c, hp: healedHp, isHealed: true };
          }
          return c;
        });

        updateCombatants(nextCombatants);
        setTimeout(() => {
          updateCombatants(prev => prev.map(c => ({ ...c, isHit: false, isHealed: false })));
        }, 500);

        advanceTurn(nextCombatants);
        return;
      }

      // 2. BENEFICIAL SKILL: SHIELDING
      if (skill.effect === 'SHIELD') {
        const shieldAmount = Math.round(currentAttacker.def * 2.2);
        setActionLog(prev => [
          ...prev, 
          `🛡️ ${currentAttacker.name} desplegó un campo de fuerza protector con [${skill.name}].`
        ]);

        nextCombatants = nextCombatants.map(c => {
          if (c.uid === attackerUid) {
            return { 
              ...c, 
              isAttacking: false,
              shield: shieldAmount,
              energy: Math.min(c.maxEnergy, c.energy + 8)
            };
          }
          return c;
        });

        triggerFloatingText(`+${shieldAmount} Escudo`, 'SHIELD', currentAttacker.isPlayer);
        updateCombatants(nextCombatants);
        advanceTurn(nextCombatants);
        return;
      }

      // 3. DAMAGE-DEALING SKILLS & GENERAL ACTIONS
      // Target dodge check
      if (currentTarget.dodging && Math.random() < 0.45) {
        setActionLog(prev => [...prev, `💨 ${currentTarget.name} ESQUIVÓ el ataque de ${currentAttacker.name}!`]);
        triggerFloatingText('MISS', 'MISS', currentTarget.isPlayer);
        
        // Reset actor strike
        nextCombatants = nextCombatants.map(c => c.uid === attackerUid ? { ...c, isAttacking: false, energy: Math.min(c.maxEnergy, c.energy + 10) } : c);
        updateCombatants(nextCombatants);
        advanceTurn(nextCombatants);
        return;
      }

      // Calculate Damage
      const affinity = getElementAffinity(currentAttacker.element, currentTarget.element);
      const isCrit = Math.random() < 0.20; // 20% Crit rate for extra fun
      const critMultiplier = isCrit ? 1.6 : 1.0;
      
      let baseDamage = (currentAttacker.atk * skill.damageMultiplier) - (currentTarget.def / 2.2);
      baseDamage = Math.max(currentAttacker.atk * 0.12, baseDamage); // min damage guarantee
      
      let finalDamage = Math.round(baseDamage * affinity * critMultiplier);

      // Adjust for defender defense posture
      if (currentTarget.defending) {
        finalDamage = Math.round(finalDamage * 0.45); // 55% reduction
      }

      // Handle Shield absorption
      let shieldLeft = currentTarget.shield;
      let hpDeduction = finalDamage;
      if (shieldLeft > 0) {
        if (shieldLeft >= finalDamage) {
          shieldLeft -= finalDamage;
          hpDeduction = 0;
          setActionLog(prev => [...prev, `🛡️ El escudo de ${currentTarget.name} absorbió todo el daño.`]);
          triggerFloatingText(`🛡️ -${finalDamage} Escudo`, 'SHIELD', currentTarget.isPlayer);
          sound.playHit(false);
        } else {
          hpDeduction = finalDamage - shieldLeft;
          shieldLeft = 0;
          setActionLog(prev => [...prev, `🛡️ El escudo de ${currentTarget.name} fue destruido.`]);
          triggerFloatingText(`🛡️ Escudo Roto`, 'SHIELD', currentTarget.isPlayer);
          sound.playHit(true);
        }
      } else {
        sound.playHit(isCrit || isUlt);
      }

      const newHp = Math.max(0, currentTarget.hp - hpDeduction);

      // Log messages
      const critText = isCrit ? '💥 ¡GOLPE CRÍTICO COMERCIAL! ' : '';
      const affinityText = affinity > 1.1 ? ' (💥 ¡Eficacia Elemental!)' : affinity < 0.9 ? ' (🛡️ Resistencia Elemental)' : '';
      
      setActionLog(prev => [
        ...prev, 
        `⚔️ ${currentAttacker.name} ejecutó [${skill.name}] contra ${currentTarget.name}.${critText} Daño final: ${finalDamage}${affinityText}.`
      ]);

      // Trigger spectacular particle explosions & screen shake
      triggerParticles(currentAttacker.element, currentTarget.isPlayer);
      setShakeScreen(true);
      setTimeout(() => setShakeScreen(false), 450);

      if (hpDeduction > 0) {
        triggerFloatingText(`-${finalDamage}`, isCrit ? 'CRIT' : 'DAMAGE', currentTarget.isPlayer);
      }

      // Build energy for both (Attacker 18, Defender 12)
      nextCombatants = nextCombatants.map(c => {
        if (c.uid === attackerUid) {
          return { 
            ...c, 
            isAttacking: false, 
            energy: Math.min(c.maxEnergy, c.energy + (skill.energyCost === 0 ? 18 : 6)) 
          };
        }
        if (c.uid === targetUid) {
          // Buffs and Debuffs effects application on target
          let burn = c.burnTurns;
          let poison = c.poisonTurns;
          let freeze = c.freezeTurns;
          let stun = c.stunTurns;

          if (skill.effect && Math.random() < (skill.effectChance || 1.0)) {
            if (skill.effect === 'BURN') { burn = skill.effectDuration || 2; setActionLog(p => [...p, `🔥 ${c.name} sufre Quemadura!`]); }
            if (skill.effect === 'POISON') { poison = skill.effectDuration || 3; setActionLog(p => [...p, `☠️ ${c.name} sufre Veneno!`]); }
            if (skill.effect === 'FREEZE') { freeze = skill.effectDuration || 1; setActionLog(p => [...p, `❄️ ${c.name} está Congelado!`]); }
            if (skill.effect === 'STUN') { stun = skill.effectDuration || 1; setActionLog(p => [...p, `⚡ ${c.name} ha sido Aturdido!`]); }
          }

          return { 
            ...c, 
            hp: newHp, 
            shield: shieldLeft,
            burnTurns: burn,
            poisonTurns: poison,
            freezeTurns: freeze,
            stunTurns: stun,
            isHit: true, 
            energy: Math.min(c.maxEnergy, c.energy + 12) 
          };
        }
        return c;
      });

      updateCombatants(nextCombatants);

      // Clear hits / heal animations
      setTimeout(() => {
        updateCombatants(prev => prev.map(c => ({ ...c, isHit: false, isHealed: false })));
      }, 500);

      // Advance Turn
      advanceTurn(nextCombatants);
    }, hitImpactDelay);
  };

  // Player action buttons triggers
  const handlePlayerAction = (action: 'ATTACK' | 'DEFEND' | 'DODGE' | 'SKILL', skill?: Skill) => {
    const currentCombatants = combatantsRef.current;
    const activeActor = currentCombatants[turnIndexRef.current];
    if (!activeActor || !activeActor.isPlayer) return;
    
    if (action === 'ATTACK') {
      const basicAttack: Skill = {
        id: 'basic_atk',
        name: 'Ataque Básico',
        description: '',
        damageMultiplier: 1.0,
        energyCost: 0
      };
      performSkillAction(activeActor.uid, selectedTargetUid, basicAttack);
    } 
    else if (action === 'DEFEND') {
      sound.playClick();
      setActionLog(prev => [...prev, `🛡️ ${activeActor.name} asume postura defensiva (50% reducción de daño, +15 Energía).`]);
      triggerFloatingText('DEFENSA', 'SHIELD', true);

      const nextCombatants = currentCombatants.map(c => {
        if (c.uid === activeActor.uid) {
          return { ...c, defending: true, energy: Math.min(c.maxEnergy, c.energy + 15) };
        }
        return c;
      });
      updateCombatants(nextCombatants);
      advanceTurn(nextCombatants);
    } 
    else if (action === 'DODGE') {
      sound.playClick();
      setActionLog(prev => [...prev, `💨 ${activeActor.name} intenta evadir los próximos ataques (+10 Energía).`]);
      triggerFloatingText('EVASIÓN', 'SHIELD', true);

      const nextCombatants = currentCombatants.map(c => {
        if (c.uid === activeActor.uid) {
          return { ...c, dodging: true, energy: Math.min(c.maxEnergy, c.energy + 10) };
        }
        return c;
      });
      updateCombatants(nextCombatants);
      advanceTurn(nextCombatants);
    }
    else if (action === 'SKILL' && skill) {
      if (activeActor.energy < skill.energyCost) {
        sound.playClick();
        setActionLog(prev => [...prev, `❌ ¡Energía insuficiente para usar ${skill.name}!`]);
        return;
      }
      // If HEAL, target can be lowest HP ally
      let finalTarget = selectedTargetUid;
      if (skill.effect === 'HEAL') {
        const lowestHpAlly = [...currentCombatants]
          .filter(c => c.isPlayer && c.hp > 0)
          .sort((a, b) => a.hp - b.hp)[0];
        if (lowestHpAlly) finalTarget = lowestHpAlly.uid;
      }
      performSkillAction(activeActor.uid, finalTarget, skill);
    }
  };

  // Simple Artificial Intelligence for Enemies
  const executeEnemyTurn = () => {
    const currentCombatants = combatantsRef.current;
    const activeActor = currentCombatants[turnIndexRef.current];
    if (!activeActor || activeActor.isPlayer || activeActor.hp <= 0) return;
    
    // Pick alive player target
    const playerTargets = currentCombatants.filter(c => c.isPlayer && c.hp > 0);
    if (playerTargets.length === 0) return;

    // Focus lowest HP player target 50% of the time, else random
    let target = playerTargets[Math.floor(Math.random() * playerTargets.length)];
    if (Math.random() < 0.5) {
      target = [...playerTargets].sort((a, b) => a.hp - b.hp)[0];
    }

    // Determine Skill usage based on energy
    let chosenSkill: Skill = { id: 'enemy_basic', name: 'Zarpazo Sombra', description: '', damageMultiplier: 1.0, energyCost: 0 };
    
    // Filter skills they have budget for
    const affordableSkills = activeActor.skills.filter(s => s.energyCost <= activeActor.energy && s.energyCost > 0);
    
    if (activeActor.energy >= 100 && activeActor.ultimate) {
      chosenSkill = activeActor.ultimate;
    } else if (affordableSkills.length > 0 && Math.random() < 0.6) {
      // 60% chance to cast a powerful skill if energy is available
      chosenSkill = affordableSkills[Math.floor(Math.random() * affordableSkills.length)];
    }

    performSkillAction(activeActor.uid, target.uid, chosenSkill);
  };

  return (
    <motion.div 
      className="relative min-h-[92vh] bg-slate-950 text-slate-100 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col justify-between"
      animate={shakeScreen ? { x: [-10, 10, -6, 6, -3, 3, 0], y: [-5, 5, -3, 3, 0] } : {}}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      {/* Floating Damage/Heal Overlay */}
      <div className="absolute inset-0 pointer-events-none z-30">
        <AnimatePresence>
          {floatingTexts.map(f => (
            <motion.div 
              key={f.id}
              initial={{ opacity: 0, y: 15, scale: 0.7 }}
              animate={{ opacity: [0, 1, 1, 0], y: -90, scale: f.type === 'CRIT' ? [1.3, 1.6, 1.2] : 1 }}
              transition={{ duration: 1.3, times: [0, 0.15, 0.8, 1] }}
              className="absolute font-black text-lg md:text-xl drop-shadow-[0_4px_12px_rgba(0,0,0,1)] tracking-wider"
              style={{ 
                left: `${f.x}%`, 
                top: `${f.y}%`,
                color: f.type === 'DAMAGE' ? '#f43f5e' : f.type === 'CRIT' ? '#fbbf24' : f.type === 'HEAL' ? '#10b981' : f.type === 'SHIELD' ? '#38bdf8' : '#94a3b8'
              }}
            >
              {f.type === 'CRIT' ? `💥 CRIT ${f.text}` : f.type === 'HEAL' ? `💚 ${f.text}` : f.type === 'STATUS' ? `⚡ ${f.text}` : f.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Spectacular Particles Overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-25">
        {particles.map(p => (
          <motion.div
            key={p.id}
            initial={{ x: `${p.x}%`, y: `${p.y}%`, scale: 1, opacity: 1 }}
            animate={{ x: `${p.destX}%`, y: `${p.destY}%`, scale: 0, opacity: 0 }}
            transition={{ duration: 0.85, ease: "easeOut" }}
            className="absolute rounded-full"
            style={{
              backgroundColor: p.color,
              width: p.size,
              height: p.size,
              boxShadow: `0 0 12px ${p.color}, 0 0 4px #fff`,
            }}
          />
        ))}
      </div>

      {/* Screen Headers */}
      <div className="bg-slate-900/95 border-b border-slate-800 p-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="h-2.5 w-2.5 rounded-full bg-rose-600 animate-ping" />
          <div>
            <h3 className="font-extrabold text-slate-100 tracking-tight text-xs md:text-sm uppercase flex items-center gap-1.5">
              <span>{stageName}</span>
              <span className="text-[10px] bg-indigo-900/50 text-indigo-300 px-2 py-0.5 rounded-full font-mono normal-case">Combate 2D Cinemático</span>
            </h3>
            <p className="text-[10px] text-slate-400 font-mono">Orden de Turno determinado por Velocidad (Spd)</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Turn Indicator */}
          <div className="bg-slate-950/80 rounded-lg px-3 py-1 border border-slate-800 text-xs flex items-center gap-1.5 font-mono">
            <span className="text-slate-400">Turno:</span>
            <span className={activeActor?.isPlayer ? 'text-indigo-400 font-black' : 'text-rose-400 font-black'}>
              {activeActor?.name}
            </span>
          </div>

          <button onClick={toggleMute} className="text-slate-400 hover:text-white p-1.5 rounded bg-slate-800/50 transition">
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Ultimate Cut-In Cinematic Zoom */}
      <AnimatePresence>
        {activeCinematicUlt && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 z-50 flex flex-col justify-center overflow-hidden"
          >
            {activeCinematicUlt.id === 'char_alian' || activeCinematicUlt.name.includes('Alian') ? (
              /* EXTREMELY COOL EPIC CUSTOM ALIAN ULTIMATE CINEMATIC */
              <div className="absolute inset-0 flex flex-col justify-center items-center">
                {/* Dark fog/abyssal vortex bg with pulsing custom grid lines */}
                <div className="absolute inset-0 bg-radial from-slate-950 via-purple-950 to-black opacity-95" />
                <div className="absolute inset-0 opacity-25 bg-[linear-gradient(45deg,rgba(168,85,247,0.15)_25%,transparent_25%)] bg-[length:20px_20px] animate-pulse" />
                
                {/* Dual glowing slashing shadows animated */}
                <motion.div 
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: ['0%', '150%', '0%'], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.2, times: [0, 0.4, 0.9], ease: "easeInOut" }}
                  className="absolute h-2 bg-gradient-to-r from-transparent via-purple-500 to-transparent rotate-45 z-10" 
                />
                <motion.div 
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: ['0%', '150%', '0%'], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.2, delay: 0.2, times: [0, 0.4, 0.9], ease: "easeInOut" }}
                  className="absolute h-2 bg-gradient-to-r from-transparent via-fuchsia-500 to-transparent -rotate-45 z-10" 
                />

                {/* Growl / zombie dogs howling sound/text effects */}
                <motion.div 
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: [1, 1.2, 1], opacity: [0, 0.8, 0] }}
                  transition={{ delay: 0.3, duration: 1.0 }}
                  className="absolute top-10 font-mono text-xs text-purple-400 tracking-widest uppercase font-black"
                >
                  🐕‍🦺 🐕‍🦺 *¡AULLIDOS EN LA OSCURIDAD DETECTADOS!*
                </motion.div>

                {/* Cinematic Diagonal Slash Overlay */}
                <motion.div
                  initial={{ x: '-110%', skewX: -12 }}
                  animate={{ x: '0%', skewX: -12 }}
                  exit={{ x: '110%', skewX: -12 }}
                  transition={{ type: "spring", damping: 15, stiffness: 90 }}
                  className="w-[120%] -ml-[10%] h-60 bg-gradient-to-r from-black via-purple-950 to-slate-950 border-y-4 border-purple-500 shadow-2xl relative flex items-center justify-between px-16 md:px-28 py-4 z-20"
                >
                  {/* Text block */}
                  <div className="transform skew-x-12 flex flex-col text-left max-w-sm md:max-w-md">
                    <span className="text-purple-300 font-black text-[9px] uppercase tracking-widest bg-purple-950/85 border border-purple-500/40 px-3 py-1 rounded-full w-max animate-pulse">
                      💀 DESPERTAR REY DE LAS SOMBRAS 💀
                    </span>
                    <h1 className="text-white text-3xl md:text-5xl font-black italic tracking-tighter mt-1.5 uppercase drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] bg-gradient-to-r from-white via-purple-300 to-fuchsia-300 bg-clip-text text-transparent">
                      {activeCinematicUlt.ultimate?.name}
                    </h1>
                    <p className="text-purple-200 font-bold italic mt-1 text-xs md:text-sm">
                      Súper habilidad desatada por Alian (19 años, Guerrero de la Oscuridad)
                    </p>
                    <p className="text-slate-400 font-mono text-[9px] leading-relaxed mt-2 uppercase tracking-wide">
                      ⚡ Blandiendo dos espadas letales secundado por sus dos feroces perros zombis.
                    </p>
                  </div>

                  {/* Character Illustration inside the slice */}
                  <div className="transform skew-x-12 shrink-0 h-44 w-44 rounded-full overflow-hidden border-4 border-purple-500 shadow-[0_0_30px_rgba(168,85,247,0.5)] bg-slate-950 relative">
                    <HeroPortrait character={activeCinematicUlt} className="scale-115" />
                    <div className="absolute inset-0 bg-purple-950/25 mix-blend-color-burn" />
                  </div>
                </motion.div>

                {/* Subtitles Quote */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="text-center text-purple-400 font-mono italic text-sm mt-8 max-w-lg px-4 leading-relaxed font-bold uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] z-20"
                >
                  "¡Que la tormenta de espadas y el abismo consuman vuestras almas errantes!"
                </motion.div>

                {/* Slamming visual flash marker */}
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: [1, 1.2, 1], opacity: 1 }}
                  transition={{ delay: 0.9, duration: 0.4 }}
                  className="text-center text-rose-500 font-black text-3xl mt-2 tracking-widest uppercase drop-shadow-[0_4px_10px_rgba(239,68,68,0.7)] z-20"
                >
                  💥 ¡IMPACTO ABISAL! 💥
                </motion.div>
              </div>
            ) : (
              /* GENERIC ULTIMATE CINEMATIC */
              <>
                {/* Flashing grid lines */}
                <div className="absolute inset-0 opacity-15 bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%)] bg-[length:35px_35px] animate-[pulse_1.2s_infinite]" />
                
                {/* Cinematic Diagonal Slash */}
                <motion.div
                  initial={{ x: '-110%', skewX: -12 }}
                  animate={{ x: '0%', skewX: -12 }}
                  exit={{ x: '110%', skewX: -12 }}
                  transition={{ type: "spring", damping: 14, stiffness: 85 }}
                  className="w-[120%] -ml-[10%] h-52 bg-gradient-to-r from-purple-800 via-amber-500 to-indigo-800 border-y-4 border-amber-300 shadow-2xl relative flex items-center justify-between px-20 md:px-32 py-4"
                >
                  {/* Text block */}
                  <div className="transform skew-x-12 flex flex-col text-left">
                    <span className="text-yellow-200 font-black text-[10px] uppercase tracking-widest bg-black/50 border border-yellow-500/30 px-3 py-1 rounded-full w-max">
                      ✨ HABILIDAD DEFINITIVA COLOZAL ✨
                    </span>
                    <h1 className="text-white text-3xl md:text-5xl font-black italic tracking-tighter mt-1 uppercase drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]">
                      {activeCinematicUlt.ultimate?.name || 'DESPERTAR CAZADOR'}
                    </h1>
                    <p className="text-yellow-100 font-bold italic mt-0.5 text-xs">
                      Súper ataque desencadenado por {activeCinematicUlt.name}
                    </p>
                  </div>

                  {/* Character Illustration inside the slice */}
                  <div className="transform skew-x-12 shrink-0 h-44 w-44 rounded-full overflow-hidden border-4 border-yellow-400 shadow-2xl bg-slate-950 relative">
                    <HeroPortrait character={activeCinematicUlt} className="scale-115" />
                  </div>
                </motion.div>

                {/* Subtitles */}
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: [1, 1.15, 1], opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  className="text-center text-yellow-300 font-mono italic text-3xl mt-10 font-extrabold tracking-widest uppercase drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)]"
                >
                  ¡DAÑO MASIVO EN CURSO!
                </motion.div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Intro Dialogue Dialog Box */}
      {battleState === 'INTRO' && (
        <div className="absolute inset-0 bg-slate-950/95 z-40 flex flex-col justify-center items-center p-8 text-center">
          <div className="max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl relative">
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 p-3 bg-indigo-600 rounded-full shadow-lg">
              <MessageSquare className="h-6 w-6 text-white" />
            </div>
            <h4 className="text-xl font-black text-slate-100 mb-2 mt-2 uppercase tracking-wide">Frente de Batalla</h4>
            <div className="h-1 w-20 bg-indigo-500 mx-auto mb-6" />
            
            <p className="text-slate-300 leading-relaxed italic mb-8">
              "{storyIntro}"
            </p>

            <button 
              onClick={() => {
                sound.playClick();
                setBattleState('BATTLE');
              }}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold py-3.5 px-10 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition flex items-center gap-2 mx-auto"
            >
              <Play className="h-4 w-4 fill-current" /> Comenzar Combate
            </button>
          </div>
        </div>
      )}

      {/* Outro Dialogue Box (Victory Intro) */}
      {battleState === 'OUTRO' && (
        <div className="absolute inset-0 bg-slate-950/95 z-40 flex flex-col justify-center items-center p-8 text-center">
          <div className="max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl relative">
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 p-3 bg-emerald-600 rounded-full shadow-lg">
              <Trophy className="h-6 w-6 text-white" />
            </div>
            <h4 className="text-xl font-black text-slate-100 mb-2 mt-2 uppercase tracking-wide">¡Victoria Conseguida!</h4>
            <div className="h-1 w-20 bg-emerald-500 mx-auto mb-6" />
            
            <p className="text-slate-300 leading-relaxed italic mb-8">
              "{storyOutro}"
            </p>

            <button 
              onClick={() => {
                sound.playClick();
                setBattleState('VICTORY');
              }}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3.5 px-10 rounded-xl shadow-lg hover:shadow-emerald-500/20 transition flex items-center gap-2 mx-auto"
            >
              Reclamar Botín y Equipos <Trophy className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Victory Splash Panel with Animated Treasure Chest */}
      {battleState === 'VICTORY' && (
        <div className="absolute inset-0 bg-slate-950/95 z-40 flex flex-col justify-center items-center p-8 overflow-y-auto">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", duration: 0.6 }}
            className="max-w-md w-full bg-gradient-to-b from-slate-900 via-slate-950 to-black border-2 border-emerald-500 rounded-3xl p-6 shadow-2xl text-center relative"
          >
            {/* Sparkling glow back */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.15)_0%,transparent_70%)] animate-pulse" />
            </div>

            <div className="text-emerald-400 text-3xl font-black uppercase tracking-widest mb-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
              ¡VICTORIA!
            </div>
            <p className="text-xs text-slate-400 uppercase tracking-widest mb-6 font-mono">Fase Completada Con Éxito</p>
            
            {/* Animated Chest Container */}
            <div className="my-6 relative flex flex-col items-center">
              {!isChestOpen ? (
                <motion.div 
                  onClick={() => {
                    sound.playUltimate();
                    setIsChestOpen(true);
                    
                    const weaponNames = [
                      "Sable Sombra Celestial", "Báculo del Emperador del Trueno", 
                      "Filo del Destino Cósmico", "Égida del Sol Inmortal", 
                      "Corona del Vacío Estelar", "Daga de la Luna Sangrienta"
                    ];
                    const statRolls = [
                      "+420 ATK Físico", "+20% Daño Crítico", 
                      "+750 Vida Máxima", "+55 Defensa Mágica", "+18 Velocidad Súper"
                    ];
                    const randomWeapon = weaponNames[Math.floor(Math.random() * weaponNames.length)];
                    const randomStat = statRolls[Math.floor(Math.random() * statRolls.length)];
                    setLegendaryReward({
                      name: randomWeapon,
                      type: "Equipamiento Legendario",
                      rarity: "LEGENDARIO",
                      stat: randomStat
                    });
                  }}
                  whileHover={{ scale: 1.05 }}
                  animate={{ y: [0, -10, 0] }}
                  transition={{ y: { duration: 2, repeat: Infinity, ease: "easeInOut" } }}
                  className="cursor-pointer group flex flex-col items-center"
                >
                  <div className="h-28 w-32 relative flex items-center justify-center">
                    <div className="absolute inset-0 bg-yellow-500/20 rounded-full blur-xl group-hover:bg-yellow-500/35 transition-all duration-300" />
                    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)]">
                      <rect x="15" y="45" width="70" height="40" rx="6" fill="#78350f" stroke="#f59e0b" strokeWidth="3" />
                      <path d="M15,45 C15,25 85,25 85,45 Z" fill="#92400e" stroke="#f59e0b" strokeWidth="3" />
                      <rect x="42" y="38" width="16" height="18" fill="#fbbf24" stroke="#d97706" strokeWidth="2" rx="2" />
                      <circle cx="50" cy="47" r="3" fill="#1e293b" />
                      <line x1="30" y1="45" x2="30" y2="85" stroke="#f59e0b" strokeWidth="2.5" />
                      <line x1="70" y1="45" x2="70" y2="85" stroke="#f59e0b" strokeWidth="2.5" />
                    </svg>
                  </div>
                  <span className="text-yellow-400 text-[10px] font-black uppercase tracking-wider bg-yellow-500/10 border border-yellow-500/20 px-4 py-1.5 rounded-full animate-pulse mt-4">
                    🎁 ABRIR COFRE ANCESTRAL 🎁
                  </span>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center w-full"
                >
                  {/* Open Chest vector */}
                  <div className="h-24 w-32 relative flex items-center justify-center">
                    <div className="absolute inset-0 bg-emerald-500/30 rounded-full blur-2xl animate-pulse" />
                    <svg viewBox="0 0 100 100" className="h-full w-full">
                      <rect x="15" y="45" width="70" height="40" rx="6" fill="#78350f" stroke="#f59e0b" strokeWidth="3" />
                      <g transform="translate(0, -15) rotate(-20 50 25)">
                        <path d="M15,25 C15,5 85,5 85,25 Z" fill="#92400e" stroke="#f59e0b" strokeWidth="3" />
                      </g>
                      <circle cx="50" cy="35" r="4" fill="#fbbf24" className="animate-ping" />
                    </svg>
                  </div>

                  {/* Rewards Row */}
                  <div className="w-full space-y-3 mt-6">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-slate-900/90 rounded-xl p-2 border border-slate-800 flex flex-col items-center">
                        <Coins className="h-5 w-5 text-amber-400 mb-1" />
                        <span className="text-[9px] text-slate-400">Oro</span>
                        <span className="text-xs font-black text-amber-300 font-mono">+{rewards.gold}</span>
                      </div>
                      <div className="bg-slate-900/90 rounded-xl p-2 border border-slate-800 flex flex-col items-center">
                        <Gem className="h-5 w-5 text-cyan-400 mb-1" />
                        <span className="text-[9px] text-slate-400">Cristal</span>
                        <span className="text-xs font-black text-cyan-300 font-mono">+{rewards.crystals}</span>
                      </div>
                      <div className="bg-slate-900/90 rounded-xl p-2 border border-slate-800 flex flex-col items-center">
                        <Trophy className="h-5 w-5 text-indigo-400 mb-1" />
                        <span className="text-[9px] text-slate-400">Experiencia</span>
                        <span className="text-xs font-black text-indigo-300 font-mono">+{rewards.playerXp}</span>
                      </div>
                    </div>

                    {/* Legendary reward card */}
                    {legendaryReward && (
                      <motion.div 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="bg-gradient-to-r from-purple-950 via-fuchsia-950 to-slate-950 border-2 border-fuchsia-500 rounded-2xl p-3 shadow-2xl relative overflow-hidden text-left"
                      >
                        <span className="absolute top-0 right-0 bg-fuchsia-600 text-[8px] font-black tracking-widest text-white px-2.5 py-0.5 rounded-bl-lg uppercase">
                          Divino
                        </span>
                        
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 shrink-0 rounded-xl bg-slate-900 border border-fuchsia-500/50 flex items-center justify-center text-xl shadow-inner">
                            ⚔️
                          </div>
                          <div>
                            <h4 className="text-xs font-black text-fuchsia-400 tracking-wide uppercase">
                              {legendaryReward.name}
                            </h4>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[9px] text-slate-400 font-mono">{legendaryReward.type}</span>
                              <span className="text-[9px] text-emerald-400 font-mono font-bold">{legendaryReward.stat}</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>

            <button 
              onClick={() => {
                sound.playClick();
                onBattleEnd('VICTORY', { gold: rewards.gold, crystals: rewards.crystals, xp: rewards.playerXp });
              }}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition flex items-center justify-center gap-2 mt-4"
            >
              Confirmar y Volver <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        </div>
      )}

      {/* Defeat / Retry Overlay Screen */}
      {battleState === 'DEFEAT' && (
        <div className="absolute inset-0 bg-slate-950/98 z-40 flex flex-col justify-center items-center p-8 text-center">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-md w-full bg-gradient-to-b from-slate-900 to-black border-2 border-rose-600 rounded-3xl p-8 shadow-2xl"
          >
            <div className="h-16 w-16 bg-rose-600/20 border border-rose-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <RotateCcw className="h-8 w-8 text-rose-400" />
            </div>
            <h3 className="text-3xl font-black text-rose-500 uppercase tracking-widest mb-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">DERROTA</h3>
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-6">Tu escuadrón ha caído en combate</p>
            
            <p className="text-sm text-slate-300 leading-relaxed mb-8 italic">
              "La oscuridad consumió las almas de tus héroes... Pero el nexo de invocación permanece intacto. Sube el nivel de tus cazadores, optimiza su equipamiento o invoca héroes poderosos."
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={restartBattle}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-indigo-800 hover:from-indigo-500 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/25 transition-all flex items-center justify-center gap-2"
              >
                <RotateCcw className="h-4 w-4" /> Reintentar Desafío
              </button>
              <button 
                onClick={() => {
                  sound.playClick();
                  onBattleEnd('DEFEAT');
                }}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-3 px-4 rounded-xl border border-slate-700 transition"
              >
                Volver al Lobby
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* 3D-angled Spectator Stage Viewport Grid */}
      <div className="flex-grow w-full relative overflow-hidden bg-radial from-slate-900 to-slate-950 border-b border-slate-900 flex flex-col justify-between items-center py-6 px-4 md:px-12 min-h-[440px]">
        {/* Background battle patterns */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.05)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-slate-950 to-transparent opacity-60 pointer-events-none" />

        {/* ENEMY SIDE ROW (TOP) */}
        <div className="flex justify-center gap-[2.5vw] sm:gap-6 w-full max-w-xl z-10">
          {combatants.filter(c => !c.isPlayer).map((enemy, index) => {
            const isTurn = activeActor?.uid === enemy.uid;
            const isSelected = selectedTargetUid === enemy.uid;
            
            return (
              <AnimatePresence key={enemy.uid}>
                {enemy.hp > 0 ? (
                  <motion.div
                    initial={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    animate={{ 
                      y: enemy.isAttacking ? 60 : 0, 
                      scale: enemy.isAttacking ? 1.12 : 1,
                      filter: enemy.isHit ? 'brightness(1.5) sepia(1) saturate(1000%) hue-rotate(-50deg)' : 'none'
                    }}
                    transition={{ type: "spring", damping: 15, stiffness: 100 }}
                    onClick={() => enemy.hp > 0 && activeActor?.isPlayer && setSelectedTargetUid(enemy.uid)}
                    className="relative flex flex-col items-center cursor-pointer select-none"
                  >
                    {/* Target marker selector overlay */}
                    {isSelected && (
                      <div className="absolute -top-10 flex flex-col items-center animate-bounce z-20">
                        <span className="text-[9px] font-black text-amber-400 bg-amber-500/10 border border-amber-400 px-2 py-0.5 rounded uppercase tracking-widest">OBJETIVO</span>
                        <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[7px] border-t-amber-400 mt-0.5" />
                      </div>
                    )}

                    {/* Vertical Enemy Card */}
                    <div 
                      className={`w-[26vw] sm:w-28 h-[38vw] sm:h-40 rounded-2xl overflow-hidden relative border bg-slate-900/90 shadow-2xl z-10 flex flex-col justify-between transition-shadow ${
                        isTurn ? 'border-rose-500 ring-2 ring-rose-500 shadow-rose-500/35 shadow-lg' : 
                        isSelected ? 'border-amber-400 border-2 shadow-amber-500/20 shadow-xl' : 'border-slate-800'
                      }`}
                    >
                      {/* Portrait background */}
                      <img src={enemy.imageUrl} alt={enemy.name} className="absolute inset-0 w-full h-full object-cover z-0 brightness-[0.85]" />

                      {/* Top Level and Boss Badges */}
                      <div className="absolute top-1 inset-x-1 flex items-center justify-between z-20 pointer-events-none">
                        <span className="text-[8px] font-black bg-rose-900 border border-rose-600 px-1.5 py-0.5 rounded text-white font-mono leading-none">
                          Lv.{enemy.level}
                        </span>
                        {enemy.isBoss && (
                          <span className="bg-amber-500 text-black text-[8px] font-black px-1.5 py-0.5 rounded border border-amber-300 leading-none">
                            BOSS
                          </span>
                        )}
                      </div>

                      {/* Status debuff indicators */}
                      <div className="absolute top-6 right-1 flex flex-col gap-0.5 z-20 pointer-events-none items-end">
                        {enemy.shield > 0 && <span className="bg-sky-500 text-white font-black text-[7px] px-1 rounded">🛡️ {enemy.shield}</span>}
                        {enemy.burnTurns > 0 && <span className="bg-rose-600 text-white font-black text-[7px] px-1 rounded font-mono">🔥 Burn</span>}
                        {enemy.poisonTurns > 0 && <span className="bg-emerald-600 text-white font-black text-[7px] px-1 rounded font-mono">☠️ Poison</span>}
                        {enemy.freezeTurns > 0 && <span className="bg-cyan-500 text-black font-black text-[7px] px-1 rounded font-mono">❄️ Froz</span>}
                        {enemy.stunTurns > 0 && <span className="bg-yellow-500 text-black font-black text-[7px] px-1 rounded font-mono">⚡ Stun</span>}
                      </div>

                      <div className="w-full z-10 mt-auto bg-gradient-to-t from-black via-black/85 to-transparent p-2 pt-6">
                        {/* Name */}
                        <div className="text-[9px] md:text-xs font-black text-rose-300 text-center truncate tracking-tight uppercase">
                          {enemy.name}
                        </div>

                        {/* HP Bar */}
                        <div className="space-y-1 mt-1">
                          <div className="flex items-center justify-between text-[7px] font-mono text-slate-300">
                            <span>HP</span>
                            <span>{enemy.hp}/{enemy.maxHp}</span>
                          </div>
                          <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden border border-slate-800">
                            <div 
                              className="bg-rose-500 h-full transition-all duration-300" 
                              style={{ width: `${(enemy.hp / enemy.maxHp) * 100}%` }} 
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="text-[9px] font-bold text-rose-400 mt-1.5 uppercase tracking-wide bg-slate-900/80 border border-slate-800 px-2 py-0.5 rounded-full z-10">
                      Rival {index + 1}
                    </div>
                  </motion.div>
                ) : (
                  <div key={`dead_enemy_${index}`} className="w-[26vw] sm:w-28 h-[38vw] sm:h-40 flex flex-col items-center justify-center border border-dashed border-slate-850 bg-slate-950/20 rounded-2xl relative">
                    <span className="text-xl">☠️</span>
                    <span className="text-[8px] uppercase tracking-widest text-slate-600 mt-1 font-black">Eliminado</span>
                  </div>
                )}
              </AnimatePresence>
            );
          })}
        </div>

        {/* MIDDLE COMBAT LOG / CENTRAL CONNECTOR */}
        <div className="w-full max-w-md h-12 flex flex-col items-center justify-center relative select-none pointer-events-none shrink-0 z-0 my-2">
          <div className="absolute inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-slate-800 to-transparent" />
          <span className="bg-slate-950 border border-slate-900 px-3 py-1 rounded-full text-[9px] uppercase tracking-widest font-black text-slate-500 z-10">
            Frente de Combate
          </span>
        </div>

        {/* PLAYER SIDE ROW (BOTTOM) */}
        <div className="flex justify-center gap-[2.5vw] sm:gap-6 w-full max-w-xl z-10">
          {combatants.filter(c => c.isPlayer).map((char, index) => {
            const isTurn = activeActor?.uid === char.uid;
            const isSelected = selectedTargetUid === char.uid;

            return (
              <AnimatePresence key={char.uid}>
                {char.hp > 0 ? (
                  <motion.div
                    initial={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    animate={{ 
                      y: char.isAttacking ? -60 : 0, 
                      scale: char.isAttacking ? 1.12 : 1,
                      filter: char.isHit ? 'brightness(1.5) sepia(1) saturate(1000%) hue-rotate(-50deg)' : 'none'
                    }}
                    transition={{ type: "spring", damping: 15, stiffness: 100 }}
                    className="relative flex flex-col items-center select-none"
                  >
                    {/* Vertical Character Card */}
                    <div 
                      className={`w-[26vw] sm:w-28 h-[38vw] sm:h-40 rounded-2xl overflow-hidden relative border bg-slate-900/90 shadow-2xl z-10 flex flex-col justify-between transition-shadow ${
                        isTurn ? 'border-indigo-400 ring-2 ring-indigo-500 shadow-indigo-500/35 shadow-lg' : 
                        isSelected ? 'border-amber-400 border-2' : 'border-slate-800'
                      }`}
                    >
                      {/* Portrait occupying 100% of card */}
                      <div className="absolute inset-0 z-0">
                        <HeroPortrait character={char} />
                      </div>

                      {/* Top-row state indicators (Shields, Debuffs) */}
                      <div className="absolute top-1 inset-x-1 flex flex-wrap gap-1 z-20 pointer-events-none">
                        <span className="text-[7px] font-black bg-slate-950/80 px-1.5 py-0.5 rounded border border-slate-700/50 text-slate-300 uppercase tracking-widest font-mono">
                          {char.element}
                        </span>
                        {char.shield > 0 && (
                          <span className="bg-cyan-900/90 text-cyan-200 text-[7px] font-extrabold px-1.5 py-0.5 rounded border border-cyan-500/30 font-mono">
                            🛡️ {char.shield}
                          </span>
                        )}
                      </div>

                      {/* Element Status Badges floating */}
                      <div className="absolute top-6 left-1 flex flex-col gap-0.5 z-20 pointer-events-none">
                        {char.burnTurns > 0 && <span className="bg-rose-600 text-white font-black text-[6px] px-1 py-0.2 rounded uppercase">🔥 Burn</span>}
                        {char.poisonTurns > 0 && <span className="bg-emerald-600 text-white font-black text-[6px] px-1 py-0.2 rounded uppercase">☠️ Pois</span>}
                        {char.freezeTurns > 0 && <span className="bg-cyan-500 text-black font-black text-[6px] px-1 py-0.2 rounded uppercase">❄️ Froz</span>}
                        {char.stunTurns > 0 && <span className="bg-yellow-500 text-black font-black text-[6px] px-1 py-0.2 rounded uppercase">⚡ Stun</span>}
                      </div>

                      <div className="w-full z-10 mt-auto bg-gradient-to-t from-black via-black/85 to-transparent p-2 pt-6">
                        {/* Name */}
                        <div className="text-[10px] md:text-xs font-black text-white text-center truncate tracking-tight uppercase">
                          {char.name}
                        </div>

                        {/* Progress bars */}
                        <div className="space-y-1 mt-1">
                          {/* HP */}
                          <div className="flex items-center justify-between text-[7px] font-mono text-slate-300">
                            <span>HP</span>
                            <span>{char.hp}/{char.maxHp}</span>
                          </div>
                          <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden border border-slate-800">
                            <div 
                              className="bg-rose-500 h-full transition-all duration-300" 
                              style={{ width: `${(char.hp / char.maxHp) * 100}%` }} 
                            />
                          </div>

                          {/* Energy */}
                          <div className="flex items-center justify-between text-[7px] font-mono text-slate-300">
                            <span>SP</span>
                            <span className="text-amber-400">{char.energy}/100</span>
                          </div>
                          <div className="w-full bg-slate-950 h-0.5 rounded-full overflow-hidden">
                            <div 
                              className="bg-amber-400 h-full transition-all duration-300" 
                              style={{ width: `${(char.energy / char.maxEnergy) * 100}%` }} 
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="text-[9px] font-bold text-indigo-400 mt-1.5 uppercase tracking-wide bg-slate-900/80 border border-slate-800 px-2 py-0.5 rounded-full z-10">
                      Cazador {index + 1}
                    </div>
                  </motion.div>
                ) : (
                  <div key={`dead_player_${index}`} className="w-[26vw] sm:w-28 h-[38vw] sm:h-40 flex flex-col items-center justify-center border border-dashed border-slate-850 bg-slate-950/20 rounded-2xl relative">
                    <span className="text-xl">☠️</span>
                    <span className="text-[8px] uppercase tracking-widest text-slate-600 mt-1 font-black">Caído</span>
                  </div>
                )}
              </AnimatePresence>
            );
          })}
        </div>
      </div>

      {/* Battle logger panel and tactical controllers */}
      <div className="bg-slate-900 border-t border-slate-850 grid grid-cols-1 md:grid-cols-3 z-10">
        {/* LOG PANEL (LEFT 1/3) */}
        <div className="border-r border-slate-850 p-4 h-44 overflow-y-auto font-mono text-[10px] text-slate-400 flex flex-col gap-1 bg-slate-950/60 md:col-span-1">
          {actionLog.map((log, index) => (
            <div key={index} className="leading-relaxed py-0.5 border-b border-slate-900/60 last:border-0 hover:text-slate-200 transition-colors">
              {log}
            </div>
          ))}
          <div ref={logEndRef} />
        </div>

        {/* CONTROLS AND ABILITIES PANEL (RIGHT 2/3) */}
        <div className="p-4 md:col-span-2 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-[11px] pb-1.5 border-b border-slate-800">
            <span className="text-slate-300 font-black uppercase tracking-wider flex items-center gap-1.5">
              <Sword className="h-3.5 w-3.5 text-indigo-400 animate-pulse" /> Panel Táctico Móvil
            </span>
            <span className="text-slate-500 font-mono text-[10px]">
              {activeActor?.isPlayer ? `👉 Turno de ${activeActor.name}: Elige Acción` : '⚠️ Sombra maquinando ataque oscuro...'}
            </span>
          </div>

          {activeActor?.isPlayer ? (
            <div className="flex flex-col gap-3">
              {/* Tactical command buttons rows */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button 
                  onClick={() => handlePlayerAction('ATTACK')}
                  className="bg-slate-800 hover:bg-slate-700 hover:border-slate-400 text-slate-100 font-bold py-2 px-2.5 rounded-xl border border-slate-700 transition flex flex-col items-center justify-center text-center gap-0.5"
                >
                  <span className="text-xs text-white">Ataque Básico</span>
                  <span className="text-[8px] text-slate-400 font-mono">0 E • 100% ATK</span>
                </button>

                <button 
                  onClick={() => handlePlayerAction('DEFEND')}
                  className="bg-slate-800 hover:bg-slate-700 hover:border-slate-400 text-slate-100 font-bold py-2 px-2.5 rounded-xl border border-slate-700 transition flex flex-col items-center justify-center text-center gap-0.5"
                >
                  <span className="text-xs text-slate-200">Defensa Postura</span>
                  <span className="text-[8px] text-slate-400 font-mono">-55% Daño • +18 E</span>
                </button>

                <button 
                  onClick={() => handlePlayerAction('DODGE')}
                  className="bg-slate-800 hover:bg-slate-700 hover:border-slate-400 text-slate-100 font-bold py-2 px-2.5 rounded-xl border border-slate-700 transition flex flex-col items-center justify-center text-center gap-0.5"
                >
                  <span className="text-xs text-slate-200">Evasión Guardia</span>
                  <span className="text-[8px] text-slate-400 font-mono">45% Dodge • +12 E</span>
                </button>

                {/* Ultimate trigger button */}
                <button 
                  onClick={() => handlePlayerAction('SKILL', activeActor.ultimate)}
                  disabled={activeActor.energy < 100}
                  className={`py-2 px-2.5 rounded-xl border font-black text-xs flex flex-col items-center justify-center text-center gap-0.5 transition ${
                    activeActor.energy >= 100 
                      ? 'bg-gradient-to-r from-amber-500 to-amber-700 text-white border-amber-300 hover:scale-[1.03] hover:shadow-amber-500/25 shadow-lg animate-pulse' 
                      : 'bg-slate-900 border-slate-850 text-slate-550 cursor-not-allowed opacity-50'
                  }`}
                >
                  <span className="flex items-center gap-1 font-black text-yellow-300">
                    <Sparkles className="h-3 w-3 animate-spin" /> ULTIMATE
                  </span>
                  <span className="text-[8px] font-mono">100 E • {activeActor.ultimate?.name}</span>
                </button>
              </div>

              {/* Active Hero Elemental Skills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border-t border-slate-800/80 pt-2">
                {activeActor.skills.map((sk) => {
                  const cannotAfford = activeActor.energy < sk.energyCost;
                  return (
                    <button
                      key={sk.id}
                      onClick={() => handlePlayerAction('SKILL', sk)}
                      disabled={cannotAfford}
                      className={`py-2 px-2.5 rounded-xl border text-left transition relative overflow-hidden flex flex-col justify-between ${
                        cannotAfford 
                          ? 'bg-slate-950/40 border-slate-900 text-slate-650 cursor-not-allowed' 
                          : 'bg-indigo-950/50 border-indigo-900/60 hover:border-indigo-400 text-slate-100 shadow-md'
                      }`}
                    >
                      <div className="font-extrabold flex items-center justify-between w-full text-xs">
                        <span className="truncate mr-1">{sk.name}</span>
                        {sk.effect && sk.effect !== 'NONE' && (
                          <span className="text-[7px] bg-indigo-900/80 text-indigo-300 px-1 py-0.2 rounded font-mono shrink-0 uppercase font-black">
                            {sk.effect}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between w-full mt-2 text-[8px] font-mono text-slate-450">
                        <span>{sk.damageMultiplier * 100}% Daño</span>
                        <span className={cannotAfford ? 'text-rose-400 font-bold' : 'text-cyan-400 font-bold'}>{sk.energyCost} Energía</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full py-4">
              <div className="flex flex-col items-center gap-1.5 text-slate-450">
                <div className="h-5 w-5 rounded-full border-2 border-slate-700 border-t-rose-500 animate-spin" />
                <p className="text-[10px] italic font-mono text-slate-400">La sombra enemiga está tramando su próximo golpe estratégico...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
