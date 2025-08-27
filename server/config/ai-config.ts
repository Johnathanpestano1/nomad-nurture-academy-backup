import { z } from 'zod';

// Environment validation schema
const aiConfigSchema = z.object({
  DEEPSEEK_API_KEY: z.string().min(1, "DeepSeek API key is required"),
  OPENAI_API_KEY: z.string().min(1, "OpenAI API key is required"),
});

// Validate environment variables on startup
export function validateAiEnvironment() {
  try {
    const config = aiConfigSchema.parse({
      DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY,
      OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    });
    return config;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingKeys = error.errors.map(e => e.path.join('.'));
      throw new Error(`Missing required AI API keys: ${missingKeys.join(', ')}`);
    }
    throw error;
  }
}

// AI Provider types
export type AIProvider = 'deepseek' | 'openai';

export interface AIProviderConfig {
  name: string;
  endpoint: string;
  model: string;
  apiKey: string;
  maxTokens: number;
  rateLimit: {
    requestsPerMinute: number;
    tokensPerMinute: number;
  };
  timeout: number;
  retryConfig: {
    maxRetries: number;
    retryDelay: number;
    backoffMultiplier: number;
  };
  costPerToken: {
    input: number;  // Cost per input token in USD
    output: number; // Cost per output token in USD
  };
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cost: number;
  provider: AIProvider;
  model: string;
  timestamp: Date;
}

// Validate environment on module load
const envConfig = validateAiEnvironment();

// DeepSeek V3.1 Configuration
export const DEEPSEEK_CONFIG: AIProviderConfig = {
  name: "DeepSeek V3.1",
  endpoint: "https://api.deepseek.com/v1/chat/completions",
  model: "deepseek-chat",
  apiKey: envConfig.DEEPSEEK_API_KEY,
  maxTokens: 8192,
  rateLimit: {
    requestsPerMinute: 100,
    tokensPerMinute: 200000,
  },
  timeout: 30000, // 30 seconds
  retryConfig: {
    maxRetries: 3,
    retryDelay: 1000, // 1 second
    backoffMultiplier: 2,
  },
  costPerToken: {
    input: 0.00000014,  // $0.14 per 1M input tokens
    output: 0.00000028, // $0.28 per 1M output tokens
  },
};

// OpenAI GPT-4o Configuration
export const OPENAI_CONFIG: AIProviderConfig = {
  name: "OpenAI GPT-4o",
  endpoint: "https://api.openai.com/v1/chat/completions",
  model: "gpt-4o",
  apiKey: envConfig.OPENAI_API_KEY,
  maxTokens: 4096,
  rateLimit: {
    requestsPerMinute: 60,
    tokensPerMinute: 150000,
  },
  timeout: 45000, // 45 seconds
  retryConfig: {
    maxRetries: 3,
    retryDelay: 2000, // 2 seconds
    backoffMultiplier: 2,
  },
  costPerToken: {
    input: 0.0000025,  // $2.5 per 1M input tokens
    output: 0.00001,   // $10 per 1M output tokens
  },
};

// Combined configuration map
export const AI_PROVIDERS: Record<AIProvider, AIProviderConfig> = {
  deepseek: DEEPSEEK_CONFIG,
  openai: OPENAI_CONFIG,
};

// Default provider selection based on use case
export const DEFAULT_PROVIDERS = {
  tutoring: 'deepseek' as AIProvider,      // Cost-effective for tutoring
  assessment: 'deepseek' as AIProvider,     // Good for assessments
  voice: 'openai' as AIProvider,           // Better for voice interactions
  premium: 'openai' as AIProvider,         // Premium experience
} as const;

// Token usage calculation utilities
export function calculateTokenCost(usage: Omit<TokenUsage, 'cost' | 'timestamp'>, provider: AIProvider): TokenUsage {
  const config = AI_PROVIDERS[provider];
  const inputCost = usage.inputTokens * config.costPerToken.input;
  const outputCost = usage.outputTokens * config.costPerToken.output;
  const totalCost = inputCost + outputCost;

  return {
    ...usage,
    cost: totalCost,
    timestamp: new Date(),
  };
}

// Provider health status
export interface ProviderHealth {
  provider: AIProvider;
  status: 'healthy' | 'degraded' | 'down';
  responseTime: number;
  lastChecked: Date;
  errorMessage?: string;
}

// Rate limiting state management
export interface RateLimitState {
  provider: AIProvider;
  windowStart: Date;
  requestCount: number;
  tokenCount: number;
}

// Error types for AI operations
export class AIProviderError extends Error {
  constructor(
    public provider: AIProvider,
    public statusCode?: number,
    public retryable: boolean = false,
    message?: string
  ) {
    super(message || `AI Provider ${provider} error`);
    this.name = 'AIProviderError';
  }
}

export class RateLimitError extends AIProviderError {
  constructor(provider: AIProvider, resetTime?: Date) {
    super(provider, 429, true, `Rate limit exceeded for ${provider}. Reset at: ${resetTime?.toISOString()}`);
    this.name = 'RateLimitError';
  }
}

export class TokenLimitError extends AIProviderError {
  constructor(provider: AIProvider, requestedTokens: number, maxTokens: number) {
    super(provider, 400, false, `Token limit exceeded: requested ${requestedTokens}, max ${maxTokens}`);
    this.name = 'TokenLimitError';
  }
}

// Configuration validation
export function validateProviderConfig(provider: AIProvider): boolean {
  const config = AI_PROVIDERS[provider];
  if (!config) return false;
  if (!config.apiKey || config.apiKey.length < 10) return false;
  if (!config.endpoint || !config.model) return false;
  return true;
}

// Get recommended provider based on usage context
export function getRecommendedProvider(
  context: keyof typeof DEFAULT_PROVIDERS,
  fallbackProvider?: AIProvider
): AIProvider {
  const primary = DEFAULT_PROVIDERS[context];
  
  // Check if primary provider is healthy
  if (validateProviderConfig(primary)) {
    return primary;
  }
  
  // Fall back to alternative
  if (fallbackProvider && validateProviderConfig(fallbackProvider)) {
    return fallbackProvider;
  }
  
  // Last resort: find any working provider
  for (const [providerKey, config] of Object.entries(AI_PROVIDERS)) {
    if (validateProviderConfig(providerKey as AIProvider)) {
      return providerKey as AIProvider;
    }
  }
  
  throw new Error('No healthy AI providers available');
}

// Logging configuration for AI operations
export const AI_LOGGING_CONFIG = {
  logRequests: process.env.NODE_ENV === 'development',
  logTokenUsage: true,
  logErrors: true,
  logResponseTimes: true,
  maskApiKeys: true,
};