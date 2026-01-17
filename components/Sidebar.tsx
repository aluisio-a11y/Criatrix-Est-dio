
import React from 'react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'studio', label: 'Estúdio', icon: 'fa-clapperboard' },
    { id: 'characters', label: 'Personagens', icon: 'fa-user-ninja' },
    { id: 'environments', label: 'Cenários', icon: 'fa-film' },
    { id: 'universes', label: 'Universos', icon: 'fa-wand-magic-sparkles' },
    { id: 'gallery', label: 'Galeria', icon: 'fa-images' },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen fixed left-0 top-0 z-50">
      <div className="p-8">
        <div className="flex flex-col items-center mb-12">
          <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-full flex items-center justify-center mb-4 shadow-sm">
            <i className="fa-solid fa-brain text-criatrix-purple text-3xl"></i>
          </div>
          <div className="text-center">
            <h1 className="text-xl font-black tracking-tighter text-slate-900 uppercase">Criatrix</h1>
            <p className="text-[10px] font-bold text-criatrix-purple tracking-[0.2em] uppercase opacity-60">Estúdio AI</p>
          </div>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                activeTab === item.id
                  ? 'bg-criatrix-purple text-white shadow-md shadow-criatrix-purple/10 font-semibold'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <i className={`fa-solid ${item.icon} w-5 text-lg ${activeTab === item.id ? 'text-criatrix-lime' : ''}`}></i>
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-6">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 overflow-hidden relative">
          <p className="text-[10px] text-slate-500 mb-2 uppercase font-black tracking-widest">Plano Mentoria</p>
          <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden mb-3">
            <div className="h-full bg-criatrix-lime w-4/5 shadow-sm"></div>
          </div>
          <p className="text-[10px] text-slate-400 font-medium italic">80% da cota utilizada</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
