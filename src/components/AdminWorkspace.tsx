import React, { useState } from 'react';
import { Product } from '../types';
import { Plus, Edit3, Trash2, Key, Check, X, Shield, RefreshCw, Layers, Compass, Image, CheckSquare, Upload } from 'lucide-react';

interface AdminWorkspaceProps {
  products: Product[];
  onAddProduct: (prod: Omit<Product, 'id' | 'createdAt'>) => Promise<void>;
  onUpdateProduct: (id: string, prod: Partial<Product>) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onClose: () => void;
  onAdminLogin?: (isAdmin: boolean) => void;
  generatedImages: {
    incense: string;
    candle: string;
    aromatizer: string;
    altar: string;
  };
}

export const AdminWorkspace: React.FC<AdminWorkspaceProps> = ({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onClose,
  onAdminLogin,
  generatedImages,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () => localStorage.getItem('casa_do_xama_admin') === 'true'
  );
  const [passkey, setPasskey] = useState<string>('');
  const [passkeyError, setPasskeyError] = useState<string>('');

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'incenso' | 'vela' | 'aromatizador'>('incenso');
  const [ingredients, setIngredients] = useState('');
  const [description, setDescription] = useState('');
  const [imantado, setImantado] = useState(true);
  const [defumado, setDefumado] = useState(true);
  const [musicalizado, setMusicalizado] = useState(true);
  const [energizado, setEnergizado] = useState(true);
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Delete Confirmation States
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const [deleteConfirmationName, setDeleteConfirmationName] = useState<string>('');

  // Predefined image suggestions
  const imageTemplates = [
    { label: 'Defumador/Incenso Artesanal', url: generatedImages.incense },
    { label: 'Vela de Soja com Cristais', url: generatedImages.candle },
    { label: 'Aromatizador de Alecrim', url: generatedImages.aromatizer },
    { label: 'Altar/Geral Sagrado', url: generatedImages.altar }
  ];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Default passkey for Mauricio is 'xama' or '1122'
    if (passkey.toLowerCase() === 'xama' || passkey === '1122' || passkey === 'mauricio') {
      setIsAuthenticated(true);
      localStorage.setItem('casa_do_xama_admin', 'true');
      setPasskeyError('');
      onAdminLogin?.(true);
    } else {
      setPasskeyError('Chave sagrada incorreta. Tente "1122" ou consulte seu guia.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('casa_do_xama_admin');
    onAdminLogin?.(false);
  };

  const handleEditSelect = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setCategory(product.category);
    setIngredients(product.ingredients);
    setDescription(product.description);
    setImantado(product.ritual.imantado);
    setDefumado(product.ritual.defumado);
    setMusicalizado(product.ritual.musicalizado);
    setEnergizado(product.ritual.energizado);
    setAdditionalDetails(product.ritual.additionalDetails || '');
    setImageUrl(product.image);
    setFeedbackMsg('Carregado para edição!');
    setErrorMessage('');
    setTimeout(() => setFeedbackMsg(''), 2000);
  };

  const handleClearForm = () => {
    setEditingId(null);
    setName('');
    setCategory('incenso');
    setIngredients('');
    setDescription('');
    setImantado(true);
    setDefumado(true);
    setMusicalizado(true);
    setEnergizado(true);
    setAdditionalDetails('');
    setImageUrl('');
    setErrorMessage('');
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Por favor, selecione apenas arquivos de imagem comuns (PNG, JPG, JPEG, WEBP).');
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    setFeedbackMsg('Iniciando leitura da foto...');
    setErrorMessage('');

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;

      // If the image is already small (under 1MB), load it directly
      if (file.size <= 1 * 1024 * 1024) {
        setImageUrl(base64String);
        setFeedbackMsg('Foto carregada com sucesso do dispositivo!');
        setErrorMessage('');
        setTimeout(() => setFeedbackMsg(''), 2500);
        return;
      }

      // If the image is large, compress & resize it under 5MB beautifully using Canvas
      setFeedbackMsg('Foto generosa detectada! Compactando e otimizando de forma sagrada...');
      
      const img = new window.Image();
      img.src = base64String;
      img.onload = () => {
        try {
          // Max target dimension for gorgeous web presentation
          const MAX_WIDTH = 1200;
          const MAX_HEIGHT = 1200;
          let width = img.width;
          let height = img.height;

          if (width > MAX_WIDTH || height > MAX_HEIGHT) {
            if (width > height) {
              height = Math.round((height * MAX_WIDTH) / width);
              width = MAX_WIDTH;
            } else {
              width = Math.round((width * MAX_HEIGHT) / height);
              height = MAX_HEIGHT;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            setImageUrl(base64String);
            setFeedbackMsg('Foto carregada como cópia original!');
            setTimeout(() => setFeedbackMsg(''), 2500);
            return;
          }

          // Draw image to target size
          ctx.drawImage(img, 0, 0, width, height);

          // Get highly compressed JPEG (usually reduces 10MB to 200KB-600KB instantly)
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.80);
          
          setImageUrl(compressedBase64);
          setFeedbackMsg('Foto consagrada e otimizada com sucesso!');
          setErrorMessage('');
          setTimeout(() => setFeedbackMsg(''), 2500);
        } catch (canvasErr) {
          console.error('Error during image canvas compression:', canvasErr);
          setImageUrl(base64String);
          setFeedbackMsg('Foto carregada como original!');
          setTimeout(() => setFeedbackMsg(''), 2500);
        }
      };
      img.onerror = () => {
        setErrorMessage('Não foi possível processar o conteúdo da imagem.');
        setTimeout(() => setErrorMessage(''), 5000);
        setFeedbackMsg('');
      };
    };
    reader.onerror = () => {
      setErrorMessage('Ocorreu um erro espiritual ao ler esse arquivo de imagem.');
      setTimeout(() => setErrorMessage(''), 5000);
      setFeedbackMsg('');
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleContainerClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !ingredients || !description) {
      setErrorMessage('Por favor, preencha o Nome, os Ingredientes e a Descrição do produto sagrado.');
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    setIsSubmitting(true);
    setFeedbackMsg('Consagrando produto...');
    setErrorMessage('');

    const chosenImage = imageUrl || (
      category === 'incenso' ? generatedImages.incense :
      category === 'vela' ? generatedImages.candle :
      generatedImages.aromatizer
    );

    const productPayload = {
      name,
      category,
      ingredients,
      description,
      ritual: {
        imantado,
        defumado,
        musicalizado,
        energizado,
        additionalDetails: additionalDetails || undefined,
      },
      image: chosenImage,
    };

    try {
      if (editingId) {
        await onUpdateProduct(editingId, productPayload);
        setFeedbackMsg('Produto atualizado com sucesso!');
      } else {
        await onAddProduct(productPayload);
        setFeedbackMsg('Novo produto adicionado com sucesso!');
      }
      handleClearForm();
      setTimeout(() => setFeedbackMsg(''), 3000);
    } catch (err) {
      setErrorMessage('Erro ao salvar o produto consagrado no banco de dados. Tente novamente.');
      setTimeout(() => setErrorMessage(''), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTrigger = (id: string, name: string) => {
    setDeleteConfirmationId(id);
    setDeleteConfirmationName(name);
  };

  const executeDelete = async () => {
    if (!deleteConfirmationId) return;
    const id = deleteConfirmationId;
    try {
      setFeedbackMsg('Removendo...');
      setErrorMessage('');
      await onDeleteProduct(id);
      setFeedbackMsg('Produto removido!');
      setDeleteConfirmationId(null);
      setDeleteConfirmationName('');
      setTimeout(() => setFeedbackMsg(''), 2500);
      if (editingId === id) {
        handleClearForm();
      }
    } catch (err) {
      setDeleteConfirmationId(null);
      setDeleteConfirmationName('');
      setErrorMessage('Erro ao remover o produto do catálogo.');
      setTimeout(() => setErrorMessage(''), 5000);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-black/75 animate-fade-in">
        <div className="w-full max-w-md bg-[#1e1916]/95 border border-white/10 p-8 rounded-3xl shadow-2xl text-center relative text-stone-200">
          <button 
            type="button" 
            onClick={onClose} 
            className="absolute top-4 right-4 text-stone-400 hover:text-white p-1.5 rounded-full hover:bg-white/5 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          
          {/* Circular Shamanic Stamp Logo for Login Screen */}
          <div className="w-20 h-20 bg-white p-0.5 rounded-full border border-[#c5a47e]/30 flex items-center justify-center mx-auto mb-4 shadow-[0_0_15px_rgba(197,164,126,0.3)] select-none">
            <img 
              src="/src/assets/images/casa_do_xama_logo_1780264228590.png" 
              alt="Logo" 
              className="w-full h-full object-cover rounded-full"
              referrerPolicy="no-referrer"
            />
          </div>
          
          <h2 className="font-serif text-2xl text-stone-100 mb-2 leading-tight font-light">Painel do Alquimista</h2>
          <p className="text-xs text-stone-400 mb-6 font-light">
            Acesso reservado para os artesãos da Casa Do Xamã realizarem a consagração e inserção de novas medicinas no catálogo.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-left text-xs font-semibold text-[#c5a47e] mb-1.5 uppercase tracking-wider font-sans">
                Chave Secreta de Consagração
              </label>
              <input 
                type="password"
                placeholder="Ex: 1122"
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                className="w-full px-4 py-3 bg-black/30 rounded-xl border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#c5a47e] text-white text-center text-lg tracking-wider"
                autoFocus
              />
              {passkeyError && <p className="text-red-400 text-xs mt-2 font-medium">{passkeyError}</p>}
            </div>

            <div className="pt-2 flex gap-3">
              <button 
                type="button" 
                onClick={onClose} 
                className="w-1/2 py-3 bg-white/5 border border-white/10 text-stone-300 font-semibold text-xs uppercase tracking-wider rounded-xl hover:bg-white/10 transition cursor-pointer"
              >
                Voltar ao Catálogo
              </button>
              <button 
                type="submit" 
                className="w-1/2 py-3 bg-[#c5a47e] text-[#1a1614] font-semibold text-xs uppercase tracking-wider rounded-xl shadow-md hover:bg-[#dfcabc] transition cursor-pointer"
              >
                Entrar no Templo
              </button>
            </div>
            
            <p className="text-[10px] text-stone-500 italic pt-2">Dica: Use "1122" para acessar</p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto backdrop-blur-md bg-black/75 flex items-start justify-center p-4 pt-10 animate-fade-in">
      <div className="w-full max-w-5xl bg-[#1e1916]/95 border border-white/10 rounded-3xl shadow-2xl p-6 md:p-8 flex flex-col md:flex-row gap-8 min-h-[80vh] max-h-[90vh] overflow-y-auto text-stone-200">
        
        {/* LEFT COLUMN: Admin form */}
        <div className="w-full md:w-3/5 space-y-6 md:border-r md:border-white/5 md:pr-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white p-0.5 border border-white/10 overflow-hidden shadow-md shrink-0">
                <img 
                  src="/src/assets/images/casa_do_xama_logo_1780264228590.png" 
                  alt="Logo" 
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div>
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#c5a47e] bg-[#c5a47e]/10 border border-[#c5a47e]/20 px-2.5 py-0.5 rounded-sm">
                  Área de Cocriação
                </span>
                <h2 className="font-serif text-2xl text-stone-100 mt-1 leading-tight font-light animate-fade-in">
                  {editingId ? 'Editar Elemento' : 'Gerar Novo Elemento'}
                </h2>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="text-xs font-semibold uppercase tracking-wider text-rose-400 hover:text-rose-300 bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-md cursor-pointer transition-colors"
            >
              Sair da Gestão
            </button>
          </div>

          {feedbackMsg && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs rounded-xl font-medium flex items-center gap-2 animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin text-[#c5a47e]" />
              <span>{feedbackMsg}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs rounded-xl font-medium flex items-center justify-between animate-fade-in font-sans">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0 animate-pulse" />
                <span>{errorMessage}</span>
              </div>
              <button 
                type="button" 
                onClick={() => setErrorMessage('')} 
                className="text-stone-400 hover:text-stone-200 p-0.5 ml-2 cursor-pointer transition-colors"
                title="Fechar aviso"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Product Name */}
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-[#dfcabc] uppercase tracking-wider mb-1 font-sans">
                  Nome do Incenso / Vela / Aromatizador *
                </label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Incenso Alquímico Espada de São Jorge"
                  className="w-full px-4 py-2 bg-black/30 rounded-lg border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#c5a47e] text-white text-sm placeholder-stone-600 font-light"
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-[#dfcabc] uppercase tracking-wider mb-1 font-sans">
                  Categoria *
                </label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 bg-black/30 rounded-lg border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#c5a47e] text-stone-200 text-sm"
                >
                  <option value="incenso" className="bg-[#1e1916]">Incenso</option>
                  <option value="vela" className="bg-[#1e1916]">Vela</option>
                  <option value="aromatizador" className="bg-[#1e1916]">Aromatizador</option>
                </select>
              </div>

              {/* Image Selection & Upload Area */}
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-[#dfcabc] uppercase tracking-wider mb-1 font-sans">
                  Imagem do Produto (Foto Verdadeira ou Ilustrativa) *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-black/20 p-4 rounded-xl border border-white/5">
                  
                  {/* File Upload (Local Device with Drag & Drop or Manual Click) */}
                  <div className="flex flex-col justify-between space-y-2">
                    <span className="text-[11px] font-medium text-stone-300">Carregar foto do seu dispositivo (Celular ou Computador):</span>
                    <div 
                      onClick={handleContainerClick}
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer transition bg-[#1e1916]/50 text-center min-h-[90px] select-none ${
                        dragActive 
                          ? 'border-[#dfcabc] bg-[#c5a47e]/15 scale-[1.01]' 
                          : 'border-[#c5a47e]/30 hover:border-[#c5a47e] hover:bg-[#1e1916]/80'
                      } group`}
                    >
                      <Upload className={`w-5 h-5 mb-1 transition-transform ${
                        dragActive ? 'text-[#dfcabc] scale-110' : 'text-[#c5a47e] group-hover:scale-110'
                      }`} />
                      <span className="text-[10px] text-stone-300 font-light group-hover:text-stone-200">
                        {dragActive ? 'Solte a foto sagrada aqui!' : 'Clique para selecionar ou arraste a foto aqui'}
                      </span>
                      <input 
                        ref={fileInputRef}
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) processFile(file);
                        }}
                        className="sr-only" 
                      />
                    </div>
                  </div>

                  {/* Web Image URL */}
                  <div className="flex flex-col justify-between space-y-2">
                    <span className="text-[11px] font-medium text-stone-300">Ou use um link público da Internet:</span>
                    <textarea 
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://exemplo.com/sua-foto-incenso.jpg"
                      rows={3}
                      className="w-full px-3 py-2 bg-[#1e1916]/50 rounded-lg border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#c5a47e] text-stone-200 text-xs placeholder-stone-600 font-light resize-none h-[90px] leading-relaxed"
                    />
                  </div>

                  {/* Immediate Image Preview if present */}
                  {imageUrl && (
                    <div className="col-span-1 sm:col-span-2 flex items-center gap-3 p-2 bg-white/5 rounded-lg border border-white/5">
                      <div className="w-14 h-14 rounded overflow-hidden bg-black/40 shrink-0 border border-white/10">
                        <img 
                          src={imageUrl} 
                          alt="Pré-visualização" 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 min-w-0 font-sans">
                        <p className="text-[10px] uppercase tracking-widest text-[#c5a47e] font-semibold">Imagem Selecionada</p>
                        <p className="text-[10px] text-stone-400 truncate max-w-xs">{imageUrl.startsWith('data:') ? 'Foto Carregada Localmente' : imageUrl}</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="p-1 text-rose-400 hover:text-rose-300 hover:bg-white/5 rounded transition-colors text-xs uppercase font-bold px-2 cursor-pointer"
                      >
                        Limpar Foto
                      </button>
                    </div>
                  )}

                </div>
              </div>
            </div>

            {/* Predefined Beautiful Images Quick Select */}
            <div className="p-3 bg-white/5 border border-white/10 rounded-xl">
              <label className="block text-[10px] font-bold text-[#c5a47e] uppercase tracking-wider mb-2 flex items-center gap-1 font-sans">
                <Image className="w-3 h-3 text-[#c5a47e]" /> Sugestões de Imagens Naturais da Casa Do Xamã
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {imageTemplates.map((tpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setImageUrl(tpl.url);
                      setFeedbackMsg('Aplicou imagem recomendada!');
                      setTimeout(() => setFeedbackMsg(''), 1000);
                    }}
                    className={`p-1.5 rounded-lg border text-left bg-black/20 hover:bg-[#c5a47e]/10 border-white/10 transition flex flex-col items-center text-center cursor-pointer ${imageUrl === tpl.url ? 'border-[#c5a47e] ring-1 ring-[#c5a47e]/50' : ''}`}
                  >
                    <img 
                      src={tpl.url} 
                      alt={tpl.label} 
                      className="w-full h-11 object-cover rounded-md mb-1 bg-[#1a1614] opacity-80" 
                      referrerPolicy="no-referrer"
                    />
                    <span className="text-[9px] leading-tight text-stone-300 font-medium line-clamp-1">{tpl.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Ingredients */}
            <div>
              <label className="block text-xs font-semibold text-[#dfcabc] uppercase tracking-wider mb-1 flex items-center gap-1 font-sans">
                <Compass className="w-3.5 h-3.5 text-[#c5a47e]" /> Ingredientes Fitoterápicos *
              </label>
              <input 
                type="text" 
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                placeholder="Ex: Flor de Jasmim desidratada, carvão vegetal ativo, óleo essencial..."
                className="w-full px-4 py-2 bg-black/30 rounded-lg border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#c5a47e] text-white text-sm placeholder-stone-600 font-light"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-[#dfcabc] uppercase tracking-wider mb-1 font-sans">
                Descrição Sensorial e Benefícios do Produto *
              </label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descreva o aroma, a sensação provocada e os benefícios trazidos pelo produto..."
                rows={3}
                className="w-full px-4 py-2 bg-black/30 rounded-lg border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#c5a47e] text-white text-sm resize-none placeholder-stone-600 font-light"
                required
              />
            </div>

            {/* Ritual switches */}
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl font-sans">
              <label className="block text-xs font-bold text-[#dfcabc] uppercase tracking-wider mb-2.5 flex items-center gap-1">
                <CheckSquare className="w-4 h-4 text-[#c5a47e]" /> Rituais Realizados Individualmente
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-3 font-semibold text-stone-300">
                <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-white/5 rounded-sm">
                  <input type="checkbox" checked={imantado} onChange={(e) => setImantado(e.target.checked)} className="rounded-sm accent-[#c5a47e] scale-110" />
                  Imantado
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-white/5 rounded-sm">
                  <input type="checkbox" checked={defumado} onChange={(e) => setDefumado(e.target.checked)} className="rounded-sm accent-[#c5a47e] scale-110" />
                  Defumado
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-white/5 rounded-sm">
                  <input type="checkbox" checked={musicalizado} onChange={(e) => setMusicalizado(e.target.checked)} className="rounded-sm accent-[#c5a47e] scale-110" />
                  Musicalizado
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-white/5 rounded-sm">
                  <input type="checkbox" checked={energizado} onChange={(e) => setEnergizado(e.target.checked)} className="rounded-sm accent-[#c5a47e] scale-110" />
                  Energizado
                </label>
              </div>
              <input 
                type="text" 
                value={additionalDetails}
                onChange={(e) => setAdditionalDetails(e.target.value)}
                placeholder="Detalhes adicionais (ex: 'Sob o som de flauta freq. 528hz e cristais quartz...')"
                className="w-full px-3 py-1.5 bg-black/30 rounded-lg border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#c5a47e] text-white text-xs italic placeholder-stone-600"
              />
            </div>

            {/* Submission Buttons */}
            <div className="flex gap-3 justify-end pt-2">
              <button 
                type="button" 
                onClick={handleClearForm} 
                className="px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-stone-300 font-semibold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
              >
                Limpar Campos
              </button>
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-[#c5a47e] hover:bg-[#dfcabc] text-[#1a1614] font-bold text-xs uppercase tracking-wider rounded-xl shadow-md hover:bg-[#dfcabc] transition flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {editingId ? 'Salvar Edições' : 'Colocar no Catálogo'}
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: Product library search & list deletions */}
        <div className="w-full md:w-2/5 flex flex-col md:pl-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-lg text-[#dfcabc] font-light">Criações Existentes ({products.length})</h3>
            <button 
              onClick={onClose}
              className="text-xs font-semibold px-2 py-1 hover:bg-white/5 border border-white/5 text-stone-400 rounded-md cursor-pointer transition-colors"
            >
              Fechar x
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[50vh] md:max-h-[60vh] flex-1 pr-1">
            {products.length === 0 ? (
              <p className="text-xs text-stone-500 italic text-center py-6">Nenhum produto cadastrado.</p>
            ) : (
              products.map((item) => (
                <div 
                  key={item.id}
                  className="p-3 bg-black/20 border border-white/5 hover:border-[#c5a47e]/50 rounded-xl transition-all duration-150 flex items-center gap-3 group relative text-stone-300"
                >
                  <div className="w-12 h-12 bg-black/20 rounded-md overflow-hidden shrink-0">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover opacity-80" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1 min-w-0 pr-12">
                    <h4 className="text-xs font-serif font-bold text-stone-100 truncate">{item.name}</h4>
                    <p className="text-[10px] text-[#c5a47e] font-medium uppercase tracking-widest mt-0.5">{item.category}</p>
                    <p className="text-[10px] text-stone-400 line-clamp-1 italic mt-0.5">{item.ingredients}</p>
                  </div>
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 font-sans">
                    <button
                      type="button"
                      onClick={() => handleEditSelect(item)}
                      className="p-1.5 hover:bg-white/5 text-[#c5a47e] hover:text-[#dfcabc] rounded-md transition cursor-pointer"
                      title="Editar"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTrigger(item.id, item.name)}
                      className="p-1.5 hover:bg-rose-900/20 text-rose-400 hover:text-rose-300 rounded-md transition cursor-pointer"
                      title="Remover"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-white/5 text-[10px] text-stone-500 leading-relaxed italic font-sans">
            Como fazer para colocar fotos e dados verdadeiros? Você pode carregar este painel, preencher o formulário ou editar produtos já existentes. No campo de Imagem, basta colar o link de qualquer imagem hospedada na web ou nos enviar suas imagens e fotos no chat para criarmos as artes.
          </div>
        </div>
        
      </div>

      {/* Custom Shamanic Delete Confirmation Modal Panel */}
      {deleteConfirmationId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-md bg-black/85 animate-fade-in">
          <div className="w-full max-w-sm bg-[#1e1916]/95 border border-rose-500/20 p-6 md:p-8 rounded-3xl shadow-2xl text-center relative text-stone-200">
            <div className="w-14 h-14 bg-rose-500/10 border border-rose-500/25 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-400">
              <Trash2 className="w-6 h-6 animate-pulse" />
            </div>
            
            <h3 className="font-serif text-xl text-stone-100 mb-2 leading-tight font-light">
              Remover do Catálogo?
            </h3>
            
            <p className="text-xs text-stone-400 mb-6 leading-relaxed font-light">
              Você tem certeza de que deseja remover <strong className="text-[#dfcabc] font-semibold">"{deleteConfirmationName}"</strong> da Casa Do Xamã?<br />
              Esta ação removerá este elemento sagrado permanentemente do catálogo de exposição.
            </p>

            <div className="flex gap-3 justify-center">
              <button 
                type="button" 
                onClick={() => {
                  setDeleteConfirmationId(null);
                  setDeleteConfirmationName('');
                }} 
                className="w-1/2 py-2.5 bg-white/5 border border-white/10 text-stone-300 font-semibold text-xs uppercase tracking-wider rounded-xl hover:bg-white/10 transition cursor-pointer"
              >
                Cancelar
              </button>
              <button 
                type="button"
                onClick={executeDelete}
                className="w-1/2 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition cursor-pointer"
              >
                Sim, Remover
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
