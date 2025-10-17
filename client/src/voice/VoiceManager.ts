
import { VoiceAdapter } from './adapters/VoiceAdapter';
// Browser speech synthesis removed - using OpenAI voice API only
import { CloudSpeechAdapter } from './adapters/CloudSpeechAdapter';
import { IntentRouter } from './IntentRouter';

export type AdapterType = 'cloud'; // Only cloud (OpenAI) voice

export class VoiceManager {
  private adapters: Map<AdapterType, VoiceAdapter> = new Map();
  private currentAdapter: VoiceAdapter | null = null;
  private intentRouter: IntentRouter;
  private currentLanguage = 'en-US';
  private eventCallbacks: Map<string, Function[]> = new Map();

  constructor() {
    this.intentRouter = new IntentRouter();
    this.initializeAdapters();
  }

  private async initializeAdapters(): Promise<void> {
    // Only use OpenAI Realtime API - no browser TTS fallback
    try {
      const cloudAdapter = new CloudSpeechAdapter();
      await cloudAdapter.initialize({});
      this.adapters.set('cloud', cloudAdapter);
      
      // Set cloud adapter as the only option
      this.setAdapter('cloud');
    } catch (error) {
      console.error('OpenAI Realtime API failed to initialize:', error);
      // Throw error instead of failing silently - user needs to know voice is unavailable
      this.emit('error', { 
        message: 'Voice interactions unavailable. Please check your internet connection and try again.',
        details: error
      });
    }
  }

  private detectBestAdapter(): AdapterType {
    return 'cloud'; // always use cloud (OpenAI) adapter
  }

  setAdapter(type: AdapterType): boolean {
    const adapter = this.adapters.get(type);
    if (!adapter || !adapter.isSupported()) {
      return false;
    }

    if (this.currentAdapter) {
      this.currentAdapter.destroy();
    }

    this.currentAdapter = adapter;
    this.setupAdapterEvents();
    this.emit('adapter_changed', { type, capabilities: adapter.capabilities });
    return true;
  }

  getCurrentAdapter(): AdapterType | null {
    if (!this.currentAdapter) return null;
    
    const entries = Array.from(this.adapters.entries());
    for (const [type, adapter] of entries) {
      if (adapter === this.currentAdapter) {
        return type;
      }
    }
    return null;
  }

  getAvailableAdapters(): AdapterType[] {
    const available: AdapterType[] = [];
    const entries = Array.from(this.adapters.entries());
    for (const [type, adapter] of entries) {
      if (adapter.isSupported()) {
        available.push(type);
      }
    }
    return available;
  }

  async startListening(): Promise<void> {
    if (!this.currentAdapter) {
      throw new Error('Voice interactions are currently unavailable. Please check your internet connection.');
    }
    await this.currentAdapter.startListening({ language: this.currentLanguage });
  }

  stopListening(): void {
    this.currentAdapter?.stopListening();
  }

  async speak(text: string): Promise<void> {
    if (!this.currentAdapter) {
      throw new Error('Voice interactions are currently unavailable. Please check your internet connection.');
    }
    await this.currentAdapter.speak(text, { language: this.currentLanguage });
  }

  stopSpeaking(): void {
    this.currentAdapter?.stopSpeaking();
  }

  setLanguage(language: string): void {
    this.currentLanguage = language;
    this.emit('language_changed', { language });
  }

  getLanguage(): string {
    return this.currentLanguage;
  }

  getCapabilities() {
    return this.currentAdapter?.capabilities || null;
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

  destroy(): void {
    this.currentAdapter?.destroy();
    this.eventCallbacks.clear();
  }

  private setupAdapterEvents(): void {
    if (!this.currentAdapter) return;

    this.currentAdapter.on('result', async (event: any) => {
      if (event.data.isFinal) {
        const result = await this.intentRouter.routeIntent(
          event.data.transcript,
          this.currentLanguage.split('-')[0]
        );
        this.emit('intent_result', result);
      }
      this.emit('transcript', event.data);
    });

    this.currentAdapter.on('error', (event: any) => {
      this.emit('error', event.data);
    });

    this.currentAdapter.on('start', () => this.emit('listening_start'));
    this.currentAdapter.on('end', () => this.emit('listening_end'));
    this.currentAdapter.on('speak_start', () => this.emit('speaking_start'));
    this.currentAdapter.on('speak_end', () => this.emit('speaking_end'));
  }

  private emit(type: string, data?: any): void {
    const callbacks = this.eventCallbacks.get(type);
    if (callbacks) {
      callbacks.forEach(callback => callback({ type, data }));
    }
  }
}
