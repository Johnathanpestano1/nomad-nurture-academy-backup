export interface ChatMessage {
  id: string;
  type: 'user' | 'ai' | 'system';
  content: string;
  timestamp: Date;
  model?: 'deepseek' | 'openai';
  personality?: string;
  educationalContext?: {
    subject?: string;
    lesson?: string;
    skillLevel?: string;
  };
  metadata?: {
    tokens?: number;
    cost?: number;
    responseTime?: number;
  };
}

export interface AIPersonality {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  requiredTier: 'explorer' | 'global_citizen' | 'academic_excellence' | 'educational_pioneer';
  traits: string[];
}

export interface UsageStatus {
  currentUsage: number;
  limit: number | null;
  tier: string;
  percentUsed: number;
  isApproachingLimit: boolean;
  isAtLimit: boolean;
  remainingConversations: number | null;
}

export interface VoiceState {
  isRecording: boolean;
  isProcessing: boolean;
  volume: number;
  isSupported: boolean;
  error?: string;
}

export interface EducationalContext {
  currentSubject?: string;
  currentLesson?: string;
  subject?: string; // Added for compatibility
  lesson?: string; // Added for compatibility
  skillLevel?: string;
  learningObjectives?: string[];
  suggestedTopics?: string[];
}

export interface ChatSettings {
  selectedModel: 'deepseek' | 'openai' | 'auto';
  selectedPersonality: string | null;
  voiceEnabled: boolean;
  educationalMode: boolean;
  parentalControls: {
    maxSessionTime?: number;
    blockedTopics?: string[];
    safetyLevel: 'low' | 'medium' | 'high';
  };
}

export interface ConversationSession {
  id: string;
  date: Date;
  messages: ChatMessage[];
  educationalContext?: EducationalContext;
  totalTokens: number;
  duration: number; // minutes
  topics: string[];
}

// Additional type definitions for child learning page
export interface SubscriptionInfo {
  plan: string;
  status: 'active' | 'inactive' | 'canceled';
  tier: 'explorer' | 'global_citizen' | 'academic_excellence' | 'educational_pioneer';
}

export interface AIApiResponse {
  content: string;
  usage?: {
    tokens: number;
    cost: number;
  };
}

export interface CulturalContext {
  culturalHighlights: string[];
  learningOpportunities: string[];
  localLanguage?: string;
  traditions?: string[];
}

export interface LocationRecommendations {
  recommendations: {
    cultural: string[];
    outdoor: string[];
    language: string[];
  };
}