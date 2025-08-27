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
  Sparkles,
  Heart,
  Crown,
  User,
  Play,
  Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AICompanionChat,
  UsageMeter,
  ConversationHistory,
  AIPersonalitySelector
} from '@/components/chat';
import {
  ChatMessage,
  AIPersonality,
  UsageStatus,
  EducationalContext,
  ConversationSession
} from '@/types/chat';

interface AICompanionPageProps {
  childId: string;
  childName?: string;
}

// Mock data for demo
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

export const ImprovedAICompanionPage: React.FC<AICompanionPageProps> = ({
  childId,
  childName = 'Student'
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPersonality, setSelectedPersonality] = useState<AIPersonality | null>(null);
  const [activeTab, setActiveTab] = useState('chat');
  const [isOffline, setIsOffline] = useState(false);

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
    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 4 }}
                className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg"
              >
                <Sparkles className="w-6 h-6 text-white" />
              </motion.div>
              
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Hi {childName}! 👋
                </h1>
                <p className="text-gray-600 text-sm">
                  Ready to learn something awesome today?
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Status Indicators */}
              {isOffline && (
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                  <WifiOff className="w-3 h-3 mr-1" />
                  Offline
                </Badge>
              )}
              
              <Badge className="bg-green-100 text-green-700 border-green-200">
                <Shield className="w-3 h-3 mr-1" />
                Safe Mode
              </Badge>

              {mockEducationalContext.currentSubject && (
                <Badge className="bg-blue-500 text-white">
                  <BookOpen className="w-3 h-3 mr-1" />
                  {mockEducationalContext.currentSubject}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar - Usage & Context */}
          <div className="lg:col-span-3 space-y-6">
            {/* Usage Meter */}
            <UsageMeter
              usageStatus={mockUsageStatus}
              onUpgrade={() => console.log('Navigate to upgrade')}
            />

            {/* Current Lesson Context */}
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

            {/* AI Personality Quick Select */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <User className="w-4 h-4 text-purple-500" />
                  AI Companion
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <AIPersonalitySelector
                  selectedPersonality={selectedPersonality}
                  onPersonalityChange={handlePersonalityChange}
                  userTier={mockUsageStatus.tier}
                  compact={true}
                />
                {selectedPersonality && (
                  <div className="mt-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{selectedPersonality.icon}</span>
                      <span className="font-medium text-sm text-purple-900">
                        {selectedPersonality.name}
                      </span>
                    </div>
                    <p className="text-xs text-purple-700">
                      {selectedPersonality.description}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Main Chat Area */}
          <div className="lg:col-span-9">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="chat" className="flex items-center gap-2 py-3">
                  <MessageSquare className="w-4 h-4" />
                  Chat with AI
                </TabsTrigger>
                <TabsTrigger value="history" className="flex items-center gap-2 py-3">
                  <History className="w-4 h-4" />
                  Chat History
                </TabsTrigger>
              </TabsList>

              <TabsContent value="chat" className="mt-0">
                <AnimatePresence mode="wait">
                  {activeTab === 'chat' && (
                    <motion.div
                      key="chat-content"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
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
                        className="h-[700px]"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </TabsContent>

              <TabsContent value="history" className="mt-0">
                <AnimatePresence mode="wait">
                  {activeTab === 'history' && (
                    <motion.div
                      key="history-content"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ConversationHistory
                        sessions={mockConversationHistory}
                        onSessionSelect={(session) => {
                          console.log('Selected session:', session);
                          setActiveTab('chat');
                        }}
                        onMessageReplay={(message) => {
                          console.log('Replay message:', message);
                        }}
                        className="h-[700px]"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};