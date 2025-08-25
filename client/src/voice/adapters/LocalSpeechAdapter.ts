
import { VoiceAdapter, VoiceCapabilities, VoiceEvent } from './VoiceAdapter';

export class LocalSpeechAdapter implements VoiceAdapter {
  name = 'Local Speech';
  capabilities: VoiceCapabilities;
  
  private recognition?: SpeechRecognition;
  private synthesis: SpeechSynthesis;
  private eventCallbacks: Map<string, Function[]> = new Map();
  private isListening = false;
  private isSpeaking = false;

  constructor() {
    this.synthesis = window.speechSynthesis;
    this.capabilities = {
      stt: this.hasSpeechRecognition(),
      tts: this.hasSpeechSynthesis(),
      offline: true,
      languages: this.getAvailableLanguages()
    };
  }

  async initialize(config: any): Promise<void> {
    if (this.capabilities.stt) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      
      this.recognition.onstart = () => this.emit('start');
      this.recognition.onend = () => {
        this.isListening = false;
        this.emit('end');
      };
      this.recognition.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        this.emit('result', { transcript, isFinal: event.results[event.results.length - 1].isFinal });
      };
      this.recognition.onerror = (event) => this.emit('error', new Error(event.error));
    }
  }

  destroy(): void {
    this.stopListening();
    this.stopSpeaking();
    this.eventCallbacks.clear();
  }

  async startListening(options: { language?: string; continuous?: boolean } = {}): Promise<void> {
    if (!this.recognition || this.isListening) return;
    
    this.recognition.lang = options.language || 'en-US';
    this.recognition.continuous = options.continuous || false;
    this.isListening = true;
    this.recognition.start();
  }

  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  async speak(text: string, options: { language?: string; rate?: number; pitch?: number } = {}): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isSpeaking) {
        this.stopSpeaking();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = options.language || 'en-US';
      utterance.rate = options.rate || 1;
      utterance.pitch = options.pitch || 1;

      utterance.onstart = () => {
        this.isSpeaking = true;
        this.emit('speak_start');
      };
      
      utterance.onend = () => {
        this.isSpeaking = false;
        this.emit('speak_end');
        resolve();
      };
      
      utterance.onerror = (event) => {
        this.isSpeaking = false;
        this.emit('error', new Error(event.error));
        reject(new Error(event.error));
      };

      this.synthesis.speak(utterance);
    });
  }

  stopSpeaking(): void {
    if (this.isSpeaking) {
      this.synthesis.cancel();
      this.isSpeaking = false;
    }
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
    return this.capabilities.stt || this.capabilities.tts;
  }

  getLanguages(): string[] {
    return this.capabilities.languages;
  }

  private hasSpeechRecognition(): boolean {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  private hasSpeechSynthesis(): boolean {
    return !!window.speechSynthesis;
  }

  private getAvailableLanguages(): string[] {
    // Default languages that are commonly supported
    return ['en-US', 'es-ES', 'fr-FR', 'th-TH'];
  }

  private emit(type: VoiceEvent['type'], data?: any): void {
    const callbacks = this.eventCallbacks.get(type);
    if (callbacks) {
      callbacks.forEach(callback => callback({ type, data }));
    }
  }
}
