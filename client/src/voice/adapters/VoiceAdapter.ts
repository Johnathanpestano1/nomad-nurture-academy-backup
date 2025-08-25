
export interface VoiceCapabilities {
  stt: boolean;
  tts: boolean;
  offline: boolean;
  languages: string[];
}

export interface VoiceAdapter {
  name: string;
  capabilities: VoiceCapabilities;
  
  initialize(config: any): Promise<void>;
  destroy(): void;
  
  startListening(options?: { language?: string; continuous?: boolean }): Promise<void>;
  stopListening(): void;
  
  speak(text: string, options?: { language?: string; rate?: number; pitch?: number }): Promise<void>;
  stopSpeaking(): void;
  
  on(event: string, callback: Function): void;
  off(event: string, callback: Function): void;
  
  isSupported(): boolean;
  getLanguages(): string[];
}

export interface VoiceEvent {
  type: 'start' | 'end' | 'result' | 'error' | 'speak_start' | 'speak_end';
  data?: any;
  error?: Error;
}
