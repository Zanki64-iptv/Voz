
export type Option = {
  value: string;
  label: string;
};

export type VoiceName = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr' | 'Sadachbia' | string;
export type Style = 'neutro' | 'alegre' | 'triste' | 'formal' | 'irritado';
export type Accent = 'nenhum' | 'brasileiro-carioca' | 'brasileiro-paulista' | 'brasileiro-mineiro' | 'brasileiro-gaucho' | 'brasileiro-nordestino' | 'portugues' | 'americano' | 'britanico';


export interface VoiceOption extends Option {
    promptPrefix?: string;
}

export interface HistoryItem {
  id: number;
  text: string;
  audioDataUrl: string;
  voice: VoiceName;
  pitch: number;
  speed: number;
  style: Style;
  accent: Accent;
  createdAt: string;
}

export interface TranscriptItem {
  id: string;
  sender: 'user' | 'model';
  text: string;
  isFinal: boolean;
}
