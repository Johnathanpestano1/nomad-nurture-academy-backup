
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
          'Accept': 'audio/mpeg, application/json'
        },
        body: JSON.stringify({
          text,
          language: options.language || 'en-US',
          rate: options.rate || 1,
          pitch: options.pitch || 1,
          accent: options.accent || 'american'
        })
      });

      // Verify response and handle fallbacks
      if (!response.ok) {
        console.warn(`TTS request failed: ${response.status}, falling back to browser speech`);
        await this.fallbackToBrowserSpeech(text, options);
        return;
      }

      const contentType = response.headers.get('content-type');
      
      // Check if server returned JSON fallback indicator (status 206)
      if (response.status === 206 || contentType?.includes('application/json')) {
        console.log('Server indicated fallback to browser speech');
        await this.fallbackToBrowserSpeech(text, options);
        return;
      }

      // Verify we got audio content
      if (!contentType?.includes('audio/')) {
        console.warn('Voice API returned unexpected content type, using browser fallback');
        await this.fallbackToBrowserSpeech(text, options);
        return;
      }

      const audioBlob = await response.blob();
      
      // Verify audio blob has content
      if (audioBlob.size === 0) {
        console.warn('Voice API returned empty audio, using browser fallback');
        await this.fallbackToBrowserSpeech(text, options);
        return;
      }

      const audio = new Audio(URL.createObjectURL(audioBlob));
      
      return new Promise((resolve, reject) => {
        audio.onplay = () => this.emit('speak_start');
        audio.onended = () => {
          this.emit('speak_end');
          URL.revokeObjectURL(audio.src); // Clean up blob URL
          resolve();
        };
        audio.onerror = () => {
          URL.revokeObjectURL(audio.src); // Clean up blob URL
          console.warn('Audio playback failed, using browser fallback');
          this.fallbackToBrowserSpeech(text, options).then(resolve).catch(reject);
        };
        
        audio.play().catch(() => {
          URL.revokeObjectURL(audio.src);
          this.fallbackToBrowserSpeech(text, options).then(resolve).catch(reject);
        });
      });
    } catch (error) {
      console.warn('Voice API error, using browser fallback:', error);
      await this.fallbackToBrowserSpeech(text, options);
    }
  }

  private async fallbackToBrowserSpeech(text: string, options: { language?: string; rate?: number; pitch?: number } = {}): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!('speechSynthesis' in window)) {
        this.emit('error', new Error('Speech synthesis not available'));
        reject(new Error('Speech synthesis not available'));
        return;
      }

      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = options.rate || 1;
        utterance.pitch = options.pitch || 1;
        utterance.lang = options.language || 'en-US';

        // Try to use a suitable voice
        const voices = speechSynthesis.getVoices();
        const preferredVoice = voices.find(voice => 
          voice.lang.startsWith('en') && 
          (voice.name.toLowerCase().includes('female') || voice.name.toLowerCase().includes('woman'))
        );
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }

        utterance.onstart = () => this.emit('speak_start');
        utterance.onend = () => {
          this.emit('speak_end');
          resolve();
        };
        utterance.onerror = (event) => {
          const error = new Error(`Browser speech synthesis failed: ${event.error}`);
          this.emit('error', error);
          reject(error);
        };

        speechSynthesis.speak(utterance);
      } catch (error) {
        this.emit('error', error);
        reject(error);
      }
    });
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
