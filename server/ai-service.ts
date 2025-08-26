import crypto from "crypto";
import { storage } from "./storage";

// Types for AI providers
export interface AiProviderConfig {
  provider: "deepseek" | "openai";
  model: string;
  apiKey: string;
  baseUrl?: string;
  maxTokens: number;
  temperature: number;
  rateLimitRpm: number;
  rateLimitTpm: number;
  priority: number;
  active: boolean;
}

export interface AiRequest {
  messages: Array<{
    role: "system" | "user" | "assistant";
    content: string;
  }>;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

export interface AiResponse {
  content: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  provider: string;
  model: string;
  requestDurationMs: number;
  cost: number;
}

export interface AiInteractionMetadata {
  childId: string;
  userId: string;
  interactionType: string;
  activityId?: string;
  lessonId?: string;
  subject?: string;
  ageBand?: string;
}

// Rate limiting and cost calculation
const COST_PER_TOKEN = {
  "deepseek-v3.1": { input: 0.00000055, output: 0.0000022 }, // DeepSeek V3.1 pricing
  "gpt-4o": { input: 0.0000025, output: 0.00001 }, // GPT-4o pricing
  "gpt-4o-mini": { input: 0.00000015, output: 0.0000006 }, // GPT-4o-mini pricing
} as const;

class AiServiceManager {
  private configs: Map<string, AiProviderConfig> = new Map();
  private healthChecks: Map<string, { status: "healthy" | "unhealthy"; lastCheck: Date }> = new Map();

  async initialize(): Promise<void> {
    try {
      // Load configurations from database
      const dbConfigs = await storage.getApiConfigurations();
      
      for (const config of dbConfigs) {
        this.configs.set(config.provider, {
          provider: config.provider as "deepseek" | "openai",
          model: config.model,
          apiKey: this.decryptApiKey(config.apiKey),
          baseUrl: config.baseUrl || this.getDefaultBaseUrl(config.provider),
          maxTokens: config.maxTokens || 4000,
          temperature: parseFloat(config.temperature || "0.7"),
          rateLimitRpm: config.rateLimitRpm || 60,
          rateLimitTpm: config.rateLimitTpm || 100000,
          priority: config.priority || 1,
          active: config.active ?? true,
        });
      }

      // Set default configurations if none exist
      if (this.configs.size === 0) {
        await this.setDefaultConfigurations();
      }

      // Run initial health checks
      await this.performHealthChecks();
    } catch (error) {
      console.error("Failed to initialize AI service:", error);
      // Fall back to environment-based configuration
      await this.setDefaultConfigurations();
    }
  }

  private async setDefaultConfigurations(): Promise<void> {
    // Check for API keys in environment variables
    const deepseekKey = process.env.DEEPSEEK_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (deepseekKey) {
      await this.addProvider({
        provider: "deepseek",
        model: "deepseek-v3.1",
        apiKey: deepseekKey,
        baseUrl: "https://api.deepseek.com",
        maxTokens: 4000,
        temperature: 0.7,
        rateLimitRpm: 60,
        rateLimitTpm: 100000,
        priority: 1, // Primary provider
        active: true,
      });
    }

    if (openaiKey) {
      await this.addProvider({
        provider: "openai",
        model: "gpt-4o",
        apiKey: openaiKey,
        baseUrl: "https://api.openai.com/v1",
        maxTokens: 4000,
        temperature: 0.7,
        rateLimitRpm: 60,
        rateLimitTpm: 100000,
        priority: 2, // Fallback provider
        active: true,
      });
    }
  }

  private getDefaultBaseUrl(provider: string): string {
    switch (provider) {
      case "deepseek":
        return "https://api.deepseek.com";
      case "openai":
        return "https://api.openai.com/v1";
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }

  private encryptApiKey(apiKey: string): string {
    // In production, use proper encryption with a secret key
    // For now, this is a simple base64 encoding
    return Buffer.from(apiKey).toString("base64");
  }

  private decryptApiKey(encryptedKey: string): string {
    // In production, use proper decryption
    // For now, this is simple base64 decoding
    return Buffer.from(encryptedKey, "base64").toString();
  }

  async addProvider(config: AiProviderConfig): Promise<void> {
    try {
      // Store encrypted configuration in database
      await storage.createApiConfiguration({
        id: `api_${config.provider}_${Date.now()}`,
        provider: config.provider,
        apiKey: this.encryptApiKey(config.apiKey),
        baseUrl: config.baseUrl,
        model: config.model,
        maxTokens: config.maxTokens,
        temperature: config.temperature.toString(),
        rateLimitRpm: config.rateLimitRpm,
        rateLimitTpm: config.rateLimitTpm,
        priority: config.priority,
        active: config.active,
      });

      // Store in memory for quick access
      this.configs.set(config.provider, config);
      
      console.log(`Added AI provider: ${config.provider} (${config.model})`);
    } catch (error) {
      console.error(`Failed to add provider ${config.provider}:`, error);
      throw error;
    }
  }

  async performHealthChecks(): Promise<void> {
    const checks = Array.from(this.configs.entries()).map(async ([provider, config]) => {
      if (!config.active) return;

      try {
        const startTime = Date.now();
        const isHealthy = await this.checkProviderHealth(provider, config);
        const duration = Date.now() - startTime;
        
        this.healthChecks.set(provider, {
          status: isHealthy ? "healthy" : "unhealthy",
          lastCheck: new Date(),
        });

        // Update database health status
        const dbConfigs = await storage.getApiConfigurations(provider);
        if (dbConfigs.length > 0) {
          await storage.updateApiConfiguration(dbConfigs[0].id, {
            healthStatus: isHealthy ? "healthy" : "unhealthy",
            lastHealthCheck: new Date(),
          });
        }

        console.log(`Health check for ${provider}: ${isHealthy ? "✓" : "✗"} (${duration}ms)`);
      } catch (error) {
        console.error(`Health check failed for ${provider}:`, error);
        this.healthChecks.set(provider, {
          status: "unhealthy",
          lastCheck: new Date(),
        });
      }
    });

    await Promise.all(checks);
  }

  private async checkProviderHealth(provider: string, config: AiProviderConfig): Promise<boolean> {
    try {
      // Simple health check with minimal request
      const testRequest: AiRequest = {
        messages: [{ role: "user", content: "Hi" }],
        maxTokens: 5,
        temperature: 0.1,
      };

      const response = await this.makeApiRequest(provider, config, testRequest);
      return response.content.length > 0;
    } catch (error) {
      return false;
    }
  }

  async generateContent(
    request: AiRequest,
    metadata: AiInteractionMetadata,
    preferredProvider?: "deepseek" | "openai"
  ): Promise<AiResponse> {
    const startTime = Date.now();
    
    // Check rate limits first
    const rateLimitPassed = await storage.checkRateLimit(
      preferredProvider || "deepseek",
      metadata.userId,
      metadata.childId
    );

    if (!rateLimitPassed) {
      throw new Error("Rate limit exceeded. Please try again later.");
    }

    // Get available providers in priority order
    const providers = this.getAvailableProviders(preferredProvider);
    
    if (providers.length === 0) {
      throw new Error("No AI providers available at the moment");
    }

    let lastError: Error | null = null;

    // Try each provider with intelligent fallback
    for (const [provider, config] of providers) {
      try {
        console.log(`Attempting AI request with ${provider} (${config.model})`);
        
        const response = await this.makeApiRequest(provider, config, request);
        const duration = Date.now() - startTime;

        // Calculate cost
        const cost = this.calculateCost(config.model, response.usage);

        // Track usage in database
        await this.trackUsage({
          childId: metadata.childId,
          userId: metadata.userId,
          provider,
          model: config.model,
          interactionType: metadata.interactionType,
          promptTokens: response.usage.promptTokens,
          completionTokens: response.usage.completionTokens,
          totalTokens: response.usage.totalTokens,
          cost,
          requestDurationMs: duration,
          success: true,
          metadata: {
            activityId: metadata.activityId,
            lessonId: metadata.lessonId,
            subject: metadata.subject,
            ageBand: metadata.ageBand,
          },
        });

        // Update rate limits
        await storage.updateRateLimit(provider, metadata.userId, metadata.childId, response.usage.totalTokens);

        return {
          ...response,
          provider,
          model: config.model,
          requestDurationMs: duration,
          cost,
        };

      } catch (error) {
        lastError = error as Error;
        console.error(`AI request failed with ${provider}:`, (error as Error).message);
        
        // Track failed usage
        await this.trackUsage({
          childId: metadata.childId,
          userId: metadata.userId,
          provider,
          model: config.model,
          interactionType: metadata.interactionType,
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
          cost: 0,
          requestDurationMs: Date.now() - startTime,
          success: false,
          errorMessage: (error as Error).message,
          metadata: {
            activityId: metadata.activityId,
            lessonId: metadata.lessonId,
            subject: metadata.subject,
            ageBand: metadata.ageBand,
          },
        });

        // Mark provider as unhealthy
        this.healthChecks.set(provider, {
          status: "unhealthy",
          lastCheck: new Date(),
        });

        // Continue to next provider for fallback
        continue;
      }
    }

    // All providers failed
    throw new Error(`All AI providers failed. Last error: ${lastError?.message || "Unknown error"}`);
  }

  private getAvailableProviders(preferredProvider?: string): Array<[string, AiProviderConfig]> {
    const configs = Array.from(this.configs.entries())
      .filter(([provider, config]) => {
        if (!config.active) return false;
        
        const health = this.healthChecks.get(provider);
        return !health || health.status === "healthy";
      })
      .sort(([providerA, configA], [providerB, configB]) => {
        // Prioritize preferred provider
        if (preferredProvider) {
          if (providerA === preferredProvider) return -1;
          if (providerB === preferredProvider) return 1;
        }
        // Then sort by priority
        return configA.priority - configB.priority;
      });

    return configs;
  }

  private async makeApiRequest(provider: string, config: AiProviderConfig, request: AiRequest): Promise<Omit<AiResponse, "provider" | "model" | "requestDurationMs" | "cost">> {
    const startTime = Date.now();
    
    if (provider === "deepseek") {
      return this.makeDeepSeekRequest(config, request);
    } else if (provider === "openai") {
      return this.makeOpenAiRequest(config, request);
    } else {
      throw new Error(`Unsupported provider: ${provider}`);
    }
  }

  private async makeDeepSeekRequest(config: AiProviderConfig, request: AiRequest): Promise<Omit<AiResponse, "provider" | "model" | "requestDurationMs" | "cost">> {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: request.messages,
        temperature: request.temperature || config.temperature,
        max_tokens: request.maxTokens || config.maxTokens,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`DeepSeek API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    
    return {
      content: data.choices[0].message.content,
      usage: {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens,
      },
    };
  }

  private async makeOpenAiRequest(config: AiProviderConfig, request: AiRequest): Promise<Omit<AiResponse, "provider" | "model" | "requestDurationMs" | "cost">> {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: request.messages,
        temperature: request.temperature || config.temperature,
        max_tokens: request.maxTokens || config.maxTokens,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    
    return {
      content: data.choices[0].message.content,
      usage: {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens,
      },
    };
  }

  private calculateCost(model: string, usage: { promptTokens: number; completionTokens: number }): number {
    const pricing = COST_PER_TOKEN[model as keyof typeof COST_PER_TOKEN];
    if (!pricing) {
      console.warn(`No pricing information for model: ${model}`);
      return 0;
    }

    const inputCost = usage.promptTokens * pricing.input;
    const outputCost = usage.completionTokens * pricing.output;
    return inputCost + outputCost;
  }

  private async trackUsage(usage: any): Promise<void> {
    try {
      await storage.trackAiUsage({
        id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...usage,
      });
    } catch (error) {
      console.error("Failed to track AI usage:", error);
    }
  }

  // Public API methods
  async generateLesson(
    childId: string,
    userId: string,
    subject: string,
    ageBand: string,
    learningObjectives: string[],
    additionalContext?: string
  ): Promise<AiResponse> {
    const prompt = `Create an engaging lesson for a child aged ${ageBand} on the subject of ${subject}.

Learning Objectives:
${learningObjectives.map(obj => `- ${obj}`).join("\\n")}

${additionalContext ? `Additional Context: ${additionalContext}` : ""}

Please create a structured lesson with:
1. Introduction to the topic
2. Main learning activities (3-4 activities)
3. Interactive elements or questions
4. Summary and key takeaways

Make it age-appropriate, engaging, and educational. Format as JSON with clear sections.`;

    return this.generateContent(
      {
        messages: [
          {
            role: "system",
            content: "You are an expert educational content creator specializing in child-friendly learning materials. Create engaging, age-appropriate lessons that promote active learning.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        maxTokens: 2000,
      },
      {
        childId,
        userId,
        interactionType: "lesson_generation",
        subject,
        ageBand,
      }
    );
  }

  async provideFeedback(
    childId: string,
    userId: string,
    childResponse: string,
    lessonContext: string,
    correctAnswer?: string
  ): Promise<AiResponse> {
    const prompt = `Provide encouraging and constructive feedback for a child's response.

Lesson Context: ${lessonContext}
Child's Response: ${childResponse}
${correctAnswer ? `Correct Answer: ${correctAnswer}` : ""}

Please provide:
1. Positive encouragement
2. Gentle guidance if the answer needs improvement
3. Suggestions for next steps
4. Age-appropriate language

Keep the tone supportive and motivating.`;

    return this.generateContent(
      {
        messages: [
          {
            role: "system",
            content: "You are a patient and encouraging teacher who provides constructive feedback to help children learn and grow. Always be positive and supportive.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.6,
        maxTokens: 500,
      },
      {
        childId,
        userId,
        interactionType: "feedback",
      }
    );
  }

  async generateAssessment(
    childId: string,
    userId: string,
    subject: string,
    ageBand: string,
    topics: string[]
  ): Promise<AiResponse> {
    const prompt = `Create an age-appropriate assessment for a child aged ${ageBand} covering ${subject}.

Topics to assess:
${topics.map(topic => `- ${topic}`).join("\\n")}

Create 5-7 questions that:
1. Are age-appropriate and engaging
2. Test understanding of the key concepts
3. Include different question types (multiple choice, short answer, creative)
4. Have clear correct answers
5. Are formatted as JSON

Make it fun and not intimidating for the child.`;

    return this.generateContent(
      {
        messages: [
          {
            role: "system",
            content: "You are an expert in creating age-appropriate assessments that help evaluate learning while maintaining a positive experience for children.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        maxTokens: 1500,
      },
      {
        childId,
        userId,
        interactionType: "assessment",
        subject,
        ageBand,
      }
    );
  }

  // Health and monitoring methods
  getHealthStatus(): Record<string, { status: string; lastCheck: Date }> {
    const status: Record<string, { status: string; lastCheck: Date }> = {};
    
    this.healthChecks.forEach((health, provider) => {
      status[provider] = health;
    });
    
    return status;
  }

  async getUsageStats(childId: string): Promise<{ totalTokens: number; totalCost: number; requestCount: number }> {
    return storage.getAiUsageStats(childId);
  }
}

// Export singleton instance
export const aiService = new AiServiceManager();