
import React, { useState, useEffect } from 'react';
import { Environment, Universe } from '../types';
import { GeminiService } from '../services/geminiService';

interface EnvironmentLabProps {
  environments: Environment[];
  universes: Universe[];
  onAdd: (env: Environment) => void;
  initialUniverseId?: string;
}

const EnvironmentLab: React.FC<EnvironmentLabProps> = ({ environments, universes, onAdd, initialUniverseId }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<Environment>>({
    name: '',
    layout: '',
    main_objects: '',
    color_palette: '',
    lighting: '',
    era: 'Contemporânea',
    visual_style: 'Cinematográfico, realista.',
    universeId: initialUniverseId || ''
  });

  useEffect(() => {
    if (initialUniverseId) {
      setFormData(prev => ({ ...prev, universeId: initialUniverseId }));
      setIsCreating(true);
    }
  }, [initialUniverseId]);

  const handleInheritUniverseContext = async () => {
    const univ = universes.find(u => u.id === formData.universeId);
    if (!univ) return;

    const primaryEnv = environments.find(e => e.id === univ.primaryEnvironmentId);
    if (!primaryEnv) return;

    setFormData(prev => ({
      ...prev,
      color_palette: primaryEnv.color_palette,
      lighting: primaryEnv.lighting,
      visual_style: primaryEnv.visual_style,
      era: primaryEnv.era
    }));
  };

  const handleGeneratePreview = async () => {
    if (!formData.layout) {
      alert("Descreva o layout físico antes de gerar o preview.");
      return;
    }
    setIsLoading(true);
    try {
      const prompt = `Cinematic wide shot of ${formData.layout}. Objects present: ${formData.main_objects}. Color palette: ${formData.color_palette}. ${formData.lighting}. Photorealistic agribusiness environment, 8k resolution. Style: ${formData.visual_style}.`;
      const url = await GeminiService.generatePreviewImage(prompt);
      setFormData(prev => ({ ...prev, preview_url: url }));
    } catch (e) {
      alert("Erro ao gerar preview do ambiente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    onAdd({
      id: Date.now().toString(),
      name: formData.name || '',
      layout: formData.layout || '',
      main_objects: formData.main_objects || '',
      color_palette: formData.color_palette || '',
      lighting: formData.lighting || '',
      era: formData.era || 'Contemporânea',
      visual_style: formData.visual_style || 'Cinematográfico',
      preview_url: formData.preview_url,
      universeId: formData.universeId
    });
    setIsCreating(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-black mb-2 uppercase tracking-tighter text-slate-900 italic">Ambientes e <span className="text-criatrix-purple">Contexto</span></h1>
          <p className="text-slate-500 font-medium italic">Configure cenários reutilizáveis para suas produções.</p>
        </div>
        {!isCreating && (
          <button onClick={() => setIsCreating(true)} className="bg-[#22c55e] hover:bg-[#16a34a] text-white px-8 py-4 rounded-2xl flex items-center gap-3 font-black uppercase text-xs tracking-widest transition-all shadow-md">
            <i className="fa-solid fa-plus-circle"></i> Novo Ambiente
          </button>
        )}
      </div>

      {isCreating ? (
        <div className="bg-[#121212] border border-zinc-800 rounded-[2.5rem] p-10 card-shadow text-white animate-in slide-in-from-bottom-6">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-zinc-500 mb-3 uppercase tracking-widest">Nome do Cenário</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-[#1e1e1e] border border-zinc-800 rounded-xl px-5 py-4 outline-none font-bold text-white" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#22c55e] mb-3 uppercase tracking-widest">Universo Pertencente</label>
                  <select value={formData.universeId} onChange={e => setFormData({ ...formData, universeId: e.target.value })} className="w-full bg-[#1e1e1e] border border-zinc-800 rounded-xl px-5 py-4 outline-none font-bold text-white">
                    <option value="">Independente</option>
                    {universes.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {formData.universeId && (
                <button type="button" onClick={handleInheritUniverseContext} className="w-full py-3 bg-[#22c55e]/10 border border-[#22c55e]/20 text-[#22c55e] rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-[#22c55e]/20 transition-all flex items-center justify-center gap-2">
                  <i className="fa-solid fa-sync"></i> Sincronizar Contexto do Universo
                </button>
              )}

              <div>
                <label className="block text-[10px] font-black text-zinc-500 mb-3 uppercase tracking-widest">Layout Físico</label>
                <textarea rows={3} value={formData.layout} onChange={e => setFormData({ ...formData, layout: e.target.value })} className="w-full bg-[#1e1e1e] border border-zinc-800 rounded-xl px-5 py-4 outline-none font-medium text-white"></textarea>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-zinc-500 mb-3 uppercase tracking-widest">Paleta de Cores</label>
                  <input type="text" value={formData.color_palette} onChange={e => setFormData({ ...formData, color_palette: e.target.value })} className="w-full bg-[#1e1e1e] border border-zinc-800 rounded-xl px-5 py-4 outline-none font-bold text-white" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-zinc-500 mb-3 uppercase tracking-widest">Iluminação</label>
                  <input type="text" value={formData.lighting} onChange={e => setFormData({ ...formData, lighting: e.target.value })} className="w-full bg-[#1e1e1e] border border-zinc-800 rounded-xl px-5 py-4 outline-none font-bold text-white" />
                </div>
              </div>
            </div>

            <div className="flex flex-col">
              <div className="w-full aspect-[4/3] bg-[#1e1e1e] rounded-[2rem] overflow-hidden border border-zinc-800 relative group mb-8 shadow-inner flex items-center justify-center">
                {formData.preview_url ? (
                  <img src={formData.preview_url} className="w-full h-full object-cover" />
                ) : (
                  <p className="text-[10px] font-black uppercase text-zinc-700">Preview Vazio</p>
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                  <button type="button" onClick={handleGeneratePreview} className="bg-white text-black px-6 py-3 rounded-full font-black text-[10px] uppercase tracking-widest">
                    {isLoading ? 'Gerando...' : 'Gerar Preview'}
                  </button>
                </div>
              </div>
              <button type="submit" className="w-full bg-[#22c55e] text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg">
                Salvar Ambiente
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {environments.map(env => (
            <div key={env.id} className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden hover:border-criatrix-purple transition-all card-shadow">
              <div className="h-48 relative">
                <img src={env.preview_url} className="w-full h-full object-cover" />
                {env.universeId && (
                  <div className="absolute bottom-4 left-4">
                    <span className="bg-criatrix-purple text-white text-[8px] font-black uppercase px-2 py-1 rounded border border-white/20">
                      {universes.find(u => u.id === env.universeId)?.name}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-6">
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter italic">{env.name}</h3>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EnvironmentLab;
