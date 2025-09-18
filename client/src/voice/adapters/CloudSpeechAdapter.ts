
import { VoiceAdapter, VoiceCapabilities, VoiceEvent } from './VoiceAdapter';

export class CloudSpeechAdapter implements VoiceAdapter {
  name = 'Cloud Speech';
  capabilities: VoiceCapabilities = {
    stt: true,
    tts: true,
    offline: false,
    languages: ['en-US', 'es-ES', 'fr-FR', 'th-TH']
  };

  private websocket?: WebSocket;
  private eventCallbacks: Map<string, Function[]> = new Map();
  private isListening = false;
  private audioContext?: AudioContext;
  private mediaRecorder?: MediaRecorder;
  private audioChunks: Blob[] = [];

  private speechWsUrl: string;
  private ttsUrl: string;

  constructor() {
    this.speechWsUrl = import.meta.env.VITE_SPEECH_WS_URL || '';
    this.ttsUrl = import.meta.env.VITE_TTS_URL || '';
  }

  async initialize(config: any): Promise<void> {
    if (!this.speechWsUrl || !this.ttsUrl) {
      throw new Error('Cloud speech URLs not configured');
    }
    
    try {
      this.audioContext = new AudioContext();
    } catch (error) {
      console.warn('AudioContext not available:', error);
    }
  }

  destroy(): void {
    this.stopListening();
    this.eventCallbacks.clear();
    if (this.websocket) {
      this.websocket.close();
    }
    if (this.audioContext) {
      this.audioContext.close();
    }
  }

  async startListening(options: { language?: string; continuous?: boolean } = {}): Promise<void> {
    if (this.isListening) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(stream);
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        this.audioChunks.push(event.data);
      };

      this.mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
        await this.sendAudioToServer(audioBlob, options.language || 'en-US');
        stream.getTracks().forEach(track => track.stop());
      };

      this.mediaRecorder.start();
      this.isListening = true;
      this.emit('start');
    } catch (error) {
      this.emit('error', error);
    }
  }

  stopListening(): void {
    if (this.mediaRecorder && this.isListening) {
      this.mediaRecorder.stop();
      this.isListening = false;
      this.emit('end');
    }
  }

  async speak(text: string, options: { language?: string; rate?: number; pitch?: number; accent?: string } = {}): Promise<void> {
    try {
      // Use UK voice endpoint for better accent support
      const endpoint = options.accent === 'uk' || options.accent === 'british' 
        ? '/api/voice/uk-voice' 
        : this.ttsUrl;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          language: options.language || 'en-US',
          rate: options.rate || 1,
          pitch: options.pitch || 1,
          accent: options.accent || 'american'
        })
      });

      if (!response.ok) {
        throw new Error(`TTS request failed: ${response.status}`);
      }

      const audioBlob = await response.blob();
      const audio = new Audio(URL.createObjectURL(audioBlob));
      
      return new Promise((resolve, reject) => {
        audio.onplay = () => this.emit('speak_start');
        audio.onended = () => {
          this.emit('speak_end');
          resolve();
        };
        audio.onerror = () => {
          const error = new Error('Audio playback failed');
          this.emit('error', error);
          reject(error);
        };
        
        audio.play();
      });
    } catch (error) {
      this.emit('error', error);
      throw error;
    }
  }

  stopSpeaking(): void {
    // Audio elements would need to be tracked separately for stopping
  }

  on(event: string, callback: Function): void {
    if (!this.eventCallbacks.has(event)) {
      this.eventCallbacks.set(event, []);
    }
    this.eventCallbacks.get(event)!.push(callback);
  }

  off(event: string, callback: Function): void {
    const callbacks = this.eventCallbacks.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) callbacks.splice(index, 1);
    }
  }

  isSupported(): boolean {
    return !!navigator.mediaDevices && !!navigator.mediaDevices.getUserMedia;
  }

  getLanguages(): string[] {
    return this.capabilities.languages;
  }

  private async sendAudioToServer(audioBlob: Blob, language: string): Promise<void> {
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob);
      formData.append('language', language);

      const response = await fetch('/api/voice/stt', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      if (result.transcript) {
        this.emit('result', { transcript: result.transcript, isFinal: true });
      }
    } catch (error) {
      this.emit('error', error);
    }
  }

  private emit(type: VoiceEvent['type'], data?: any): void {
    const callbacks = this.eventCallbacks.get(type);
    if (callbacks) {
      callbacks.forEach(callback => callback({ type, data }));
    }
  }
}
