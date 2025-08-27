import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { 
  MessageSquare, 
  History, 
  Settings, 
  WifiOff, 
  Shield,
  BookOpen,
  TrendingUp,
  Sparkles,
  Volume2,
  Play,
  Pause
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AICompanionChat,
  ModelIndicator,
  UsageMeter,
  VoiceControls,
  ConversationHistory,
  AIPersonalitySelector
} from '@/components/chat';
import {
  ChatMessage,
  AIPersonality,
  UsageStatus,
  EducationalContext,
  VoiceState,
  ConversationSession,
  ChatSettings
} from '@/types/chat';

interface AICompanionPageProps {
  childId: string;
  childName?: string;
}

// Mock data for demo - in production this would come from APIs
const mockUsageStatus: UsageStatus = {
  currentUsage: 145,
  limit: 200,
  tier: 'explorer',
  percentUsed: 72.5,
  isApproachingLimit: true,
  isAtLimit: false,
  remainingConversations: 55
};

const mockEducationalContext: EducationalContext = {
  currentSubject: 'Mathematics',
  currentLesson: 'Introduction to Fractions',
  skillLevel: 'Grade 3',
  learningObjectives: [
    'Understand what fractions represent',
    'Identify numerator and denominator',
    'Compare simple fractions'
  ],
  suggestedTopics: [
    'Pizza slice fractions',
    'Fraction games',
    'Real world examples'
  ]
};

const mockConversationHistory: ConversationSession[] = [
  {
    id: '1',
    date: new Date(),
    messages: [
      {
        id: '1',
        type: 'user',
        content: 'Can you help me understand fractions?',
        timestamp: new Date(Date.now() - 1000 * 60 * 10)
      },
      {
        id: '2',
        type: 'ai',
        content: 'Of course! Fractions are like pieces of a whole. Imagine a pizza cut into equal slices...',
        timestamp: new Date(Date.now() - 1000 * 60 * 9),
        model: 'deepseek',
        educationalContext: {
          subject: 'Mathematics',
          lesson: 'Introduction to Fractions'
        }
      }
    ],
    educationalContext: mockEducationalContext,
    totalTokens: 250,
    duration: 15,
    topics: ['Fractions', 'Mathematics', 'Pizza analogy']
  }
];

export const AICompanionPage: React.FC<AICompanionPageProps> = ({
  childId,
  childName = 'Student'
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPersonality, setSelectedPersonality] = useState<AIPersonality | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [parentalControlsActive, setParentalControlsActive] = useState(false);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSendMessage = useCallback(async (messageText: string, model: 'deepseek' | 'openai' = 'deepseek') => {
    if (isOffline) {
      // Handle offline mode - queue message or show offline message
      const offlineMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'system',
        content: '📴 You\'re offline. Message will be sent when connection is restored.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, offlineMessage]);
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: messageText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    setIsLoading(true);

    try {
      // Simulate API call - replace with actual API integration
      await new Promise(resolve => setTimeout(resolve, 2000));

      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: `I understand you're asking about "${messageText}". Let me help you with that! This is a simulated response using the ${model.toUpperCase()} model.`,
        timestamp: new Date(),
        model: model,
        educationalContext: mockEducationalContext,
        metadata: {
          tokens: Math.floor(Math.random() * 100) + 50,
          cost: Math.floor(Math.random() * 5) + 1,
          responseTime: Math.floor(Math.random() * 2000) + 500
        }
      };

      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Failed to send message:', error);
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 2).toString(),
        type: 'system',
        content: '❌ Sorry, something went wrong. Please try again.',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
      setIsLoading(false);
    }
  }, [isOffline]);

  const handleVoiceMessage = useCallback(async (audioBlob: Blob) => {
    // Simulate voice processing
    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Simulate transcription result
      const transcribedText = "This is what I heard from your voice message";
      await handleSendMessage(transcribedText);
    } catch (error) {
      console.error('Voice processing failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [handleSendMessage]);

  const handlePersonalityChange = useCallback((personality: AIPersonality | null) => {
    setSelectedPersonality(personality);
    
    if (personality) {
      const personalityMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'system',
        content: `🎭 AI personality changed to ${personality.name}. ${personality.description}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, personalityMessage]);
    }
  }, []);

  const handleUpgrade = useCallback(() => {
    // Navigate to pricing page or show upgrade modal
    console.log('Navigate to upgrade page');
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                >
                  🤖
                </motion.div>
                AI Learning Companion
              </h1>
              <p className="text-gray-600">
                Hi {childName}! Ready to explore and learn together?
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Online/Offline Status */}
              {isOffline && (
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                  <WifiOff className="w-3 h-3 mr-1" />
                  Offline Mode
                </Badge>
              )}

              {/* Parental Controls */}
              {parentalControlsActive && (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  <Shield className="w-3 h-3 mr-1" />
                  Safe Mode
                </Badge>
              )}

              {/* Current Educational Context */}
              {mockEducationalContext.currentSubject && (
                <Badge className="bg-blue-500 text-white">
                  <BookOpen className="w-3 h-3 mr-1" />
                  {mockEducationalContext.currentSubject}
                </Badge>
              )}
            </div>
          </div>

          {/* Usage Meter - Compact */}
          <UsageMeter
            usageStatus={mockUsageStatus}
            onUpgrade={handleUpgrade}
            compact={true}
            className="mb-4"
          />
        </div>

        {/* Main Content */}
        <Tabs defaultValue="chat" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:grid-cols-none lg:gap-2">
            <TabsTrigger value="chat" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Chat
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              History
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Chat Tab */}
          <TabsContent value="chat" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Main Chat Interface */}
              <div className="lg:col-span-3">
                <AICompanionChat
                  childId={childId}
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  usageStatus={mockUsageStatus}
                  educationalContext={mockEducationalContext}
                  selectedPersonality={selectedPersonality}
                  onPersonalityChange={handlePersonalityChange}
                  isTyping={isTyping}
                  isLoading={isLoading}
                  voiceEnabled={true}
                  onVoiceMessage={handleVoiceMessage}
                />
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                {/* Usage Meter - Full */}
                <UsageMeter
                  usageStatus={mockUsageStatus}
                  onUpgrade={handleUpgrade}
                />

                {/* AI Personality Selector */}
                <AIPersonalitySelector
                  selectedPersonality={selectedPersonality}
                  onPersonalityChange={handlePersonalityChange}
                  userTier={mockUsageStatus.tier}
                />

                {/* Educational Context */}
                {mockEducationalContext.currentSubject && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-blue-500" />
                        Current Lesson
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3">
                      <div>
                        <p className="font-medium text-sm">
                          {mockEducationalContext.currentLesson}
                        </p>
                        <p className="text-xs text-gray-600">
                          {mockEducationalContext.currentSubject} • {mockEducationalContext.skillLevel}
                        </p>
                      </div>
                      
                      {mockEducationalContext.learningObjectives && (
                        <div>
                          <p className="text-xs font-medium text-gray-700 mb-2">Learning Goals:</p>
                          <ul className="text-xs text-gray-600 space-y-1">
                            {mockEducationalContext.learningObjectives.slice(0, 3).map((objective, index) => (
                              <li key={index} className="flex items-start gap-1">
                                <span className="text-blue-500 mt-0.5">•</span>
                                {objective}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <ConversationHistory
              sessions={mockConversationHistory}
              onSessionSelect={(session) => {
                console.log('Selected session:', session);
                // Handle session selection - could load messages into chat
              }}
              onMessageReplay={(message) => {
                console.log('Replay message:', message);
                // Handle message replay
              }}
            />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    AI Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Preferred AI Model</label>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <div className="w-2 h-2 bg-purple-500 rounded-full mr-2" />
                        DeepSeek (Fast)
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1" disabled={!mockUsageStatus.tier.includes('global')}>
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                        GPT-4o {!mockUsageStatus.tier.includes('global') && '🔒'}
                      </Button>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Voice Controls</label>
                    <VoiceControls
                      onVoiceMessage={handleVoiceMessage}
                      disabled={false}
                      size="lg"
                      showVolumeMeter={true}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Safety Controls
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Safe Mode Active</span>
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      On
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    <p>🛡️ Content filtering enabled</p>
                    <p>⏰ Session time limits active</p>
                    <p>👨‍👩‍👧‍👦 Parent notifications on</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};