
import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Settings, Globe } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Card, CardContent } from '../../components/ui/card';
import { useVoice } from '../hooks/useVoice';
import { AdapterType } from '../VoiceManager';

interface VoiceNavigationProps {
  className?: string;
  showSettings?: boolean;
}

export function VoiceNavigation({ className = '', showSettings = true }: VoiceNavigationProps) {
  const { 
    voiceManager, 
    isListening, 
    isSpeaking, 
    transcript, 
    currentAdapter,
    availableAdapters,
    error 
  } = useVoice();

  const [micLevel, setMicLevel] = useState(0);
  const [language, setLanguage] = useState('en-US');

  const handleMicClick = async () => {
    if (!voiceManager) return;

    try {
      if (isListening) {
        voiceManager.stopListening();
      } else {
        await voiceManager.startListening();
      }
    } catch (err) {
      console.error('Voice operation failed:', err);
    }
  };

  const handleAdapterChange = (adapterType: AdapterType) => {
    if (voiceManager) {
      voiceManager.setAdapter(adapterType);
    }
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    if (voiceManager) {
      voiceManager.setLanguage(newLanguage);
    }
  };

  // Simulate mic level animation when listening
  useEffect(() => {
    if (isListening) {
      const interval = setInterval(() => {
        setMicLevel(Math.random() * 100);
      }, 100);
      return () => clearInterval(interval);
    } else {
      setMicLevel(0);
    }
  }, [isListening]);

  if (!voiceManager || availableAdapters.length === 0) {
    return null;
  }

  return (
    <Card className={`voice-navigation ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-4">
          {/* Main voice control */}
          <div className="flex items-center gap-3">
            <Button
              onClick={handleMicClick}
              size="lg"
              variant={isListening ? "default" : "outline"}
              className={`relative ${isListening ? 'pulse' : ''}`}
              disabled={isSpeaking}
            >
              {isListening ? (
                <MicOff className="h-5 w-5" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
              
              {/* Mic level indicator */}
              {isListening && (
                <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                  <div 
                    className="h-1 bg-primary rounded transition-all duration-100"
                    style={{ width: `${micLevel}%`, maxWidth: '40px' }}
                  />
                </div>
              )}
            </Button>

            {/* Status indicators */}
            <div className="flex flex-col gap-1">
              {isSpeaking && (
                <Badge variant="secondary" className="text-xs">
                  <Volume2 className="h-3 w-3 mr-1" />
                  Speaking
                </Badge>
              )}
              {isListening && (
                <Badge variant="default" className="text-xs">
                  <Mic className="h-3 w-3 mr-1" />
                  Listening
                </Badge>
              )}
              {transcript && !isListening && !isSpeaking && (
                <Badge variant="outline" className="text-xs max-w-32 truncate">
                  "{transcript}"
                </Badge>
              )}
            </div>
          </div>

          {/* Settings */}
          {showSettings && (
            <div className="flex items-center gap-2">
              {/* Language selector */}
              <Select value={language} onValueChange={handleLanguageChange}>
                <SelectTrigger className="w-20">
                  <Globe className="h-4 w-4" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en-US">EN</SelectItem>
                  <SelectItem value="es-ES">ES</SelectItem>
                  <SelectItem value="fr-FR">FR</SelectItem>
                  <SelectItem value="th-TH">TH</SelectItem>
                </SelectContent>
              </Select>

              {/* Adapter selector */}
              {availableAdapters.length > 1 && (
                <Select value={currentAdapter || ''} onValueChange={handleAdapterChange}>
                  <SelectTrigger className="w-24">
                    <Settings className="h-4 w-4" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableAdapters.map(adapter => (
                      <SelectItem key={adapter} value={adapter}>
                        {adapter === 'local' ? 'Local' : 'Cloud'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          )}
        </div>

        {/* Error display */}
        {error && (
          <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
            {error.message}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
