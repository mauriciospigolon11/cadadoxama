import React from 'react';
import { Product } from '../types';
import { Flame, Wind, Droplets, Sparkles, Music, Sun, X, Heart, Compass } from 'lucide-react';

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  onClose,
}) => {
  if (!product) return null;

  const getCategoryLabel = () => {
    switch (product.category) {
      case 'incenso':
        return 'Incenso 100% Natural e Artesanal';
      case 'vela':
        return 'Vela Aromática Vegetal de Soja';
      case 'aromatizador':
        return 'Aromatizador Alquímico e Vegano';
    }
  };

  const getCategoryTheme = () => {
    switch (product.category) {
      case 'incenso':
        return { bg: 'bg-emerald-500/10 text-emerald-300', border: 'border-emerald-500/20', icon: <Wind className="w-5 h-5 text-emerald-400" /> };
      case 'vela':
        return { bg: 'bg-amber-500/10 text-amber-300', border: 'border-amber-500/20', icon: <Flame className="w-5 h-5 text-[#c5a47e]" /> };
      case 'aromatizador':
        return { bg: 'bg-sky-500/10 text-sky-400', border: 'border-sky-500/20', icon: <Droplets className="w-5 h-5 text-sky-400" /> };
    }
  };

  const theme = getCategoryTheme();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-black/60 animate-fade-in">
      <div 
        className="relative w-full max-w-3xl bg-[#1e1916]/95 rounded-3xl overflow-hidden shadow-2xl border border-white/10 flex flex-col md:flex-row max-h-[90vh] md:max-h-[85vh] animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/50 border border-white/10 text-stone-300 hover:bg-[#c5a47e] hover:text-[#1a1614] shadow-sm transition-all focus:outline-none cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Image Section */}
        <div className="w-full md:w-1/2 relative bg-black/20 h-64 md:h-auto min-h-[250px]">
          {product.image ? (
            <img 
              src={product.image} 
              alt={product.name}
              className="w-full h-full object-cover opacity-90"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-stone-500 p-6">
              {theme.icon}
              <span className="text-sm mt-3 italic font-serif text-[#c5a47e]">Feito com Alquimia Divina</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[#1e1916] to-transparent pointer-events-none" />
        </div>

        {/* Content Details Section */}
        <div className="w-full md:w-1/2 p-6 md:p-8 overflow-y-auto flex flex-col text-stone-200">
          {/* Tag & Category */}
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border ${theme.bg} ${theme.border} w-fit`}>
            {theme.icon}
            <span>{getCategoryLabel()}</span>
          </div>

          <h2 className="mt-3 font-serif text-2xl md:text-3xl text-stone-100 leading-tight select-text">
            {product.name}
          </h2>

          <div className="mt-4 space-y-4 flex-1">
            {/* Description */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#c5a47e] mb-1">Sobre a Criação</h4>
              <p className="text-sm leading-relaxed text-stone-300 text-justify select-text font-light">
                {product.description}
              </p>
            </div>

            {/* Ingredients */}
            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#dfcabc] flex items-center gap-1.5 mb-1.5 font-sans">
                <Compass className="w-3.5 h-3.5 text-[#c5a47e]" /> Composição Fitoterápica
              </h4>
              <p className="text-xs leading-relaxed text-stone-300 font-light select-text">
                {product.ingredients}
              </p>
            </div>

            {/* Rituals & Energy properties */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#c5a47e] mb-2 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#c5a47e]" /> Consagração Xamânica
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className={`p-2 rounded-lg border ${product.ritual.imantado ? 'bg-white/5 border-white/10 text-stone-100' : 'border-white/5 text-stone-600 opacity-25'}`}>
                  <div className="flex items-center gap-1 font-semibold text-[11px] uppercase tracking-wider text-[#c5a47e]">
                    <Sun className="w-3.5 h-3.5" /> Imantado
                  </div>
                  {product.ritual.imantado && <p className="text-[10px] text-stone-400 mt-0.5">Atração de frequências de luz divina</p>}
                </div>
                <div className={`p-2 rounded-lg border ${product.ritual.defumado ? 'bg-white/5 border-white/10 text-stone-100' : 'border-white/5 text-stone-600 opacity-25'}`}>
                  <div className="flex items-center gap-1 font-semibold text-[11px] uppercase tracking-wider text-emerald-400">
                    <Wind className="w-3.5 h-3.5" /> Defumado
                  </div>
                  {product.ritual.defumado && <p className="text-[10px] text-stone-400 mt-0.5">Purificado de energias estagnadas</p>}
                </div>
                <div className={`p-2 rounded-lg border ${product.ritual.musicalizado ? 'bg-white/5 border-white/10 text-stone-100' : 'border-white/5 text-stone-600 opacity-25'}`}>
                  <div className="flex items-center gap-1 font-semibold text-[11px] uppercase tracking-wider text-purple-400">
                    <Music className="w-3.5 h-3.5" /> Musicalizado
                  </div>
                  {product.ritual.musicalizado && <p className="text-[10px] text-stone-400 mt-0.5">Harmonizado com tambores/reiki</p>}
                </div>
                <div className={`p-2 rounded-lg border ${product.ritual.energizado ? 'bg-white/5 border-white/10 text-stone-100' : 'border-white/5 text-stone-600 opacity-25'}`}>
                  <div className="flex items-center gap-1 font-semibold text-[11px] uppercase tracking-wider text-rose-400">
                    <Sparkles className="w-3.5 h-3.5" /> Energizado
                  </div>
                  {product.ritual.energizado && <p className="text-[10px] text-stone-400 mt-0.5">Carga com cristais puros e reiki</p>}
                </div>
              </div>
              {product.ritual.additionalDetails && (
                <div className="mt-3 bg-black/20 border border-white/5 p-3 rounded-lg text-xs italic text-[#dfcabc]/85 select-text">
                  "{product.ritual.additionalDetails}"
                </div>
              )}
            </div>
          </div>

          {/* Footer Callout */}
          <div className="mt-6 pt-5 border-t border-white/5 text-center">
            <p className="text-xs text-stone-400 leading-relaxed italic">
              "Todos os nossos incensos, velas e aromatizadores são imantados e preparados artesanalmente um a um para reequilibrar seus sentidos de forma sagrada."
            </p>
            <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-[#c5a47e] text-[#1a1614] rounded-full text-xs font-semibold shadow-md hover:bg-[#dfcabc] cursor-pointer transition-colors duration-155 leading-none">
              <Heart className="w-3.5 h-3.5 text-rose-900 fill-rose-900/10" /> Trabalho 100% Sagrado & Manual
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
