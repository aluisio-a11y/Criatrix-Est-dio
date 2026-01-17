
import React, { useState, useEffect } from 'react';
import { CharacterBible, Environment, Universe, VideoScript, Project } from '../types';
import { GeminiService } from '../services/geminiService';

interface StudioProps {
  characters: CharacterBible[];
  environments: Environment[];
  universes: Universe[];
  onProjectCreated: (proj: Project) => void;
  initialCharacterId?: string;
}

const Studio: React.FC<StudioProps> = ({ characters, environments, universes, onProjectCreated, initialCharacterId }) => {
  const [step, setStep] = useState(1);
  const [prompt, setPrompt] = useState('');
  const [selectedChar, setSelectedChar] = useState<string>(initialCharacterId || '');
  const [selectedEnv, setSelectedEnv] = useState<string>('');
  const [selectedLang, setSelectedLang] = useState<'pt-BR' | 'en-US' | 'es-ES'>('pt-BR');
  
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [script, setScript] = useState<VideoScript | null>(null);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);

  useEffect(() => {
    if (initialCharacterId) {
      setSelectedChar(initialCharacterId);
    }
  }, [initialCharacterId]);

  const handleCreateScript = async () => {
    if (!prompt || !selectedChar || !selectedEnv) {
      alert("Por favor, preencha o briefing e selecione um personagem e um cenário.");
      return;
    }
    setIsGeneratingScript(true);
    try {
      const result = await GeminiService.generateScript(prompt, selectedLang);
      setScript(result);
      setStep(2);
    } catch (e) {
      console.error(e);
      alert("Falha ao gerar o roteiro.");
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleStartProduction = async () => {
    if (!script || !selectedChar || !selectedEnv) return;
    setIsGeneratingVideo(true);
    setStep(3);

    const character = characters.find(c => c.id === selectedChar);
    const environment = environments.find(e => e.id === selectedEnv);

    try {
      const processedScenes = [...script.scenes];
      for (let i = 0; i < processedScenes.length; i++) {
        setCurrentSceneIdx(i);
        const scene = processedScenes[i];
        
        const audioUrl = await GeminiService.generateSpeech(
          scene.dialogue, 
          character?.voice_config.voice_name || 'Kore',
          character?.voice_config.description
        );
        
        const videoPrompt = `Cinematic vertical video, character ${character?.name} (${character?.facial_features}) in ${environment?.name}. Action: ${scene.action}. Expression: ${scene.expression}. 8k, photorealistic, premium lighting.`;
        const videoUrl = await GeminiService.generateSceneVideo(videoPrompt);
        processedScenes[i] = { ...scene, video_url: videoUrl, audio_url: audioUrl };
        setScript({ ...script, scenes: processedScenes });
      }

      const newProject: Project = {
        id: Date.now().toString(),
        title: script.logline,
        script: { ...script, scenes: processedScenes },
        characterId: selectedChar,
        environmentId: selectedEnv,
        universeId: null,
        status: 'completed',
        created_at: Date.now(),
        final_video_url: processedScenes[0].video_url
      };
      onProjectCreated(newProject);
    } catch (e) {
      console.error(e);
      alert("Erro durante a produção.");
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-16 relative px-10">
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-100 -z-10 mx-20"></div>
        {[1, 2, 3].map(s => (
          <div
            key={s}
            className={`w-14 h-14 rounded-full flex items-center justify-center font-black transition-all border-4 ${
              step >= s ? 'bg-criatrix-purple border-white text-white shadow-xl scale-110' : 'bg-white border-slate-100 text-slate-300'
            }`}
          >
            {s}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center mb-10">
            <p className="text-slate-400 font-medium text-sm mb-2">A revolução visual começa aqui. Descreva sua ideia e nosso motor AI cuidará do resto.</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-[3rem] p-10 card-shadow-lg relative">
            <div className="mb-10">
              <label className="block text-[11px] font-black text-criatrix-purple mb-4 uppercase tracking-[0.3em] italic">Briefing da Obra</label>
              <div className="relative group">
                <textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  placeholder="Ex: Uma mentora de agronegócios explicando as novas tecnologias de colheita..."
                  className="w-full bg-slate-50 border border-slate-100 rounded-[2rem] px-8 py-8 text-lg focus:outline-none focus:ring-4 focus:ring-criatrix-purple/5 h-64 resize-none transition-all placeholder:text-slate-200 font-medium text-slate-700 shadow-inner"
                ></textarea>
                
                {/* Seletores de Ativos Integrados */}
                <div className="absolute bottom-6 left-6 right-6 flex gap-4">
                  <div className="flex-1">
                    <label className="block text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest ml-2">Ator Digital</label>
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
                      {characters.map(char => (
                        <button
                          key={char.id}
                          onClick={() => setSelectedChar(char.id)}
                          title={char.name}
                          className={`w-14 h-14 rounded-full border-2 flex-shrink-0 transition-all overflow-hidden ${
                            selectedChar === char.id ? 'border-criatrix-purple scale-110 shadow-lg' : 'border-white opacity-40 grayscale hover:grayscale-0 hover:opacity-100'
                          }`}
                        >
                          <img src={char.avatar_url} className="w-full h-full object-cover" />
                        </button>
                      ))}
                      {characters.length === 0 && (
                        <div className="text-[10px] text-slate-300 italic py-4">Nenhum personagem criado...</div>
                      )}
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="block text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest ml-2">Cenário</label>
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
                      {environments.map(env => (
                        <button
                          key={env.id}
                          onClick={() => setSelectedEnv(env.id)}
                          title={env.name}
                          className={`w-14 h-14 rounded-2xl border-2 flex-shrink-0 transition-all overflow-hidden ${
                            selectedEnv === env.id ? 'border-criatrix-purple scale-110 shadow-lg' : 'border-white opacity-40 grayscale hover:grayscale-0 hover:opacity-100'
                          }`}
                        >
                          <img src={env.preview_url} className="w-full h-full object-cover" />
                        </button>
                      ))}
                      {environments.length === 0 && (
                        <div className="text-[10px] text-slate-300 italic py-4">Nenhum cenário criado...</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-6 mb-12">
              <div className="flex-1 min-w-[280px]">
                <label className="block text-[11px] font-black text-slate-400 mb-4 uppercase tracking-[0.3em] italic">Idioma Base</label>
                <div className="flex gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                  {(['pt-BR', 'en-US', 'es-ES'] as const).map(lang => (
                    <button
                      key={lang}
                      onClick={() => setSelectedLang(lang)}
                      className={`flex-1 py-3.5 rounded-xl font-black transition-all text-[11px] tracking-widest ${
                        selectedLang === lang 
                          ? 'bg-criatrix-purple text-white shadow-lg' 
                          : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="bg-slate-50 p-2 rounded-2xl border border-slate-100 flex items-center gap-6 px-8 h-[68px]">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input type="checkbox" className="w-5 h-5 rounded border-slate-200 text-criatrix-purple focus:ring-criatrix-purple transition-all" defaultChecked />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-900 transition-colors">Legendas</span>
                </label>
                <div className="w-px h-6 bg-slate-200"></div>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input type="checkbox" className="w-5 h-5 rounded border-slate-200 text-criatrix-purple focus:ring-criatrix-purple transition-all" defaultChecked />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-900 transition-colors">Ultra 4K</span>
                </label>
              </div>
            </div>

            <button
              onClick={handleCreateScript}
              disabled={isGeneratingScript || !prompt || !selectedChar || !selectedEnv}
              className="w-full bg-slate-400 hover:bg-slate-900 disabled:opacity-30 text-white py-7 rounded-[1.8rem] text-xl font-black transition-all flex items-center justify-center gap-4 shadow-xl hover:scale-[1.01] active:scale-[0.99]"
            >
              {isGeneratingScript ? (
                <><i className="fa-solid fa-sync fa-spin"></i> Processando Roteiro...</>
              ) : (
                <><i className="fa-solid fa-wand-magic-sparkles"></i> Gerar Roteiro Profissional Rápido</>
              )}
            </button>
          </div>
        </div>
      )}

      {step === 2 && script && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white border border-slate-200 rounded-[3rem] p-10 card-shadow">
              <div className="flex items-center justify-between mb-10">
                <div>
                  <h3 className="text-4xl font-black tracking-tighter text-slate-900 italic">Technical <span className="text-criatrix-purple">Script</span></h3>
                  <p className="text-slate-400 text-xs mt-1 font-medium">{script.logline}</p>
                </div>
                <span className="bg-criatrix-purple text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-md">
                  {script.objetivo}
                </span>
              </div>
              <div className="space-y-8">
                {script.scenes.map((scene, idx) => (
                  <div key={idx} className="bg-slate-50 border border-slate-100 rounded-[2.5rem] p-8 hover:border-criatrix-purple/30 transition-all">
                    <div className="flex items-center justify-between mb-6">
                      <span className="bg-white text-criatrix-purple font-black text-[10px] uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border border-slate-100 shadow-sm">Scn 0{scene.scene}</span>
                      <span className="text-slate-400 text-[9px] font-black uppercase tracking-widest">{scene.duration_sec}s • {scene.expression}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                      <div>
                        <p className="text-[9px] uppercase font-black text-slate-400 mb-3 tracking-[0.2em]">Câmera & Enquadramento</p>
                        <p className="text-sm text-slate-700 font-bold leading-relaxed">{scene.camera}</p>
                      </div>
                      <div>
                        <p className="text-[9px] uppercase font-black text-slate-400 mb-3 tracking-[0.2em]">Ação & Movimento</p>
                        <p className="text-sm text-slate-700 font-bold leading-relaxed">{scene.action}</p>
                      </div>
                    </div>
                    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm border-l-4 border-l-criatrix-purple">
                      <p className="text-[9px] uppercase font-black text-criatrix-purple mb-3 tracking-[0.2em]">Locução / Diálogo</p>
                      <p className="text-slate-900 italic text-xl font-bold leading-snug">"{scene.dialogue}"</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white border border-slate-200 rounded-[3rem] p-10 card-shadow sticky top-8">
              <h4 className="font-black mb-10 text-slate-900 uppercase text-xs tracking-[0.3em] italic border-b border-slate-50 pb-4">Production Summary</h4>
              
              <div className="space-y-8 mb-12">
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
                    <img src={characters.find(c => c.id === selectedChar)?.avatar_url} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Identidade Ativa</p>
                    <p className="text-sm font-black text-slate-900">{characters.find(c => c.id === selectedChar)?.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
                    <img src={environments.find(e => e.id === selectedEnv)?.preview_url} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Localização</p>
                    <p className="text-sm font-black text-slate-900">{environments.find(e => e.id === selectedEnv)?.name}</p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleStartProduction}
                disabled={isGeneratingVideo}
                className="w-full bg-criatrix-purple text-white py-6 rounded-[1.8rem] font-black text-sm uppercase tracking-widest hover:shadow-2xl hover:shadow-criatrix-purple/30 transition-all hover:scale-[1.02]"
              >
                {isGeneratingVideo ? (
                  <><i className="fa-solid fa-spinner fa-spin mr-2"></i> Renderizando</>
                ) : (
                  'Confirmar e Renderizar'
                )}
              </button>
              
              <button 
                onClick={() => setStep(1)} 
                className="w-full mt-6 text-slate-400 hover:text-slate-900 transition-colors text-[10px] font-black uppercase tracking-widest italic"
              >
                Refinar Briefing
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 3 && script && (
        <div className="text-center py-20 animate-in fade-in zoom-in-95 duration-700">
          <div className="max-w-xl mx-auto">
            <div className="relative w-72 h-72 mx-auto mb-16">
              <div className="absolute inset-0 border-4 border-slate-50 rounded-full"></div>
              <div className="absolute inset-0 border-[6px] border-criatrix-purple border-t-transparent rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                 <i className="fa-solid fa-brain text-8xl text-criatrix-purple opacity-10"></i>
              </div>
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white px-6 py-2 rounded-full border border-slate-100 shadow-xl">
                 <span className="text-sm font-black text-criatrix-purple italic">{currentSceneIdx + 1}/8</span>
              </div>
            </div>
            
            <h2 className="text-5xl font-black mb-8 tracking-tighter uppercase text-slate-900 italic">Processing <span className="text-criatrix-purple">Matrix</span></h2>
            
            <div className="bg-white border border-slate-100 rounded-[3rem] p-10 text-left shadow-2xl">
              <div className="flex items-center gap-6 mb-10">
                 <div className="w-16 h-16 bg-criatrix-purple/5 border border-criatrix-purple/10 rounded-[1.5rem] flex items-center justify-center shadow-inner">
                    <i className="fa-solid fa-microchip text-criatrix-purple text-3xl"></i>
                 </div>
                 <div>
                    <h4 className="font-black text-lg uppercase tracking-widest text-slate-900 italic">Engine Criatrix Pro v4</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em] opacity-60">High-Performance Neural Cloud Rendering</p>
                 </div>
              </div>
              
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl">
                  <span className="text-[11px] font-black tracking-widest uppercase text-slate-400">Neural Identity Sync</span>
                  <span className="text-criatrix-purple font-black text-[11px] tracking-widest uppercase animate-pulse">Running</span>
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl">
                  <span className="text-[11px] font-black tracking-widest uppercase text-slate-400">Environmental Ray-Tracing</span>
                  <span className="text-criatrix-lime font-black text-[11px] tracking-widest uppercase animate-pulse">Processing</span>
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl">
                  <span className="text-[11px] font-black tracking-widest uppercase text-slate-400">Audio Morphing System</span>
                  <span className="text-slate-900 font-black text-[11px] tracking-widest uppercase animate-pulse">Active</span>
                </div>
              </div>
              
              <div className="mt-10 pt-8 border-t border-slate-50">
                 <p className="text-[11px] text-slate-400 italic text-center leading-relaxed">O tempo de renderização depende da complexidade do DNA facial e dos detalhes do cenário selecionado.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Studio;
