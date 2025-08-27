import { AIProvider, getRecommendedProvider, AI_PROVIDERS, calculateTokenCost } from '../config/ai-config';
import { aiClient } from './ai-client';
import { tokenTracker } from './token-tracker';

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  grade?: string;
  learningStyle?: string;
  interests?: string[];
  strengths?: string[];
  challenges?: string[];
  preferredLanguage?: string;
  culturalBackground?: string;
}

export interface LessonContext {
  subject: string;
  topic: string;
  difficulty: number; // 1-5 scale
  objectives: string[];
  currentProgress?: number; // 0-100%
  timeRemaining?: number; // minutes
  activityType?: 'lesson' | 'practice' | 'assessment' | 'game';
}

export interface InteractionResult {
  response: string;
  modelUsed: AIProvider;
  tokensUsed: number;
  costCents: number;
  conversationId: string;
  metadata: {
    processingTime: number;
    educationalTags: string[];
    difficultyAdjustment?: string;
    nextSuggestions?: string[];
  };
}

export interface UsageLimit {
  tier: string;
  monthlyConversations: number;
  currentUsage: number;
  resetDate: Date;
  isLimitReached: boolean;
}

export type InteractionType = 
  | 'text-tutoring' 
  | 'voice-interaction' 
  | 'assessment' 
  | 'creative-writing' 
  | 'problem-solving' 
  | 'explanation' 
  | 'quiz'
  | 'conversation-practice';

export type SubscriptionTier = 'explorer' | 'global-citizen' | 'premium';

class AIEducationService {
  private conversationContexts = new Map<string, any[]>();
  private usageTracking = new Map<string, {
    monthlyConversations: number;
    lastReset: Date;
    totalTokens: number;
    totalCost: number;
  }>();

  /**
   * Select the optimal AI model based on interaction type, child characteristics, and subscription
   */
  selectAIModel(
    interactionType: InteractionType, 
    childAge: number, 
    subscriptionTier: SubscriptionTier,
    modelPreference?: AIProvider
  ): AIProvider {
    // Honor explicit model preference for premium tiers
    if (modelPreference && subscriptionTier !== 'explorer') {
      if (this.isModelAvailable(modelPreference)) {
        console.log(`🎯 Using preferred model: ${modelPreference} for ${interactionType}`);
        return modelPreference;
      }
    }

    // Intelligent routing based on interaction type and characteristics
    const routingRules: Record<InteractionType, AIProvider> = {
      'text-tutoring': 'deepseek',      // Cost-effective for most tutoring
      'voice-interaction': 'openai',    // Better voice processing capabilities
      'assessment': 'deepseek',         // Good analytical capabilities, cost-effective
      'creative-writing': 'openai',     // Better creativity and language nuance
      'problem-solving': 'deepseek',    // Strong logical reasoning
      'explanation': 'deepseek',        // Good at clear explanations
      'quiz': 'deepseek',              // Efficient question generation
      'conversation-practice': 'openai' // Better conversational flow
    };

    // Age-based adjustments for younger children (better engagement)
    if (childAge < 8 && ['voice-interaction', 'creative-writing'].includes(interactionType)) {
      const selectedModel = 'openai'; // More engaging for young children
      console.log(`👶 Age-adjusted model selection: ${selectedModel} for age ${childAge}`);
      return selectedModel;
    }

    // Subscription tier limitations
    if (subscriptionTier === 'explorer') {
      // Explorer tier defaults to cost-effective options
      const costEffectiveChoice = interactionType === 'voice-interaction' ? 'openai' : 'deepseek';
      console.log(`💰 Explorer tier routing: ${costEffectiveChoice} for ${interactionType}`);
      return costEffectiveChoice;
    }

    const selectedModel = routingRules[interactionType] || 'deepseek';
    console.log(`🤖 Model selected: ${selectedModel} for ${interactionType} (${subscriptionTier})`);
    return selectedModel;
  }

  /**
   * Process an educational query with context-aware prompting
   */
  async processEducationalQuery(
    childId: string,
    query: string,
    lessonContext: LessonContext,
    childProfile: ChildProfile,
    interactionType: InteractionType = 'text-tutoring',
    subscriptionTier: SubscriptionTier = 'explorer'
  ): Promise<InteractionResult> {
    const startTime = Date.now();
    
    try {
      // Check usage limits first
      const usageCheck = await this.checkUsageLimits(childId, subscriptionTier);
      if (usageCheck.isLimitReached) {
        throw new Error(`Usage limit reached: ${usageCheck.monthlyConversations} conversations used this month`);
      }

      // Select optimal AI model
      const selectedModel = this.selectAIModel(interactionType, childProfile.age, subscriptionTier);
      
      // Build educational prompt
      const educationalPrompt = this.buildEducationalPrompt(childProfile, lessonContext, query, interactionType);
      
      // Get conversation context
      const conversationId = `${childId}_${Date.now()}`;
      const context = this.getConversationContext(childId);
      
      // Prepare messages with context
      const messages = [
        { role: 'system' as const, content: educationalPrompt },
        ...context,
        { role: 'user' as const, content: query }
      ];

      // Call AI service with fallback
      let result;
      try {
        result = await aiClient.chatCompletion(selectedModel, {
          messages,
          temperature: this.getTemperatureForInteraction(interactionType),
          maxTokens: this.getMaxTokensForAge(childProfile.age),
        });
      } catch (error) {
        console.warn(`Primary model ${selectedModel} failed, attempting fallback:`, error);
        result = await this.attemptFallback(selectedModel, messages, interactionType);
      }

      // Update conversation context
      this.updateConversationContext(childId, query, result.content);
      
      // Track usage
      const costCents = Math.round(result.usage.cost * 100);
      await this.trackUsage(childId, selectedModel, result.usage.totalTokens, costCents);
      
      // Analyze response for educational metadata
      const metadata = this.analyzeEducationalResponse(result.content, lessonContext, interactionType);
      
      console.log(`✅ Educational query processed: ${interactionType} for child ${childId} using ${selectedModel}`);

      return {
        response: result.content,
        modelUsed: selectedModel,
        tokensUsed: result.usage.totalTokens,
        costCents,
        conversationId,
        metadata: {
          processingTime: Date.now() - startTime,
          ...metadata
        }
      };

    } catch (error: any) {
      console.error(`❌ Educational query failed for child ${childId}:`, error);
      throw new Error(`Educational AI service error: ${error.message}`);
    }
  }

  /**
   * Track token usage and costs per child
   */
  async trackUsage(childId: string, modelUsed: AIProvider, tokensUsed: number, costCents: number): Promise<void> {
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${now.getMonth()}`;
    
    // Get or initialize usage tracking for this child
    let usage = this.usageTracking.get(`${childId}_${monthKey}`);
    if (!usage || this.isNewMonth(usage.lastReset, now)) {
      usage = {
        monthlyConversations: 0,
        lastReset: now,
        totalTokens: 0,
        totalCost: 0
      };
    }

    // Update usage statistics
    usage.monthlyConversations++;
    usage.totalTokens += tokensUsed;
    usage.totalCost += costCents;
    usage.lastReset = now;

    this.usageTracking.set(`${childId}_${monthKey}`, usage);

    // Track with token tracker service
    tokenTracker.recordUsage(
      calculateTokenCost({
        inputTokens: Math.floor(tokensUsed * 0.7), // Estimate input/output split
        outputTokens: Math.floor(tokensUsed * 0.3),
        totalTokens: tokensUsed,
        provider: modelUsed,
        model: AI_PROVIDERS[modelUsed].model,
      }, modelUsed),
      {
        userId: `child_${childId}`,
        childId,
        context: 'educational-interaction',
        sessionId: `session_${Date.now()}`,
      }
    );

    console.log(`📊 Usage tracked: ${tokensUsed} tokens, $${(costCents/100).toFixed(4)} for child ${childId} (${modelUsed})`);
  }

  /**
   * Check usage limits for subscription tier
   */
  async checkUsageLimits(childId: string, currentTier: SubscriptionTier): Promise<UsageLimit> {
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${now.getMonth()}`;
    const usage = this.usageTracking.get(`${childId}_${monthKey}`);

    // Define tier limits
    const tierLimits: Record<SubscriptionTier, number> = {
      'explorer': 200,           // 200 conversations/month
      'global-citizen': -1,      // Unlimited
      'premium': -1              // Unlimited
    };

    const monthlyLimit = tierLimits[currentTier];
    const currentUsage = usage?.monthlyConversations || 0;
    
    // Calculate next reset date (first day of next month)
    const resetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const result: UsageLimit = {
      tier: currentTier,
      monthlyConversations: monthlyLimit,
      currentUsage,
      resetDate,
      isLimitReached: monthlyLimit > 0 && currentUsage >= monthlyLimit
    };

    if (result.isLimitReached) {
      console.warn(`⚠️ Usage limit reached for child ${childId}: ${currentUsage}/${monthlyLimit} conversations`);
    }

    return result;
  }

  /**
   * Build context-aware educational prompts
   */
  buildEducationalPrompt(
    childProfile: ChildProfile, 
    lessonContext: LessonContext, 
    query: string,
    interactionType: InteractionType
  ): string {
    const basePrompt = `You are an expert educational AI tutor for ${childProfile.name}, a ${childProfile.age}-year-old student.`;
    
    // Child-specific context
    const childContext = [
      `Student Profile:`,
      `- Age: ${childProfile.age} years old`,
      childProfile.grade ? `- Grade: ${childProfile.grade}` : null,
      childProfile.learningStyle ? `- Learning Style: ${childProfile.learningStyle}` : null,
      childProfile.interests?.length ? `- Interests: ${childProfile.interests.join(', ')}` : null,
      childProfile.strengths?.length ? `- Strengths: ${childProfile.strengths.join(', ')}` : null,
      childProfile.challenges?.length ? `- Learning Challenges: ${childProfile.challenges.join(', ')}` : null,
    ].filter(Boolean).join('\n');

    // Lesson context
    const lessonInfo = [
      `Current Lesson:`,
      `- Subject: ${lessonContext.subject}`,
      `- Topic: ${lessonContext.topic}`,
      `- Difficulty Level: ${lessonContext.difficulty}/5`,
      `- Learning Objectives: ${lessonContext.objectives.join(', ')}`,
      lessonContext.currentProgress ? `- Progress: ${lessonContext.currentProgress}%` : null,
      lessonContext.timeRemaining ? `- Time Remaining: ${lessonContext.timeRemaining} minutes` : null,
    ].filter(Boolean).join('\n');

    // Interaction-specific guidelines
    const interactionGuidelines = this.getInteractionGuidelines(interactionType, childProfile.age);

    const fullPrompt = [
      basePrompt,
      '',
      childContext,
      '',
      lessonInfo,
      '',
      'Guidelines:',
      interactionGuidelines,
      '',
      'Remember to:',
      '- Use age-appropriate language and concepts',
      '- Encourage curiosity and critical thinking',
      '- Provide positive reinforcement',
      '- Break down complex concepts into manageable steps',
      '- Connect learning to real-world applications',
      '- Be patient and supportive',
      '',
      'Respond to the student\'s question or request now:'
    ].join('\n');

    return fullPrompt;
  }

  /**
   * Get interaction-specific guidelines
   */
  private getInteractionGuidelines(interactionType: InteractionType, age: number): string {
    const ageGroup = age < 6 ? 'early' : age < 9 ? 'elementary' : age < 13 ? 'middle' : 'teen';
    
    const guidelines: Record<InteractionType, Record<string, string>> = {
      'text-tutoring': {
        early: 'Use simple words, visual analogies, and encourage hands-on exploration',
        elementary: 'Ask guiding questions, use examples from daily life, encourage step-by-step thinking',
        middle: 'Promote independent problem-solving, introduce abstract concepts gradually',
        teen: 'Encourage critical analysis, connect to broader concepts, support self-directed learning'
      },
      'voice-interaction': {
        early: 'Use animated tone, simple questions, lots of encouragement and praise',
        elementary: 'Interactive dialogue, ask for their thoughts, use conversational learning',
        middle: 'Engaging discussions, encourage questions, build on their interests',
        teen: 'Thoughtful conversations, debate ideas respectfully, encourage unique perspectives'
      },
      'assessment': {
        early: 'Make it feel like a game, use positive language, focus on effort over results',
        elementary: 'Clear instructions, celebrate progress, provide gentle guidance when stuck',
        middle: 'Fair evaluation, specific feedback, help them understand mistakes as learning',
        teen: 'Honest assessment, constructive criticism, help them reflect on their learning process'
      },
      'creative-writing': {
        early: 'Encourage imagination, celebrate creativity, help with basic structure',
        elementary: 'Guide story development, suggest interesting details, praise originality',
        middle: 'Develop writing techniques, explore different genres, provide constructive feedback',
        teen: 'Refine writing style, explore complex themes, encourage authentic voice'
      },
      'problem-solving': {
        early: 'Break problems into tiny steps, use visual aids, celebrate small wins',
        elementary: 'Teach problem-solving strategies, encourage multiple approaches',
        middle: 'Develop logical thinking, introduce systematic approaches',
        teen: 'Promote analytical thinking, encourage innovation, discuss real-world applications'
      },
      'explanation': {
        early: 'Use simple analogies, repeat key points, check understanding frequently',
        elementary: 'Build on prior knowledge, use examples they can relate to',
        middle: 'Provide clear structure, use multiple explanation methods',
        teen: 'Detailed explanations, connect to broader knowledge, encourage deeper inquiry'
      },
      'quiz': {
        early: 'Fun questions, immediate positive feedback, hint when they struggle',
        elementary: 'Varied question types, explain why answers are correct',
        middle: 'Challenge appropriately, provide learning opportunities from mistakes',
        teen: 'Thought-provoking questions, encourage reasoning behind answers'
      },
      'conversation-practice': {
        early: 'Simple back-and-forth, lots of encouragement, model good conversation',
        elementary: 'Practice social skills, encourage sharing ideas and listening',
        middle: 'Develop communication skills, practice expressing opinions respectfully',
        teen: 'Sophisticated discussions, practice articulating complex ideas'
      }
    };

    return guidelines[interactionType]?.[ageGroup] || guidelines[interactionType]?.['elementary'] || 'Provide helpful, age-appropriate educational support';
  }

  /**
   * Attempt fallback to alternative model
   */
  private async attemptFallback(failedModel: AIProvider, messages: any[], interactionType: InteractionType): Promise<any> {
    const fallbackModel: AIProvider = failedModel === 'deepseek' ? 'openai' : 'deepseek';
    
    console.log(`🔄 Attempting fallback from ${failedModel} to ${fallbackModel}`);
    
    try {
      const result = await aiClient.chatCompletion(fallbackModel, {
        messages,
        temperature: this.getTemperatureForInteraction(interactionType),
        maxTokens: 1000, // Conservative fallback
      });
      
      console.log(`✅ Fallback successful: ${fallbackModel} handled the request`);
      return result;
    } catch (fallbackError) {
      console.error(`❌ Fallback also failed:`, fallbackError);
      throw new Error(`Both primary (${failedModel}) and fallback (${fallbackModel}) models failed`);
    }
  }

  /**
   * Analyze educational response for metadata
   */
  private analyzeEducationalResponse(response: string, lessonContext: LessonContext, interactionType: InteractionType) {
    // Simple analysis - in production, this could use NLP
    const educationalTags: string[] = [];
    
    // Detect educational patterns
    if (response.includes('example') || response.includes('for instance')) {
      educationalTags.push('uses-examples');
    }
    if (response.includes('?')) {
      educationalTags.push('asks-questions');
    }
    if (response.includes('step') || response.includes('first') || response.includes('next')) {
      educationalTags.push('step-by-step');
    }
    if (response.includes('Great job') || response.includes('Well done') || response.includes('excellent')) {
      educationalTags.push('positive-reinforcement');
    }

    // Suggest next steps based on interaction type
    const nextSuggestions = this.generateNextSuggestions(interactionType, lessonContext);

    return {
      educationalTags,
      nextSuggestions,
      difficultyAdjustment: this.assessDifficultyLevel(response, lessonContext.difficulty)
    };
  }

  /**
   * Helper methods
   */
  private isModelAvailable(model: AIProvider): boolean {
    return Object.keys(AI_PROVIDERS).includes(model);
  }

  private getTemperatureForInteraction(interactionType: InteractionType): number {
    const temperatureMap: Record<InteractionType, number> = {
      'text-tutoring': 0.7,
      'voice-interaction': 0.8,
      'assessment': 0.3,
      'creative-writing': 0.9,
      'problem-solving': 0.5,
      'explanation': 0.4,
      'quiz': 0.6,
      'conversation-practice': 0.8
    };
    return temperatureMap[interactionType] || 0.7;
  }

  private getMaxTokensForAge(age: number): number {
    if (age < 6) return 150;      // Very young children - short responses
    if (age < 9) return 300;      // Elementary - moderate responses  
    if (age < 13) return 500;     // Middle school - detailed responses
    return 800;                   // Teenagers - comprehensive responses
  }

  private getConversationContext(childId: string): any[] {
    return this.conversationContexts.get(childId) || [];
  }

  private updateConversationContext(childId: string, query: string, response: string): void {
    let context = this.conversationContexts.get(childId) || [];
    
    // Add new interaction
    context.push(
      { role: 'user', content: query },
      { role: 'assistant', content: response }
    );
    
    // Keep only last 6 messages (3 exchanges) to manage context size
    if (context.length > 6) {
      context = context.slice(-6);
    }
    
    this.conversationContexts.set(childId, context);
  }

  private isNewMonth(lastReset: Date, now: Date): boolean {
    return lastReset.getMonth() !== now.getMonth() || lastReset.getFullYear() !== now.getFullYear();
  }

  private generateNextSuggestions(interactionType: InteractionType, lessonContext: LessonContext): string[] {
    const suggestions: Record<InteractionType, string[]> = {
      'text-tutoring': [
        'Try a practice problem',
        'Explore related concepts',
        'Ask for clarification'
      ],
      'voice-interaction': [
        'Continue the conversation',
        'Ask follow-up questions',
        'Practice pronunciation'
      ],
      'assessment': [
        'Review incorrect answers',
        'Try similar problems',
        'Study related topics'
      ],
      'creative-writing': [
        'Add more details',
        'Try a different perspective',
        'Continue the story'
      ],
      'problem-solving': [
        'Apply to new scenario',
        'Try advanced version',
        'Explain to someone else'
      ],
      'explanation': [
        'Ask deeper questions',
        'Find real-world examples',
        'Connect to other subjects'
      ],
      'quiz': [
        'Try harder questions',
        'Review missed topics',
        'Challenge yourself'
      ],
      'conversation-practice': [
        'Practice new vocabulary',
        'Try different topics',
        'Role-play scenarios'
      ]
    };

    return suggestions[interactionType] || ['Continue learning', 'Ask questions', 'Practice more'];
  }

  private assessDifficultyLevel(response: string, currentDifficulty: number): string {
    // Simple heuristic - in production, use more sophisticated analysis
    const complexWords = ['however', 'furthermore', 'consequently', 'therefore', 'analysis', 'synthesis'];
    const hasComplexLanguage = complexWords.some(word => response.toLowerCase().includes(word));
    
    if (hasComplexLanguage && currentDifficulty < 4) {
      return 'increase';
    } else if (response.length < 100 && currentDifficulty > 2) {
      return 'decrease';
    }
    return 'maintain';
  }

  /**
   * Get usage statistics for analytics
   */
  getUsageStatistics(childId: string): {
    monthlyConversations: number;
    totalTokens: number;
    totalCost: number;
    averageTokensPerConversation: number;
  } {
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${now.getMonth()}`;
    const usage = this.usageTracking.get(`${childId}_${monthKey}`);

    if (!usage) {
      return {
        monthlyConversations: 0,
        totalTokens: 0,
        totalCost: 0,
        averageTokensPerConversation: 0
      };
    }

    return {
      monthlyConversations: usage.monthlyConversations,
      totalTokens: usage.totalTokens,
      totalCost: usage.totalCost,
      averageTokensPerConversation: usage.monthlyConversations > 0 
        ? Math.round(usage.totalTokens / usage.monthlyConversations)
        : 0
    };
  }
}

// Export singleton instance
export const aiEducationService = new AIEducationService();