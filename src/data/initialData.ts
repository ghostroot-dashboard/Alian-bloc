import { Character, Scenario, ShopItem, Mission } from '../types';
import { generatedCharacters } from './generatedCharacters';

// Helper to calculate scaled stats based on level & evolution
export const calculateStats = (char: Character) => {
  const levelMultiplier = 1 + (char.level - 1) * 0.12;
  const evoMultiplier = 1 + char.evolution * 0.25;
  
  return {
    hp: Math.round(char.baseHp * levelMultiplier * evoMultiplier),
    atk: Math.round(char.baseAtk * levelMultiplier * evoMultiplier),
    def: Math.round(char.baseDef * levelMultiplier * evoMultiplier),
    spd: Math.round(char.baseSpd * (1 + (char.level - 1) * 0.02 + char.evolution * 0.05)),
  };
};

export const defaultCharacters: Character[] = [
  {
    id: 'char_alian',
    name: 'Alian, el Señor de las Sombras',
    description: 'Un legendario guerrero de 19 años que lucha blandiendo dos espadas infundidas en poder del inframundo. Le acompañan en batalla sus dos letales y fieles perros zombis para despedazar a sus oponentes.',
    rarity: 'LEGENDARY',
    element: 'DARK',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 960,
    baseAtk: 140,
    baseDef: 80,
    baseSpd: 115,
    hp: 960,
    atk: 140,
    def: 80,
    spd: 115,
    maxEnergy: 100,
    skills: [
      { id: 'alian_s1', name: 'Corte Fantasma', description: 'Realiza un tajo cruzado de alta velocidad con sus dos espadas impregnadas en energía del vacío. Inflige 120% de daño.', damageMultiplier: 1.2, energyCost: 0 },
      { id: 'alian_s2', name: 'Tormenta de Espadas', description: 'Desata un frenesí giratorio de cortes letales. Inflige 150% de daño y tiene 75% de probabilidad de envenenar.', damageMultiplier: 1.5, energyCost: 20, effect: 'POISON', effectChance: 0.75, effectDuration: 2 },
      { id: 'alian_s3', name: 'Invocar Perros Zombis', description: 'Convoca a sus dos perros zombis para embestir salvajemente al objetivo. Inflige 140% de daño y tiene 45% de probabilidad de aturdir.', damageMultiplier: 1.4, energyCost: 30, effect: 'STUN', effectChance: 0.45, effectDuration: 1 },
      { id: 'alian_s4', name: 'Defensa de Espadas', description: 'Cruza sus espadas en postura defensiva absoluta. Genera un escudo basado en su defensa y regenera energía.', damageMultiplier: 0, energyCost: 20, effect: 'SHIELD' }
    ],
    ultimate: {
      id: 'alian_ult',
      name: 'Reino de la Oscuridad',
      description: 'Súper Habilidad Definitiva. Alian sumerge el campo en tinieblas eternas antes de asestar un tajo devastador con sus espadas y sus perros zombis. Inflige 320% de daño con 100% de probabilidad de aturdir.',
      damageMultiplier: 3.2,
      energyCost: 100,
      effect: 'STUN',
      effectChance: 1.0,
      effectDuration: 1
    },
    voiceLine: '¡Las tinieblas me obedecen, la tormenta de espadas os consumirá!',
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_kaelen',
    name: 'Antonio, el Segador de Almas',
    description: 'Un guerrero cibernético que domina el poder de los relámpagos oscuros y el vacío para aniquilar a sus enemigos.',
    rarity: 'LEGENDARY',
    element: 'DARK',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 980,
    baseAtk: 135,
    baseDef: 85,
    baseSpd: 112,
    hp: 980,
    atk: 135,
    def: 85,
    spd: 112,
    maxEnergy: 100,
    skills: [
      { id: 'k_s1', name: 'Tajo Fantasma', description: 'Ataca con una espada de energía azul. Inflige 120% de daño.', damageMultiplier: 1.2, energyCost: 0 },
      { id: 'k_s2', name: 'Festín de Almas', description: 'Drena la vida del enemigo. Inflige 150% de daño y cura 30% de lo infligido.', damageMultiplier: 1.5, energyCost: 20, effect: 'HEAL' },
      { id: 'k_s3', name: 'Garra del Vacío', description: 'Golpe paralizante con 40% de probabilidad de aturdir.', damageMultiplier: 1.3, energyCost: 35, effect: 'STUN', effectChance: 0.4, effectDuration: 1 },
      { id: 'k_s4', name: 'Escudo Espectral', description: 'Gana un escudo de energía defensivo.', damageMultiplier: 0, energyCost: 30, effect: 'SHIELD' }
    ],
    ultimate: {
      id: 'k_ult',
      name: 'Juicio del Segador',
      description: 'Invoca un remolino de relámpagos oscuros. Inflige 280% de daño a todos los enemigos.',
      damageMultiplier: 2.8,
      energyCost: 100,
      effect: 'POISON',
      effectChance: 1.0,
      effectDuration: 3
    },
    voiceLine: '¡Las sombras responderán ante mi llamado!',
    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_ignis',
    name: 'Maxim, el Fénix Dorado',
    description: 'Un sanador de campo táctico capaz de conjurar fuegos áureos para purificar y sanar a su escuadrón.',
    rarity: 'EPIC',
    element: 'FIRE',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 820,
    baseAtk: 142,
    baseDef: 72,
    baseSpd: 108,
    hp: 820,
    atk: 142,
    def: 72,
    spd: 108,
    maxEnergy: 100,
    skills: [
      { id: 'i_s1', name: 'Ráfaga de Fuego', description: 'Lanza una pequeña brasa protectora. Inflige 110% de daño.', damageMultiplier: 1.1, energyCost: 0 },
      { id: 'i_s2', name: 'Chispa de Ignición', description: 'Inflige 140% de daño y quema al rival durante 2 turnos.', damageMultiplier: 1.4, energyCost: 15, effect: 'BURN', effectChance: 0.7, effectDuration: 2 },
      { id: 'i_s3', name: 'Luz Purificadora', description: 'Sana al aliado más débil por 160% de ataque.', damageMultiplier: 1.6, energyCost: 30, effect: 'HEAL' },
      { id: 'i_s4', name: 'Escudo Caliente', description: 'Aumenta la defensa propia en 50% por 2 turnos.', damageMultiplier: 0, energyCost: 25, effect: 'SHIELD' }
    ],
    ultimate: {
      id: 'i_ult',
      name: 'Supernova Regeneradora',
      description: 'Provoca un estallido solar curativo. Inflige 240% de daño a los enemigos y sana a todos los aliados.',
      damageMultiplier: 2.4,
      energyCost: 100,
      effect: 'HEAL',
      effectChance: 0.8,
      effectDuration: 3
    },
    voiceLine: '¡Siente el calor de la brasa purificadora!',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_aria',
    name: 'Kelly, la Tempestad Veloz',
    description: 'Veloz como el viento, recorre el campo de batalla infligiendo cortes huracanados imperceptibles.',
    rarity: 'RARE',
    element: 'WIND',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 750,
    baseAtk: 118,
    baseDef: 65,
    baseSpd: 124,
    hp: 750,
    atk: 118,
    def: 65,
    spd: 124,
    maxEnergy: 100,
    skills: [
      { id: 'a_s1', name: 'Corte Veloz', description: 'Inflige 105% de daño de viento a gran velocidad.', damageMultiplier: 1.05, energyCost: 0 },
      { id: 'a_s2', name: 'Tornado de Navajas', description: 'Ataca con ráfagas cortantes, disminuyendo la velocidad del rival.', damageMultiplier: 1.3, energyCost: 20 },
      { id: 'a_s3', name: 'Brisa de Alivio', description: 'Restaura vitalidad a un compañero de equipo.', damageMultiplier: 1.2, energyCost: 30, effect: 'HEAL' },
      { id: 'a_s4', name: 'Pies de Pluma', description: 'Aumenta su propia velocidad en 35% durante 3 turnos.', damageMultiplier: 0, energyCost: 15 }
    ],
    ultimate: {
      id: 'a_ult',
      name: 'Ojo de la Tempestad',
      description: 'Libera un ciclón masivo que arrasa con el campo. Inflige 210% de daño con probabilidad de aturdir.',
      damageMultiplier: 2.1,
      energyCost: 100,
      effect: 'STUN',
      effectChance: 0.3,
      effectDuration: 1
    },
    voiceLine: 'Veloz como el viento, implacable como la tormenta.',
    imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_talon',
    name: 'Talon, the Obsidian Sentinel',
    description: 'A heavy armored dwarven warrior, possessing indestructible granite skin and dual mountain-axes.',
    rarity: 'UNCOMMON',
    element: 'EARTH',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 1150,
    baseAtk: 95,
    baseDef: 110,
    baseSpd: 88,
    hp: 1150,
    atk: 95,
    def: 110,
    spd: 88,
    maxEnergy: 100,
    skills: [
      { id: 't_s1', name: 'Rock Smash', description: 'Heavy melee strike. Deals 110% attack damage.', damageMultiplier: 1.1, energyCost: 0 },
      { id: 't_s2', name: 'Stone Rampart', description: 'Gains massive shield (150% of Defense stat).', damageMultiplier: 0, energyCost: 20, effect: 'SHIELD' },
      { id: 't_s3', name: 'Earthquake Slam', description: 'Strikes the floor. Deals 120% damage with a 25% stun chance.', damageMultiplier: 1.2, energyCost: 30, effect: 'STUN', effectChance: 0.25, effectDuration: 1 },
      { id: 't_s4', name: 'Fortify Defense', description: 'Reduces all damage received by 30% for 2 turns.', damageMultiplier: 0, energyCost: 15 }
    ],
    ultimate: {
      id: 't_ult',
      name: 'Obsidian Avalanche',
      description: 'Crushes enemies beneath a landslide. Deals 200% damage to all and gains temporary invulnerability.',
      damageMultiplier: 2.0,
      energyCost: 100,
      effect: 'SHIELD'
    },
    voiceLine: 'Unshakable as the mountains!',
    imageUrl: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_marina',
    name: 'Marina, the Frost Siren',
    description: 'A deep sea mystic capable of freezing moisture in the air to trap and destroy her adversaries.',
    rarity: 'EPIC',
    element: 'WATER',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 890,
    baseAtk: 120,
    baseDef: 80,
    baseSpd: 105,
    hp: 890,
    atk: 120,
    def: 80,
    spd: 105,
    maxEnergy: 100,
    skills: [
      { id: 'm_s1', name: 'Water Spear', description: 'Launches frozen ice shard. Deals 115% damage.', damageMultiplier: 1.15, energyCost: 0 },
      { id: 'm_s2', name: 'Freezing Wave', description: 'Deals 130% damage with a 35% chance to freeze target.', damageMultiplier: 1.3, energyCost: 25, effect: 'FREEZE', effectChance: 0.35, effectDuration: 1 },
      { id: 'm_s3', name: 'Ocean\'s Embrace', description: 'Heals the lowest HP ally for 180% of her attack.', damageMultiplier: 1.8, energyCost: 30, effect: 'HEAL' },
      { id: 'm_s4', name: 'Misty Shroud', description: 'Gives all allies 15% dodge chance.', damageMultiplier: 0, energyCost: 20 }
    ],
    ultimate: {
      id: 'm_ult',
      name: 'Glacial Absolute Zero',
      description: 'Releases a polar blast freezing everything. Deals 220% damage to all, 50% chance to freeze all enemies.',
      damageMultiplier: 2.2,
      energyCost: 100,
      effect: 'FREEZE',
      effectChance: 0.5,
      effectDuration: 1
    },
    voiceLine: 'Let the cold ocean embrace your soul.',
    imageUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_aurelia',
    name: 'Aurelia, the Dawn Herald',
    description: 'A warrior princess blessed by the Sun Temple. Her holy sword slices through darkness and purges evil.',
    rarity: 'LEGENDARY',
    element: 'LIGHT',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 950,
    baseAtk: 138,
    baseDef: 90,
    baseSpd: 115,
    hp: 950,
    atk: 138,
    def: 90,
    spd: 115,
    maxEnergy: 100,
    skills: [
      { id: 'au_s1', name: 'Holy Strike', description: 'Slashes with golden energy. Deals 120% attack damage.', damageMultiplier: 1.2, energyCost: 0 },
      { id: 'au_s2', name: 'Sunlit Blessing', description: 'Heals all allies for 140% of her attack rating.', damageMultiplier: 1.4, energyCost: 35, effect: 'HEAL' },
      { id: 'au_s3', name: 'Solar Smite', description: 'Deals 150% damage and has 40% chance to stun enemies.', damageMultiplier: 1.5, energyCost: 25, effect: 'STUN', effectChance: 0.4, effectDuration: 1 },
      { id: 'au_s4', name: 'Aegis Wall', description: 'Gains a massive golden barrier, absorbing damage.', damageMultiplier: 0, energyCost: 20, effect: 'SHIELD' }
    ],
    ultimate: {
      id: 'au_ult',
      name: 'Nova of Dawn Purge',
      description: 'Releases a blinding burst of holy light. Deals 270% damage to all enemies and clears all debuffs.',
      damageMultiplier: 2.7,
      energyCost: 100,
      effect: 'HEAL'
    },
    voiceLine: 'Darkness must fade before the morning sun!',
    imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_balthazar',
    name: 'Balthazar, the Void Alchemist',
    description: 'An eccentric researcher who uses raw unstable negative energy to concoct corrosive combat potions.',
    rarity: 'EPIC',
    element: 'DARK',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 800,
    baseAtk: 134,
    baseDef: 70,
    baseSpd: 110,
    hp: 800,
    atk: 134,
    def: 70,
    spd: 110,
    maxEnergy: 100,
    skills: [
      { id: 'b_s1', name: 'Acid Flask', description: 'Throws a flask dealing 110% corrosive damage.', damageMultiplier: 1.1, energyCost: 0 },
      { id: 'b_s2', name: 'Void Poison', description: 'Deals 130% damage and applies severe poison for 3 turns.', damageMultiplier: 1.3, energyCost: 20, effect: 'POISON', effectChance: 0.8, effectDuration: 3 },
      { id: 'b_s3', name: 'Mutagen Surge', description: 'Heals self for 150% and raises attack by 20%.', damageMultiplier: 1.5, energyCost: 30, effect: 'HEAL' },
      { id: 'b_s4', name: 'Smog Screen', description: 'Decreases target\'s accuracy and speed.', damageMultiplier: 0, energyCost: 15 }
    ],
    ultimate: {
      id: 'b_ult',
      name: 'Unstable Dark Singularity',
      description: 'Launches a black hole flask. Deals 230% AoE damage and poisons all targets with 100% chance.',
      damageMultiplier: 2.3,
      energyCost: 100,
      effect: 'POISON',
      effectChance: 1.0,
      effectDuration: 3
    },
    voiceLine: 'Let us see how your armor dissolves under my mixture!',
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_valerie',
    name: 'Valerie, Crimson Rose',
    description: 'A master swordfighter dressed in scarlet armor. Her blood-infused rapier cuts through solid armor.',
    rarity: 'LEGENDARY',
    element: 'FIRE',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 900,
    baseAtk: 140,
    baseDef: 82,
    baseSpd: 118,
    hp: 900,
    atk: 140,
    def: 82,
    spd: 118,
    maxEnergy: 100,
    skills: [
      { id: 'v_s1', name: 'Scarlet Thrust', description: 'Rapid strike dealing 125% attack damage.', damageMultiplier: 1.25, energyCost: 0 },
      { id: 'v_s2', name: 'Thorny Trap', description: 'Deals 140% damage and bleeding (Burn effect) for 2 turns.', damageMultiplier: 1.4, energyCost: 20, effect: 'BURN', effectChance: 0.7, effectDuration: 2 },
      { id: 'v_s3', name: 'Vampiric Pierce', description: 'Deals 160% damage, siphon-healing 40% of damage.', damageMultiplier: 1.6, energyCost: 35, effect: 'HEAL' },
      { id: 'v_s4', name: 'Blade Dance', description: 'Buffs own critical attack multiplier by 50%.', damageMultiplier: 0, energyCost: 15 }
    ],
    ultimate: {
      id: 'v_ult',
      name: 'Bloody Rose Requiem',
      description: 'Lethal series of slashes leaving crimson petal marks. Deals 290% damage to target.',
      damageMultiplier: 2.9,
      energyCost: 100,
      effect: 'BURN',
      effectChance: 0.9,
      effectDuration: 3
    },
    voiceLine: 'A beautiful rose has the sharpest thorns.',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_zephyr',
    name: 'Zephyr, the Storm Wolf',
    description: 'A demi-human tracker who commands wind and lightning to dismantle key targets quickly.',
    rarity: 'EPIC',
    element: 'WIND',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 810,
    baseAtk: 130,
    baseDef: 75,
    baseSpd: 122,
    hp: 810,
    atk: 130,
    def: 75,
    spd: 122,
    maxEnergy: 100,
    skills: [
      { id: 'z_s1', name: 'Lightning Slash', description: 'Thunder strike dealing 115% damage.', damageMultiplier: 1.15, energyCost: 0 },
      { id: 'z_s2', name: 'Static Shock', description: 'Deals 135% damage with a 30% chance to stun.', damageMultiplier: 1.35, energyCost: 25, effect: 'STUN', effectChance: 0.3, effectDuration: 1 },
      { id: 'z_s3', name: 'Gale Surge', description: 'Deals 150% damage and increases team Speed.', damageMultiplier: 1.5, energyCost: 30 },
      { id: 'z_s4', name: 'Howl of Dawn', description: 'Increases own Attack stat by 35% for 2 turns.', damageMultiplier: 0, energyCost: 20 }
    ],
    ultimate: {
      id: 'z_ult',
      name: 'Roaring Storm Fury',
      description: 'Envelops himself in hurricane. Strikes all enemies for 230% wind-damage.',
      damageMultiplier: 2.3,
      energyCost: 100,
      effect: 'STUN',
      effectChance: 0.25,
      effectDuration: 1
    },
    voiceLine: 'The storm claws shall tear through you!',
    imageUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_gromm',
    name: 'Gromm, the Iron Mountain',
    description: 'A gigantic elemental golem who shields his allies with a rocky wall of armor.',
    rarity: 'RARE',
    element: 'EARTH',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 1200,
    baseAtk: 88,
    baseDef: 120,
    baseSpd: 82,
    hp: 1200,
    atk: 88,
    def: 120,
    spd: 82,
    maxEnergy: 100,
    skills: [
      { id: 'g_s1', name: 'Fist Slam', description: 'Hits the ground dealing 105% defense-scaled damage.', damageMultiplier: 1.05, energyCost: 0 },
      { id: 'g_s2', name: 'Wall of Stone', description: 'Creates defensive barrier for an ally.', damageMultiplier: 0, energyCost: 25, effect: 'SHIELD' },
      { id: 'g_s3', name: 'Iron Taunt', description: 'Deals 115% damage and reduces targets defense.', damageMultiplier: 1.15, energyCost: 20 },
      { id: 'g_s4', name: 'Crystalline Shell', description: 'Grants self 40% increased Defense for 2 turns.', damageMultiplier: 0, energyCost: 15 }
    ],
    ultimate: {
      id: 'g_ult',
      name: 'Tectonic Fracture Strike',
      description: 'Smashes the battlefield completely. Deals 190% damage with a 40% chance to stun everyone.',
      damageMultiplier: 1.9,
      energyCost: 100,
      effect: 'STUN',
      effectChance: 0.4,
      effectDuration: 1
    },
    voiceLine: 'Rock stands... you shall fall!',
    imageUrl: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_lyra',
    name: 'Lyra, Lunar Oracle',
    description: 'A lunar priestess who channels moonbeams to purge corruption and mend battlefield wounds.',
    rarity: 'EPIC',
    element: 'LIGHT',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 850,
    baseAtk: 112,
    baseDef: 88,
    baseSpd: 114,
    hp: 850,
    atk: 112,
    def: 88,
    spd: 114,
    maxEnergy: 100,
    skills: [
      { id: 'l_s1', name: 'Moonbeam', description: 'Piercing light ray. Deals 110% damage.', damageMultiplier: 1.1, energyCost: 0 },
      { id: 'l_s2', name: 'Lunar Restoration', description: 'Heals the active team for 130% of attack power.', damageMultiplier: 1.3, energyCost: 30, effect: 'HEAL' },
      { id: 'l_s3', name: 'Stardust Aegis', description: 'Shields a targeted teammate.', damageMultiplier: 0, energyCost: 20, effect: 'SHIELD' },
      { id: 'l_s4', name: 'Guiding Light', description: 'Heals 100% and increases a hero\'s energy by 20.', damageMultiplier: 1.0, energyCost: 25, effect: 'HEAL' }
    ],
    ultimate: {
      id: 'l_ult',
      name: 'Celestial Eclipse Sanctuary',
      description: 'Blesses the whole arena. Restores 220% of attack as health and gains 30% speed.',
      damageMultiplier: 2.2,
      energyCost: 100,
      effect: 'HEAL'
    },
    voiceLine: 'May the moonlight protect your spirit.',
    imageUrl: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_morana',
    name: 'Morana, the Plague Weaver',
    description: 'An executioner who manipulates poisons and spores. She thrives watching enemies slowly expire.',
    rarity: 'RARE',
    element: 'DARK',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 780,
    baseAtk: 124,
    baseDef: 68,
    baseSpd: 111,
    hp: 780,
    atk: 124,
    def: 68,
    spd: 111,
    maxEnergy: 100,
    skills: [
      { id: 'mo_s1', name: 'Plague Needle', description: 'Shoots venomous darts. Deals 105% damage.', damageMultiplier: 1.05, energyCost: 0 },
      { id: 'mo_s2', name: 'Spore Explosion', description: 'Deals 120% damage with a 65% poison chance.', damageMultiplier: 1.2, energyCost: 20, effect: 'POISON', effectChance: 0.65, effectDuration: 3 },
      { id: 'mo_s3', name: 'Festering Wound', description: 'Deals 140% damage and lowers target armor.', damageMultiplier: 1.4, energyCost: 25 },
      { id: 'mo_s4', name: 'Toxin Immunity', description: 'Cleanse herself and gains 30% attack speed.', damageMultiplier: 0, energyCost: 15 }
    ],
    ultimate: {
      id: 'mo_ult',
      name: 'Black Death Pandemic',
      description: 'Unleashes swarm of poisonous bats. Deals 200% damage to all and poisons them.',
      damageMultiplier: 2.0,
      energyCost: 100,
      effect: 'POISON',
      effectChance: 0.9,
      effectDuration: 3
    },
    voiceLine: 'Your end will be slow and beautiful.',
    imageUrl: 'https://images.unsplash.com/photo-1500485035595-cbe6f645feb1?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_sariel',
    name: 'Sariel, Fallen Seraph',
    description: 'An angel expelled from high heavens. She wields dark stars to smite anything in her way.',
    rarity: 'LEGENDARY',
    element: 'DARK',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 940,
    baseAtk: 144,
    baseDef: 80,
    baseSpd: 116,
    hp: 940,
    atk: 144,
    def: 80,
    spd: 116,
    maxEnergy: 100,
    skills: [
      { id: 'sa_s1', name: 'Dark Void Wave', description: 'Fires dark beam. Deals 125% damage.', damageMultiplier: 1.25, energyCost: 0 },
      { id: 'sa_s2', name: 'Curse of Heaven', description: 'Deals 150% damage with 50% stun chance.', damageMultiplier: 1.5, energyCost: 30, effect: 'STUN', effectChance: 0.5, effectDuration: 1 },
      { id: 'sa_s3', name: 'Siphon Wings', description: 'Deals 160% damage and absorbs health.', damageMultiplier: 1.6, energyCost: 35, effect: 'HEAL' },
      { id: 'sa_s4', name: 'Abyssal Flare', description: 'Increases own Attack and Crit rate by 30%.', damageMultiplier: 0, energyCost: 20 }
    ],
    ultimate: {
      id: 'sa_ult',
      name: 'Judgment of the Abyss',
      description: 'Dark celestial blast that vaporizes the field. Deals massive 300% damage to all targets.',
      damageMultiplier: 3.0,
      energyCost: 100,
      effect: 'STUN',
      effectChance: 0.3,
      effectDuration: 1
    },
    voiceLine: 'Heaven has forsaken me... and I forsake you.',
    imageUrl: 'https://images.unsplash.com/photo-1501183007986-d0d080b147f9?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_nixie',
    name: 'Nixie, Abyssal Whisper',
    description: 'An aquatic spirit from the deep trenches who sings lethal hymns to confuse land walkers.',
    rarity: 'COMMON',
    element: 'WATER',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 790,
    baseAtk: 105,
    baseDef: 70,
    baseSpd: 110,
    hp: 790,
    atk: 105,
    def: 70,
    spd: 110,
    maxEnergy: 100,
    skills: [
      { id: 'n_s1', name: 'Aqua Shot', description: 'Fires liquid needle. Deals 105% damage.', damageMultiplier: 1.05, energyCost: 0 },
      { id: 'n_s2', name: 'Hymn of Sleep', description: 'Deals 120% damage with a 20% freeze chance.', damageMultiplier: 1.2, energyCost: 20, effect: 'FREEZE', effectChance: 0.2, effectDuration: 1 },
      { id: 'n_s3', name: 'Siren\'s Song', description: 'Heals an ally slightly and clears burns.', damageMultiplier: 1.1, energyCost: 15, effect: 'HEAL' },
      { id: 'n_s4', name: 'Tidal Flow', description: 'Gains 15 energy points instantly.', damageMultiplier: 0, energyCost: 10 }
    ],
    ultimate: {
      id: 'n_ult',
      name: 'Deluge of the Leviathan',
      description: 'Summons tidal wave. Deals 190% damage to all and freezes one target.',
      damageMultiplier: 1.9,
      energyCost: 100,
      effect: 'FREEZE',
      effectChance: 0.4,
      effectDuration: 1
    },
    voiceLine: 'Listen to the beautiful calling of the depths...',
    imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_helios',
    name: 'Helios, Solar Vanguard',
    description: 'A knight of the supreme solar order. He charges into dark swarms clad in luminous brass armor.',
    rarity: 'EPIC',
    element: 'LIGHT',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 950,
    baseAtk: 118,
    baseDef: 95,
    baseSpd: 100,
    hp: 950,
    atk: 118,
    def: 95,
    spd: 100,
    maxEnergy: 100,
    skills: [
      { id: 'h_s1', name: 'Brass Strike', description: 'Heavy smash. Deals 110% damage.', damageMultiplier: 1.1, energyCost: 0 },
      { id: 'h_s2', name: 'Solar Bulwark', description: 'Gives self a golden shield (140% defense value).', damageMultiplier: 0, energyCost: 20, effect: 'SHIELD' },
      { id: 'h_s3', name: 'Blinding Bash', description: 'Smacks target. Deals 130% damage with 30% stun chance.', damageMultiplier: 1.3, energyCost: 25, effect: 'STUN', effectChance: 0.3, effectDuration: 1 },
      { id: 'h_s4', name: 'Radiant Glow', description: 'Restores a portion of team health.', damageMultiplier: 0.8, energyCost: 25, effect: 'HEAL' }
    ],
    ultimate: {
      id: 'h_ult',
      name: 'Sunspear Judgment Burst',
      description: 'Fires holy spear from the heavens. Deals 230% damage to target and stuns it.',
      damageMultiplier: 2.3,
      energyCost: 100,
      effect: 'STUN',
      effectChance: 0.8,
      effectDuration: 2
    },
    voiceLine: 'Luminosity pierces all deceit!',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'char_gideon',
    name: 'Gideon, Terra Breaker',
    description: 'An outlaw mercenary wielding a colossal iron hammer that splits tectonic plates.',
    rarity: 'RARE',
    element: 'EARTH',
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp: 880,
    baseAtk: 126,
    baseDef: 80,
    baseSpd: 96,
    hp: 880,
    atk: 126,
    def: 80,
    spd: 96,
    maxEnergy: 100,
    skills: [
      { id: 'gi_s1', name: 'Iron Club', description: 'Heavy club attack. Deals 115% damage.', damageMultiplier: 1.15, energyCost: 0 },
      { id: 'gi_s2', name: 'Tremor Cracker', description: 'Deals 135% damage with a 20% stun chance.', damageMultiplier: 1.35, energyCost: 25, effect: 'STUN', effectChance: 0.2, effectDuration: 1 },
      { id: 'gi_s3', name: 'Spike Barrier', description: 'Gains shield and deal 20% counter damage.', damageMultiplier: 0, energyCost: 20, effect: 'SHIELD' },
      { id: 'gi_s4', name: 'Adrenaline Rush', description: 'Restores 30 Energy points immediately.', damageMultiplier: 0, energyCost: 10 }
    ],
    ultimate: {
      id: 'gi_ult',
      name: 'Grand Tectonic Smash',
      description: 'Splits earth beneath target. Deals 260% single-target physical damage.',
      damageMultiplier: 2.6,
      energyCost: 100,
      effect: 'STUN',
      effectChance: 0.5,
      effectDuration: 1
    },
    voiceLine: 'One hit from this hammer is all I need!',
    imageUrl: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&q=80&w=400'
  },
  ...generatedCharacters
];

export const defaultScenarios: Scenario[] = [
  {
    id: 'sc_1',
    name: 'The Whispering Forest',
    description: 'The ancient canopy has turned quiet, infested by dark shadows whispering ancient curses.',
    stageNumber: 1,
    storyIntro: 'The dark fog rolls in between the gnarled pine trees. You hear low murmuring and standard corrupted wood-goblins approach.',
    storyOutro: 'The woodland path is safe for now, but the corrupted energies trace further towards the volcanic rifts.',
    rewards: { gold: 120, crystals: 10, playerXp: 50 },
    enemies: [
      {
        id: 'e_1_1',
        name: 'Shadow Sprout',
        element: 'EARTH',
        level: 1,
        hp: 350,
        maxHp: 350,
        atk: 25,
        def: 15,
        spd: 90,
        imageUrl: 'https://images.unsplash.com/photo-1500485035595-cbe6f645feb1?auto=format&fit=crop&q=80&w=200',
        skills: [{ id: 'es1', name: 'Thorny Whip', description: 'Deals small earth damage.', damageMultiplier: 1.0, energyCost: 0 }]
      },
      {
        id: 'e_1_2',
        name: 'Void Harpy',
        element: 'WIND',
        level: 2,
        hp: 400,
        maxHp: 400,
        atk: 32,
        def: 12,
        spd: 110,
        imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=200',
        skills: [{ id: 'es2', name: 'Talon Slash', description: 'Slash damage.', damageMultiplier: 1.1, energyCost: 0 }]
      },
      {
        id: 'e_1_boss',
        name: 'Treant of Corruption',
        element: 'EARTH',
        level: 3,
        hp: 1200,
        maxHp: 1200,
        atk: 45,
        def: 45,
        spd: 80,
        isBoss: true,
        imageUrl: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&q=80&w=200',
        skills: [
          { id: 'eb1', name: 'Root Impalement', description: 'Deals heavy physical damage.', damageMultiplier: 1.3, energyCost: 0 },
          { id: 'eb2', name: 'Pollen Swarm', description: 'Applies poison state to target.', damageMultiplier: 1.0, energyCost: 20, effect: 'POISON', effectChance: 0.5, effectDuration: 2 }
        ]
      }
    ]
  },
  {
    id: 'sc_2',
    name: 'The Volcanic Fissures',
    description: 'River of liquid magmatic metal and heat. Burning elementals guard the path ahead.',
    stageNumber: 2,
    storyIntro: 'The floor is cracked and glowing red. Boiling steam spits fire, and lava imps challenge your intrusion.',
    storyOutro: 'A glowing hot fire-rune is captured from the volcanic core. Your team feels their attack power increase.',
    rewards: { gold: 180, crystals: 15, playerXp: 75 },
    enemies: [
      {
        id: 'e_2_1',
        name: 'Lava Spawn',
        element: 'FIRE',
        level: 3,
        hp: 550,
        maxHp: 550,
        atk: 48,
        def: 25,
        spd: 95,
        imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200',
        skills: [{ id: 'es3', name: 'Searing Spit', description: 'Deals fire damage.', damageMultiplier: 1.1, energyCost: 0 }]
      },
      {
        id: 'e_2_2',
        name: 'Magma Lizard',
        element: 'EARTH',
        level: 3,
        hp: 600,
        maxHp: 600,
        atk: 42,
        def: 35,
        spd: 90,
        imageUrl: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=200',
        skills: [{ id: 'es4', name: 'Tail Whip', description: 'Slam attack.', damageMultiplier: 1.0, energyCost: 0 }]
      },
      {
        id: 'e_2_boss',
        name: 'Flame Core Overlord',
        element: 'FIRE',
        level: 5,
        hp: 1900,
        maxHp: 1900,
        atk: 68,
        def: 40,
        spd: 102,
        isBoss: true,
        imageUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&q=80&w=200',
        skills: [
          { id: 'eb3', name: 'Lava Burst', description: 'Explosive AoE lava strike.', damageMultiplier: 1.4, energyCost: 0 },
          { id: 'eb4', name: 'Meltdown Overload', description: 'Causes extreme burn over time.', damageMultiplier: 1.6, energyCost: 50, effect: 'BURN', effectChance: 0.8, effectDuration: 3 }
        ]
      }
    ]
  },
  {
    id: 'sc_3',
    name: 'The Abyssal Lake',
    description: 'Mysterious underwater cave system where shadows merge with fluid whirlpools.',
    stageNumber: 3,
    storyIntro: 'The moisture is heavy, smelling of salts. Whispers from sirens sound from within the turquoise tides.',
    storyOutro: 'The siren queen retreats into the deep trenches, leaving behind an ancient pearl filled with mana energy.',
    rewards: { gold: 250, crystals: 20, playerXp: 100 },
    enemies: [
      {
        id: 'e_3_1',
        name: 'Coral Stalker',
        element: 'WATER',
        level: 5,
        hp: 750,
        maxHp: 750,
        atk: 52,
        def: 38,
        spd: 105,
        imageUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=200',
        skills: [{ id: 'es_3_1', name: 'Water Bolt', description: 'Standard water projectile.', damageMultiplier: 1.0, energyCost: 0 }]
      },
      {
        id: 'e_3_boss',
        name: 'Leviathan Echo',
        element: 'WATER',
        level: 7,
        hp: 2600,
        maxHp: 2600,
        atk: 78,
        def: 60,
        spd: 100,
        isBoss: true,
        imageUrl: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?auto=format&fit=crop&q=80&w=200',
        skills: [
          { id: 'eb5', name: 'Tidal Slam', description: 'Crushes with high water pressure.', damageMultiplier: 1.35, energyCost: 0 },
          { id: 'eb6', name: 'Freezing Torrent', description: 'Deals heavy damage and freezes the target.', damageMultiplier: 1.5, energyCost: 40, effect: 'FREEZE', effectChance: 0.6, effectDuration: 1 }
        ]
      }
    ]
  },
  {
    id: 'sc_4',
    name: 'The Cursed Graveyard',
    description: 'Grave monuments rise under a green eerie moon, as standard skeleton sentries patrol.',
    stageNumber: 4,
    storyIntro: 'Skeletal archers draw their rusty arrows. The smell of decay fills the air as ancient tombs slide open.',
    storyOutro: 'You have cleared the necromancers vanguard, but the high lich is active in the crypt ahead.',
    rewards: { gold: 300, crystals: 25, playerXp: 120 },
    enemies: [
      {
        id: 'e_4_1',
        name: 'Skeleton Archer',
        element: 'DARK',
        level: 7,
        hp: 900,
        maxHp: 900,
        atk: 65,
        def: 40,
        spd: 108,
        imageUrl: 'https://images.unsplash.com/photo-1514539079130-25950c84af65?auto=format&fit=crop&q=80&w=200',
        skills: [{ id: 'es_4_1', name: 'Bone Arrow', description: 'Fast dark shot.', damageMultiplier: 1.1, energyCost: 0 }]
      },
      {
        id: 'e_4_boss',
        name: 'Bone Grinder Colossus',
        element: 'EARTH',
        level: 9,
        hp: 3400,
        maxHp: 3400,
        atk: 92,
        def: 80,
        spd: 85,
        isBoss: true,
        imageUrl: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&q=80&w=200',
        skills: [
          { id: 'eb7', name: 'Graveyard Slam', description: 'Deals colossal earth damage.', damageMultiplier: 1.4, energyCost: 0 },
          { id: 'eb8', name: 'Tomb Grip', description: 'Crushes target causing 2 turns stun.', damageMultiplier: 1.6, energyCost: 40, effect: 'STUN', effectChance: 0.5, effectDuration: 1 }
        ]
      }
    ]
  },
  {
    id: 'sc_5',
    name: 'The Sun Temple Outskirts',
    description: 'Golden structures corrupted by dark energy, where celestial guardians are turned hostile.',
    stageNumber: 5,
    storyIntro: 'Luminous light beams flash, but they feel aggressive. Corrupted Light Wardens block your entry.',
    storyOutro: 'The Temple gates slide open, but the corruption inside has consumed the core high priest.',
    rewards: { gold: 380, crystals: 30, playerXp: 150 },
    enemies: [
      {
        id: 'e_5_1',
        name: 'Corrupted Seraph',
        element: 'LIGHT',
        level: 9,
        hp: 1100,
        maxHp: 1100,
        atk: 78,
        def: 55,
        spd: 112,
        imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=200',
        skills: [{ id: 'es_5_1', name: 'Light Ray', description: 'Piercing light energy.', damageMultiplier: 1.1, energyCost: 0 }]
      },
      {
        id: 'e_5_boss',
        name: 'Inquisitor of Dawn',
        element: 'LIGHT',
        level: 11,
        hp: 4200,
        maxHp: 4200,
        atk: 105,
        def: 95,
        spd: 105,
        isBoss: true,
        imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=200',
        skills: [
          { id: 'eb9', name: 'Purging Blade', description: 'Deals severe light damage.', damageMultiplier: 1.3, energyCost: 0 },
          { id: 'eb10', name: 'Solar Smite Aura', description: 'Smites the entire team and heals himself.', damageMultiplier: 1.5, energyCost: 50, effect: 'HEAL' }
        ]
      }
    ]
  },
  {
    id: 'sc_6',
    name: 'The Sky-Canopy Canopy',
    description: 'Floating islands amidst continuous storms. Gale spirits and wind drakes rule here.',
    stageNumber: 6,
    storyIntro: 'You step on translucent vine bridges. Lightning flashes all around. Thunder drakes spot your presence.',
    storyOutro: 'A magical sky harp is recovered, providing wind currents that help your future movements.',
    rewards: { gold: 450, crystals: 35, playerXp: 180 },
    enemies: [
      {
        id: 'e_6_1',
        name: 'Gale Elemental',
        element: 'WIND',
        level: 11,
        hp: 1300,
        maxHp: 1300,
        atk: 88,
        def: 60,
        spd: 125,
        imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=200',
        skills: [{ id: 'es_6_1', name: 'Wind Slash', description: 'Swift wind cut.', damageMultiplier: 1.1, energyCost: 0 }]
      },
      {
        id: 'e_6_boss',
        name: 'Storm Drake Dragon',
        element: 'WIND',
        level: 13,
        hp: 5100,
        maxHp: 5100,
        atk: 124,
        def: 100,
        spd: 115,
        isBoss: true,
        imageUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&q=80&w=200',
        skills: [
          { id: 'eb11', name: 'Tornado Vortex', description: 'Sucks all enemies into a wind trap.', damageMultiplier: 1.4, energyCost: 0 },
          { id: 'eb12', name: 'Lightning Cataclysm', description: 'Strikes all enemies with a heavy stun chance.', damageMultiplier: 1.6, energyCost: 40, effect: 'STUN', effectChance: 0.5, effectDuration: 1 }
        ]
      }
    ]
  },
  {
    id: 'sc_7',
    name: 'The Iron Peak Citadels',
    description: 'An ancient fortress made of black iron built directly into the mountain range.',
    stageNumber: 7,
    storyIntro: 'Heavy gears turn and iron defense golems align. Their metallic sound echoes inside the hallway.',
    storyOutro: 'The defense system is offline. The core fortress gates are now accessible.',
    rewards: { gold: 550, crystals: 40, playerXp: 210 },
    enemies: [
      {
        id: 'e_7_1',
        name: 'Iron Gargoyle',
        element: 'EARTH',
        level: 13,
        hp: 1600,
        maxHp: 1600,
        atk: 96,
        def: 110,
        spd: 90,
        imageUrl: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=200',
        skills: [{ id: 'es_7_1', name: 'Iron Wing Swipe', description: 'Hard slam.', damageMultiplier: 1.05, energyCost: 0 }]
      },
      {
        id: 'e_7_boss',
        name: 'Goliath Steel Fortress',
        element: 'EARTH',
        level: 15,
        hp: 6200,
        maxHp: 6200,
        atk: 138,
        def: 140,
        spd: 80,
        isBoss: true,
        imageUrl: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&q=80&w=200',
        skills: [
          { id: 'eb13', name: 'Iron Fists Smash', description: 'Devastating armor-breaking hit.', damageMultiplier: 1.5, energyCost: 0 },
          { id: 'eb14', name: 'Steel Fortification', description: 'Gains absolute shield protection.', damageMultiplier: 0, energyCost: 30, effect: 'SHIELD' }
        ]
      }
    ]
  },
  {
    id: 'sc_8',
    name: 'The Poisonous Swamps',
    description: 'Eerie marshlands filled with noxious chemicals. Only mutated life forms exist here.',
    stageNumber: 8,
    storyIntro: 'The floor is soft and muddy. Poisonous steam rises from the green water, and mud lurkers wake up.',
    storyOutro: 'You recover a custom antidote vial from the marsh boss, saving your crew from the gas.',
    rewards: { gold: 680, crystals: 45, playerXp: 250 },
    enemies: [
      {
        id: 'e_8_1',
        name: 'Slime Ooze',
        element: 'WATER',
        level: 15,
        hp: 1900,
        maxHp: 1900,
        atk: 105,
        def: 80,
        spd: 100,
        imageUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=200',
        skills: [{ id: 'es_8_1', name: 'Spit Toxin', description: 'Applies minor poison.', damageMultiplier: 1.0, energyCost: 0 }]
      },
      {
        id: 'e_8_boss',
        name: 'Plague Chimera',
        element: 'DARK',
        level: 17,
        hp: 7500,
        maxHp: 7500,
        atk: 156,
        def: 110,
        spd: 112,
        isBoss: true,
        imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=200',
        skills: [
          { id: 'eb15', name: 'Venomous Chomp', description: 'Heavy poison bites.', damageMultiplier: 1.4, energyCost: 0 },
          { id: 'eb16', name: 'Corrosive Acid Rain', description: 'Deals huge AoE damage and inflicts continuous poison.', damageMultiplier: 1.6, energyCost: 50, effect: 'POISON', effectChance: 1.0, effectDuration: 3 }
        ]
      }
    ]
  },
  {
    id: 'sc_9',
    name: 'The Gateway of Light',
    description: 'The golden threshold leading into the high sanctuary. Elite seraph knights patrol.',
    stageNumber: 9,
    storyIntro: 'The gateway shines with divine force. Luminous guardians demand your withdrawal.',
    storyOutro: 'The gateways barriers dissolve, revealing the ultimate dark throne room.',
    rewards: { gold: 800, crystals: 50, playerXp: 300 },
    enemies: [
      {
        id: 'e_9_1',
        name: 'Archangel Knight',
        element: 'LIGHT',
        level: 17,
        hp: 2200,
        maxHp: 2200,
        atk: 128,
        def: 110,
        spd: 118,
        imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=200',
        skills: [{ id: 'es_9_1', name: 'Sacred Edge', description: 'Holy damage strike.', damageMultiplier: 1.15, energyCost: 0 }]
      },
      {
        id: 'e_9_boss',
        name: 'High Seraph Uriel',
        element: 'LIGHT',
        level: 19,
        hp: 9000,
        maxHp: 9000,
        atk: 182,
        def: 130,
        spd: 120,
        isBoss: true,
        imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=200',
        skills: [
          { id: 'eb17', name: 'Sword of Conviction', description: 'Blinding single-target damage.', damageMultiplier: 1.5, energyCost: 0 },
          { id: 'eb18', name: 'Divine Rebirth Chime', description: 'Fully heals himself and increases attack.', damageMultiplier: 1.8, energyCost: 60, effect: 'HEAL' }
        ]
      }
    ]
  },
  {
    id: 'sc_10',
    name: 'The Abyssal Void Core',
    description: 'The center of absolute darkness, where the Void Ruler awaits to claim the human realm.',
    stageNumber: 10,
    storyIntro: 'The fabric of space and time is ripping apart here. Floating ruins orbit the black hole. The Shadow Emperor steps forward.',
    storyOutro: 'The Shadow Emperor is defeated! The shadow rifts collapse, and light returns to the human realm. You have beaten the Shadow Hunters campaign!',
    rewards: { gold: 1500, crystals: 150, playerXp: 500 },
    enemies: [
      {
        id: 'e_10_1',
        name: 'Shadow Wraith',
        element: 'DARK',
        level: 19,
        hp: 2500,
        maxHp: 2500,
        atk: 142,
        def: 100,
        spd: 120,
        imageUrl: 'https://images.unsplash.com/photo-1514539079130-25950c84af65?auto=format&fit=crop&q=80&w=200',
        skills: [{ id: 'es_10_1', name: 'Soul Dagger', description: 'Steals life force.', damageMultiplier: 1.1, energyCost: 0 }]
      },
      {
        id: 'e_10_boss',
        name: 'Golgoth, The Shadow Emperor',
        element: 'DARK',
        level: 21,
        hp: 13500,
        maxHp: 13500,
        atk: 210,
        def: 150,
        spd: 125,
        isBoss: true,
        imageUrl: 'https://images.unsplash.com/photo-1501183007986-d0d080b147f9?auto=format&fit=crop&q=80&w=200',
        skills: [
          { id: 'eb19', name: 'Void Decimation Strike', description: 'Massive dark attack on all targets.', damageMultiplier: 1.6, energyCost: 0 },
          { id: 'eb20', name: 'Eternal Night Oblivion', description: 'Deals colossal 2.0x damage and inflicts stun/poison.', damageMultiplier: 2.0, energyCost: 50, effect: 'STUN', effectChance: 0.7, effectDuration: 2 }
        ]
      }
    ]
  }
];

export const defaultShopItems: ShopItem[] = [
  {
    id: 'shop_scroll',
    name: 'Gacha Invocations Scroll',
    description: 'A magical scroll containing ancient light symbols. Used to summon rare original heroes from the Portal.',
    cost: 300,
    itemType: 'SCROLL',
    amount: 1,
    rarity: 'RARE',
    icon: 'Scroll'
  },
  {
    id: 'shop_pot_small',
    name: 'Elixir of Experience (S)',
    description: 'Increases selected characters experience points (XP) by 250 points immediately.',
    cost: 150,
    itemType: 'EXP_POTION',
    amount: 1,
    rarity: 'COMMON',
    icon: 'Flask'
  },
  {
    id: 'shop_pot_large',
    name: 'Elixir of Experience (L)',
    description: 'An enriched glowing liquid that increases character experience by 1500 points immediately.',
    cost: 600,
    itemType: 'EXP_POTION',
    amount: 1,
    rarity: 'EPIC',
    icon: 'GlassWater'
  },
  {
    id: 'shop_evo_stone',
    name: 'Astral Evolution Stone',
    description: 'An unstable cosmic shard required to increase character star rating (Evolution), boosting base stats by 25%.',
    cost: 1000,
    itemType: 'EVO_STONE',
    amount: 1,
    rarity: 'LEGENDARY',
    icon: 'Gem'
  },
  {
    id: 'shop_frag_box',
    name: 'Hero Catalyst Fragment Box',
    description: 'Contains rare original character shards to boost level cap thresholds.',
    cost: 500,
    itemType: 'FRAGMENT',
    amount: 5,
    rarity: 'EPIC',
    icon: 'Boxes'
  }
];

export const defaultMissions: Mission[] = [
  {
    id: 'm_d1',
    title: 'Daily Conquest',
    description: 'Win 1 campaign battle stage.',
    type: 'DAILY',
    requirementType: 'WIN_COMBAT',
    targetCount: 1,
    currentCount: 0,
    rewardGold: 150,
    rewardCrystals: 10,
    isCompleted: false,
    isClaimed: false
  },
  {
    id: 'm_d2',
    title: 'Portal Enthusiast',
    description: 'Summon 1 character from the Gacha portal.',
    type: 'DAILY',
    requirementType: 'SUMMON',
    targetCount: 1,
    currentCount: 0,
    rewardGold: 100,
    rewardCrystals: 5,
    isCompleted: false,
    isClaimed: false
  },
  {
    id: 'm_w1',
    title: 'Campaign Veteran',
    description: 'Win 5 campaign battle stages in total.',
    type: 'WEEKLY',
    requirementType: 'WIN_COMBAT',
    targetCount: 5,
    currentCount: 0,
    rewardGold: 600,
    rewardCrystals: 40,
    isCompleted: false,
    isClaimed: false
  },
  {
    id: 'm_w2',
    title: 'Elite Recruiter',
    description: 'Summon 5 characters from the Gacha portal.',
    type: 'WEEKLY',
    requirementType: 'SUMMON',
    targetCount: 5,
    currentCount: 0,
    rewardGold: 500,
    rewardCrystals: 30,
    isCompleted: false,
    isClaimed: false
  },
  {
    id: 'm_a1',
    title: 'Supreme Overlord Upgrade',
    description: 'Level up any original character to Level 10.',
    type: 'ACHIEVEMENT',
    requirementType: 'UPGRADE_LEVEL',
    targetCount: 10,
    currentCount: 1,
    rewardGold: 1000,
    rewardCrystals: 100,
    isCompleted: false,
    isClaimed: false
  },
  {
    id: 'm_a2',
    title: 'Limit Breaker Evolution',
    description: 'Evolve a character to star rating index 1 or above.',
    type: 'ACHIEVEMENT',
    requirementType: 'EVOLVE_CHAR',
    targetCount: 1,
    currentCount: 0,
    rewardGold: 1500,
    rewardCrystals: 150,
    isCompleted: false,
    isClaimed: false
  }
];
