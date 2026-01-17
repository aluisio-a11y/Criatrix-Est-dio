
import React from 'react';
import { Project } from '../types';

interface GalleryProps {
  projects: Project[];
}

const Gallery: React.FC<GalleryProps> = ({ projects }) => {
  return (
    <div>
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-black mb-2 uppercase tracking-tighter text-slate-900 italic">Vault <span className="text-criatrix-purple">Criatrix</span></h1>
          <p className="text-slate-500 font-medium italic">Seu acervo de criações em alta fidelidade.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl px-5 py-3 flex items-center gap-3 shadow-sm">
            <i className="fa-solid fa-magnifying-glass text-slate-300"></i>
            <input type="text" placeholder="Filtrar por nome..." className="bg-transparent border-none focus:outline-none text-sm w-48 text-slate-600 placeholder:text-slate-300" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {projects.map(proj => (
          <div key={proj.id} className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden hover:border-criatrix-purple transition-all group flex flex-col card-shadow">
            <div className="aspect-[9/16] bg-slate-50 relative overflow-hidden flex items-center justify-center">
              {proj.final_video_url ? (
                <video src={proj.final_video_url} className="w-full h-full object-cover" muted loop onMouseOver={e => e.currentTarget.play()} onMouseOut={e => e.currentTarget.pause()} />
              ) : (
                <div className="flex flex-col items-center gap-4 text-slate-300">
                  <i className="fa-solid fa-circle-notch fa-spin text-3xl"></i>
                  <p className="text-[9px] font-black uppercase tracking-widest">Encoding</p>
                </div>
              )}
              <div className="absolute top-6 right-6">
                <button className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-slate-900 shadow-lg hover:bg-criatrix-purple hover:text-white transition-all">
                  <i className="fa-solid fa-download text-sm"></i>
                </button>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <h3 className="font-black text-slate-900 line-clamp-1 mb-2 uppercase text-xs tracking-tight">{proj.title}</h3>
              <div className="flex items-center justify-between text-[9px] text-slate-400 mt-auto">
                <span className="uppercase font-black tracking-widest">{new Date(proj.created_at).toLocaleDateString()}</span>
                <span className="bg-criatrix-lime/10 text-criatrix-purple px-2 py-0.5 rounded border border-criatrix-lime/20 font-black uppercase">Rendered</span>
              </div>
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <div className="col-span-full py-40 text-center border-2 border-dashed border-slate-200 rounded-[3rem] bg-white">
            <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 border border-slate-100">
               <i className="fa-solid fa-clapperboard text-3xl text-slate-200"></i>
            </div>
            <h3 className="text-xl font-black text-slate-400 mb-2 uppercase tracking-tighter italic">Nenhuma produção encontrada</h3>
            <p className="text-slate-300 text-sm">Inicie seu primeiro projeto no estúdio para habitar seu Vault.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Gallery;
