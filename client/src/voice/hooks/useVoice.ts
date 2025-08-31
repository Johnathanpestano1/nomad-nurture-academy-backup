import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

interface VoiceManager {
  destroy(): void;
  getAvailableAdapters(): string[];
  getCurrentAdapter(): string | null;
  on(event: string, callback: (data?: any) => void): void;
}

interface VoiceContextType {
  voiceManager: VoiceManager | null;
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  currentAdapter: string | null;
  availableAdapters: string[];
  error: Error | null;
  lastIntentResult: any;
}

const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

interface VoiceProviderProps {
  children: ReactNode;
}

class MockVoiceManager implements VoiceManager {
  private listeners: Record<string, ((data?: any) => void)[]> = {};

  destroy() {
    this.listeners = {};
  }

  getAvailableAdapters(): string[] {
    return ['web', 'mock'];
  }

  getCurrentAdapter(): string | null {
    return 'mock';
  }

  on(event: string, callback: (data?: any) => void) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }
}

export function VoiceProvider(props: VoiceProviderProps) {
  const [voiceManager, setVoiceManager] = useState<VoiceManager | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [currentAdapter, setCurrentAdapter] = useState<string | null>(null);
  const [availableAdapters, setAvailableAdapters] = useState<string[]>([]);
  const [error, setError] = useState<Error | null>(null);
  const [lastIntentResult, setLastIntentResult] = useState<any>(null);

  useEffect(() => {
    const manager = new MockVoiceManager();
    
    manager.on('listening_start', () => {
      setIsListening(true);
      setError(null);
    });
    
    manager.on('listening_end', () => {
      setIsListening(false);
    });
    
    manager.on('speaking_start', () => {
      setIsSpeaking(true);
    });
    
    manager.on('speaking_end', () => {
      setIsSpeaking(false);
    });
    
    manager.on('transcript', (event: any) => {
      if (event?.data?.isFinal) {
        setTranscript(event.data.transcript);
      }
    });
    
    manager.on('adapter_changed', (event: any) => {
      setCurrentAdapter(event?.data?.type || null);
    });
    
    manager.on('error', (event: any) => {
      setError(event?.data || new Error('Voice error'));
      setIsListening(false);
      setIsSpeaking(false);
    });

    manager.on('intent_result', (result: any) => {
      setLastIntentResult(result);
    });

    setTimeout(() => {
      setVoiceManager(manager);
      setAvailableAdapters(manager.getAvailableAdapters());
      setCurrentAdapter(manager.getCurrentAdapter());
    }, 100);

    return () => {
      manager.destroy();
    };
  }, []);

  const value: VoiceContextType = {
    voiceManager,
    isListening,
    isSpeaking,
    transcript,
    currentAdapter,
    availableAdapters,
    error,
    lastIntentResult
  };

  return VoiceContext.Provider({ value, children: props.children });
}

export function useVoice() {
  const context = useContext(VoiceContext);
  if (context === undefined) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
}