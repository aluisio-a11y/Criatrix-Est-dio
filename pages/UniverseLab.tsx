
import React, { useState } from 'react';
import { Universe, CharacterBible, Environment } from '../types';

interface UniverseLabProps {
  universes: Universe[];
  characters: CharacterBible[];
  environments: Environment[];
  onAdd: (univ: Universe) => void;
  onDelete: (id: string) => void;
  onCreateChar: (universeId: string) => void;
  onCreateEnv: (universeId: string) => void;
}

const UniverseLab: React.FC<UniverseLabProps> = ({ universes, characters, environments, onAdd, onDelete, onCreateChar, onCreateEnv }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<Partial<Universe>>({
    name: '',
    description: '',
    primaryCharacterId: '',
    primaryEnvironmentId: ''
  });

  const handleCreate = () => {
    if (!formData.name || !formData.primaryCharacterId || !formData.primaryEnvironmentId) {
      alert("Por favor, preencha o nome e selecione os pilares (Personagem e Ambiente).");
      return;
    }

    const newUniv: Universe = {
      id: Date.now().toString(),
      name: formData.name,
      description: formData.description || '',
      primaryCharacterId: formData.primaryCharacterId,
      primaryEnvironmentId: formData.primaryEnvironmentId,
      created_at: Date.now()
    };

    onAdd(newUniv);
    setIsCreating(false);
    setFormData({ name: '', description: '', primaryCharacterId: '', primaryEnvironmentId: '' });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-black mb-2 uppercase tracking-tighter text-slate-900 italic">Arquitetura de <span className="text-criatrix-purple">Universos</span></h1>
          <p className="text-slate-500 font-medium italic">Defina as leis e a estética mestre de suas produções.</p>
        </div>
        {!isCreating && (
          <button
            onClick={() => setIsCreating(true)}
            className="bg-criatrix-purple hover:bg-black text-white px-8 py-4 rounded-2xl flex items-center gap-3 font-black uppercase text-xs tracking-widest transition-all shadow-md"
          >
            <i className="fa-solid fa-plus-circle text-criatrix-lime"></i> Novo Universo
          </button>
        )}
      </div>

      {isCreating ? (
        <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 max-w-4xl card-shadow animate-in fade-in slide-in-from-bottom-6 duration-500">
          <div className="space-y-8">
            <div>
              <label className="block text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest">Nome do Universo</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-5 py-4 focus:ring-2 focus:ring-criatrix-purple/10 outline-none font-bold text-slate-700 transition-all"
                placeholder="Ex: O Ciclo da Safra"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest">A Bíblia Visual (Descrição)</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-5 py-4 focus:ring-2 focus:ring-criatrix-purple/10 outline-none font-medium text-slate-600 transition-all leading-relaxed"
                placeholder="Descreva a atmosfera, regras sociais e visuais deste universo..."
              ></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-[10px] font-black text-criatrix-purple mb-4 uppercase tracking-widest">Pilar Humano (Personagem Referência)</label>
                <div className="grid grid-cols-4 gap-3 max-h-48 overflow-y-auto pr-2 no-scrollbar">
                  {characters.map(char => (
                    <button
                      key={char.id}
                      onClick={() => setFormData({ ...formData, primaryCharacterId: char.id })}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                        formData.primaryCharacterId === char.id ? 'border-criatrix-purple scale-105 shadow-lg' : 'border-slate-100 opacity-60'
                      }`}
                    >
                      <img src={char.avatar_url} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-criatrix-purple mb-4 uppercase tracking-widest">Pilar Contextual (Cenário Referência)</label>
                <div className="grid grid-cols-4 gap-3 max-h-48 overflow-y-auto pr-2 no-scrollbar">
                  {environments.map(env => (
                    <button
                      key={env.id}
                      onClick={() => setFormData({ ...formData, primaryEnvironmentId: env.id })}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                        formData.primaryEnvironmentId === env.id ? 'border-criatrix-purple scale-105 shadow-lg' : 'border-slate-100 opacity-60'
                      }`}
                    >
                      <img src={env.preview_url} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-6">
              <button
                onClick={() => setIsCreating(false)}
                className="flex-1 py-4 border border-slate-200 rounded-2xl hover:bg-slate-50 font-black text-[10px] uppercase tracking-widest text-slate-400 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreate}
                className="flex-2 bg-criatrix-purple text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-criatrix-purple/20"
              >
                Fundar Universo
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {universes.map(univ => {
            const primaryChar = characters.find(c => c.id === univ.primaryCharacterId);
            const primaryEnv = environments.find(e => e.id === univ.primaryEnvironmentId);
            const membersCount = characters.filter(c => c.universeId === univ.id).length + 
                                environments.filter(e => e.universeId === univ.id).length;

            return (
              <div key={univ.id} className="bg-white border border-slate-200 rounded-[3rem] overflow-hidden card-shadow group">
                <div className="flex h-52">
                  <div className="flex-1 bg-slate-100 relative group-hover:scale-105 transition-transform duration-700">
                    <img src={primaryChar?.avatar_url} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <div className="absolute bottom-4 left-4">
                      <p className="text-[8px] font-black text-white/60 uppercase tracking-widest">Referência Humana</p>
                      <p className="text-white font-black text-sm italic">{primaryChar?.name}</p>
                    </div>
                  </div>
                  <div className="flex-1 bg-slate-200 relative group-hover:scale-105 transition-transform duration-1000">
                    <img src={primaryEnv?.preview_url} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <div className="absolute bottom-4 left-4">
                      <p className="text-[8px] font-black text-white/60 uppercase tracking-widest">Referência Local</p>
                      <p className="text-white font-black text-sm italic">{primaryEnv?.name}</p>
                    </div>
                  </div>
                </div>
                
                <div className="p-8">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter italic">{univ.name}</h3>
                    <button onClick={() => onDelete(univ.id)} className="text-slate-200 hover:text-red-500 transition-colors">
                      <i className="fa-solid fa-trash-can text-sm"></i>
                    </button>
                  </div>
                  <p className="text-slate-400 text-xs font-medium line-clamp-2 italic mb-8">{univ.description || 'Nenhuma descrição definida para este universo.'}</p>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => onCreateChar(univ.id)}
                      className="bg-slate-50 hover:bg-criatrix-purple hover:text-white border border-slate-100 rounded-xl py-3 px-4 transition-all flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-widest"
                    >
                      <i className="fa-solid fa-user-plus"></i> Novo Personagem
                    </button>
                    <button 
                      onClick={() => onCreateEnv(univ.id)}
                      className="bg-slate-50 hover:bg-criatrix-purple hover:text-white border border-slate-100 rounded-xl py-3 px-4 transition-all flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-widest"
                    >
                      <i className="fa-solid fa-location-arrow"></i> Novo Ambiente
                    </button>
                  </div>

                  <div className="mt-6 flex items-center gap-3">
                    <div className="flex -space-x-2">
                       <div className="w-6 h-6 rounded-full bg-criatrix-purple border-2 border-white flex items-center justify-center text-white text-[8px] font-black">
                         {membersCount}
                       </div>
                    </div>
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Membros na Constelação</span>
                  </div>
                </div>
              </div>
            );
          })}

          {universes.length === 0 && (
            <div className="col-span-full py-40 text-center border-2 border-dashed border-slate-200 rounded-[3rem] bg-white">
              <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 border border-slate-100">
                 <i className="fa-solid fa-wand-magic-sparkles text-3xl text-slate-200"></i>
              </div>
              <h3 className="text-xl font-black text-slate-400 mb-2 uppercase tracking-tighter italic">Nenhum Universo Fundado</h3>
              <p className="text-slate-300 text-sm">Crie seu primeiro universo para unificar personagens e cenários sob uma mesma lei visual.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UniverseLab;
