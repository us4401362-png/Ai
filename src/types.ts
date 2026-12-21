export type StudioView = 'studio' | 'voices' | 'dialogue' | 'history';

export type VoiceMode = 'single' | 'dialogue';
export type SpeechSpeed = 'slow' | 'normal' | 'fast';

export interface DialogueLine {
  id: string;
  speaker: 1 | 2;
  text: string;
}

export interface VoiceProject {
  id: string;
  title: string;
  script: string;
  mode: VoiceMode;
  voiceId: string;
  speaker2VoiceId?: string;
  languageCode: string;
  styleId: string;
  speed: SpeechSpeed;
  dialogueLines?: DialogueLine[];
  updatedAtMs: number;
  source?: 'cloud' | 'local';
}
