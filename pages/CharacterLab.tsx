
import React, { useState, useRef, useEffect } from 'react';
import { CharacterBible, VoiceConfig, Universe } from '../types';
import { GeminiService } from '../services/geminiService';

interface CharacterLabProps {
  characters: CharacterBible[];
  universes: Universe[];
  onAdd: (char: CharacterBible) => void;
  onDelete: (id: string) => void;
  onUse: (id: string) => void;
  initialUniverseId?: string;
}

const CharacterLab: React.FC<CharacterLabProps> = ({ characters, universes, onAdd, onDelete, onUse, initialUniverseId }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [isRefiningImage, setIsRefiningImage] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultVoiceConfig: VoiceConfig = {
    language: 'pt-BR',
    timbre: 'Sofisticado e claro',
    vocal_age: '20-30 anos',
    rhythm: 'Dinâmico',
    energy: 'Alta',
    voice_name: 'Zephyr',
    description: ''
  };

  const [formData, setFormData] = useState<Partial<CharacterBible>>({
    name: '',
    age: 28,
    gender: 'Masculino',
    facial_features: '',
    body_proportions: 'Estatura média, vestimenta corporativa elegante.',
    unique_marks: 'Nenhuma.',
    posture_gestures: 'Postura de liderança confiante.',
    voice_config: { ...defaultVoiceConfig },
    universeId: initialUniverseId || ''
  });

  useEffect(() => {
    if (initialUniverseId) {
      setFormData(prev => ({ ...prev, universeId: initialUniverseId }));
      setIsCreating(true);
    }
  }, [initialUniverseId]);

  const [refImageData, setRefImageData] = useState<{ data: string, mimeType: string } | null>(null);
  const [refinementFeedback, setRefinementFeedback] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const fullBase64 = reader.result as string;
        const base64Data = fullBase64.split(',')[1];
        setRefImageData({ data: base64Data, mimeType: file.type });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInheritUniverseDNA = async () => {
    const univ = universes.find(u => u.id === formData.universeId);
    if (!univ) return;

    setIsRefining(true);
    try {
      const contextPrompt = `Universo: ${univ.name}. Descrição: ${univ.description}. O personagem deve seguir as leis visuais deste universo.`;
      const refined = await GeminiService.refineCharacterDescription(`Personagem vivendo no seguinte contexto: ${contextPrompt}. Defina traços faciais ultra-realistas que se encaixem perfeitamente.`);
      setFormData(prev => ({ ...prev, facial_features: refined }));
    } catch (e) {
      alert("Falha ao herdar DNA do universo.");
    } finally {
      setIsRefining(false);
    }
  };

  const useReferenceAsAvatar = () => {
    if (refImageData) {
      const url = `data:${refImageData.mimeType};base64,${refImageData.data}`;
      setFormData(prev => ({ ...prev, avatar_url: url }));
    }
  };

  const handleEdit = (char: CharacterBible) => {
    setFormData({ ...char });
    setEditingId(char.id);
    setIsCreating(true);
    if (char.reference_image) setRefImageData(char.reference_image);
    else setRefImageData(null);
  };

  const handleRefineDescription = async () => {
    if (!formData.facial_features || formData.facial_features.length < 5) {
      alert("Escreva um pouco sobre o rosto primeiro para aperfeiçoar.");
      return;
    }
    setIsRefining(true);
    try {
      const refined = await GeminiService.refineCharacterDescription(formData.facial_features);
      setFormData(prev => ({ ...prev, facial_features: refined }));
    } catch (e) {
      console.error(e);
      alert("Erro ao aperfeiçoar descrição.");
    } finally {
      setIsRefining(false);
    }
  };

  const handleGeneratePreview = async () => {
    if (!formData.name) {
      alert("Defina um nome antes de gerar o visual.");
      return;
    }
    setIsLoading(true);
    try {
      const prompt = `Ultra-realistic, high-fidelity professional headshot of ${formData.name}, ${formData.age} years old, ${formData.gender}. ${formData.facial_features}. Natural skin texture, realistic human eyes, soft natural studio lighting. Style: Executive Corporate.`;
      const url = await GeminiService.generatePreviewImage(prompt, refImageData || undefined);
      setFormData(prev => ({ ...prev, avatar_url: url }));
    } catch (e) {
      console.error(e);
      alert("Erro ao gerar preview. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyRefinement = async () => {
    if (!formData.avatar_url || !refinementFeedback) return;
    setIsRefiningImage(true);
    try {
      const updatedUrl = await GeminiService.refineCharacterImage(formData.avatar_url, refinementFeedback);
      setFormData(prev => ({ ...prev, avatar_url: updatedUrl }));
      setRefinementFeedback('');
    } catch (e) {
      console.error(e);
      alert("Erro ao aplicar ajuste na imagem.");
    } finally {
      setIsRefiningImage(false);
    }
  };

  const handleFinalize = () => {
    if (!formData.name || formData.name.trim() === '') {
      alert("Por favor, insira o Nome Identificador.");
      return;
    }
    if (!formData.avatar_url) {
      alert("Por favor, defina o visual do personagem antes de finalizar.");
      return;
    }

    try {
      const newChar: CharacterBible = {
        id: editingId || Date.now().toString(),
        name: formData.name,
        age: formData.age || 28,
        gender: formData.gender || 'Masculino',
        facial_features: formData.facial_features || '',
        body_proportions: formData.body_proportions || '',
        unique_marks: formData.unique_marks || '',
        posture_gestures: formData.posture_gestures || '',
        avatar_url: formData.avatar_url,
        voice_config: {
          ...defaultVoiceConfig,
          ...(formData.voice_config || {})
        },
        reference_image: refImageData || undefined,
        universeId: formData.universeId
      };

      onAdd(newChar);
      
      setIsCreating(false);
      setEditingId(null);
      setRefImageData(null);
      setRefinementFeedback('');
      setFormData({
        name: '',
        age: 28,
        gender: 'Masculino',
        facial_features: '',
        body_proportions: 'Estatura média, vestimenta corporativa elegante.',
        unique_marks: 'Nenhuma.',
        posture_gestures: 'Postura de liderança confiante.',
        voice_config: { ...defaultVoiceConfig },
        universeId: ''
      });
    } catch (err) {
      console.error("Erro ao finalizar personagem:", err);
      alert("Erro ao salvar os dados do personagem.");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-black mb-2 uppercase tracking-tighter text-slate-900 italic">Laboratório de <span className="text-criatrix-purple">Personagens</span></h1>
          <p className="text-slate-500 font-medium italic">Desenvolva identidades digitais únicas e ultra-realistas.</p>
        </div>
        {!isCreating && (
          <button
            onClick={() => setIsCreating(true)}
            className="bg-criatrix-purple hover:bg-black text-white px-8 py-4 rounded-2xl flex items-center gap-3 font-black uppercase text-xs tracking-widest transition-all shadow-md shadow-criatrix-purple/10"
          >
            <i className="fa-solid fa-plus-circle text-criatrix-lime"></i> Criar Entidade
          </button>
        )}
      </div>

      {isCreating ? (
        <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 max-w-6xl card-shadow animate-in fade-in slide-in-from-bottom-6 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Nome Identificador</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-5 py-3.5 outline-none font-bold text-slate-700 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-criatrix-purple mb-2 uppercase tracking-widest">Universo Pertencente</label>
                  <select
                    value={formData.universeId}
                    onChange={e => setFormData({ ...formData, universeId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-5 py-3.5 outline-none font-bold text-slate-700"
                  >
                    <option value="">Nenhum (Independente)</option>
                    {universes.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {formData.universeId && (
                <button
                  type="button"
                  onClick={handleInheritUniverseDNA}
                  disabled={isRefining}
                  className="w-full py-3 bg-criatrix-purple/10 border border-criatrix-purple/20 text-criatrix-purple rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-criatrix-purple/20 transition-all flex items-center justify-center gap-2"
                >
                  <i className={`fa-solid ${isRefining ? 'fa-sync fa-spin' : 'fa-dna'}`}></i> Sincronizar Regras do Universo
                </button>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Idade Visual</label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={e => setFormData({ ...formData, age: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-5 py-3.5 outline-none font-bold text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Arquétipo</label>
                  <select
                    value={formData.gender}
                    onChange={e => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-5 py-3.5 outline-none font-bold text-slate-700"
                  >
                    <option>Masculino</option>
                    <option>Feminino</option>
                    <option>Andrógino</option>
                  </select>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-end mb-2">
                  <label className="block text-[10px] font-black text-criatrix-purple uppercase tracking-widest">DNA Facial (IMUTÁVEL)</label>
                  <button
                    type="button"
                    onClick={handleRefineDescription}
                    disabled={isRefining}
                    className="text-[9px] font-black text-criatrix-purple flex items-center gap-1.5 hover:opacity-70 transition-opacity uppercase tracking-widest bg-criatrix-purple/5 px-3 py-1.5 rounded-lg border border-criatrix-purple/10"
                  >
                    {isRefining ? (
                      <><i className="fa-solid fa-spinner fa-spin"></i> Processando</>
                    ) : (
                      <><i className="fa-solid fa-wand-magic-sparkles"></i> Aperfeiçoar DNA</>
                    )}
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={formData.facial_features}
                  onChange={e => setFormData({ ...formData, facial_features: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-5 py-3.5 outline-none font-medium text-sm text-slate-600 leading-relaxed transition-all min-h-[120px]"
                ></textarea>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <label className="block text-[10px] font-black text-criatrix-purple mb-3 uppercase tracking-widest flex items-center gap-2">
                  <i className="fa-solid fa-camera"></i> Foto de Referência
                </label>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
                <div className="flex gap-4">
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="flex-1 px-5 py-3 bg-slate-100 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-200 transition-colors">
                    Carregar Foto
                  </button>
                  {refImageData && (
                    <button type="button" onClick={useReferenceAsAvatar} className="text-[9px] font-black text-criatrix-purple uppercase tracking-widest bg-criatrix-purple/5 px-3 py-1.5 rounded-lg border border-criatrix-purple/20">
                      Usar Identidade
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col border-l border-slate-100 pl-0 lg:pl-12">
              <div className="w-full aspect-[9/16] bg-slate-50 rounded-[2rem] overflow-hidden border border-slate-200 relative group mb-6 shadow-inner flex items-center justify-center bg-white">
                {formData.avatar_url ? (
                  <img src={formData.avatar_url} className="w-full h-full object-cover animate-in fade-in duration-700" alt="Preview" />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-300">
                    <i className="fa-solid fa-user-circle text-8xl mb-6 opacity-30"></i>
                    <p className="text-[10px] font-black uppercase tracking-widest text-center px-12 leading-relaxed">Gere o visual para começar</p>
                  </div>
                )}
                
                {!formData.avatar_url && (
                  <div className="absolute bottom-6 flex justify-center w-full">
                    <button type="button" onClick={handleGeneratePreview} disabled={isLoading} className="bg-black text-white px-8 py-4 rounded-full font-black text-[11px] uppercase tracking-widest shadow-xl flex items-center gap-2 transition-all">
                      {isLoading ? <i className="fa-solid fa-circle-notch fa-spin"></i> : <i className="fa-solid fa-bolt"></i>} Iniciar Construção
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-4 w-full mt-auto">
                <button type="button" onClick={() => setIsCreating(false)} className="flex-1 px-6 py-4 border border-slate-200 rounded-2xl hover:bg-slate-50 font-black text-[10px] uppercase tracking-widest transition-colors text-slate-400">
                  Cancelar
                </button>
                <button type="button" onClick={handleFinalize} disabled={!formData.avatar_url || isRefiningImage || isLoading} className="flex-1 bg-criatrix-purple text-white px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-purple-200">
                  Finalizar DNA
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {characters.map(char => (
            <div key={char.id} className="bg-white border border-slate-200 rounded-[2.5rem] p-7 flex gap-7 hover:border-criatrix-purple transition-all card-shadow">
              <div className="w-28 h-28 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0 relative">
                <img src={char.avatar_url} className="w-full h-full object-cover" />
                <div className="absolute top-2 right-2 w-3 h-3 bg-criatrix-lime rounded-full border-2 border-white"></div>
              </div>
              <div className="flex-1 flex flex-col justify-center">
                <h3 className="text-xl font-black mb-1 uppercase tracking-tighter text-slate-900 leading-tight">{char.name}</h3>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{char.age}y • {char.gender}</span>
                  {char.universeId && (
                    <span className="px-2 py-0.5 bg-criatrix-purple/5 text-criatrix-purple text-[8px] font-black uppercase rounded border border-criatrix-purple/10">
                      {universes.find(u => u.id === char.universeId)?.name}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(char)} className="text-[8px] font-black uppercase text-criatrix-purple">Editar</button>
                  <button onClick={() => onUse(char.id)} className="text-[8px] font-black uppercase text-criatrix-purple">Utilizar</button>
                  <button onClick={() => onDelete(char.id)} className="text-[8px] font-black uppercase text-red-400">Excluir</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CharacterLab;
