
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Studio from './pages/Studio';
import CharacterLab from './pages/CharacterLab';
import EnvironmentLab from './pages/EnvironmentLab';
import Gallery from './pages/Gallery';
import UniverseLab from './pages/UniverseLab';
import { CharacterBible, Environment, Universe, Project } from './types';

const DB_NAME = 'CriatrixEstudioDB';
const STORE_NAME = 'AppData';

const dbOp = {
  open: (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE_NAME)) {
          request.result.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },
  get: async (key: string): Promise<any> => {
    try {
      const db = await dbOp.open();
      return new Promise((resolve) => {
        const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(key);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
      });
    } catch (e) {
      return null;
    }
  },
  set: async (key: string, val: any): Promise<void> => {
    try {
      const db = await dbOp.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(val, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.error("Erro crítico de persistência:", e);
    }
  }
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('studio');
  const [preselectedCharId, setPreselectedCharId] = useState<string | null>(null);
  const [preselectedUniverseId, setPreselectedUniverseId] = useState<string | null>(null);
  
  const [characters, setCharacters] = useState<CharacterBible[]>([]);
  const [environments, setEnvironments] = useState<Environment[]>([]);
  const [universes, setUniverses] = useState<Universe[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const isInitialMount = useRef(true);

  useEffect(() => {
    const loadAll = async () => {
      let initialChars = await dbOp.get('agro_chars') || [];
      let initialEnvs = await dbOp.get('agro_envs') || [];
      let initialProjs = await dbOp.get('agro_projs') || [];
      let initialUniverses = await dbOp.get('agro_universes') || [];

      setCharacters(initialChars);
      setEnvironments(initialEnvs);
      setProjects(initialProjs);
      setUniverses(initialUniverses);
      
      isInitialMount.current = false;
    };
    
    loadAll();
  }, []);

  useEffect(() => {
    if (!isInitialMount.current) {
      dbOp.set('agro_chars', characters);
      dbOp.set('agro_envs', environments);
      dbOp.set('agro_projs', projects);
      dbOp.set('agro_universes', universes);
    }
  }, [characters, environments, projects, universes]);

  const addCharacter = (char: CharacterBible) => {
    setCharacters(prev => {
      const index = prev.findIndex(c => c.id === char.id);
      if (index !== -1) {
        const updated = [...prev];
        updated[index] = char;
        return updated;
      }
      return [...prev, char];
    });
  };

  const addEnvironment = (env: Environment) => {
    setEnvironments(prev => {
      const index = prev.findIndex(e => e.id === env.id);
      if (index !== -1) {
        const updated = [...prev];
        updated[index] = env;
        return updated;
      }
      return [...prev, env];
    });
  };

  const addUniverse = (univ: Universe) => {
    setUniverses(prev => [...prev, univ]);
  };

  const deleteUniverse = (id: string) => {
    setUniverses(prev => prev.filter(u => u.id !== id));
  };

  const addProject = (proj: Project) => {
    setProjects(prev => [proj, ...prev]);
  };

  const navigateToCreateChar = (universeId: string) => {
    setPreselectedUniverseId(universeId);
    setActiveTab('characters');
  };

  const navigateToCreateEnv = (universeId: string) => {
    setPreselectedUniverseId(universeId);
    setActiveTab('environments');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'studio':
        return (
          <Studio 
            characters={characters} 
            environments={environments} 
            universes={universes} 
            onProjectCreated={addProject} 
            initialCharacterId={preselectedCharId || undefined}
          />
        );
      case 'characters':
        return (
          <CharacterLab 
            characters={characters} 
            universes={universes}
            onAdd={addCharacter} 
            onDelete={(id) => setCharacters(prev => prev.filter(c => c.id !== id))}
            onUse={(id) => { setPreselectedCharId(id); setActiveTab('studio'); }}
            initialUniverseId={preselectedUniverseId || undefined}
          />
        );
      case 'environments':
        return (
          <EnvironmentLab 
            environments={environments} 
            universes={universes}
            onAdd={addEnvironment}
            initialUniverseId={preselectedUniverseId || undefined}
          />
        );
      case 'universes':
        return (
          <UniverseLab 
            universes={universes}
            characters={characters}
            environments={environments}
            onAdd={addUniverse}
            onDelete={deleteUniverse}
            onCreateChar={navigateToCreateChar}
            onCreateEnv={navigateToCreateEnv}
          />
        );
      case 'gallery':
        return <Gallery projects={projects} />;
      default:
        return <Studio characters={characters} environments={environments} universes={universes} onProjectCreated={addProject} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 ml-64 overflow-y-auto min-h-screen">
        <div className="max-w-7xl mx-auto p-8 lg:p-12">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
