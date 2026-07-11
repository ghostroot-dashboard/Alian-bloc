import React from 'react';
import { ShopItem } from '../types';
import { sound } from '../utils/sound';
import { ShoppingBag, Sparkles, Scroll, FlaskConical, Gem, Boxes, Trash2 } from 'lucide-react';

interface ShopScreenProps {
  items: ShopItem[];
  gold: number;
  onBuyItem: (itemId: string, goldCost: number, itemType: ShopItem['itemType'], amount: number) => void;
}

export default function ShopScreen({ items, gold, onBuyItem }: ShopScreenProps) {

  const handlePurchase = (item: ShopItem) => {
    if (gold < item.cost) {
      sound.playClick();
      alert('⚠️ No tienes suficiente Oro en tu monedero.');
      return;
    }
    // Play purchase chime
    sound.playHeal();
    onBuyItem(item.id, item.cost, item.itemType, item.amount);
  };

  const getItemIcon = (iconName: string) => {
    switch (iconName) {
      case 'Scroll': return <Scroll className="h-6 w-6 text-amber-400" />;
      case 'Flask': return <FlaskConical className="h-6 w-6 text-sky-400" />;
      case 'GlassWater': return <FlaskConical className="h-6 w-6 text-fuchsia-400" />;
      case 'Gem': return <Gem className="h-6 w-6 text-emerald-400" />;
      default: return <Boxes className="h-6 w-6 text-slate-400" />;
    }
  };

  return (
    <div className="relative min-h-[85vh] bg-slate-950 text-slate-100 rounded-3xl overflow-hidden border border-slate-850 p-6 flex flex-col justify-between">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-center border-b border-slate-850 pb-4 mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-indigo-400" /> Bazar de Suministros Sombra
          </h2>
          <p className="text-xs text-slate-400 mt-1">Intercambia tu oro ganado honestamente en la Campaña por pergaminos de invocación y piedras estelares.</p>
        </div>

        {/* GOLD BAR */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-2.5 shrink-0">
          <span className="text-[10px] text-slate-400 font-mono tracking-widest">MONEDERO ORO</span>
          <span className="font-mono text-base font-black text-amber-400">{gold} 🪙</span>
        </div>
      </div>

      {/* ITEMS LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 flex-grow">
        {items.map((item) => (
          <div 
            key={item.id}
            className="bg-slate-900/60 rounded-2xl border border-slate-850 p-5 flex flex-col justify-between hover:border-slate-700 transition duration-300 relative group overflow-hidden"
          >
            {/* Ambient hover light */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/2 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out z-0 pointer-events-none" />

            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  {getItemIcon(item.icon)}
                </div>
                <span className={`text-[9px] font-black tracking-widest px-2 py-0.5 rounded border ${
                  item.rarity === 'LEGENDARY' ? 'bg-amber-950/60 text-amber-300 border-amber-500/30' :
                  item.rarity === 'EPIC' ? 'bg-fuchsia-950/60 text-fuchsia-300 border-fuchsia-500/30' :
                  item.rarity === 'RARE' ? 'bg-blue-950/60 text-blue-300 border-blue-500/30' : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}>
                  {item.rarity}
                </span>
              </div>

              <h4 className="font-bold text-slate-100 mb-1">{item.name}</h4>
              <p className="text-xs text-slate-400 leading-normal mb-4">{item.description}</p>
            </div>

            <div className="pt-4 border-t border-slate-850 relative z-10 flex items-center justify-between">
              <div>
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Precio de Compra</span>
                <span className="font-mono font-black text-sm text-amber-400">{item.cost} Oro 🪙</span>
              </div>

              <button 
                onClick={() => handlePurchase(item)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2 px-4 rounded-xl shadow-md transition"
              >
                Comprar x{item.amount}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-900 pt-6 mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <span>Suministros actualizados constantemente por el Panel de Administración.</span>
        <span className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" /> Sin microtransacciones ocultas.
        </span>
      </div>

    </div>
  );
}
