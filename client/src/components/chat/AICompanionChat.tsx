import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, Bot, User, Sparkles, Heart, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage, AIPersonality, UsageStatus, EducationalContext } from '@/types/chat';
import { ModelIndicator } from './ModelIndicator';
import { VoiceControls } from './VoiceControls';
import { CompactAIPersonalitySelector } from './CompactAIPersonalitySelector';

interface AICompanionChatProps {
  childId: string;
  messages: ChatMessage[];
  onSendMessage: (message: string, model?: 'deepseek' | 'openai') => Promise<void>;
  usageStatus: UsageStatus;
  educationalContext?: EducationalContext;
  selectedPersonality?: AIPersonality | null;
  onPersonalityChange: (personality: AIPersonality | null) => void;
  isTyping: boolean;
  isLoading: boolean;
  voiceEnabled?: boolean;
  onVoiceMessage?: (audioBlob: Blob) => Promise<void>;
  className?: string;
}

const MessageBubble: React.FC<{
  message: ChatMessage;
  isTyping?: boolean;
}> = ({ message, isTyping }) => {
  const isUser = message.type === 'user';
  const isSystem = message.type === 'system';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`flex max-w-[85%] sm:max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        <Avatar className={`w-8 h-8 sm:w-10 sm:h-10 ${isUser ? 'ml-2 sm:ml-3' : 'mr-2 sm:mr-3'} ${isSystem ? 'opacity-50' : ''}`}>
          <AvatarFallback className={`${
            isUser 
              ? 'bg-blue-500 text-white' 
              : message.model === 'openai' 
                ? 'bg-green-500 text-white' 
                : 'bg-purple-500 text-white'
          }`}>
            {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
          </AvatarFallback>
        </Avatar>

        {/* Message Content */}
        <div className={`relative px-3 sm:px-4 py-2 sm:py-3 rounded-2xl shadow-sm ${
          isUser 
            ? 'bg-blue-500 text-white rounded-br-md' 
            : isSystem
              ? 'bg-gray-100 text-gray-600 border border-gray-200'
              : message.model === 'openai' 
                ? 'bg-green-50 text-green-900 border border-green-200 rounded-bl-md' 
                : 'bg-purple-50 text-purple-900 border border-purple-200 rounded-bl-md'
        }`}>
          {/* Model indicator for AI messages */}
          {!isUser && !isSystem && message.model && (
            <div className="mb-2">
              <ModelIndicator model={message.model} size="small" />
            </div>
          )}

          {/* Message text */}
          <div className="text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
            {message.content}
          </div>

          {/* Educational context */}
          {message.educationalContext && (
            <div className="mt-2 pt-2 border-t border-current border-opacity-20">
              <div className="flex items-center gap-1 text-xs opacity-80">
                <Star className="w-3 h-3" />
                <span>{message.educationalContext.subject}</span>
                {message.educationalContext.lesson && (
                  <>
                    <span>•</span>
                    <span>{message.educationalContext.lesson}</span>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Timestamp */}
          <div className="mt-1 text-xs opacity-60">
            {message.timestamp.toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const TypingIndicator: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex justify-start mb-4"
  >
    <div className="flex">
      <Avatar className="w-10 h-10 mr-3">
        <AvatarFallback className="bg-purple-500 text-white">
          <Bot className="w-5 h-5" />
        </AvatarFallback>
      </Avatar>
      
      <div className="bg-purple-50 border border-purple-200 px-4 py-3 rounded-2xl rounded-bl-md">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-purple-400 rounded-full"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2
              }}
            />
          ))}
          <span className="ml-2 text-sm text-purple-600">AI is thinking...</span>
        </div>
      </div>
    </div>
  </motion.div>
);

export const AICompanionChat: React.FC<AICompanionChatProps> = ({
  childId,
  messages,
  onSendMessage,
  usageStatus,
  educationalContext,
  selectedPersonality,
  onPersonalityChange,
  isTyping,
  isLoading,
  voiceEnabled = false,
  onVoiceMessage,
  className
}) => {
  const [inputValue, setInputValue] = useState('');
  const [selectedModel, setSelectedModel] = useState<'deepseek' | 'openai'>('deepseek');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;
    
    const messageText = inputValue.trim();
    setInputValue('');
    
    try {
      await onSendMessage(messageText, selectedModel);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleVoiceMessage = async (audioBlob: Blob) => {
    if (onVoiceMessage) {
      await onVoiceMessage(audioBlob);
    }
  };

  const canSendMessage = !usageStatus.isAtLimit && !isLoading;
  const showUsageWarning = usageStatus.isApproachingLimit;

  return (
    <Card className={`flex flex-col h-full ${className}`}>
      <CardHeader className="pb-2 sm:pb-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <Sparkles className="w-5 h-5 text-purple-500" />
            </motion.div>
            AI Learning Companion
            {selectedPersonality && (
              <span className="text-xs sm:text-sm font-normal text-gray-500 hidden sm:inline">
                • {selectedPersonality.name}
              </span>
            )}
          </CardTitle>
          
          <CompactAIPersonalitySelector
            selectedPersonality={selectedPersonality}
            onPersonalityChange={onPersonalityChange}
            userTier={usageStatus.tier}
            className="w-full sm:w-64 max-w-xs"
          />
        </div>

        {/* Educational Context */}
        {educationalContext && (educationalContext.currentSubject || educationalContext.currentLesson) && (
          <div className="flex items-center gap-2 text-sm text-gray-600 bg-blue-50 px-3 py-2 rounded-lg">
            <Star className="w-4 h-4 text-blue-500" />
            <span>
              {educationalContext.currentSubject}
              {educationalContext.currentLesson && (
                <> • {educationalContext.currentLesson}</>
              )}
            </span>
          </div>
        )}

        {/* Usage Warning */}
        {showUsageWarning && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-amber-50 border border-amber-200 rounded-lg p-3"
          >
            <div className="flex items-center gap-2 text-amber-700">
              <Heart className="w-4 h-4" />
              <span className="text-sm font-medium">
                {usageStatus.remainingConversations !== null 
                  ? `${usageStatus.remainingConversations} conversations remaining this month`
                  : `${usageStatus.percentUsed}% of monthly limit used`
                }
              </span>
            </div>
          </motion.div>
        )}
      </CardHeader>

      <CardContent className="flex-1 flex flex-col min-h-0 px-4 pb-4">
        {/* Messages */}
        <ScrollArea ref={scrollAreaRef} className="flex-1 pr-4">
          <div className="space-y-1">
            <AnimatePresence>
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
              {isTyping && <TypingIndicator />}
            </AnimatePresence>
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="mt-3 sm:mt-4 space-y-2 sm:space-y-3 mb-6 sm:mb-8">
          {/* Model Selection */}
          <div className="flex items-center gap-2 text-xs sm:text-sm flex-wrap">
            <span className="text-gray-600 hidden sm:inline">AI Model:</span>
            <span className="text-gray-600 sm:hidden">Model:</span>
            <div className="flex gap-1 sm:gap-2">
              <Button
                variant={selectedModel === 'deepseek' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedModel('deepseek')}
                className="h-7 text-xs sm:text-sm px-2 sm:px-3"
                disabled={!canSendMessage}
              >
                <div className="w-2 h-2 bg-purple-500 rounded-full mr-1" />
                DeepSeek
              </Button>
              <Button
                variant={selectedModel === 'openai' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedModel('openai')}
                className="h-7 text-xs sm:text-sm px-2 sm:px-3"
                disabled={!canSendMessage || !usageStatus.tier.includes('global_citizen')}
              >
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1" />
                GPT-4o
                {!usageStatus.tier.includes('global_citizen') && (
                  <span className="ml-1 text-xs opacity-60">🔒</span>
                )}
              </Button>
            </div>
          </div>

          {/* Input Row */}
          <div className="flex gap-2 items-end mb-4 sm:mb-6">
            <div className="flex-1">
              <Input
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={
                  usageStatus.isAtLimit 
                    ? "Monthly limit reached - upgrade for more conversations" 
                    : "Ask me anything about your lessons..."
                }
                disabled={!canSendMessage}
                className="pr-12 min-h-[44px] text-sm sm:text-base"
              />
            </div>
            
            {voiceEnabled && onVoiceMessage && (
              <VoiceControls
                onVoiceMessage={handleVoiceMessage}
                disabled={!canSendMessage}
                size="md"
              />
            )}
            
            <Button
              onClick={handleSend}
              disabled={!canSendMessage || !inputValue.trim()}
              className="h-[44px] px-4 bg-blue-500 hover:bg-blue-600"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>

          {usageStatus.isAtLimit && (
            <div className="text-center text-sm text-gray-500 py-2">
              <Button variant="link" size="sm" className="text-blue-500">
                Upgrade your plan for unlimited conversations
              </Button>
            </div>
          )}
        </div>
      </CardContent>
      
      {/* Bottom Buffer Space */}
      <div className="h-16"></div>
    </Card>
  );
};