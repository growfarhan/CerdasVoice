export interface VoiceOption {
  id: string;
  name: string;
  gender: 'Male' | 'Female';
  description: string;
  baseVoice: string; // The actual API voice ID (Puck, Charon, etc.)
  stylePrompt?: string; // Additional instruction to simulate different styles
}

export interface AudioItem {
  id: string;
  textSnippet: string;
  timestamp: number;
  blobUrl: string; // URL for the audio element
  duration: number; // Duration in seconds (estimated)
  voiceName: string;
  isClone?: boolean;
}

export enum TTSStatus {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  RECORDING = 'RECORDING',
  PROCESSING = 'PROCESSING',
  ERROR = 'ERROR',
  SUCCESS = 'SUCCESS'
}
