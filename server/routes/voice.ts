/**
 * Cloud Speech Adapter - Simple HTTP-based TTS
 * 
 * Uses OpenAI TTS API via HTTP endpoint for reliable voice generation.
 * No WebSocket complexity - instant playback without buffering issues.
 */

import { VoiceAdapter, VoiceCapabilities, VoiceEvent } from './VoiceAdapter';

export class CloudSpeechAdapter implements VoiceAdapter {
  name = 'OpenAI TTS';
  capabilities: VoiceCapabilities = {
    stt: true,
    tts: true,
    offline: false,
    languages: ['en-US', 'es-ES', 'fr-FR', 'de-DE', 'it-IT', 'pt-BR', 'nl-NL', 'pl-PL', 'ru-RU', 'ja-JP', 'zh-CN']
  };

  private eventCallbacks: Map<string, Function[]> = new Map();
  private currentAudio: HTMLAudioElement | null = null;
  private audioContext?: AudioContext;

  async initialize(): Promise<void> {
    // Simple initialization - just create audio context
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    console.log('HTTP-based TTS adapter initialized');
  }

  async speak(text: string, options?: any): Promise<void> {
    try {
      // Stop any currently playing audio
      this.stop();

      const voice = options?.voice || 'alloy';
      const language = options?.language || 'en-US';

      // Call the /tts HTTP endpoint
      const response = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text,
          voice,
          language
        })
      });

      if (!response.ok) {
        throw new Error(`TTS request failed: ${response.statusText}`);
      }

      // Get audio blob
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      // Create and play audio
      this.currentAudio = new Audio(audioUrl);

      this.currentAudio.onplay = () => {
        this.emit('start', { text });
      };

      this.currentAudio.onended = () => {
        this.emit('end', { text });
        URL.revokeObjectURL(audioUrl);
        this.currentAudio = null;
      };

      this.currentAudio.onerror = (error) => {
        this.emit('error', { error: 'Audio playback failed' });
        URL.revokeObjectURL(audioUrl);
        this.currentAudio = null;
      };

      await this.currentAudio.play();
    } catch (error) {
      console.error('TTS error:', error);
      this.emit('error', { error });
      throw error;
    }
  }

  stop(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
  }

  pause(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
    }
  }

  resume(): void {
    if (this.currentAudio) {
      this.currentAudio.play();
    }
  }

  setVoice(voice: string): void {
    // Voice is set per-speak call
  }

  setLanguage(language: string): void {
    // Language is set per-speak call
  }

  getVoices(): string[] {
    return ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'];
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
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any): void {
    const callbacks = this.eventCallbacks.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  async cleanup(): Promise<void> {
    this.stop();
    if (this.audioContext) {
      await this.audioContext.close();
    }
    this.eventCallbacks.clear();
  }
}