import React from 'react';
import { Character, ElementType, RarityType } from '../types';
import { Star, Shield, Sword, Zap, Heart } from 'lucide-react';
import HeroPortrait from './HeroPortrait';

interface CardFrameProps {
  character: Character;
  onClick?: () => void;
  onFavoriteToggle?: (e: React.MouseEvent) => void;
  isSelected?: boolean;
  isDetailed?: boolean;
  isActiveSquad?: boolean;
  key?: string | number;
}

export const getElementEmoji = (element: ElementType) => {
  switch (element) {
    case 'FIRE': return '🔥';
    case 'WATER': return '💧';
    case 'EARTH': return '⛰️';
    case 'WIND': return '💨';
    case 'LIGHT': return '☀️';
    case 'DARK': return '🌑';
  }
};

export const getElementColor = (element: ElementType) => {
  switch (element) {
    case 'FIRE': return { 
      border: 'border-orange-500/80', 
      text: 'text-orange-400', 
      glow: 'shadow-orange-600/30', 
      bgGrad: 'from-orange-950/80 via-transparent to-black',
      solidBorder: 'border-orange-500',
      dashedBorder: 'border-orange-500 border-dashed'
    };
    case 'WATER': return { 
      border: 'border-cyan-500/80', 
      text: 'text-cyan-400', 
      glow: 'shadow-cyan-600/30', 
      bgGrad: 'from-cyan-950/80 via-transparent to-black',
      solidBorder: 'border-cyan-500',
      dashedBorder: 'border-cyan-500 border-dashed'
    };
    case 'EARTH': return { 
      border: 'border-amber-600/80', 
      text: 'text-amber-500', 
      glow: 'shadow-amber-800/30', 
      bgGrad: 'from-amber-950/80 via-transparent to-black',
      solidBorder: 'border-amber-600',
      dashedBorder: 'border-amber-600 border-dashed'
    };
    case 'WIND': return { 
      border: 'border-emerald-500/80', 
      text: 'text-emerald-400', 
      glow: 'shadow-emerald-600/30', 
      bgGrad: 'from-emerald-950/80 via-transparent to-black',
      solidBorder: 'border-emerald-500',
      dashedBorder: 'border-emerald-500 border-dashed'
    };
    case 'LIGHT': return { 
      border: 'border-yellow-400/80', 
      text: 'text-yellow-400', 
      glow: 'shadow-yellow-500/30', 
      bgGrad: 'from-yellow-950/80 via-transparent to-black',
      solidBorder: 'border-yellow-400',
      dashedBorder: 'border-yellow-400 border-dashed'
    };
    case 'DARK': return { 
      border: 'border-purple-500/80', 
      text: 'text-purple-400', 
      glow: 'shadow-purple-600/30', 
      bgGrad: 'from-purple-950/80 via-transparent to-black',
      solidBorder: 'border-purple-500',
      dashedBorder: 'border-purple-500 border-dashed'
    };
  }
};

export const getRarityStyles = (rarity: RarityType) => {
  switch (rarity) {
    case 'COMMON':
      return { 
        pillText: 'SSR',
        pillBg: 'bg-gradient-to-r from-slate-600 to-slate-700 text-slate-100 border-slate-500/30'
      };
    case 'UNCOMMON':
      return { 
        pillText: 'SSR',
        pillBg: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-emerald-100 border-emerald-500/30'
      };
    case 'RARE':
      return { 
        pillText: 'SSR',
        pillBg: 'bg-gradient-to-r from-blue-500 to-indigo-600 text-blue-100 border-blue-400/30'
      };
    case 'EPIC':
      return { 
        pillText: 'ÉPICO',
        pillBg: 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-fuchsia-100 border-fuchsia-500/30'
      };
    case 'LEGENDARY':
      return { 
        pillText: 'LEGENDARIO',
        pillBg: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-300/40 font-black'
      };
  }
};

export default function CardFrame({ character, onClick, onFavoriteToggle, isSelected, isDetailed = false, isActiveSquad = false }: CardFrameProps) {
  const elem = getElementColor(character.element);
  const rare = getRarityStyles(character.rarity);
  const elemEmoji = getElementEmoji(character.element);

  // Calculate stars based on rarity + evolution level
  const baseStars = character.rarity === 'LEGENDARY' ? 5 : character.rarity === 'EPIC' ? 4 : character.rarity === 'RARE' ? 3 : character.rarity === 'UNCOMMON' ? 2 : 1;
  const totalStars = Math.min(5, baseStars + character.evolution);

  return (
    <div 
      id={`card-${character.id}`}
      onClick={onClick}
      className={`relative rounded-3xl overflow-hidden cursor-pointer transition-all duration-300 select-none border-2 bg-slate-950 group flex flex-col justify-between ${
        isSelected 
          ? 'ring-2 ring-orange-500 scale-[1.02] shadow-2xl z-10' 
          : ''
      } ${
        isActiveSquad 
          ? `${elem.dashedBorder} ${elem.glow} animate-pulse-slow` 
          : `${elem.solidBorder} ${elem.glow}`
      }`}
      style={{ minHeight: isDetailed ? '400px' : '340px' }}
    >
      {/* Sheen reflection effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out z-10 pointer-events-none" />

      {/* Full Bleed Background Illustration */}
      <div className="absolute inset-0 z-0">
        <HeroPortrait character={character} isDetailed={isDetailed} />
        {/* Sleek black-to-transparent overlays for high-contrast text rendering */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/95" />
      </div>

      {/* Top Header Layer (Rarity Pill, Green Checkmark for Team, Favorite Heart) */}
      <div className="relative z-20 p-3.5 flex items-center justify-between pointer-events-none">
        <div className="flex gap-1.5 items-center">
          <span className={`px-2.5 py-0.5 rounded-full text-[9px] tracking-wider uppercase border backdrop-blur-md shadow-md ${rare.pillBg}`}>
            {rare.pillText}
          </span>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          {onFavoriteToggle && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onFavoriteToggle(e);
              }}
              className="p-1.5 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition shadow-md border border-white/5"
            >
              <Heart 
                className={`h-3.5 w-3.5 transition-colors ${
                  character.isFavorite ? 'fill-rose-500 text-rose-500' : 'text-slate-300 hover:text-rose-400'
                }`} 
              />
            </button>
          )}
        </div>
      </div>

      {/* Active Squad Corner Green Checkmark Badge (Top-Right) */}
      {isActiveSquad && (
        <div className="absolute top-3 right-3 z-30 bg-emerald-500 text-white rounded-full h-6 w-6 border-2 border-slate-950 flex items-center justify-center shadow-lg font-black text-[12px] select-none">
          ✓
        </div>
      )}

      {/* Spacer to push content to the bottom of the card */}
      <div className="flex-grow" />

      {/* Lower Overlay Card Details (Seamlessly overlaying on top of full-bleed image) */}
      <div className="relative z-20 p-4 text-center">
        
        {/* Character Title Name */}
        <h4 className="font-black text-white tracking-widest text-sm uppercase drop-shadow-lg mb-1 truncate leading-none">
          {character.name.split(',')[0]}
        </h4>

        {/* Character Sub-description (Title) */}
        {character.name.includes(',') && (
          <p className="text-[9px] text-orange-400 font-bold uppercase tracking-widest mb-1.5 drop-shadow">
            {character.name.substring(character.name.indexOf(',') + 1).trim().split(' ')[0]}
          </p>
        )}

        {/* Level & Element indicators */}
        <div className="flex items-center justify-center gap-1.5 text-xs font-mono font-extrabold text-white bg-black/30 backdrop-blur-sm px-2.5 py-1 rounded-full w-max mx-auto border border-white/5 shadow-inner mb-2">
          <span>Nv.{character.level}</span>
          <span className="text-sm leading-none">{elemEmoji}</span>
        </div>

        {/* Stars Display (e.g. up to 5 stars) */}
        <div className="flex justify-center gap-0.5 mb-2.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star 
              key={i} 
              className={`h-3 w-3 ${
                i < totalStars ? 'text-amber-400 fill-amber-400' : 'text-slate-600/40'
              }`} 
            />
          ))}
        </div>

        {/* Bottom Three Miniature Stats Row */}
        <div className="flex items-center justify-center gap-3 pt-2 border-t border-white/10 text-[9px] font-mono text-slate-300 font-extrabold">
          <div className="flex items-center gap-1">
            <Heart className="h-2.5 w-2.5 text-rose-500 fill-rose-500/20 shrink-0" />
            <span>{character.hp}</span>
          </div>
          <div className="flex items-center gap-1">
            <Sword className="h-2.5 w-2.5 text-orange-500 fill-orange-500/20 shrink-0" />
            <span>{character.atk}</span>
          </div>
          <div className="flex items-center gap-1">
            <Shield className="h-2.5 w-2.5 text-sky-400 fill-sky-400/20 shrink-0" />
            <span>{character.def}</span>
          </div>
        </div>

        {/* Extra text description/skills (rendered only when isDetailed is active) */}
        {isDetailed && (
          <div className="mt-2.5 pt-2.5 border-t border-white/10 text-left">
            <p className="text-[10px] text-slate-300 leading-snug line-clamp-2 mb-2">
              {character.description}
            </p>
            <div className="flex flex-wrap gap-1">
              {character.skills.slice(0, 2).map((sk) => (
                <span key={sk.id} className="text-[9px] bg-black/40 border border-white/5 rounded px-1.5 py-0.5 text-slate-300">
                  {sk.name}
                </span>
              ))}
              <span className="text-[9px] bg-amber-500/20 border border-amber-500/30 rounded px-1.5 py-0.5 text-amber-300 font-semibold uppercase">
                ULT: {character.ultimate.name.split(' ')[0]}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

