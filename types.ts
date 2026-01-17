
export enum VideoObjective {
  HUMOR = 'humor',
  DRAMA = 'drama',
  OPINION = 'opinião',
  DOCUMENTARY = 'documentário'
}

export interface Scene {
  scene: number;
  duration_sec: number;
  camera: string;
  action: string;
  dialogue: string;
  expression: string;
  on_screen_text: string | null;
  video_url?: string;
  audio_url?: string;
}

export interface VideoScript {
  logline: string;
  objetivo: VideoObjective;
  tom: string;
  cta_opcional: string | null;
  idioma: 'pt-BR' | 'en-US' | 'es-ES';
  scenes: Scene[];
}

export interface CharacterBible {
  id: string;
  name: string;
  age: number;
  gender: string;
  facial_features: string;
  body_proportions: string;
  unique_marks: string;
  posture_gestures: string;
  avatar_url?: string;
  reference_image?: {
    data: string;
    mimeType: string;
  };
  voice_config: VoiceConfig;
  universeId?: string; // ID do universo ao qual pertence
}

export interface VoiceConfig {
  language: string;
  timbre: string;
  vocal_age: string;
  rhythm: string;
  energy: string;
  voice_name: string;
  description: string;
}

export interface Environment {
  id: string;
  name: string;
  layout: string;
  main_objects: string;
  color_palette: string;
  lighting: string;
  era: string;
  visual_style: string;
  preview_url?: string;
  universeId?: string; // ID do universo ao qual pertence
}

export interface Universe {
  id: string;
  name: string;
  description: string;
  primaryCharacterId: string;
  primaryEnvironmentId: string;
  created_at: number;
}

export interface Project {
  id: string;
  title: string;
  script: VideoScript;
  characterId: string;
  environmentId: string;
  universeId: string | null;
  status: 'draft' | 'generating' | 'completed' | 'failed';
  created_at: number;
  final_video_url?: string;
}
