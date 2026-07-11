export type ElementType = 'FIRE' | 'WATER' | 'EARTH' | 'WIND' | 'LIGHT' | 'DARK';
export type RarityType = 'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export interface Skill {
  id: string;
  name: string;
  description: string;
  damageMultiplier: number;
  energyCost: number;
  effect?: 'BURN' | 'FREEZE' | 'POISON' | 'STUN' | 'HEAL' | 'SHIELD' | 'NONE';
  effectChance?: number; // 0 to 1
  effectDuration?: number;
}

export interface Character {
  id: string;
  name: string;
  description: string;
  rarity: RarityType;
  element: ElementType;
  level: number;
  xp: number;
  evolution: number; // 0, 1, 2, 3 (stars)
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  hp: number; // current stats based on level/evolution
  atk: number;
  def: number;
  spd: number;
  maxEnergy: number;
  skills: Skill[]; // should be exactly 4 skills
  ultimate: Skill;
  imageUrl: string; // fallback illustration SVG or generated url
  voiceLine?: string;
  isFavorite?: boolean;
}

export interface Enemy {
  id: string;
  name: string;
  element: ElementType;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  isBoss?: boolean;
  isMiniBoss?: boolean;
  imageUrl: string;
  skills: Skill[];
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  stageNumber: number;
  enemies: Enemy[]; // Regular waves or wave configs
  rewards: {
    gold: number;
    crystals: number;
    playerXp: number;
    itemReward?: string;
  };
  storyIntro: string;
  storyOutro: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  gold: number;
  crystals: number;
  summonScrolls: number;
  wins: number;
  losses: number;
  playTime: number; // in seconds
  maxStageReached: number;
  team: string[]; // array of character IDs (exactly 3)
  unlockedCharacters: string[]; // array of character IDs
  unlockedScenarios: string[]; // array of scenario IDs
  completedMissions: string[]; // mission IDs
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  itemType: 'SCROLL' | 'FRAGMENT' | 'EXP_POTION' | 'EVO_STONE';
  amount: number;
  rarity: RarityType;
  icon: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  type: 'DAILY' | 'WEEKLY' | 'ACHIEVEMENT';
  requirementType: 'WIN_COMBAT' | 'SUMMON' | 'SPEND_GOLD' | 'UPGRADE_LEVEL' | 'EVOLVE_CHAR';
  targetCount: number;
  currentCount: number;
  rewardGold: number;
  rewardCrystals: number;
  isCompleted: boolean;
  isClaimed: boolean;
}

export interface GachaHistory {
  id: string;
  timestamp: number;
  characterId: string;
  characterName: string;
  rarity: RarityType;
  isNew: boolean;
}
