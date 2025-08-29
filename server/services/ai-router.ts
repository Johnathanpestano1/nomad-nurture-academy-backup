import { AIProvider } from '../config/ai-config';
import { aiClient } from './ai-client';
import { tokenTracker } from './token-tracker';
import { storage } from '../storage';

export interface ConversationContext {
  childId: string;
  conversationId?: string;
  ageBand: string;
  subject?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  learningStyle?: string;
  previousContext?: any;
}

export interface AIRoutingDecision {
  provider: AIProvider;
  model: string;
  reasoning: string;
  fallbackProvider?: AIProvider;
  cacheKey?: string;
}

export interface IntelligentRoutingRequest {
  type: 'chat' | 'voice' | 'assess' | 'generate';
  message: string;
  context: ConversationContext;
  preferences?: {
    provider?: AIProvider;
    maxTokens?: number;
    temperature?: number;
  };
}

export interface AIResponse {
  content: string;
  provider: AIProvider;
  model: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    cost: number;
  };
  conversationId: string;
  responseTime: number;
  cached?: boolean;
  fallbackUsed?: boolean;
}

class AIRouter {
  private conversationCache = new Map<string, any>();
  private responseCache = new Map<string, { response: AIResponse; timestamp: number }>();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes
  private readonly CONTEXT_LIMIT = 10; // Keep last 10 exchanges

  /**
   * Intelligent model selection based on context and request type
   */
  selectProvider(request: IntelligentRoutingRequest): AIRoutingDecision {
    const { type, context, preferences } = request;
    
    // Voice interactions always use OpenAI for superior voice synthesis
    if (type === 'voice') {
      return {
        provider: 'openai',
        model: 'gpt-4o',
        reasoning: 'Voice interactions require OpenAI for superior audio processing',
        fallbackProvider: 'deepseek'
      };
    }

    // Assessment and grading use DeepSeek for cost efficiency
    if (type === 'assess') {
      return {
        provider: 'deepseek',
        model: 'deepseek-chat',
        reasoning: 'Assessment tasks optimized for DeepSeek cost efficiency',
        fallbackProvider: 'openai'
      };
    }

    // Content generation uses DeepSeek for cost efficiency
    if (type === 'generate') {
      return {
        provider: 'deepseek',
        model: 'deepseek-chat',
        reasoning: 'Content generation optimized for DeepSeek cost efficiency',
        fallbackProvider: 'openai'
      };
    }

    // Chat routing based on context and user preferences
    if (type === 'chat') {
      // Check user preference first
      if (preferences?.provider) {
        return {
          provider: preferences.provider,
          model: preferences.provider === 'openai' ? 'gpt-4o' : 'deepseek-chat',
          reasoning: 'User specified preference',
          fallbackProvider: preferences.provider === 'openai' ? 'deepseek' : 'openai'
        };
      }

      // Age-based routing: younger children get OpenAI for better engagement
      const age = this.extractAge(context.ageBand);
      if (age <= 6) {
        return {
          provider: 'openai',
          model: 'gpt-4o',
          reasoning: 'Young children (≤6) benefit from OpenAI creative engagement',
          fallbackProvider: 'deepseek'
        };
      }

      // Complex subjects or advanced difficulty use OpenAI
      const complexSubjects = ['advanced_math', 'physics', 'chemistry', 'philosophy'];
      if (complexSubjects.includes(context.subject || '') || context.difficulty === 'hard') {
        return {
          provider: 'openai',
          model: 'gpt-4o',
          reasoning: 'Complex subjects/advanced difficulty require OpenAI reasoning',
          fallbackProvider: 'deepseek'
        };
      }

      // Default to DeepSeek for cost efficiency
      return {
        provider: 'deepseek',
        model: 'deepseek-chat',
        reasoning: 'Standard chat optimized for cost efficiency with DeepSeek',
        fallbackProvider: 'openai'
      };
    }

    // Fallback
    return {
      provider: 'deepseek',
      model: 'deepseek-chat',
      reasoning: 'Default fallback to DeepSeek',
      fallbackProvider: 'openai'
    };
  }

  /**
   * Generate cache key for response caching
   */
  private generateCacheKey(request: IntelligentRoutingRequest): string {
    const { type, message, context } = request;
    const keyData = {
      type,
      message: message.toLowerCase().trim(),
      ageBand: context.ageBand,
      subject: context.subject,
      difficulty: context.difficulty
    };
    
    return Buffer.from(JSON.stringify(keyData)).toString('base64').slice(0, 32);
  }

  /**
   * Check if response is cached and still valid
   */
  private getCachedResponse(cacheKey: string): AIResponse | null {
    const cached = this.responseCache.get(cacheKey);
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp > this.CACHE_TTL) {
      this.responseCache.delete(cacheKey);
      return null;
    }

    return { ...cached.response, cached: true };
  }

  /**
   * Cache response for future use
   */
  private cacheResponse(cacheKey: string, response: AIResponse): void {
    // Only cache successful responses
    if (response.content && response.content.length > 10) {
      this.responseCache.set(cacheKey, {
        response: { ...response },
        timestamp: Date.now()
      });
    }

    // Clean up old cache entries
    if (this.responseCache.size > 1000) {
      const oldestKey = this.responseCache.keys().next().value;
      this.responseCache.delete(oldestKey);
    }
  }

  /**
   * Manage conversation context across models
   */
  private async getConversationContext(conversationId: string): Promise<any[]> {
    if (!conversationId) return [];

    // Check memory cache first
    const cached = this.conversationCache.get(conversationId);
    if (cached) return cached;

    // Fetch from storage
    try {
      const messages = await storage.getConversationMessages(conversationId);
      const context = messages.slice(-this.CONTEXT_LIMIT); // Keep recent context
      this.conversationCache.set(conversationId, context);
      return context;
    } catch (error) {
      console.error('Failed to fetch conversation context:', error);
      return [];
    }
  }

  /**
   * Update conversation context
   */
  private updateConversationContext(conversationId: string, userMessage: string, aiResponse: string): void {
    if (!conversationId) return;

    let context = this.conversationCache.get(conversationId) || [];
    
    // Add new exchange
    context.push(
      { role: 'user', content: userMessage, timestamp: Date.now() },
      { role: 'assistant', content: aiResponse, timestamp: Date.now() }
    );

    // Keep only recent exchanges
    if (context.length > this.CONTEXT_LIMIT * 2) {
      context = context.slice(-this.CONTEXT_LIMIT * 2);
    }

    this.conversationCache.set(conversationId, context);
  }

  /**
   * Execute AI request with intelligent routing and fallbacks
   */
  async executeRequest(request: IntelligentRoutingRequest): Promise<AIResponse> {
    const startTime = Date.now();
    const routing = this.selectProvider(request);
    const cacheKey = this.generateCacheKey(request);
    
    // Check cache first
    const cachedResponse = this.getCachedResponse(cacheKey);
    if (cachedResponse) {
      console.log(`[AI-ROUTER] Cache hit for ${request.type} request`);
      return cachedResponse;
    }

    // Get conversation context
    const conversationId = request.context.conversationId || `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const contextMessages = await this.getConversationContext(conversationId);

    // Prepare messages with context
    const messages = [
      this.buildSystemPrompt(request),
      ...contextMessages,
      { role: 'user', content: request.message }
    ];

    let response: AIResponse;
    let fallbackUsed = false;

    try {
      // Primary provider attempt
      console.log(`[AI-ROUTER] Routing ${request.type} to ${routing.provider}: ${routing.reasoning}`);
      
      const aiResponse = await aiClient.chatCompletion(routing.provider, {
        messages,
        temperature: request.preferences?.temperature || 0.7,
        maxTokens: request.preferences?.maxTokens || 4096
      });

      response = {
        content: aiResponse.content,
        provider: routing.provider,
        model: aiResponse.model,
        usage: aiResponse.usage,
        conversationId,
        responseTime: Date.now() - startTime,
        fallbackUsed: false
      };

    } catch (error) {
      console.error(`[AI-ROUTER] Primary provider ${routing.provider} failed:`, error);
      
      // Fallback attempt
      if (routing.fallbackProvider) {
        try {
          console.log(`[AI-ROUTER] Falling back to ${routing.fallbackProvider}`);
          
          const fallbackResponse = await aiClient.chatCompletion(routing.fallbackProvider, {
            messages,
            temperature: request.preferences?.temperature || 0.7,
            maxTokens: request.preferences?.maxTokens || 4096
          });

          response = {
            content: fallbackResponse.content,
            provider: routing.fallbackProvider,
            model: fallbackResponse.model,
            usage: fallbackResponse.usage,
            conversationId,
            responseTime: Date.now() - startTime,
            fallbackUsed: true
          };

          fallbackUsed = true;

        } catch (fallbackError) {
          console.error(`[AI-ROUTER] Fallback provider ${routing.fallbackProvider} also failed:`, fallbackError);
          throw new Error(`Both primary (${routing.provider}) and fallback (${routing.fallbackProvider}) providers failed`);
        }
      } else {
        throw error;
      }
    }

    // Update conversation context
    this.updateConversationContext(conversationId, request.message, response.content);

    // Cache successful response
    this.cacheResponse(cacheKey, response);

    // Track usage
    await this.trackUsage(request.context.childId, response);

    return response;
  }

  /**
   * Build system prompt based on request type
   */
  private buildSystemPrompt(request: IntelligentRoutingRequest): any {
    const { type, context } = request;
    const age = this.extractAge(context.ageBand);

    const basePrompt = `You are an AI tutor for worldschooling families. The student is ${age} years old in age band ${context.ageBand}.`;

    switch (type) {
      case 'voice':
        return {
          role: 'system',
          content: `${basePrompt} Respond in a conversational, engaging tone suitable for voice interaction. Keep responses concise and natural for speech.`
        };

      case 'assess':
        return {
          role: 'system',
          content: `${basePrompt} You are creating educational assessments. Generate age-appropriate questions that test understanding of the topic. Include varied question types and clear rubrics.`
        };

      case 'generate':
        return {
          role: 'system',
          content: `${basePrompt} Generate educational content that is engaging, age-appropriate, and culturally diverse. Include interactive elements and real-world connections.`
        };

      case 'chat':
      default:
        return {
          role: 'system',
          content: `${basePrompt} Be encouraging, patient, and adaptive to the student's learning style${context.learningStyle ? ` (${context.learningStyle})` : ''}. Make learning fun and connected to their travel experiences.`
        };
    }
  }

  /**
   * Extract age from age band
   */
  private extractAge(ageBand: string): number {
    const match = ageBand.match(/(\d+)/);
    return match ? parseInt(match[1]) : 7; // Default to 7
  }

  /**
   * Track AI usage for analytics and billing
   */
  private async trackUsage(childId: string, response: AIResponse): Promise<void> {
    try {
      await tokenTracker.trackTokenUsage({
        childId,
        provider: response.provider,
        model: response.model,
        inputTokens: response.usage.inputTokens,
        outputTokens: response.usage.outputTokens,
        totalTokens: response.usage.totalTokens,
        cost: response.usage.cost,
        conversationId: response.conversationId,
        responseTime: response.responseTime,
        fallbackUsed: response.fallbackUsed
      });
    } catch (error) {
      console.error('Failed to track AI usage:', error);
    }
  }

  /**
   * Health check for AI routing system
   */
  async healthCheck(): Promise<{ status: string; providers: any; cache: any }> {
    try {
      const healthChecks = await Promise.all([
        aiClient.healthCheck('deepseek').catch(e => ({ status: 'unhealthy', error: e.message })),
        aiClient.healthCheck('openai').catch(e => ({ status: 'unhealthy', error: e.message }))
      ]);

      return {
        status: healthChecks.every(h => h.status === 'healthy') ? 'healthy' : 'degraded',
        providers: {
          deepseek: healthChecks[0],
          openai: healthChecks[1]
        },
        cache: {
          conversations: this.conversationCache.size,
          responses: this.responseCache.size,
          memoryUsage: Math.round((this.conversationCache.size + this.responseCache.size) * 0.001) + 'KB'
        }
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        providers: {},
        cache: {},
        error: error.message
      };
    }
  }

  /**
   * Get usage analytics for a child
   */
  async getUsageAnalytics(childId: string, timeRange: string = '7d'): Promise<any> {
    try {
      return await tokenTracker.getUsageAnalytics(childId, timeRange);
    } catch (error) {
      console.error('Failed to get usage analytics:', error);
      throw error;
    }
  }

  /**
   * Clear caches (for testing and memory management)
   */
  clearCaches(): void {
    this.conversationCache.clear();
    this.responseCache.clear();
    console.log('[AI-ROUTER] Caches cleared');
  }
}

export const aiRouter = new AIRouter();