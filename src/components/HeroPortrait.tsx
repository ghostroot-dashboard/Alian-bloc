import React, { useState } from 'react';
import { Character, ElementType } from '../types';

interface HeroPortraitProps {
  character: Character;
  className?: string;
  isDetailed?: boolean;
}

// Deterministic hashing helper to generate custom hero silhouettes per ID/name
const getDeterministicHash = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
};

export default function HeroPortrait({ character, className = '', isDetailed = false }: HeroPortraitProps) {
  const [imgError, setImgError] = useState(false);

  const hash = getDeterministicHash(character.id + character.name);
  const element = character.element;

  // Archetype & style options based on ID hash
  const archetype = hash % 4; // 0: Warrior, 1: Mage, 2: Assassin/Ranger, 3: Support/Cleric
  const hairStyle = (hash >> 2) % 4; // 4 distinct hair/helmet styles
  const weaponStyle = (hash >> 4) % 3; // 3 weapon variants
  const postureStyle = (hash >> 6) % 2; // Left or Right facing tilt

  // Get color configurations based on element
  const getElementTheme = (elem: ElementType) => {
    switch (elem) {
      case 'FIRE':
        return {
          glow: '#f97316', // orange-500
          glowLight: '#fdba74', // orange-300
          bgFrom: 'from-orange-950/90',
          bgTo: 'to-red-950/95',
          particles: ['🔥', '✨', '✴️'],
          emoji: '🔥'
        };
      case 'WATER':
        return {
          glow: '#06b6d4', // cyan-500
          glowLight: '#67e8f9', // cyan-300
          bgFrom: 'from-cyan-950/90',
          bgTo: 'to-blue-950/95',
          particles: ['💧', '❄️', '✨'],
          emoji: '💧'
        };
      case 'EARTH':
        return {
          glow: '#d97706', // amber-600
          glowLight: '#fcd34d', // amber-300
          bgFrom: 'from-amber-950/90',
          bgTo: 'to-stone-900/95',
          particles: ['⛰️', '💎', '✨'],
          emoji: '⛰️'
        };
      case 'WIND':
        return {
          glow: '#10b981', // emerald-500
          glowLight: '#6ee7b7', // emerald-300
          bgFrom: 'from-emerald-950/90',
          bgTo: 'to-teal-950/95',
          particles: ['💨', '🍃', '✨'],
          emoji: '💨'
        };
      case 'LIGHT':
        return {
          glow: '#eab308', // yellow-500
          glowLight: '#fef08a', // yellow-200
          bgFrom: 'from-yellow-950/90',
          bgTo: 'to-amber-950/95',
          particles: ['☀️', '⭐', '✨'],
          emoji: '☀️'
        };
      case 'DARK':
        return {
          glow: '#a855f7', // purple-500
          glowLight: '#d8b4fe', // purple-300
          bgFrom: 'from-purple-950/90',
          bgTo: 'to-fuchsia-950/95',
          particles: ['🌑', '👿', '✨'],
          emoji: '🌑'
        };
    }
  };

  const theme = getElementTheme(element);

  // Fallback to local characters path if using standard starter set
  const localIds = [
    'char_kaelen', 'char_ignis', 'char_aria', 'char_talon',
    'char_marina', 'char_aurelia', 'char_balthazar', 'char_valerie'
  ];
  
  const finalSrc = !imgError 
    ? (localIds.includes(character.id) 
        ? `/characters/${character.id}.jpg` 
        : `/characters/${character.id}.png`)
    : '';

  // Render original generated portrait if it succeeds
  if (!imgError && finalSrc) {
    return (
      <div className={`relative w-full h-full ${className}`}>
        <img 
          src={finalSrc} 
          alt={character.name} 
          onError={() => setImgError(true)}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.9]"
        />
        {/* Underlay glow gradient that highlights the character portrait */}
        <div className={`absolute inset-0 bg-gradient-to-t ${theme.bgFrom} via-transparent to-transparent opacity-20`} />
      </div>
    );
  }

  // --- Dynamic 2D SVG Character Silhouette Generator ---
  const glowColor = theme.glow;
  const secondaryColor = theme.glowLight;

  // Pre-calculate SVG coordinates & paths based on the hero options to give a distinct 2D look
  const tilt = postureStyle === 0 ? 'scale(1, 1) translate(0, 0)' : 'scale(-1, 1) translate(-320, 0)';

  return (
    <div className={`relative w-full h-full overflow-hidden bg-gradient-to-b ${theme.bgFrom} ${theme.bgTo} flex items-center justify-center ${className}`}>
      {/* Background elemental dust */}
      <div className="absolute inset-0 z-0 opacity-40 select-none pointer-events-none">
        {Array.from({ length: 8 }).map((_, i) => {
          const top = ((hash * (i + 1) * 17) % 80) + 10;
          const left = ((hash * (i + 1) * 31) % 80) + 10;
          const size = ((hash * (i + 1)) % 16) + 10;
          return (
            <span 
              key={i} 
              className="absolute animate-pulse" 
              style={{ 
                top: `${top}%`, 
                left: `${left}%`, 
                fontSize: `${size}px`,
                animationDelay: `${i * 0.4}s`,
                animationDuration: `${2 + (i % 3)}s`
              }}
            >
              {theme.particles[i % theme.particles.length]}
            </span>
          );
        })}
      </div>

      {/* SVG Vector Hero Art */}
      <svg 
        viewBox="0 0 320 420" 
        className="w-[90%] h-[90%] z-10 drop-shadow-[0_0_15px_rgba(0,0,0,0.6)]"
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Radial glow around the character's core */}
          <radialGradient id={`aura-${character.id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={glowColor} stopOpacity="0.4" />
            <stop offset="100%" stopColor={glowColor} stopOpacity="0" />
          </radialGradient>
          
          {/* Character dark filler gradient */}
          <linearGradient id={`char-body-${character.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#111827" />
            <stop offset="50%" stopColor="#0b0f19" />
            <stop offset="100%" stopColor="#030712" />
          </linearGradient>

          {/* Neon Energy Core gradient */}
          <linearGradient id={`energy-${character.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={secondaryColor} />
            <stop offset="100%" stopColor={glowColor} />
          </linearGradient>

          {/* SVG Glow Filter */}
          <filter id={`neon-glow-${character.id}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 1. Ambient Background Aura Disc */}
        <circle cx="160" cy="180" r="110" fill={`url(#aura-${character.id})`} />

        {/* 2. Custom Background Sigils / Geometric Shapes based on Archetype */}
        {archetype === 1 ? (
          // Mage: Concentric mystic rings
          <>
            <circle cx="160" cy="180" r="85" stroke={glowColor} strokeWidth="1" strokeDasharray="6 8" opacity="0.4" />
            <circle cx="160" cy="180" r="65" stroke={secondaryColor} strokeWidth="0.5" strokeDasharray="2 4" opacity="0.3" />
          </>
        ) : archetype === 3 ? (
          // Summoner/Healer: Angelic light shafts
          <>
            <path d="M160,20 L180,380 L140,380 Z" fill={secondaryColor} opacity="0.1" />
            <path d="M160,180 L280,100" stroke={glowColor} strokeWidth="1" strokeDasharray="5 5" opacity="0.3" />
            <path d="M160,180 L40,100" stroke={glowColor} strokeWidth="1" strokeDasharray="5 5" opacity="0.3" />
          </>
        ) : archetype === 0 ? (
          // Warrior: Sharp intersecting energy lines
          <>
            <line x1="30" y1="180" x2="290" y2="180" stroke={glowColor} strokeWidth="1.5" strokeDasharray="15 15" opacity="0.25" />
            <line x1="160" y1="50" x2="160" y2="310" stroke={glowColor} strokeWidth="1.5" strokeDasharray="15 15" opacity="0.25" />
          </>
        ) : (
          // Ranger/Assassin: Speed trails
          <>
            <path d="M20,130 L300,190" stroke={secondaryColor} strokeWidth="1" opacity="0.2" />
            <path d="M300,130 L20,190" stroke={secondaryColor} strokeWidth="1" opacity="0.2" />
          </>
        )}

        {/* 3. Outer Magical Frame accents inside the card */}
        <rect x="15" y="15" width="290" height="390" rx="18" stroke={glowColor} strokeWidth="1.2" strokeDasharray="40 10 10 10" opacity="0.3" />

        {/* 4. Flip transformation layer for varied hero poses */}
        <g transform={tilt}>
          
          {/* 5. Back Accessory / Wings (Renders behind the hero torso) */}
          {archetype === 3 && (
            // Support: Beautiful glowing wings
            <g opacity="0.8" filter={`url(#neon-glow-${character.id})`}>
              {/* Left Wing */}
              <path d="M140,160 C90,100 40,120 10,180 C40,200 90,190 140,175 Z" fill={glowColor} opacity="0.4" />
              <path d="M130,165 C95,120 60,135 30,180" stroke={secondaryColor} strokeWidth="2" />
              {/* Right Wing */}
              <path d="M180,160 C230,100 280,120 310,180 C280,200 230,190 180,175 Z" fill={glowColor} opacity="0.4" />
              <path d="M190,165 C225,120 260,135 290,180" stroke={secondaryColor} strokeWidth="2" />
              {/* Halo above head */}
              <ellipse cx="160" cy="75" rx="35" ry="8" stroke={secondaryColor} strokeWidth="2.5" fill="none" />
            </g>
          )}

          {archetype === 0 && (
            // Warrior: Giant shield floating on back or shoulder spikes
            <g opacity="0.5">
              <path d="M80,190 L60,150 L100,165 Z" fill="#090d16" stroke={glowColor} strokeWidth="1.5" />
              <path d="M240,190 L260,150 L220,165 Z" fill="#090d16" stroke={glowColor} strokeWidth="1.5" />
            </g>
          )}

          {/* 6. Body Silhouette (Chest & Shoulders) */}
          {/* Basic Torso block */}
          <path 
            d="M80,380 L85,270 C85,230 110,210 160,210 C210,210 235,230 235,270 L240,380 Z" 
            fill={`url(#char-body-${character.id})`} 
            stroke={glowColor} 
            strokeWidth="2.5" 
          />

          {/* Arm and vest cuts */}
          <path d="M100,380 L110,265 C115,245 130,235 160,235 C190,235 205,245 210,265 L220,380" stroke={secondaryColor} strokeWidth="1" opacity="0.6" />

          {/* Shoulders plate armor (Pauldrons) based on Archetype */}
          {archetype === 0 || archetype === 2 ? (
            // Warrior/Assassin: Heavy or sharp pauldrons
            <g>
              <path d="M65,260 C65,225 100,220 105,250 C95,275 80,285 65,260 Z" fill="#0b1320" stroke={glowColor} strokeWidth="2" />
              <path d="M255,260 C255,225 220,220 215,250 C225,275 240,285 255,260 Z" fill="#0b1320" stroke={glowColor} strokeWidth="2" />
              {/* Pauldrons neon highlight lines */}
              <path d="M70,250 Q85,235 100,245" stroke={secondaryColor} strokeWidth="1.5" filter={`url(#neon-glow-${character.id})`} />
              <path d="M250,250 Q235,235 220,245" stroke={secondaryColor} strokeWidth="1.5" filter={`url(#neon-glow-${character.id})`} />
            </g>
          ) : (
            // Mage/Support: Fabric / Cowl / Robe fold
            <g>
              <path d="M85,255 Q160,275 235,255" fill="none" stroke={glowColor} strokeWidth="2" />
              <path d="M90,270 Q160,290 230,270" fill="none" stroke={secondaryColor} strokeWidth="1" opacity="0.7" />
            </g>
          )}

          {/* 7. Head & Neck */}
          <path d="M145,210 L145,180 Q160,195 175,180 L175,210 Z" fill={`url(#char-body-${character.id})`} stroke={glowColor} strokeWidth="2" />
          
          {/* Jaw / Face outline */}
          <path d="M130,140 C130,115 190,115 190,140 C190,165 175,180 160,185 C145,180 130,165 130,140 Z" fill="#0c111a" stroke={glowColor} strokeWidth="2" />

          {/* 8. Hair & Helmet Styles */}
          {hairStyle === 0 ? (
            // Style 0: Spiky Anime combat hair
            <path 
              d="M125,145 L110,120 L132,120 L125,95 L145,105 L155,75 L168,105 L182,85 L188,110 L208,105 L195,135 L202,150 L190,150 C190,150 185,130 160,130 C135,130 130,150 130,150 Z" 
              fill={`url(#char-body-${character.id})`} 
              stroke={glowColor} 
              strokeWidth="2" 
            />
          ) : hairStyle === 1 ? (
            // Style 1: Sleek hooded assassin cowl
            <g>
              <path 
                d="M120,150 C120,90 200,90 200,150 C200,175 190,180 190,190 C180,170 140,170 130,190 C130,180 120,175 120,150 Z" 
                fill="#05070c" 
                stroke={glowColor} 
                strokeWidth="2" 
              />
              <path d="M130,130 L160,105 L190,130" stroke={secondaryColor} strokeWidth="1.5" fill="none" opacity="0.8" />
            </g>
          ) : hairStyle === 2 ? (
            // Style 2: Majestic Knight Helmet with Glowing Visor slits
            <g>
              <path 
                d="M132,150 C132,100 188,100 188,150 L185,170 Q160,180 135,170 Z" 
                fill="#0c111c" 
                stroke={glowColor} 
                strokeWidth="2.5" 
              />
              {/* Helmet Crest / Plume */}
              <path d="M160,105 C160,70 195,50 205,35 C195,65 175,95 160,105 Z" fill={glowColor} opacity="0.75" />
              {/* Visor glowing eyes slit */}
              <path d="M142,138 L178,138" stroke={secondaryColor} strokeWidth="3.5" strokeLinecap="round" filter={`url(#neon-glow-${character.id})`} />
            </g>
          ) : (
            // Style 3: Tall Wizard Hat / Sage Crown
            <g>
              {/* Hair strands sticking out */}
              <path d="M128,145 L115,130 L135,135 L140,115 L150,135 L170,130 L175,115 L182,135 L195,132 L190,145 Z" fill="#0c111c" stroke={glowColor} strokeWidth="1.5" />
              {/* Wizard Hat shape */}
              <path 
                d="M105,120 L160,30 L215,120 Q160,130 105,120 Z" 
                fill="#070a0f" 
                stroke={glowColor} 
                strokeWidth="2" 
              />
              {/* Hat belt / gem */}
              <path d="M122,112 Q160,121 198,112" stroke={secondaryColor} strokeWidth="2.5" />
              <polygon points="160,107 165,114 160,121 155,114" fill={secondaryColor} filter={`url(#neon-glow-${character.id})`} />
            </g>
          )}

          {/* 9. Glowing Eyes (If not wearing knight helmet) */}
          {hairStyle !== 2 && (
            <g filter={`url(#neon-glow-${character.id})`}>
              <circle cx="150" cy="142" r="2.5" fill={secondaryColor} />
              <circle cx="170" cy="142" r="2.5" fill={secondaryColor} />
              {/* Cool eye streak lines */}
              <path d="M145,142 L152,142" stroke={secondaryColor} strokeWidth="1" strokeLinecap="round" />
              <path d="M175,142 L168,142" stroke={secondaryColor} strokeWidth="1" strokeLinecap="round" />
            </g>
          )}

          {/* 10. Glowing Energy Core on chest */}
          <g filter={`url(#neon-glow-${character.id})`}>
            {element === 'FIRE' ? (
              // Fire core: Flame diamond
              <polygon points="160,265 172,280 160,295 148,280" fill={`url(#energy-${character.id})`} />
            ) : element === 'WATER' ? (
              // Water core: Glowing drop
              <circle cx="160" cy="280" r="10" fill={`url(#energy-${character.id})`} />
            ) : element === 'EARTH' ? (
              // Earth core: Solid square crystal
              <rect x="150" y="270" width="20" height="20" rx="4" transform="rotate(45 160 280)" fill={`url(#energy-${character.id})`} />
            ) : element === 'WIND' ? (
              // Wind core: Swirling triple-dots or propeller
              <path d="M160,270 Q168,280 160,290 Q152,280 160,270 Z" fill={`url(#energy-${character.id})`} />
            ) : element === 'LIGHT' ? (
              // Light core: Glowing sun / 8-point star
              <path d="M160,268 L163,277 L172,280 L163,283 L160,292 L157,283 L148,280 L157,277 Z" fill={`url(#energy-${character.id})`} />
            ) : (
              // Dark core: Empty ring with center singularity
              <g>
                <circle cx="160" cy="280" r="11" stroke={secondaryColor} strokeWidth="2.5" fill="none" />
                <circle cx="160" cy="280" r="4" fill={glowColor} />
              </g>
            )}
          </g>

          {/* 11. Front Interactive Glowing Weapon (Renders in front of character) */}
          <g filter={`url(#neon-glow-${character.id})`}>
            {archetype === 0 ? (
              // Warrior: Giant dual-handed Energy Sword!
              <g transform="rotate(-15 160 280)">
                {/* Blade backing */}
                <path d="M148,320 L145,40 L160,15 L175,40 L172,320 Z" fill="#040810" stroke={glowColor} strokeWidth="2" />
                {/* Central laser ray in the blade */}
                <line x1="160" y1="315" x2="160" y2="30" stroke={secondaryColor} strokeWidth="3" strokeLinecap="round" />
                {/* Crossguard */}
                <rect x="130" y="320" width="60" height="10" rx="3" fill="#0b1222" stroke={glowColor} strokeWidth="1.5" />
                <circle cx="160" cy="325" r="3" fill={secondaryColor} />
              </g>
            ) : archetype === 1 ? (
              // Mage: Tall floating magical staff of power
              <g transform="translate(60, -30)">
                {/* Staff shaft */}
                <line x1="160" y1="390" x2="160" y2="120" stroke={glowColor} strokeWidth="4" />
                <line x1="160" y1="390" x2="160" y2="120" stroke={secondaryColor} strokeWidth="1.5" />
                {/* Staff Headpiece rings */}
                <circle cx="160" cy="95" r="24" stroke={glowColor} strokeWidth="3" fill="none" />
                <circle cx="160" cy="95" r="16" stroke={secondaryColor} strokeWidth="1" fill="none" strokeDasharray="3 3" />
                {/* Glowing Core Sphere */}
                <circle cx="160" cy="95" r="10" fill={`url(#energy-${character.id})`} />
                {/* Glowing sparks */}
                <circle cx="144" cy="79" r="2.5" fill={secondaryColor} />
                <circle cx="176" cy="111" r="2.5" fill={secondaryColor} />
              </g>
            ) : archetype === 2 ? (
              // Scout/Assassin: Glowing dual energy-curved daggers
              <g>
                {/* Left hand dagger */}
                <g transform="translate(-10, 10) rotate(25 80 320)">
                  <path d="M75,340 L55,230 Q75,250 85,280 L80,340 Z" fill="#050a12" stroke={glowColor} strokeWidth="2" />
                  <path d="M72,330 Q65,255 60,240" stroke={secondaryColor} strokeWidth="2" fill="none" />
                  <rect x="70" y="335" width="15" height="6" rx="2" fill={glowColor} />
                </g>
                {/* Right hand dagger */}
                <g transform="translate(10, 10) rotate(-25 240 320)">
                  <path d="M245,340 L265,230 Q245,250 235,280 L240,340 Z" fill="#050a12" stroke={glowColor} strokeWidth="2" />
                  <path d="M248,330 Q255,255 260,240" stroke={secondaryColor} strokeWidth="2" fill="none" />
                  <rect x="235" y="335" width="15" height="6" rx="2" fill={glowColor} />
                </g>
              </g>
            ) : (
              // Cleric/Summoner: Floating celestial sacred script-scroll or talisman
              <g transform="translate(0, 40)">
                <rect x="135" y="240" width="50" height="70" rx="6" fill="#050914" stroke={glowColor} strokeWidth="2" />
                <rect x="142" y="248" width="36" height="54" rx="2" fill="none" stroke={secondaryColor} strokeWidth="1" strokeDasharray="4 2" />
                {/* Runes inside scroll */}
                <line x1="147" y1="258" x2="173" y2="258" stroke={secondaryColor} strokeWidth="2" />
                <line x1="147" y1="266" x2="168" y2="266" stroke={glowColor} strokeWidth="2" />
                <line x1="147" y1="274" x2="173" y2="274" stroke={secondaryColor} strokeWidth="2" />
                <line x1="147" y1="282" x2="160" y2="282" stroke={glowColor} strokeWidth="2" />
                {/* Glowing energy emission circles */}
                <circle cx="160" cy="275" r="30" stroke={secondaryColor} strokeWidth="0.8" strokeDasharray="3 3" opacity="0.6" />
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
}
