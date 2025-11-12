/**
 * Cloud Speech Adapter - OpenAI Realtime API Integration
 * 
 * Uses OpenAI Realtime API for natural, streaming voice interactions.
 * No browser fallback - OpenAI voice quality only.
 * 
 * Reference: blueprint:javascript_openai
 */

import { VoiceAdapter, VoiceCapabilities, VoiceEvent } from './VoiceAdapter';
import { RealtimeVoiceClient } from '../RealtimeVoiceClient';

export class CloudSpeechAdapter implements VoiceAdapter {
  name = 'OpenAI Realtime Voice';
  capabilities: VoiceCapabilities = {
    stt: true,
    tts: true,
    offline: false,
    languages: ['en-US', 'es-ES', 'fr-FR', 'de-DE', 'it-IT', 'pt-BR', 'nl-NL', 'pl-PL', 'ru-RU', 'ja-JP', 'zh-CN']
  };

  private realtimeClient: RealtimeVoiceClient | null = null;
  private eventCallbacks: Map<string, Function[]> = new Map();
  private isListening = false;
  private mediaRecorder?: MediaRecorder;
  private audioContext?: AudioContext;
  private apiKey: string = '';
  private ageGroup?: '2-4' | '5-7' | '8-12' | 'adult';
  private personality?: 'friendly' | 'encouraging' | 'playful' | 'calm' | 'energetic';
  private connectionPromise: Promise<void> | null = null;
  private isConnected = false;

  constructor() {
    // API key will be set during initialization
  }

  async initialize(config: any): Promise<void> {
    // Store voice preferences
    this.ageGroup = config.ageGroup;
    this.personality = config.personality;

    try {
      this.audioContext = new AudioContext();
    } catch (error) {
      console.warn('AudioContext not available:', error);
    }

    // Initialize Realtime client (no API key needed - backend proxy handles it)
    await this.initializeRealtimeClient();
  }

  private async initializeRealtimeClient(): Promise<void> {
    this.realtimeClient = new RealtimeVoiceClient({
      apiKey: '', // Proxy handles authentication
      ageGroup: this.ageGroup,
      personality: this.personality,
      language: 'en-US'
    });

    // Set up event handlers
    this.realtimeClient.on('connected', () => {
      console.log('Realtime API connected');
      this.isConnected = true;
    });

    this.realtimeClient.on('disconnected', () => {
      console.log('Realtime API disconnected');
      this.isConnected = false;
      this.connectionPromise = null; // Clear promise on disconnect to allow reconnection
    });

    this.realtimeClient.on('error', (error: any) => {
      this.emit('error', error);
    });

    this.realtimeClient.on('speech_started', () => {
      this.emit('start');
    });

    this.realtimeClient.on('speech_stopped', () => {
      this.emit('end');
    });

    this.realtimeClient.on('text_done', (text: string) => {
      this.emit('result', { transcript: text, isFinal: true });
    });

    this.realtimeClient.on('playback_started', () => {
      this.emit('speak_start');
    });

    this.realtimeClient.on('playback_ended', () => {
      this.emit('speak_end');
    });

    this.realtimeClient.on('connection_failed', (reason: string) => {
      this.emit('error', new Error(`Failed to connect to OpenAI Realtime API: ${reason}`));
      this.isConnected = false;
      this.connectionPromise = null; // Clear promise on failure to allow retry
    });

    // Connect to Realtime API
    await this.realtimeClient.connect();
  }

  private async ensureConnection(): Promise<void> {
    const maxRetries = 3;
    
    // If already connected, return immediately
    if (this.isConnected && this.realtimeClient?.isConnected()) {
      return;
    }

    // If connection is in progress, wait for it
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    // Start new connection attempt
    this.connectionPromise = (async () => {
      for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
          if (!this.realtimeClient) {
            console.log('Initializing OpenAI Realtime API connection...');
            await this.initializeRealtimeClient();
          } else if (!this.realtimeClient.isConnected()) {
            console.log(`Reconnecting to OpenAI Realtime API (attempt ${attempt + 1}/${maxRetries})...`);
            await this.realtimeClient.connect();
          }
          
          // Success - exit retry loop
          return;
        } catch (error) {
          const isLastAttempt = attempt === maxRetries - 1;
          
          if (isLastAttempt) {
            console.error('Failed to connect after maximum retries:', error);
            throw new Error('Unable to connect to voice service. Please check your connection and try again.');
          }
          
          // Exponential backoff: 1s, 2s, 4s
          const delayMs = Math.pow(2, attempt) * 1000;
          console.log(`Connection failed, retrying in ${delayMs}ms...`);
          await new Promise(resolve => setTimeout(resolve, delayMs));
        }
      }
    })();

    try {
      await this.connectionPromise;
    } finally {
      // Always clear the promise when done, regardless of success or failure
      this.connectionPromise = null;
    }
  }

  destroy(): void {
    this.stopListening();
    this.eventCallbacks.clear();
    
    if (this.realtimeClient) {
      this.realtimeClient.disconnect();
      this.realtimeClient = null;
    }
    
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = undefined;
    }
  }

  async startListening(options: { language?: string; continuous?: boolean } = {}): Promise<void> {
    if (this.isListening) return;

    // Ensure we're connected before starting
    await this.ensureConnection();

    if (!this.realtimeClient || !this.realtimeClient.isConnected()) {
      throw new Error('OpenAI Realtime API not connected. Please check your internet connection and API key.');
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1, // Mono audio
          sampleRate: 24000, // 24kHz for Realtime API
          echoCancellation: true,
          noiseSuppression: true
        }
      });

      // Create audio context for transcoding
      if (!this.audioContext) {
        this.audioContext = new AudioContext({ sampleRate: 24000 });
      }

      const source = this.audioContext.createMediaStreamSource(stream);
      const processor = this.audioContext.createScriptProcessor(4096, 1, 1);

      source.connect(processor);
      processor.connect(this.audioContext.destination);

      processor.onaudioprocess = (e) => {
        if (!this.realtimeClient) return;

        // Get audio data from the processor
        const inputData = e.inputBuffer.getChannelData(0);
        
        // Convert Float32 to Int16 (PCM16 format)
        const pcm16 = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }

        // Send PCM16 data to Realtime API
        this.realtimeClient.sendAudio(pcm16.buffer);
      };

      // Store for cleanup
      (this as any)._audioStream = stream;
      (this as any)._audioProcessor = processor;
      (this as any)._audioSource = source;

      this.isListening = true;
      this.emit('start');
    } catch (error) {
      this.emit('error', error);
      throw error;
    }
  }

  stopListening(): void {
    if (this.isListening) {
      // Stop audio processing
      const processor = (this as any)._audioProcessor;
      const source = (this as any)._audioSource;
      const stream = (this as any)._audioStream;

      if (processor) {
        processor.disconnect();
        (this as any)._audioProcessor = null;
      }

      if (source) {
        source.disconnect();
        (this as any)._audioSource = null;
      }

      if (stream) {
        stream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
        (this as any)._audioStream = null;
      }

      if (this.realtimeClient) {
        this.realtimeClient.commitAudio();
      }

      this.isListening = false;
      this.emit('end');
    }
  }

  async speak(text: string, options: { language?: string; rate?: number; pitch?: number; accent?: string } = {}): Promise<void> {
    console.log('[CloudSpeechAdapter] speak() called with text:', text.substring(0, 50) + '...');

    // Ensure we're connected before speaking
    await this.ensureConnection();

    if (!this.realtimeClient || !this.realtimeClient.isConnected()) {
      console.error('[CloudSpeechAdapter] Realtime client not connected');
      throw new Error('OpenAI Realtime API not connected. Please check your internet connection and API key.');
    }

    console.log('[CloudSpeechAdapter] Realtime client is connected, sending text...');

    try {
      // Send text for voice synthesis via Realtime API
      this.realtimeClient.sendText(text);
      console.log('[CloudSpeechAdapter] Text sent, waiting for playback...');

      // The audio will be streamed back automatically via the event handlers
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          console.error('[CloudSpeechAdapter] Playback timeout after 30 seconds');
          this.realtimeClient?.off('playback_ended', onPlaybackEnded);
          this.realtimeClient?.off('error', onError);
          reject(new Error('Voice playback timeout'));
        }, 30000);

        const onPlaybackEnded = () => {
          console.log('[CloudSpeechAdapter] Playback ended');
          clearTimeout(timeout);
          this.realtimeClient?.off('playback_ended', onPlaybackEnded);
          this.realtimeClient?.off('error', onError);
          resolve();
        };

        const onError = (error: any) => {
          console.error('[CloudSpeechAdapter] Playback error:', error);
          clearTimeout(timeout);
          this.realtimeClient?.off('playback_ended', onPlaybackEnded);
          this.realtimeClient?.off('error', onError);
          reject(error);
        };

        this.realtimeClient?.on('playback_ended', onPlaybackEnded);
        this.realtimeClient?.on('error', onError);
      });
    } catch (error) {
      console.error('[CloudSpeechAdapter] OpenAI Realtime voice error:', error);
      this.emit('error', error);
      throw error;
    }
  }

  stopSpeaking(): void {
    if (this.realtimeClient) {
      this.realtimeClient.cancelResponse();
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
    return !!navigator.mediaDevices && !!navigator.mediaDevices.getUserMedia;
  }

  getLanguages(): string[] {
    return this.capabilities.languages;
  }

  private emit(type: VoiceEvent['type'], data?: any): void {
    const callbacks = this.eventCallbacks.get(type);
    if (callbacks) {
      callbacks.forEach(callback => callback({ type, data }));
    }
  }
}
