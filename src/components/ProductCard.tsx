import React from 'react';
import { Product } from '../types';
import { Flame, Wind, Droplets, Sparkles, Music, Sun } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
  onEdit?: () => void;
  isAdminMode?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onClick,
  onEdit,
  isAdminMode = false,
}) => {
  // Determine Category Badge
  const getCategoryIcon = () => {
    switch (product.category) {
      case 'incenso':
        return <Wind className="w-4 h-4 text-emerald-400" />;
      case 'vela':
        return <Flame className="w-4 h-4 text-[#c5a47e]" />;
      case 'aromatizador':
        return <Droplets className="w-4 h-4 text-sky-400" />;
    }
  };

  const getCategoryLabel = () => {
    switch (product.category) {
      case 'incenso':
        return 'Incenso Natural';
      case 'vela':
        return 'Vela Consagrada';
      case 'aromatizador':
        return 'Aromatizador Alquímico';
    }
  };

  return (
    <div 
      className="group relative flex flex-col overflow-hidden rounded-2xl glass-panel shadow-lg hover:shadow-[0_0_20px_rgba(197,164,126,0.25)] hover:border-[#c5a47e]/50 text-stone-200 transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
      onClick={onClick}
    >
      {/* Category Tag Overlay */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-3 py-1 bg-[#1a1614]/85 backdrop-blur-md text-xs font-semibold text-[#c5a47e] rounded-full border border-white/10 shadow-md">
        {getCategoryIcon()}
        <span>{getCategoryLabel()}</span>
      </div>

      {isAdminMode && onEdit && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className="absolute top-3 right-3 z-10 p-2 bg-[#7a5b2c] hover:bg-[#8e6b37] text-white rounded-full shadow-md transition-colors border border-white/10"
          title="Editar Produto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </button>
      )}

      {/* Product Image */}
      <div className="relative aspect-4/3 overflow-hidden bg-black/20">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out opacity-90 group-hover:opacity-100"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-stone-500">
            {getCategoryIcon()}
            <span className="text-xs mt-2 italic font-serif text-[#c5a47e]">Artesanal & Natural</span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
      </div>

      {/* Card Content */}
      <div className="flex flex-col flex-1 p-5 bg-[#1f1b18]/60">
        <h3 className="font-serif text-xl leading-tight text-stone-100 group-hover:text-[#c5a47e] transition-colors duration-200">
          {product.name}
        </h3>

        {/* Ingredients preview */}
        <p className="mt-2.5 text-xs text-stone-400 line-clamp-2 italic">
          <strong className="not-italic text-[#dfcabc] font-medium">Ingredientes: </strong>{product.ingredients}
        </p>

        {/* Short Description */}
        <p className="mt-3 text-sm text-stone-300 leading-relaxed line-clamp-3 flex-1 font-light">
          {product.description}
        </p>

        {/* Shamanic Seals (Ritual checks) */}
        <div className="mt-5 pt-3 border-t border-white/5 flex flex-wrap gap-2 justify-between">
          <div className="flex flex-wrap gap-1">
            {product.ritual.imantado && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-[10px] uppercase tracking-wider font-semibold text-amber-300 rounded-sm" title="Imantado individualmente com propósitos elevados">
                <Sun className="w-2.5 h-2.5 text-[#c5a47e]" /> Imantado
              </span>
            )}
            {product.ritual.defumado && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-[10px] uppercase tracking-wider font-semibold text-emerald-300 rounded-sm" title="Defumado com ervas sagradas e resinas puras">
                <Wind className="w-2.5 h-2.5" /> Defumado
              </span>
            )}
            {product.ritual.musicalizado && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-purple-500/10 border border-purple-500/20 text-[10px] uppercase tracking-wider font-semibold text-purple-300 rounded-sm" title="Harmozidado sob frequências sonoras xamânicas ou mantras">
                <Music className="w-2.5 h-2.5" /> Musicalizado
              </span>
            )}
            {product.ritual.energizado && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-rose-500/10 border border-rose-500/20 text-[10px] uppercase tracking-wider font-semibold text-rose-300 rounded-sm" title="Energizado com cristais ou imposição de mãos Reiki">
                <Sparkles className="w-2.5 h-2.5" /> Energizado
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
