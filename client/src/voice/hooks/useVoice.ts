import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { VoiceManager, AdapterType } from '../VoiceManager';
import { IntentResult } from '../../../shared/types';

interface VoiceContextType {
  voiceManager: VoiceManager | null;
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  currentAdapter: AdapterType | null;
  availableAdapters: AdapterType[];
  error: Error | null;
  lastIntentResult: IntentResult | null;
}

const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

interface VoiceProviderProps {
  children: ReactNode;
}

export function VoiceProvider({ children }: VoiceProviderProps) {
  const [voiceManager, setVoiceManager] = useState<VoiceManager | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [currentAdapter, setCurrentAdapter] = useState<AdapterType | null>(null);
  const [availableAdapters, setAvailableAdapters] = useState<AdapterType[]>([]);
  const [error, setError] = useState<Error | null>(null);
  const [lastIntentResult, setLastIntentResult] = useState<IntentResult | null>(null);

  useEffect(() => {
    const manager = new VoiceManager();
    
    // Set up event listeners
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
      if (event.data.isFinal) {
        setTranscript(event.data.transcript);
      }
    });
    
    manager.on('adapter_changed', (event: any) => {
      setCurrentAdapter(event.data.type);
    });
    
    manager.on('error', (event: any) => {
      setError(event.data);
      setIsListening(false);
      setIsSpeaking(false);
    });

    manager.on('intent_result', (result: IntentResult) => {
      setLastIntentResult(result);
    });

    // Initialize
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

  return (
    <VoiceContext.Provider value={value}>
      {children}
    </VoiceContext.Provider>
  );
}

export function useVoice() {
  const context = useContext(VoiceContext);
  if (context === undefined) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
}