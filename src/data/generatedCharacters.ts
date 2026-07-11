import { Character, ElementType, RarityType, Skill } from '../types';

// Deterministic array generation for 100+ original Shadow Hunters characters
const NAMES = [
  'Valerius', 'Zephyra', 'Ignatius', 'Balthazar', 'Kaelen', 'Morana', 'Aurelius', 'Sariel', 'Vylor', 'Tharos',
  'Eldrin', 'Lyra', 'Talon', 'Gorgon', 'Nixia', 'Sylph', 'Drakon', 'Rhea', 'Vesper', 'Malakor',
  'Orion', 'Selene', 'Theron', 'Azazel', 'Lilith', 'Fenrir', 'Freya', 'Gromm', 'Gideon', 'Aethelgard',
  'Cassian', 'Morrigan', 'Lucius', 'Diana', 'Thorin', 'Balder', 'Loki', 'Osiris', 'Anubis', 'Sora',
  'Astrid', 'Garrick', 'Valkyria', 'Kaelith', 'Vex', 'Onyx', 'Magnus', 'Sylas', 'Rhys', 'Seraphina',
  'Solomon', 'Lycurgus', 'Krynn', 'Zarek', 'Tenebris', 'Uriel', 'Hesperia', 'Ragnar', 'Kratos', 'Lachesis',
  'Atropos', 'Clotho', 'Erebus', 'Nyx', 'Hemera', 'Aether', 'Tartarus', 'Chronos', 'Ananke', 'Oceanus',
  'Hyperion', 'Theia', 'Coeus', 'Phoebe', 'Crius', 'Mnemosyne', 'Iapetus', 'Themis', 'Thera', 'Skadi',
  'Njord', 'Heimdall', 'Sif', 'Idun', 'Bragi', 'Vidar', 'Vali', 'Hermod', 'Tyr', 'Forseti'
];

const TITLES = [
  'el Segador de Almas', 'el Destello Carmesí', 'el Danzarín del Viento', 'el Centinela de Obsidiana', 'el Oráculo Lunar',
  'el Tejedor de Pestes', 'el Heraldo del Alba', 'el Alquimista del Vacío', 'la Tempestad Eléctrica', 'el Señor de la Vorágine',
  'el Martillo de la Tierra', 'el Despertar del Océano', 'la Brasa Eterna', 'el Caminante de Sombras', 'el Azote de la Luz',
  'el Ejecutor del Abismo', 'el Custodio del Templo', 'el Susurro de las Profundidades', 'el Cazador de Pesadillas', 'el Gladiador Ceniciento',
  'el Eco de las Ruinas', 'el Viento de Plata', 'el Desgarrador de Mundos', 'la Lanza Divina', 'el Fragmento Cósmico',
  'el Guardián de Hierro', 'la Sombra del Eclipse', 'el Colmillo de Escarcha', 'el Demonio Solar', 'el Fantasma de la Niebla',
  'la Garra del Glaciar', 'el Velo de la Penumbra', 'la Furia Volcánica', 'el Buscador de Estrellas', 'el Firmamento Quebrado',
  'la Llama Purificadora', 'el Espejismo Desértico', 'el Rugido Terrestre', 'el Guardián del Éter', 'el Rey Exiliado'
];

const VOICE_LINES = [
  'Las sombras responderán ante mi llamado.',
  '¡Siente el calor de la brasa purificadora!',
  'Veloz como el viento, implacable como la tormenta.',
  'La tierra se estremece con cada paso que doy.',
  'La marea alta limpiará la corrupción de este mundo.',
  'La luz del amanecer guiará nuestra espada.',
  'El vacío devorará tu miserable fuerza.',
  'No hay refugio de la noche eterna.',
  'Mis pociones destrozarán toda defensa.',
  'La balanza del juicio se inclina hacia tu fin.'
];

const IMAGES: Record<ElementType, string[]> = {
  FIRE: [
    'https://images.unsplash.com/photo-1608447714925-599deeb5a682?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1578894381163-e72c17f2d45f?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=400'
  ],
  WATER: [
    'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1498084393753-b411b2d26b34?auto=format&fit=crop&q=80&w=400'
  ],
  EARTH: [
    'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&q=80&w=400'
  ],
  WIND: [
    'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1500485035595-cbe6f645feb1?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=400'
  ],
  LIGHT: [
    'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=400'
  ],
  DARK: [
    'https://images.unsplash.com/photo-1514539079130-25950c84af65?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1501183007986-d0d080b147f9?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=400'
  ]
};

const ELEMENTS: ElementType[] = ['FIRE', 'WATER', 'EARTH', 'WIND', 'LIGHT', 'DARK'];
const RARITIES: RarityType[] = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY'];

// Generate a completely robust, deterministic character based on index
export function generateCharacter(index: number): Character {
  const name = NAMES[index % NAMES.length];
  const title = TITLES[(index * 3) % TITLES.length];
  const element = ELEMENTS[index % ELEMENTS.length];
  const rarity = RARITIES[index % RARITIES.length];
  const id = `char_gen_${index + 1}`;

  // Stat calculations based on element and rarity
  let baseHp = 700;
  let baseAtk = 100;
  let baseDef = 60;
  let baseSpd = 90;

  // Rarity adjustments
  if (rarity === 'UNCOMMON') {
    baseHp += 80; baseAtk += 10; baseDef += 8; baseSpd += 3;
  } else if (rarity === 'RARE') {
    baseHp += 160; baseAtk += 22; baseDef += 15; baseSpd += 7;
  } else if (rarity === 'EPIC') {
    baseHp += 260; baseAtk += 35; baseDef += 25; baseSpd += 12;
  } else if (rarity === 'LEGENDARY') {
    baseHp += 400; baseAtk += 55; baseDef += 40; baseSpd += 20;
  }

  // Element affinity adjustments
  if (element === 'FIRE') {
    baseAtk += 15; baseHp -= 30;
  } else if (element === 'WATER') {
    baseHp += 50; baseDef += 5;
  } else if (element === 'EARTH') {
    baseHp += 120; baseDef += 15; baseSpd -= 10;
  } else if (element === 'WIND') {
    baseSpd += 15; baseAtk -= 5;
  } else if (element === 'LIGHT') {
    baseHp += 20; baseDef += 5; baseAtk += 5;
  } else if (element === 'DARK') {
    baseAtk += 10; baseSpd += 5; baseDef -= 5;
  }

  // Pick themed image & voice line
  const imagesForElem = IMAGES[element];
  const imageUrl = imagesForElem[index % imagesForElem.length];
  const voiceLine = VOICE_LINES[index % VOICE_LINES.length];

  // Element skills template
  const skills: Skill[] = [];
  const skillPrefix = id.replace('char_gen_', 'gsk_');

  if (element === 'FIRE') {
    skills.push(
      { id: `${skillPrefix}_s1`, name: 'Paso Ígneo', description: 'Ataca con una estocada llameante. Inflige 110% de daño.', damageMultiplier: 1.1, energyCost: 0 },
      { id: `${skillPrefix}_s2`, name: 'Estallido Térmico', description: 'Libera una onda de calor directo. Inflige 135% de daño y quema al enemigo.', damageMultiplier: 1.35, energyCost: 20, effect: 'BURN', effectChance: 0.7, effectDuration: 2 },
      { id: `${skillPrefix}_s3`, name: 'Muro Ígneo', description: 'Gana un escudo de brasas que reduce el daño recibido.', damageMultiplier: 0, energyCost: 25, effect: 'SHIELD' },
      { id: `${skillPrefix}_s4`, name: 'Ignición Crítica', description: 'Aumenta el daño de ataque en 30% durante 2 turnos.', damageMultiplier: 0, energyCost: 15 }
    );
  } else if (element === 'WATER') {
    skills.push(
      { id: `${skillPrefix}_s1`, name: 'Daga Fluvial', description: 'Ataca con agua a alta presión. Inflige 105% de daño.', damageMultiplier: 1.05, energyCost: 0 },
      { id: `${skillPrefix}_s2`, name: 'Torrente de Escarcha', description: 'Golpea con agua helada. Inflige 125% de daño con 30% de probabilidad de congelar.', damageMultiplier: 1.25, energyCost: 25, effect: 'FREEZE', effectChance: 0.3, effectDuration: 1 },
      { id: `${skillPrefix}_s3`, name: 'Rocío Curativo', description: 'Cura a un aliado por 150% del ataque actual.', damageMultiplier: 1.5, energyCost: 30, effect: 'HEAL' },
      { id: `${skillPrefix}_s4`, name: 'Escudo Glaciar', description: 'Conjura una barrera de hielo protectora.', damageMultiplier: 0, energyCost: 20, effect: 'SHIELD' }
    );
  } else if (element === 'EARTH') {
    skills.push(
      { id: `${skillPrefix}_s1`, name: 'Puño de Granito', description: 'Golpe físico contundente. Inflige 115% de daño.', damageMultiplier: 1.15, energyCost: 0 },
      { id: `${skillPrefix}_s2`, name: 'Foso Terrestre', description: 'Atrapa las piernas del rival. Inflige 120% de daño con 30% de probabilidad de aturdir.', damageMultiplier: 1.2, energyCost: 25, effect: 'STUN', effectChance: 0.3, effectDuration: 1 },
      { id: `${skillPrefix}_s3`, name: 'Baluarte Rocoso', description: 'Crea una armadura pétrea de alta absorción.', damageMultiplier: 0, energyCost: 20, effect: 'SHIELD' },
      { id: `${skillPrefix}_s4`, name: 'Fortaleza Terrena', description: 'Aumenta la defensa propia en 40% durante 3 turnos.', damageMultiplier: 0, energyCost: 15 }
    );
  } else if (element === 'WIND') {
    skills.push(
      { id: `${skillPrefix}_s1`, name: 'Tajo Huracán', description: 'Ataque de aire veloz. Inflige 100% de daño.', damageMultiplier: 1.0, energyCost: 0 },
      { id: `${skillPrefix}_s2`, name: 'Ciclón Penetrante', description: 'Corte agudo de viento. Inflige 130% de daño y reduce la velocidad del objetivo.', damageMultiplier: 1.3, energyCost: 20 },
      { id: `${skillPrefix}_s3`, name: 'Brisa de Sanación', description: 'Restaura vitalidad a un aliado.', damageMultiplier: 1.3, energyCost: 25, effect: 'HEAL' },
      { id: `${skillPrefix}_s4`, name: 'Vientos Cruzados', description: 'Gana velocidad de ataque y probabilidad de esquive.', damageMultiplier: 0, energyCost: 15 }
    );
  } else if (element === 'LIGHT') {
    skills.push(
      { id: `${skillPrefix}_s1`, name: 'Impacto Solar', description: 'Rayo purificador. Inflige 110% de daño de Luz.', damageMultiplier: 1.1, energyCost: 0 },
      { id: `${skillPrefix}_s2`, name: 'Juicio del Destello', description: 'Ciega temporalmente al rival. Inflige 130% de daño con probabilidad de aturdir.', damageMultiplier: 1.3, energyCost: 25, effect: 'STUN', effectChance: 0.35, effectDuration: 1 },
      { id: `${skillPrefix}_s3`, name: 'Santuario Divino', description: 'Hecha una cura total ligera sobre el escuadrón.', damageMultiplier: 1.2, energyCost: 35, effect: 'HEAL' },
      { id: `${skillPrefix}_s4`, name: 'Aura Radiante', description: 'Gana un escudo de luz sagrada.', damageMultiplier: 0, energyCost: 20, effect: 'SHIELD' }
    );
  } else { // DARK
    skills.push(
      { id: `${skillPrefix}_s1`, name: 'Golpe del Vacío', description: 'Estocada de pura energía oscura. Inflige 115% de daño.', damageMultiplier: 1.15, energyCost: 0 },
      { id: `${skillPrefix}_s2`, name: 'Neblina Venenosa', description: 'Propaga toxinas abisales. Inflige 125% de daño y envenena.', damageMultiplier: 1.25, energyCost: 20, effect: 'POISON', effectChance: 0.75, effectDuration: 3 },
      { id: `${skillPrefix}_s3`, name: 'Drenaje Umbrío', description: 'Roba vida al oponente. Inflige 135% de daño y se cura.', damageMultiplier: 1.35, energyCost: 30, effect: 'HEAL' },
      { id: `${skillPrefix}_s4`, name: 'Escudo Umbrío', description: 'Teje una barrera de espectros oscuros.', damageMultiplier: 0, energyCost: 25, effect: 'SHIELD' }
    );
  }

  // Ultimate skill based on element
  let ultimate: Skill;
  if (element === 'FIRE') {
    ultimate = { id: `${skillPrefix}_ult`, name: 'Supernova Volcánica', description: 'Explosión ígnea masiva. Inflige 250% de daño con 80% de probabilidad de quemar a todos.', damageMultiplier: 2.5, energyCost: 100, effect: 'BURN', effectChance: 0.8, effectDuration: 3 };
  } else if (element === 'WATER') {
    ultimate = { id: `${skillPrefix}_ult`, name: 'Tsunami de Escarcha', description: 'Tormenta marina helada. Inflige 230% de daño con 50% de probabilidad de congelar.', damageMultiplier: 2.3, energyCost: 100, effect: 'FREEZE', effectChance: 0.5, effectDuration: 2 };
  } else if (element === 'EARTH') {
    ultimate = { id: `${skillPrefix}_ult`, name: 'Cataclismo de Tectónico', description: 'Terremoto de poder destructivo masivo. Inflige 210% de daño con 60% de probabilidad de aturdir.', damageMultiplier: 2.1, energyCost: 100, effect: 'STUN', effectChance: 0.6, effectDuration: 1 };
  } else if (element === 'WIND') {
    ultimate = { id: `${skillPrefix}_ult`, name: 'Ciclón del Apocalipsis', description: 'Embudo de viento devastador. Inflige 220% de daño a todos y aumenta la velocidad del equipo.', damageMultiplier: 2.2, energyCost: 100 };
  } else if (element === 'LIGHT') {
    ultimate = { id: `${skillPrefix}_ult`, name: 'Purga Sagrada Celestial', description: 'Destello de juicio definitivo. Inflige 260% de daño de luz y cura a todos los aliados.', damageMultiplier: 2.6, energyCost: 100, effect: 'HEAL' };
  } else { // DARK
    ultimate = { id: `${skillPrefix}_ult`, name: 'Eclipsación Total Absoluta', description: 'Agujero negro devorador. Inflige 280% de daño de vacío y envenena gravemente.', damageMultiplier: 2.8, energyCost: 100, effect: 'POISON', effectChance: 0.9, effectDuration: 3 };
  }

  const baseChar: Character = {
    id,
    name: `${name}, ${title}`,
    description: `Un combatiente místico original del universo de Shadow Hunters. Dominando el elemento ${element}, lucha con valor en la campaña contra el Abismo.`,
    rarity,
    element,
    level: 1,
    xp: 0,
    evolution: 0,
    baseHp,
    baseAtk,
    baseDef,
    baseSpd,
    hp: baseHp,
    atk: baseAtk,
    def: baseDef,
    spd: baseSpd,
    maxEnergy: 100,
    skills,
    ultimate,
    imageUrl,
    voiceLine,
    isFavorite: false
  };

  return baseChar;
}

// Generate the remaining characters needed to cross 100+ total characters (90 characters generated)
export const generatedCharacters: Character[] = Array.from({ length: 90 }).map((_, idx) => generateCharacter(idx));
