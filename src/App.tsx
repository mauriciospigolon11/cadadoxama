/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Product, CategoryFilter } from './types';
import { DEFAULT_PRODUCTS, SHAMANIC_ALTAR_IMAGE, BRAND_LOGO_IMAGE } from './defaultProducts';
import { ProductCard } from './components/ProductCard';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { AdminWorkspace } from './components/AdminWorkspace';
import { 
  Flame, Wind, Droplets, Sparkles, Music, Sun, 
  Search, SlidersHorizontal, Key, Heart, Shield, RefreshCw, Compass, ArrowRight, Instagram
} from 'lucide-react';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Admin Workspace state
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [isAdminMode, setIsAdminMode] = useState<boolean>(
    () => localStorage.getItem('casa_do_xama_admin') === 'true'
  );
  
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Load products list on startup
  const fetchProducts = async (isSilent = false) => {
    if (!isSilent) setIsLoading(true);
    else setIsRefreshing(true);
    
    try {
      const response = await fetch('/api/products');
      if (response.ok) {
        const data = await response.json();
        // If empty on the server, fallback to default prefilled products
        if (data && data.length > 0) {
          setProducts(data);
          localStorage.setItem('casa_do_xama_products', JSON.stringify(data));
        } else {
          setProducts(DEFAULT_PRODUCTS);
          // Sync defaults to server
          await uploadMissingDefaults(DEFAULT_PRODUCTS);
        }
      } else {
        throw new Error('Server returned error status');
      }
    } catch (err) {
      console.warn('API Fetch failed, checking local cache or fallback:', err);
      const cached = localStorage.getItem('casa_do_xama_products');
      if (cached) {
        setProducts(JSON.parse(cached));
      } else {
        setProducts(DEFAULT_PRODUCTS);
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const uploadMissingDefaults = async (defaults: Product[]) => {
    try {
      for (const prod of defaults) {
        await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(prod)
        });
      }
    } catch (e) {
      console.warn('Could not post defaults to server database', e);
    }
  };

  useEffect(() => {
    fetchProducts();
    
    // Check local storage for changes in admin login
    const handleStorageChange = () => {
      setIsAdminMode(localStorage.getItem('casa_do_xama_admin') === 'true');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // API operations matching server endpoints
  const handleAddProduct = async (newProdData: Omit<Product, 'id' | 'createdAt'>) => {
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProdData)
      });
      if (response.ok) {
        await fetchProducts(true);
      } else {
        throw new Error('Falha ao adicionar no servidor');
      }
    } catch (err) {
      // Robust client fallback
      const fallbackList = [...products];
      const localProd: Product = {
        ...newProdData,
        id: 'local-' + Date.now(),
        createdAt: new Date().toISOString()
      };
      fallbackList.push(localProd);
      setProducts(fallbackList);
      localStorage.setItem('casa_do_xama_products', JSON.stringify(fallbackList));
    }
  };

  const handleUpdateProduct = async (id: string, updatedFields: Partial<Product>) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields)
      });
      if (response.ok) {
        await fetchProducts(true);
      } else {
        throw new Error('Falha ao atualizar no servidor');
      }
    } catch (err) {
      const fallbackList = products.map(p => p.id === id ? { ...p, ...updatedFields } : p);
      setProducts(fallbackList);
      localStorage.setItem('casa_do_xama_products', JSON.stringify(fallbackList));
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        await fetchProducts(true);
      } else {
        throw new Error('Falha ao remover no servidor');
      }
    } catch (err) {
      const fallbackList = products.filter(p => p.id !== id);
      setProducts(fallbackList);
      localStorage.setItem('casa_do_xama_products', JSON.stringify(fallbackList));
    }
  };

  // Filtered lists
  const filteredProducts = products.filter(p => {
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
    const matchesSearch = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.ingredients.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div id="casa-do-xama" className="min-h-screen bg-gradient-main text-stone-200 flex flex-col font-sans selection:bg-[#c5a47e]/30 selection:text-[#dfcabc] leading-relaxed antialiased">
      
      {/* Top spiritual ambient ticker banner */}
      <div className="w-full bg-[#161210]/90 text-[#c5a47e] text-[10px] md:text-xs uppercase tracking-widest py-2.5 px-6 flex justify-between items-center border-b border-white/10 font-medium backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#c5a47e] animate-pulse"></span>
          <span>Sintonize seus sentidos • Feito à mão com propósito elevado</span>
        </div>
        <div className="hidden sm:flex items-center gap-4">
          <span>Incenso • Vela • Aromatizador Alquímico</span>
          <span>🌿 100% Natural</span>
        </div>
      </div>

      {/* Main spiritual banner and Header */}
      <header className="relative w-full py-12 sm:py-16 md:py-24 flex items-center justify-center overflow-hidden bg-[#1e1916]">
        {/* Altar image placeholder/overlay */}
        <img 
          src={SHAMANIC_ALTAR_IMAGE} 
          alt="Altar Shamanico Casa Do Xamã" 
          className="absolute inset-0 w-full h-full object-cover opacity-25 object-center saturate-50"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-[#1a1614] pointer-events-none" />

        {/* Brand visual header text */}
        <div className="relative z-10 text-center max-w-4xl px-6 flex flex-col items-center">
          <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 bg-white/5 backdrop-blur-md rounded-full border border-white/10 text-stone-300 text-xs font-semibold tracking-wider uppercase">
            <Compass className="w-3.5 h-3.5 text-[#c5a47e]" /> Portal de Sabedoria Sensorial
          </div>

          {/* True Shamanic Brand Seal (Logo) matching the uploaded design */}
          <div className="w-52 h-52 sm:w-64 sm:h-64 md:w-72 md:h-72 mb-6 rounded-full border-2 border-[#c5a47e]/50 p-0 shadow-[0_0_40px_rgba(197,164,126,0.35)] hover:scale-[1.02] hover:border-[#c5a47e] transition-all duration-300 overflow-hidden cursor-pointer select-none flex items-center justify-center bg-[#f7f2eb]">
            <img 
              src={BRAND_LOGO_IMAGE} 
              alt="Logo Casa Do Xamã" 
              className="w-full h-full object-cover scale-[1.32] contrast-[1.08] brightness-[1.01] transition-all duration-300"
              referrerPolicy="no-referrer"
            />
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white tracking-[0.15em] uppercase font-light drop-shadow-md select-all">
            CASA DO XAMÃ
          </h1>

          <div className="w-16 h-[1px] bg-[#c5a47e]/40 my-5" />

          <p className="font-serif italic text-stone-200/95 text-base sm:text-lg md:text-xl md:text-2xl max-w-2xl text-center leading-relaxed">
            "Sopros de cura e chamas de luz natural, imantados e consagrados para sua conexão ancestral."
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3 text-[10px] uppercase tracking-widest font-medium">
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white/5 rounded-full border border-white/10 text-[#c5a47e]">
              <Sun className="w-3.5 h-3.5 text-[#c5a47e]" /> Imantado
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white/5 rounded-full border border-white/10 text-[#c5a47e]">
              <Wind className="w-3.5 h-3.5 text-emerald-400" /> Defumado
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white/5 rounded-full border border-white/10 text-[#c5a47e]">
              <Music className="w-3.5 h-3.5 text-purple-400" /> Musicalizado
            </span>
            <span className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white/5 rounded-full border border-white/10 text-[#c5a47e]">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" /> Energizado
            </span>
          </div>
        </div>

        {/* Key icon to toggle admin workspace */}
        <button
          onClick={() => setIsAdminOpen(true)}
          className="absolute top-6 right-6 p-3 bg-white/5 backdrop-blur-md border border-white/10 text-[#c5a47e] hover:bg-white/10 transition-all rounded-full cursor-pointer shadow-md"
          title="Consagração Administrativa"
        >
          <Key className="w-4 h-4" />
        </button>
      </header>

      {/* Atmospheric Info Banner about Artisanal Nature of Brand */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-8 -mt-16 relative z-20">
        <div className="glass-panel rounded-3xl p-6 md:p-8 shadow-2xl flex flex-col md:flex-row items-center gap-6 md:gap-8 justify-between">
          <div className="space-y-3 max-w-3xl">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#c5a47e] leading-tight font-light">
              A Arte de Fazer com Alquimia & Silêncio
            </h2>
            <p className="text-sm text-stone-300 leading-relaxed font-light">
              Diferente de produtos comerciais, nossas criações são feitas de forma **100% natural, vegetal e artesanal**, em rituais lentos conduzidos um a um. 
              As resinas e fitoterápicos são coletados de fontes sustentáveis, as velas vertidas com cera pura de soja, e os aromatizadores fabricados com hidrolatos puros. 
              Ao final de cada lote, cada peça individual é **imantada energeticamente, defumada com palo santo, musicalizada sob flautas medicinais de 432Hz e energizada com cristais ativados** para que cheguem aromatizados e carregados de vibrações de paz, saúde e acolhimento direto ao seu lar.
            </p>
          </div>
          <div className="shrink-0 p-5 bg-white/5 border border-white/10 hover:border-[#c5a47e]/30 transition-all rounded-2xl text-center self-stretch flex flex-col justify-center items-center md:max-w-[280px]">
            <Heart className="w-8 h-8 text-[#c5a47e] animate-pulse mb-3" />
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#c5a47e]">Vendas Personalizadas</h4>
            <p className="text-[11px] text-stone-400 mt-2 leading-relaxed font-light">
              Sem taxas ocultas, botões automáticos ou preços frios. Atendemos sob rito de encomenda para preservar a energia sagrada de cada ritualização.
            </p>
          </div>
        </div>
      </section>

      {/* Filtering and Search Controls bar */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-8 py-12 flex-1 flex flex-col">
        
        {/* Controls Layout */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          
          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 bg-white/5 p-1.5 rounded-2xl sm:rounded-full border border-white/10 w-full md:w-auto">
            <button
              onClick={() => setCategoryFilter('all')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full font-serif text-sm transition-all cursor-pointer ${categoryFilter === 'all' ? 'bg-[#c5a47e] text-[#1a1614] font-medium shadow-md' : 'text-stone-300 hover:text-white hover:bg-white/5'}`}
            >
              Todos ({products.length})
            </button>
            <button
              onClick={() => setCategoryFilter('incenso')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full font-serif text-sm transition-all cursor-pointer ${categoryFilter === 'incenso' ? 'bg-emerald-800 text-white shadow-md' : 'text-stone-300 hover:text-white hover:bg-white/5'}`}
            >
              <Wind className="w-3.5 h-3.5" />
              Incensos ({products.filter(p=>p.category==='incenso').length})
            </button>
            <button
              onClick={() => setCategoryFilter('vela')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full font-serif text-sm transition-all cursor-pointer ${categoryFilter === 'vela' ? 'bg-[#c5a47e] text-[#1a1614] shadow-md font-medium' : 'text-stone-300 hover:text-white hover:bg-white/5'}`}
            >
              <Flame className="w-3.5 h-3.5" />
              Velas ({products.filter(p=>p.category==='vela').length})
            </button>
            <button
              onClick={() => setCategoryFilter('aromatizador')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full font-serif text-sm transition-all cursor-pointer ${categoryFilter === 'aromatizador' ? 'bg-sky-800 text-white shadow-md' : 'text-stone-300 hover:text-white hover:bg-white/5'}`}
            >
              <Droplets className="w-3.5 h-3.5" />
              Aromatizadores ({products.filter(p=>p.category==='aromatizador').length})
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <input
              type="text"
              placeholder="Buscar aroma, ingrediente..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-full focus:outline-none focus:ring-1 focus:ring-[#c5a47e] text-sm text-white placeholder-stone-500 font-light"
            />
            <Search className="w-4 h-4 text-[#c5a47e] absolute left-3.5 top-1/2 -translate-y-1/2" />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#c5a47e]/60 hover:text-[#c5a47e]"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        {/* Load indicators */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <RefreshCw className="w-8 h-8 text-[#c5a47e] animate-spin" />
            <p className="text-sm font-serif italic text-stone-400">Abrindo caminhos aromáticos...</p>
          </div>
        ) : (
          <>
            {/* Grid listing products */}
            {filteredProducts.length === 0 ? (
              <div className="py-20 text-center max-w-md mx-auto">
                <SlidersHorizontal className="w-8 h-8 text-stone-600 mx-auto mb-3" />
                <h3 className="font-serif text-lg text-stone-200 font-light">Nenhuma medicina aromática encontrada</h3>
                <p className="text-xs text-stone-400 mt-2">
                  Tente alterar seus termos ou categorias de pesquisa ou redefina o filtro de ingredientes.
                </p>
                <button
                  onClick={() => { setSearchQuery(''); setCategoryFilter('all'); }}
                  className="mt-4 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs font-semibold text-stone-300 hover:bg-[#c5a47e] hover:text-[#1a1614] cursor-pointer transition-colors"
                >
                  Ver Todos
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onClick={() => setSelectedProduct(product)}
                    onEdit={() => {
                      setIsAdminOpen(true);
                    }}
                    isAdminMode={isAdminMode}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Dynamic banner detailing no-shopping-car bespoke workflow */}
        <section className="mt-20 p-8 md:p-12 glass-panel rounded-3xl text-stone-300 flex flex-col md:flex-row items-center gap-8 md:gap-12 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#c5a47e]/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-4 flex-1">
            <span className="text-[10px] text-[#c5a47e] font-bold uppercase tracking-widest bg-[#c5a47e]/10 border border-[#c5a47e]/20 px-2.5 py-1 rounded-sm w-fit block">
              Encomendas & Consagração
            </span>
            <h3 className="font-serif text-2xl md:text-3xl text-white tracking-wide font-light">
              Como encomendar seu lote sagrado?
            </h3>
            <p className="text-xs md:text-sm text-stone-400 leading-relaxed max-w-3xl font-light">
              Nossos lotes de incensos, velas aromáticas e aromatizadores são fabricados à mão respeitando os ciclos da lua e a maturidade de cada planta medicinal. 
              Por isso, **não possuímos carrinho de compras digital frio**. Nosso atendimento ocorre de maneira direta e humanizada em nossos canais oficiais. 
              Discutiremos suas intenções espirituais ou físicas (foco, calmaria, limpeza, purificação de casa) para que Maurício possa individualizar a consagração cósmica, a imantação do cristal correto e os mantras sob frequência de cura ideais para seu produto.
            </p>
          </div>

          <div className="flex flex-col gap-3 shrink-0 w-full sm:w-auto">
            <a 
              href="https://wa.me/5554996642999?text=Ol%C3%A1%21%20Gostaria%20de%20conversar%20sobre%20as%20encomendas%20do%20Cat%C3%A1logo%20da%20Casa%20Do%20Xam%C3%A3" 
              target="_blank" 
              className="flex items-center justify-center gap-2 px-6 py-3 bg-[#c5a47e] hover:bg-[#dfcabc] text-[#1a1614] font-semibold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all whitespace-nowrap cursor-pointer"
            >
              <Compass className="w-4 h-4" /> Entrar em Contato no WhatsApp
            </a>
            <a 
              href="https://instagram.com" 
              target="_blank" 
              className="flex items-center justify-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all whitespace-nowrap cursor-pointer"
            >
              <Instagram className="w-4 h-4" /> Seguir @CasaDoXama
            </a>
          </div>
        </section>
      </main>

      {/* Curated product details modal overlay popup */}
      <ProductDetailsModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      {/* Editor admin dashboard */}
      {isAdminOpen && (
        <AdminWorkspace
          products={products}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onClose={() => {
            setIsAdminOpen(false);
            setIsAdminMode(localStorage.getItem('casa_do_xama_admin') === 'true');
          }}
          onAdminLogin={(isAdmin) => {
            setIsAdminMode(isAdmin);
          }}
          generatedImages={{
            incense: '/src/assets/images/natural_incense_1780263002315.png',
            candle: '/src/assets/images/natural_candle_1780263017907.png',
            aromatizer: '/src/assets/images/natural_aromatizer_1780263034596.png',
            altar: '/src/assets/images/shamanic_altar_1780263049366.png'
          }}
        />
      )}

      {/* Deep spiritual footer */}
      <footer className="mt-auto bg-[#14100e] text-stone-400 py-12 px-6 border-t border-white/10 text-center text-xs backdrop-blur-md">
        <div className="max-w-7xl mx-auto space-y-4">
          <p className="font-serif text-xl tracking-[0.2em] text-[#c5a47e]">CASA DO XAMÃ</p>
          <div className="flex justify-center flex-wrap gap-2 text-[10px] uppercase tracking-widest font-semibold text-[#dfcabc]">
            <span>Imantados</span> • <span>Defumados</span> • <span>Musicalizados</span> • <span>Energizados</span>
          </div>
          <div className="w-12 h-[1px] bg-[#c5a47e]/30 mx-auto opacity-70" />
          <p className="max-w-xl mx-auto leading-relaxed text-stone-400/90 font-light italic">
            "A fumaça do incenso eleva nossas preces; a luz da vela dissipa nossa escuridão; o aroma da mata restaura nossa mente. Feito em harmonia na sagrada intenção da cura natural."
          </p>
          
          <div className="pt-2">
            <button
              onClick={() => setIsAdminOpen(true)}
              className="text-[#c5a47e] hover:text-[#dfcabc] hover:underline cursor-pointer transition text-[10px] uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 mx-auto"
            >
              <Key className="w-3.5 h-3.5 text-[#c5a47e]" /> Área de Cocriação (Acesso do Artesão)
            </button>
          </div>

          <p className="text-[10px] text-stone-500 pt-1">
            &copy; {new Date().getFullYear()} Casa Do Xamã. Catálogo Exclusivo de Exposição Natural. Desenhado com Alquimia.
          </p>
        </div>
      </footer>
    </div>
  );
}
