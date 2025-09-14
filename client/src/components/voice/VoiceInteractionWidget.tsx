import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  RotateCcw,
  Sparkles,
  Heart,
  Star,
  Smile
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
  voice: string;
  speed: number;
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
  const [audioLevel, setAudioLevel] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [settings, setSettings] = useState<VoiceSettings>({
    voice: 'alloy',
    speed: 1.0,
    personality: 'friendly',
    muted: false
  });
  const [availableVoices, setAvailableVoices] = useState<any[]>([]);
  const [visualFeedback, setVisualFeedback] = useState<'idle' | 'listening' | 'processing' | 'speaking'>('idle');
  const [isExpanded, setIsExpanded] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number>();
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hasDetectedSpeechRef = useRef<boolean>(false);

  useEffect(() => {
    loadAvailableVoices();
    return () => {
      cleanup();
    };
  }, []);

  // Clear transcript when country/context changes (new activity)
  useEffect(() => {
    setTranscript("");
  }, [country, context]);

  useEffect(() => {
    if (isListening) {
      startAudioLevelMonitoring();
    } else {
      stopAudioLevelMonitoring();
    }
  }, [isListening]);

  const loadAvailableVoices = async () => {
    try {
      const response = await fetch(`/api/voice/voices?ageGroup=${ageGroup}&tier=${tier}`);
      const data = await response.json();
      setAvailableVoices(data.voices || []);
    } catch (error) {
      console.error('Failed to load voices:', error);
    }
  };

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      
      const audioChunks: Blob[] = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        await processAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsListening(true);
      setVisualFeedback('listening');
      
      // Auto-stop after maximum time (safety fallback)
      const maxTimeout = ageGroup === '2-4' ? 8000 : ageGroup === '5-7' ? 10000 : 12000; // Shorter max times
      setTimeout(() => {
        if (isListening && mediaRecorderRef.current) {
          stopListening();
        }
      }, maxTimeout);

      // Reset speech detection flag
      hasDetectedSpeechRef.current = false;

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
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
        setIsListening(false);
        setVisualFeedback('processing');
        
        // Clear silence timeout
        if (silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current);
          silenceTimeoutRef.current = null;
        }
      } catch (error) {
        console.error('Error stopping recording:', error);
        setIsListening(false);
      }
    } else {
      setIsListening(false);
    }
  };

  const processAudio = async (audioBlob: Blob) => {
    try {
      setVisualFeedback('processing');
      
      const formData = new FormData();
      formData.append('audio', audioBlob);
      formData.append('language', 'en-US');
      formData.append('ageGroup', ageGroup);
      
      // Add enhanced language context for foreign greetings
      if (expectedWords) {
        formData.append('expectedWords', JSON.stringify(expectedWords));
      }
      if (context) {
        formData.append('context', context);
      }
      if (country) {
        formData.append('country', country);
      }

      const response = await fetch('/api/voice/stt', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      
      if (result.transcript) {
        setTranscript(result.transcript);
        onTranscript?.(result.transcript);
        
        // Log voice interaction for analytics
        await logVoiceInteraction('stt', {
          transcript: result.transcript,
          confidence: result.confidence,
          ageGroup,
          childId
        });
        
        toast({
          title: getAgeAppropriateSuccessMessage(),
          description: `I heard: "${result.transcript}"`,
        });
        
        // Auto-stop listening after getting transcript
        setIsListening(false);
        setVisualFeedback('idle');
      } else {
        // Handle no transcript case
        setIsListening(false);
        setVisualFeedback('idle');
        toast({
          title: "Please try again",
          description: "I couldn't hear you clearly. Try speaking louder!",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Speech processing failed:', error);
      setIsListening(false);
      setVisualFeedback('idle');
      toast({
        title: "Speech Error",
        description: "Sorry, I couldn't understand that. Try again!",
        variant: "destructive"
      });
    }
  };

  const speakText = async (text: string) => {
    if (settings.muted) return;
    
    try {
      setIsSpeaking(true);
      setVisualFeedback('speaking');
      onSpeechStart?.();

      const response = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voice: settings.voice,
          rate: settings.speed,
          ageGroup,
          personality: settings.personality,
          style: 'conversation'
        })
      });

      if (response.ok) {
        const audioBuffer = await response.arrayBuffer();
        const audio = new Audio();
        audio.src = URL.createObjectURL(new Blob([audioBuffer], { type: 'audio/mpeg' }));
        
        audio.onended = () => {
          setIsSpeaking(false);
          setVisualFeedback('idle');
          onSpeechEnd?.();
        };
        
        await audio.play();
        
        // Log voice interaction for analytics
        await logVoiceInteraction('tts', {
          text,
          voice: settings.voice,
          ageGroup,
          personality: settings.personality,
          childId
        });
      }
    } catch (error) {
      console.error('Speech synthesis failed:', error);
      setIsSpeaking(false);
      setVisualFeedback('idle');
      onSpeechEnd?.();
    }
  };

  const startAudioLevelMonitoring = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      
      analyserRef.current.fftSize = 256;
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const updateAudioLevel = () => {
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / bufferLength;
          const normalizedLevel = average / 255;
          setAudioLevel(normalizedLevel);
          
          // Silence detection for auto-stop
          const speechThreshold = 0.01; // Even lower threshold for more sensitive speech detection
          const silenceDelay = ageGroup === '2-4' ? 1000 : ageGroup === '5-7' ? 800 : 600; // Faster auto-stop after speech ends
          
          if (normalizedLevel > speechThreshold) {
            // Speech detected
            hasDetectedSpeechRef.current = true;
            
            // Clear any existing silence timeout
            if (silenceTimeoutRef.current) {
              clearTimeout(silenceTimeoutRef.current);
              silenceTimeoutRef.current = null;
            }
          } else if (hasDetectedSpeechRef.current && isListening) {
            // Silence detected after speech
            if (!silenceTimeoutRef.current) {
              silenceTimeoutRef.current = setTimeout(() => {
                if (isListening) {
                  stopListening();
                }
              }, silenceDelay);
            }
          }
        }
        
        if (isListening) {
          animationRef.current = requestAnimationFrame(updateAudioLevel);
        }
      };
      
      updateAudioLevel();
    } catch (error) {
      console.error('Audio monitoring failed:', error);
    }
  };

  const stopAudioLevelMonitoring = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().then(() => {
        audioContextRef.current = null;
      }).catch(error => {
        console.warn('AudioContext close warning:', error);
        audioContextRef.current = null;
      });
    }
  };

  const cleanup = () => {
    stopAudioLevelMonitoring();
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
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

  const logVoiceInteraction = async (type: 'stt' | 'tts', data: any) => {
    if (tier === 'free') return; // Analytics only for premium tiers
    
    try {
      await fetch('/api/voice/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          data,
          timestamp: new Date().toISOString(),
          tier
        })
      });
    } catch (error) {
      console.error('Failed to log voice interaction:', error);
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
          
          {/* Audio Level Indicator */}
          {isListening && (
            <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 transition-all duration-100"
                style={{ width: `${audioLevel * 100}%` }}
              />
            </div>
          )}
          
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

          {/* Voice Settings (Premium Features) */}
          {(tier === 'free' || tier === 'premium' || tier === 'family') && (
            <div className="space-y-4 bg-white p-4 rounded-lg border">
              <h3 className="font-semibold text-sm text-gray-700">Voice Settings</h3>
              
              {/* Voice Selection */}
              <div>
                <label className="text-xs text-gray-600 mb-2 block">Voice Character</label>
                <Select 
                  value={settings.voice} 
                  onValueChange={(value) => setSettings(prev => ({ ...prev, voice: value }))}
                  data-testid="voice-select"
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableVoices.map((voice) => (
                      <SelectItem key={voice.id} value={voice.id}>
                        {voice.name} {voice.gender === 'female' ? '👩' : voice.gender === 'male' ? '👨' : '🤖'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Speaking Speed */}
              <div>
                <label className="text-xs text-gray-600 mb-2 block">Speaking Speed</label>
                <Slider
                  value={[settings.speed]}
                  onValueChange={([value]) => setSettings(prev => ({ ...prev, speed: value }))}
                  min={0.5}
                  max={1.5}
                  step={0.1}
                  className="w-full"
                  data-testid="voice-speed-slider"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Slow</span>
                  <span>Normal</span>
                  <span>Fast</span>
                </div>
              </div>

              {/* Personality Selection */}
              <div>
                <label className="text-xs text-gray-600 mb-2 block">Personality</label>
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

              {/* Global Citizen Exclusive Features */}
              {(tier === 'premium' || tier === 'family') && (
                <div className="border-t pt-4 mt-4">
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white mb-2">
                    <Star className="w-3 h-3 mr-1" />
                    Global Citizen Exclusive
                  </Badge>
                  <p className="text-xs text-gray-600">
                    Premium voice analytics, advanced personalities, and 15+ voice options available!
                  </p>
                </div>
              )}
            </div>
          )}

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

        {/* Audio Level Indicator for mobile */}
        {isListening && (
          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-500 transition-all duration-100"
              style={{ width: `${audioLevel * 100}%` }}
            />
          </div>
        )}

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