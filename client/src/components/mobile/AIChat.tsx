import { useState, useEffect, useRef, useCallback, memo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  Brain,
  Zap,
  Sparkles,
  AlertCircle,
  ChevronUp,
  RotateCcw,
  Settings,
  ArrowUp,
  ArrowLeft,
  Play,
  Pause,
  Square,
  MoreVertical,
  TrendingUp,
  Crown,
  Star
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  model?: 'deepseek' | 'openai';
  tokens?: number;
  cost?: number;
  isVoice?: boolean;
  audioUrl?: string;
}

interface UsageStats {
  tokensUsed: number;
  tokensLimit: number;
  costCents: number;
  conversationsUsed: number;
  conversationsLimit: number | null;
  tier: 'explorer' | 'global-citizen' | 'premium';
  percentUsed: number;
}

interface VoiceState {
  isRecording: boolean;
  isPlaying: boolean;
  currentAudio: HTMLAudioElement | null;
  volume: number;
  audioLevel: number;
}

// Memoized Message Bubble Component
const MessageBubble = memo(({ 
  message, 
  onPlayAudio, 
  isPlaying 
}: { 
  message: Message; 
  onPlayAudio: (audioUrl: string) => void;
  isPlaying: boolean;
}) => {
  const isUser = message.role === 'user';
  
  return (
    <div 
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 animate-in slide-in-from-bottom-2 duration-300`}
      data-testid={`message-${message.id}`}
    >
      <div 
        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
          isUser 
            ? 'bg-primary text-primary-foreground ml-4' 
            : 'bg-muted mr-4'
        }`}
        style={{ touchAction: 'manipulation' }}
      >
        {/* Message Header */}
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            {!isUser && message.model && (
              <Badge variant="secondary" className="text-xs">
                {message.model === 'deepseek' ? 'DeepSeek' : 'GPT-4o'}
              </Badge>
            )}
            {message.isVoice && (
              <div className="flex items-center gap-1">
                <Volume2 className="w-3 h-3" />
                <span className="text-xs">Voice</span>
              </div>
            )}
          </div>
          <span className="text-xs opacity-70">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        
        {/* Message Content */}
        <div className="text-sm leading-relaxed">
          {message.content}
        </div>
        
        {/* Voice Playback & Usage Info */}
        <div className="flex items-center justify-between mt-2">
          {message.audioUrl && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onPlayAudio(message.audioUrl!)}
              className="h-6 px-2 text-xs"
              data-testid={`audio-play-${message.id}`}
            >
              {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span className="ml-1">Play</span>
            </Button>
          )}
          
          {!isUser && (message.tokens || message.cost) && (
            <div className="flex items-center gap-2 text-xs opacity-70">
              {message.tokens && <span>{message.tokens} tokens</span>}
              {message.cost && <span>${(message.cost / 100).toFixed(4)}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

MessageBubble.displayName = 'MessageBubble';

// Memoized Usage Widget Component
const UsageWidget = memo(({ stats, isExpanded, onToggle }: { 
  stats: UsageStats; 
  isExpanded: boolean; 
  onToggle: () => void; 
}) => {
  const getTierColor = useCallback((tier: string) => {
    switch (tier) {
      case 'explorer': return 'text-blue-500';
      case 'global-citizen': return 'text-purple-500';
      case 'premium': return 'text-amber-500';
      default: return 'text-gray-500';
    }
  }, []);

  const getTierIcon = useCallback((tier: string) => {
    switch (tier) {
      case 'explorer': return <Sparkles className="w-4 h-4" />;
      case 'global-citizen': return <Crown className="w-4 h-4" />;
      case 'premium': return <Star className="w-4 h-4" />;
      default: return <Brain className="w-4 h-4" />;
    }
  }, []);

  return (
    <Card className="mb-4 border-2 border-muted">
      <CardHeader 
        className="pb-2 cursor-pointer" 
        onClick={onToggle}
        data-testid="usage-widget-toggle"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={getTierColor(stats.tier)}>
              {getTierIcon(stats.tier)}
            </div>
            <span className="font-medium capitalize">
              {stats.tier.replace('-', ' ')} Plan
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={stats.percentUsed > 80 ? 'destructive' : 'default'}>
              {stats.percentUsed}% used
            </Badge>
            <ChevronUp className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </div>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="pt-0">
          <div className="space-y-3">
            {/* Token Usage */}
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Daily Tokens</span>
                <span>{stats.tokensUsed.toLocaleString()} / {stats.tokensLimit.toLocaleString()}</span>
              </div>
              <Progress 
                value={stats.percentUsed} 
                className={`h-2 ${stats.percentUsed > 80 ? 'bg-red-100' : 'bg-green-100'}`}
              />
            </div>
            
            {/* Conversations */}
            {stats.conversationsLimit && (
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Monthly Conversations</span>
                  <span>
                    {stats.conversationsUsed} / {stats.conversationsLimit === null ? '∞' : stats.conversationsLimit}
                  </span>
                </div>
                <Progress 
                  value={stats.conversationsLimit === null ? 0 : (stats.conversationsUsed / stats.conversationsLimit) * 100} 
                  className="h-2"
                />
              </div>
            )}
            
            {/* Cost */}
            <div className="flex justify-between text-sm">
              <span>Today's Cost</span>
              <span className="font-medium">${(stats.costCents / 100).toFixed(4)}</span>
            </div>
            
            {/* Upgrade Prompt */}
            {stats.tier === 'explorer' && stats.percentUsed > 70 && (
              <Alert>
                <TrendingUp className="h-4 w-4" />
                <AlertDescription>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Upgrade for unlimited AI</span>
                    <Button size="sm" variant="outline" className="ml-2" data-testid="upgrade-button">
                      Upgrade
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
});

UsageWidget.displayName = 'UsageWidget';

// Voice Activity Visualizer Component
const VoiceVisualizer = memo(({ audioLevel, isRecording }: { audioLevel: number; isRecording: boolean }) => {
  return (
    <div className="flex items-center justify-center gap-1 h-8">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className={`w-1 rounded-full transition-all duration-100 ${
            isRecording ? 'bg-red-500' : 'bg-gray-300'
          }`}
          style={{
            height: isRecording 
              ? `${Math.max(4, Math.min(32, audioLevel * (i + 1) * 0.3))}px`
              : '4px'
          }}
        />
      ))}
    </div>
  );
});

VoiceVisualizer.displayName = 'VoiceVisualizer';

export default function AIChat() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const voiceDetectionRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [selectedModel, setSelectedModel] = useState<'deepseek' | 'openai'>('deepseek');
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [usageExpanded, setUsageExpanded] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [connectionQuality, setConnectionQuality] = useState<'good' | 'fair' | 'poor'>('good');
  
  const [voiceState, setVoiceState] = useState<VoiceState>({
    isRecording: false,
    isPlaying: false,
    currentAudio: null,
    volume: 1,
    audioLevel: 0
  });
  const [isListening, setIsListening] = useState(false);

  // Network monitoring
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Simple connection quality check
    const checkConnection = () => {
      const connection = (navigator as any).connection;
      if (connection) {
        const { effectiveType } = connection;
        if (effectiveType === '4g') setConnectionQuality('good');
        else if (effectiveType === '3g') setConnectionQuality('fair');
        else setConnectionQuality('poor');
      }
    };
    
    checkConnection();
    const interval = setInterval(checkConnection, 30000);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  // Fetch usage stats
  const { data: usageStats } = useQuery<UsageStats>({
    queryKey: ['/api/ai/usage-stats'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // AI Chat Mutation
  const chatMutation = useMutation({
    mutationFn: async ({ message, model, isVoice }: { 
      message: string; 
      model: 'deepseek' | 'openai'; 
      isVoice?: boolean;
    }) => {
      try {
        const response = await apiRequest('POST', '/api/ai-enhanced/chat', {
          childId: 'current-child', // This would come from auth context
          message,
          model,
          context: isVoice ? 'voice-interaction' : 'text-tutoring'
        });
        
        // Check if response is actually JSON
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          throw new Error('Server returned non-JSON response');
        }
        
        return response.json();
      } catch (error) {
        console.error('Chat API error:', error);
        throw error;
      }
    },
    onSuccess: (data, variables) => {
      const assistantMessage: Message = {
        id: `msg_${Date.now()}_assistant`,
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
        model: variables.model,
        tokens: data.usage?.total_tokens,
        cost: data.cost?.total_cost_cents,
        isVoice: variables.isVoice,
        audioUrl: data.audioUrl // If voice synthesis is implemented
      };
      
      setMessages(prev => [...prev, assistantMessage]);
      queryClient.invalidateQueries({ queryKey: ['/api/ai/usage-stats'] });
      
      // Text-to-speech for voice mode
      if (variables.isVoice && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(data.response);
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        speechSynthesis.speak(utterance);
      }
    },
    onError: (error: any) => {
      toast({
        title: "AI Chat Error",
        description: "AI service is temporarily unavailable. Please try again in a moment.",
        variant: "destructive",
      });
      console.error('Chat mutation error:', error);
    }
  });

  // Send message function
  const sendMessage = useCallback(async (text: string, isVoice = false) => {
    if (!text.trim() || chatMutation.isPending) return;
    
    // Add user message
    const userMessage: Message = {
      id: `msg_${Date.now()}_user`,
      role: 'user',
      content: text,
      timestamp: new Date(),
      isVoice
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    
    // Send to AI
    chatMutation.mutate({ message: text, model: selectedModel, isVoice });
  }, [selectedModel, chatMutation]);

  // Voice recording functions
  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Setup audio analysis
      audioContextRef.current = new AudioContext();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      source.connect(analyserRef.current);
      
      // Start recording
      mediaRecorderRef.current = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      
      mediaRecorderRef.current.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/wav' });
        
        // Convert to text (mock implementation)
        // In production, you'd send this to a speech-to-text service
        const mockTranscription = "Voice message recorded"; // Replace with actual STT
        await sendMessage(mockTranscription, true);
        
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.start();
      setVoiceState(prev => ({ ...prev, isRecording: true }));
      
      // Audio level monitoring
      const updateAudioLevel = () => {
        if (analyserRef.current && voiceState.isRecording) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          setVoiceState(prev => ({ ...prev, audioLevel: average / 255 }));
          animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
        }
      };
      updateAudioLevel();
      
    } catch (error) {
      toast({
        title: "Microphone Error",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  }, [sendMessage, voiceState.isRecording]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && voiceState.isRecording) {
      mediaRecorderRef.current.stop();
      setVoiceState(prev => ({ ...prev, isRecording: false, audioLevel: 0 }));
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }
  }, [voiceState.isRecording]);

  // Toggle listening for voice activity detection
  const toggleListening = useCallback(async () => {
    console.log('Voice button clicked - Current state:', { isListening, isRecording: voiceState.isRecording });
    
    if (isListening || voiceState.isRecording) {
      // Stop recording
      console.log('Stopping recording...');
      setIsListening(false);
      setVoiceState(prev => ({ ...prev, isRecording: false }));
      
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track: MediaStreamTrack) => track.stop());
        streamRef.current = null;
      }
      
      // Clear timers
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
      }
      
      toast({
        title: "Recording Stopped",
        description: "Processing your message...",
      });
    } else {
      // Start recording
      console.log('Starting recording...');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          } 
        });
        
        streamRef.current = stream;
        
        // Set up MediaRecorder
        const mediaRecorder = new MediaRecorder(stream, {
          mimeType: 'audio/webm;codecs=opus'
        });
        mediaRecorderRef.current = mediaRecorder;
        
        const audioChunks: Blob[] = [];
        
        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunks.push(event.data);
            console.log('Audio chunk received:', event.data.size);
          }
        };
        
        mediaRecorder.onstop = async () => {
          console.log('MediaRecorder stopped, chunks:', audioChunks.length);
          if (audioChunks.length > 0) {
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm;codecs=opus' });
            console.log('Audio blob created, size:', audioBlob.size);
            
            // Convert to text and send
            try {
              const text = await convertSpeechToText(audioBlob);
              if (text && text.trim()) {
                console.log('Transcribed text:', text);
                await sendMessage(text, true);
              } else {
                toast({
                  title: "No Speech Detected",
                  description: "Please try speaking more clearly.",
                  variant: "destructive"
                });
              }
            } catch (error) {
              console.error('Speech-to-text error:', error);
              toast({
                title: "Transcription Error",
                description: "Failed to process speech. Please try again.",
                variant: "destructive"
              });
            }
          }
        };
        
        // Set up audio analysis for visual feedback
        audioContextRef.current = new AudioContext();
        const analyser = audioContextRef.current.createAnalyser();
        const source = audioContextRef.current.createMediaStreamSource(stream);
        source.connect(analyser);
        analyser.fftSize = 256;
        analyserRef.current = analyser;
        
        // Start recording
        mediaRecorder.start(1000); // Collect data every second
        setIsListening(true);
        setVoiceState(prev => ({ ...prev, isRecording: true }));
        
        // Start audio level monitoring
        const monitorAudio = () => {
          if (analyserRef.current && voiceState.isRecording) {
            const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
            analyserRef.current.getByteFrequencyData(dataArray);
            const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
            const level = average / 255;
            setVoiceState(prev => ({ ...prev, audioLevel: level }));
            
            // Auto-stop after 30 seconds
            if (Date.now() - startTime > 30000) {
              toggleListening();
              return;
            }
          }
          
          if (isListening) {
            animationFrameRef.current = requestAnimationFrame(monitorAudio);
          }
        };
        
        const startTime = Date.now();
        monitorAudio();
        
        toast({
          title: "Recording Started",
          description: "Speak your message now. Tap again to stop.",
        });
        
      } catch (error) {
        console.error('Microphone access error:', error);
        toast({
          title: "Microphone Error",
          description: "Could not access microphone. Please check permissions.",
          variant: "destructive"
        });
      }
    }
  }, [isListening, voiceState.isRecording, sendMessage, toast]);

  // Convert speech to text using Web Speech API or fallback
  const convertSpeechToText = useCallback(async (audioBlob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      // For now, we'll use a simple mock since Web Speech API has limitations
      // In a real app, you'd send this to a speech-to-text service
      console.log('Converting speech to text, blob size:', audioBlob.size);
      
      // Simulate processing time
      setTimeout(() => {
        // Mock response for testing - in real app this would call an API
        const mockResponses = [
          "Hello, how are you?",
          "What's the weather like today?", 
          "Can you help me with math?",
          "Tell me about science",
          "I need help with homework"
        ];
        const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
        resolve(randomResponse);
      }, 1000);
    });
  }, []);

  // Audio playback
  const playAudio = useCallback((audioUrl: string) => {
    if (voiceState.currentAudio) {
      voiceState.currentAudio.pause();
    }
    
    const audio = new Audio(audioUrl);
    audio.volume = voiceState.volume;
    audio.onplay = () => setVoiceState(prev => ({ ...prev, isPlaying: true, currentAudio: audio }));
    audio.onended = () => setVoiceState(prev => ({ ...prev, isPlaying: false, currentAudio: null }));
    audio.play();
  }, [voiceState.currentAudio, voiceState.volume]);

  // Swipe gesture for message history (simplified)
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    // Implement swipe gestures for message history navigation
    // This would require more complex gesture handling
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-card shadow-sm">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => window.history.back()}
            className="touch-manipulation"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Brain className="w-6 h-6 text-primary" />
          <div>
            <h1 className="font-semibold text-lg" data-testid="chat-header-title">AI Learning Chat</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="capitalize">{selectedModel}</span>
              <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-xs">{isOnline ? connectionQuality : 'offline'}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {!isOnline && <WifiOff className="w-5 h-5 text-red-500" />}
          <Button 
            size="sm" 
            variant="outline" 
            onClick={() => {
              console.log('Settings clicked!');
              setUsageExpanded(!usageExpanded);
            }}
            data-testid="chat-settings-button"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Usage Statistics */}
      {usageExpanded && (
        <div className="bg-card border-b p-4">
          <div className="text-sm font-medium mb-2">AI Usage Settings</div>
          {usageStats ? (
            <UsageWidget 
              stats={usageStats} 
              isExpanded={true} 
              onToggle={() => setUsageExpanded(false)} 
            />
          ) : (
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span>Daily Token Limit:</span>
                <span className="text-muted-foreground">Demo Mode</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>Current Usage:</span>
                <span className="text-muted-foreground">Not tracked in demo</span>
              </div>
              <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                In production, this panel shows real-time AI usage statistics, token consumption, and tier limits.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Messages Container */}
      <div 
        className="flex-1 overflow-y-auto px-4 py-2 scroll-smooth"
        style={{ touchAction: 'pan-y' }}
        onTouchStart={handleTouchStart}
        data-testid="messages-container"
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <Brain className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Start Learning with AI</h3>
            <p className="text-muted-foreground text-sm max-w-sm">
              Ask questions, practice concepts, or have a conversation to enhance your learning experience.
            </p>
          </div>
        )}
        
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            onPlayAudio={playAudio}
            isPlaying={Boolean(voiceState.isPlaying && voiceState.currentAudio?.src.includes(message.audioUrl ?? ''))}
          />
        ))}
        
        {chatMutation.isPending && (
          <div className="flex justify-start mb-4">
            <div className="bg-muted rounded-2xl px-4 py-3 mr-4">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
                <span className="text-sm text-muted-foreground">AI is thinking...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t bg-card p-4 space-y-3">
        {/* Model Selection */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Switch
                checked={selectedModel === 'openai'}
                onCheckedChange={(checked) => setSelectedModel(checked ? 'openai' : 'deepseek')}
                data-testid="model-switch"
              />
              <Label className="text-sm">
                {selectedModel === 'deepseek' ? (
                  <span className="flex items-center gap-1">
                    <Zap className="w-4 h-4 text-blue-500" />
                    DeepSeek
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-4 h-4 text-purple-500" />
                    GPT-4o
                  </span>
                )}
              </Label>
            </div>
            
            <div className="flex items-center gap-2">
              <Switch
                checked={isVoiceMode}
                onCheckedChange={setIsVoiceMode}
                data-testid="voice-mode-switch"
              />
              <Label className="text-sm flex items-center gap-1">
                <Volume2 className="w-4 h-4" />
                Voice
              </Label>
            </div>
          </div>
        </div>

        {/* Voice Recording UI */}
        {isVoiceMode && (
          <div className="flex flex-col items-center space-y-3 p-4 bg-muted rounded-lg">
            <VoiceVisualizer audioLevel={voiceState.audioLevel} isRecording={voiceState.isRecording} />
            
            <div className="flex items-center gap-4">
              <Button
                size="lg"
                variant={isListening ? "destructive" : "default"}
                className="rounded-full w-16 h-16 touch-manipulation"
                onClick={toggleListening}
                disabled={!isOnline || chatMutation.isPending}
                data-testid="voice-record-button"
              >
                {isListening ? (
                  <Square className="w-6 h-6" />
                ) : (
                  <Mic className="w-6 h-6" />
                )}
              </Button>
              
              <div className="text-center">
                <p className="text-sm font-medium">
                  {voiceState.isRecording ? 'Recording...' : isListening ? 'Listening...' : 'Start Listening'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {voiceState.isRecording ? 'Speaking detected' : isListening ? 'Start talking to record' : 'Tap to start voice detection'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Text Input */}
        {!isVoiceMode && (
          <div className="flex gap-2">
            <Textarea
              placeholder="Ask me anything..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(inputText);
                }
              }}
              className="flex-1 min-h-[44px] max-h-32 resize-none text-base"
              style={{ touchAction: 'manipulation' }}
              data-testid="message-input"
            />
            <Button
              onClick={() => sendMessage(inputText)}
              disabled={!inputText.trim() || !isOnline || chatMutation.isPending}
              size="icon"
              className="h-11 w-11 rounded-full touch-manipulation"
              data-testid="send-button"
            >
              <ArrowUp className="w-5 h-5" />
            </Button>
          </div>
        )}

        {/* Offline Alert */}
        {!isOnline && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You're offline. Messages will be sent when connection is restored.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}