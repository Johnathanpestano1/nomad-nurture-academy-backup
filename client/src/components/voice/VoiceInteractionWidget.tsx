import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { VoiceManager } from "@/voice/VoiceManager";
import { 
  Mic, 
  MicOff, 
  Volume2, 
  Sparkles,
  Heart,
} from "lucide-react";

interface VoiceInteractionWidgetProps {
  ageGroup: '2-4' | '5-7' | '8-12';
  onTranscript?: (text: string) => void;
  onSpeechStart?: () => void;
  onSpeechEnd?: () => void;
  tier?: 'free' | 'premium' | 'family';
  childId?: string;
  expectedWords?: string[];
  context?: string;
  country?: string;
  key?: string | number; // Add key prop to force re-render when activity changes
}

interface VoiceSettings {
  personality: 'friendly' | 'encouraging' | 'playful' | 'calm' | 'energetic';
  muted: boolean;
}

export default function VoiceInteractionWidget({ 
  ageGroup, 
  onTranscript, 
  onSpeechStart, 
  onSpeechEnd,
  tier = 'free',
  childId,
  expectedWords,
  context,
  country
}: VoiceInteractionWidgetProps) {
  const { toast } = useToast();
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [settings, setSettings] = useState<VoiceSettings>({
    personality: 'friendly',
    muted: false
  });
  const [visualFeedback, setVisualFeedback] = useState<'idle' | 'listening' | 'processing' | 'speaking'>('idle');
  const [isExpanded, setIsExpanded] = useState(false);
  
  const voiceManagerRef = useRef<VoiceManager | null>(null);

  useEffect(() => {
    // Initialize VoiceManager
    voiceManagerRef.current = new VoiceManager();
    
    // Set up event listeners
    voiceManagerRef.current.on('listening_start', () => {
      setIsListening(true);
      setVisualFeedback('listening');
    });
    
    voiceManagerRef.current.on('listening_end', () => {
      setIsListening(false);
      setVisualFeedback('idle');
    });
    
    voiceManagerRef.current.on('transcript', (event: any) => {
      const text = event.data.transcript || '';
      if (text && event.data.isFinal) {
        setTranscript(text);
        onTranscript?.(text);
        toast({
          title: getAgeAppropriateSuccessMessage(),
          description: `I heard: "${text}"`,
        });
      }
    });
    
    voiceManagerRef.current.on('speaking_start', () => {
      setIsSpeaking(true);
      setVisualFeedback('speaking');
      onSpeechStart?.();
    });
    
    voiceManagerRef.current.on('speaking_end', () => {
      setIsSpeaking(false);
      setVisualFeedback('idle');
      onSpeechEnd?.();
    });
    
    voiceManagerRef.current.on('error', (event: any) => {
      console.error('Voice error:', event.data);
      toast({
        title: "Voice Error",
        description: "Sorry, I couldn't process that. Please try again.",
        variant: "destructive"
      });
      setIsListening(false);
      setIsSpeaking(false);
      setVisualFeedback('idle');
    });
    
    return () => {
      voiceManagerRef.current?.destroy();
    };
  }, []);

  // Clear transcript when country/context changes (new activity)
  useEffect(() => {
    setTranscript("");
  }, [country, context]);

  const startListening = async () => {
    try {
      await voiceManagerRef.current?.startListening();
    } catch (error) {
      console.error('Failed to start listening:', error);
      toast({
        title: "Microphone Error",
        description: "Please check your microphone permissions",
        variant: "destructive"
      });
    }
  };

  const stopListening = () => {
    voiceManagerRef.current?.stopListening();
  };

  const speakText = async (text: string) => {
    if (settings.muted) return;
    
    try {
      await voiceManagerRef.current?.speak(text);
    } catch (error) {
      console.error('Speech synthesis failed:', error);
      toast({
        title: "Speech Error",
        description: "Sorry, I couldn't speak that. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getAgeAppropriateSuccessMessage = () => {
    const messages = {
      '2-4': ["Great job! 🌟", "Good talking! 🎉", "I heard you! 😊"],
      '5-7': ["Excellent! 🌟", "Perfect! 🎯", "Way to go! 🚀"],
      '8-12': ["Nice work! 👍", "Well done! ⭐", "Awesome! 🎊"]
    };
    const ageMessages = messages[ageGroup];
    return ageMessages[Math.floor(Math.random() * ageMessages.length)];
  };

  const getVisualFeedbackIcon = () => {
    switch (visualFeedback) {
      case 'listening':
        return <Mic className="w-8 h-8 text-blue-500 animate-pulse" />;
      case 'processing':
        return <Sparkles className="w-8 h-8 text-yellow-500 animate-spin" />;
      case 'speaking':
        return <Volume2 className="w-8 h-8 text-green-500 animate-bounce" />;
      default:
        return <Heart className="w-8 h-8 text-gray-400" />;
    }
  };


  return (
    <>
      {/* Mobile: Compact floating button */}
      <div className="md:hidden">
        {!isExpanded ? (
          <Button
            onClick={() => setIsExpanded(true)}
            className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 shadow-lg flex items-center justify-center"
            data-testid="voice-expand-button"
          >
            {visualFeedback === 'listening' ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </Button>
        ) : (
          <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200 w-80 max-w-[calc(100vw-2rem)]">
            <CardContent className="p-4">
              {/* Close button for mobile */}
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-sm">Voice Assistant</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(false)}
                  className="h-8 w-8 p-0"
                  data-testid="voice-collapse-button"
                >
                  ×
                </Button>
              </div>
              {renderMobileContent()}
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Desktop: Full widget */}
      <div className="hidden md:block">
        <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200">
          <CardContent className="p-6">
        {/* Visual Feedback Area */}
        <div className="flex flex-col items-center mb-6">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-4 transition-all duration-300 ${
            visualFeedback === 'listening' ? 'bg-blue-100 scale-110' :
            visualFeedback === 'processing' ? 'bg-yellow-100 scale-105' :
            visualFeedback === 'speaking' ? 'bg-green-100 scale-110' :
            'bg-gray-100'
          }`}>
            {getVisualFeedbackIcon()}
          </div>
          
          {/* Status Text */}
          <p className="text-sm font-medium text-gray-600 mt-2" data-testid="voice-status">
            {visualFeedback === 'listening' && `🎤 Listening...`}
            {visualFeedback === 'processing' && `🤔 Thinking...`}
            {visualFeedback === 'speaking' && `🗣️ Speaking...`}
            {visualFeedback === 'idle' && `👋 Ready to chat!`}
          </p>
        </div>

        {/* Voice Controls */}
        <div className="flex flex-col space-y-4">
          {/* Main Controls */}
          <div className="flex justify-center">
            <Button
              onClick={isListening ? stopListening : startListening}
              disabled={isSpeaking}
              className={`w-16 h-16 rounded-full ${
                isListening 
                  ? 'bg-red-500 hover:bg-red-600' 
                  : 'bg-blue-500 hover:bg-blue-600'
              }`}
              data-testid="voice-record-button"
            >
              {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </Button>
          </div>

          {/* Personality Selection (Simplified) */}
          <div className="space-y-3 bg-white p-4 rounded-lg border">
            <h3 className="font-semibold text-sm text-gray-700">Voice Personality</h3>
            <div className="flex flex-wrap gap-2">
              {['friendly', 'encouraging', 'playful', 'calm', 'energetic'].map((personality) => (
                <Badge
                  key={personality}
                  variant={settings.personality === personality ? "default" : "outline"}
                  className="cursor-pointer text-xs"
                  onClick={() => setSettings(prev => ({ ...prev, personality: personality as any }))}
                  data-testid={`personality-${personality}`}
                >
                  {personality} {personality === 'friendly' ? '😊' : personality === 'encouraging' ? '💪' : 
                                personality === 'playful' ? '🎮' : personality === 'calm' ? '😌' : '⚡'}
                </Badge>
              ))}
            </div>
          </div>

          {/* Recent Transcript */}
          {transcript && (
            <div className="bg-white p-3 rounded-lg border">
              <p className="text-xs text-gray-600 mb-1">You said:</p>
              <p className="text-sm font-medium" data-testid="voice-transcript">"{transcript}"</p>
            </div>
          )}
          </div>
        </CardContent>
      </Card>
      </div>
    </>
  );

  function renderMobileContent() {
    return (
      <div className="space-y-3">
        {/* Compact Visual Feedback */}
        <div className="flex items-center justify-center">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
            visualFeedback === 'listening' ? 'bg-blue-100' :
            visualFeedback === 'processing' ? 'bg-yellow-100' :
            visualFeedback === 'speaking' ? 'bg-green-100' :
            'bg-gray-100'
          }`}>
            {getVisualFeedbackIcon()}
          </div>
        </div>
        
        {/* Status Text */}
        <p className="text-xs font-medium text-gray-600 text-center" data-testid="voice-status-mobile">
          {visualFeedback === 'listening' && `🎤 Listening...`}
          {visualFeedback === 'processing' && `🤔 Thinking...`}
          {visualFeedback === 'speaking' && `🗣️ Speaking...`}
          {visualFeedback === 'idle' && `👋 Ready to chat!`}
        </p>


        {/* Main Control Button */}
        <div className="flex justify-center">
          <Button
            onClick={isListening ? stopListening : startListening}
            disabled={isSpeaking}
            className={`w-12 h-12 rounded-full ${
              isListening 
                ? 'bg-red-500 hover:bg-red-600' 
                : 'bg-blue-500 hover:bg-blue-600'
            }`}
            data-testid="voice-record-button-mobile"
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </Button>
        </div>

        {/* Recent Transcript - Mobile */}
        {transcript && (
          <div className="bg-white p-2 rounded-lg border">
            <p className="text-xs text-gray-600 mb-1">You said:</p>
            <p className="text-xs font-medium" data-testid="voice-transcript-mobile">"{transcript}"</p>
          </div>
        )}
      </div>
    );
  }
}