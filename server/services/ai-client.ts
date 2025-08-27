import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { 
  AIProvider, 
  AIProviderConfig, 
  AI_PROVIDERS, 
  AIProviderError, 
  TokenUsage, 
  calculateTokenCost,
  AI_LOGGING_CONFIG 
} from '../config/ai-config';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionRequest {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stream?: boolean;
}

export interface ChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface AIClientResponse {
  content: string;
  usage: TokenUsage;
  provider: AIProvider;
  model: string;
  responseTime: number;
}

class AIClient {
  private clients: Map<AIProvider, AxiosInstance> = new Map();
  
  constructor() {
    this.initializeClients();
  }
  
  private initializeClients() {
    for (const [provider, config] of Object.entries(AI_PROVIDERS)) {
      const client = axios.create({
        baseURL: config.endpoint.replace('/chat/completions', ''),
        timeout: config.timeout,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
        },
      });
      
      // Add request/response interceptors for logging
      if (AI_LOGGING_CONFIG.logRequests) {
        client.interceptors.request.use((config: any) => {
          console.log(`[AI-${provider.toUpperCase()}] Request:`, {
            url: config.url,
            method: config.method,
            data: config.data ? 'REDACTED' : undefined,
          });
          return config;
        });
      }
      
      client.interceptors.response.use(
        (response: any) => {
          if (AI_LOGGING_CONFIG.logResponseTimes) {
            console.log(`[AI-${provider.toUpperCase()}] Response: ${response.status}`);
          }
          return response;
        },
        (error: any) => {
          if (AI_LOGGING_CONFIG.logErrors) {
            console.error(`[AI-${provider.toUpperCase()}] Error:`, {
              status: error.response?.status,
              message: error.message,
              data: error.response?.data,
            });
          }
          return Promise.reject(error);
        }
      );
      
      this.clients.set(provider as AIProvider, client);
    }
  }
  
  async chatCompletion(
    provider: AIProvider,
    request: ChatCompletionRequest,
    retryCount = 0
  ): Promise<AIClientResponse> {
    const config = AI_PROVIDERS[provider];
    const client = this.clients.get(provider);
    
    if (!client) {
      throw new AIProviderError(provider, undefined, false, 'Client not initialized');
    }
    
    const startTime = Date.now();
    
    try {
      // Validate token limits
      const estimatedInputTokens = this.estimateTokens(request.messages);
      const requestedMaxTokens = request.maxTokens || config.maxTokens;
      
      if (estimatedInputTokens + requestedMaxTokens > config.maxTokens * 1.5) {
        throw new AIProviderError(
          provider, 
          400, 
          false, 
          `Token limit would be exceeded: ~${estimatedInputTokens} input + ${requestedMaxTokens} max output`
        );
      }
      
      // Prepare request payload
      const payload = this.formatRequest(provider, request, config);
      
      // Make the API call
      const response: AxiosResponse<ChatCompletionResponse> = await client.post('/chat/completions', payload);
      const responseTime = Date.now() - startTime;
      
      // Extract response content
      const content = response.data.choices[0]?.message?.content || '';
      
      // Calculate token usage and cost
      const usage = calculateTokenCost({
        inputTokens: response.data.usage.prompt_tokens,
        outputTokens: response.data.usage.completion_tokens,
        totalTokens: response.data.usage.total_tokens,
        provider,
        model: response.data.model,
      }, provider);
      
      // Log token usage
      if (AI_LOGGING_CONFIG.logTokenUsage) {
        console.log(`[AI-${provider.toUpperCase()}] Token usage:`, {
          input: usage.inputTokens,
          output: usage.outputTokens,
          total: usage.totalTokens,
          cost: `$${usage.cost.toFixed(6)}`,
        });
      }
      
      return {
        content,
        usage,
        provider,
        model: response.data.model,
        responseTime,
      };
      
    } catch (error: any) {
      const responseTime = Date.now() - startTime;
      
      // Handle rate limiting
      if (error.response?.status === 429) {
        const retryAfter = error.response.headers['retry-after'];
        const resetTime = retryAfter ? new Date(Date.now() + parseInt(retryAfter) * 1000) : undefined;
        throw new AIProviderError(provider, 429, true, `Rate limited. Retry after: ${resetTime?.toISOString()}`);
      }
      
      // Handle retryable errors
      if (this.isRetryableError(error) && retryCount < config.retryConfig.maxRetries) {
        const delay = config.retryConfig.retryDelay * Math.pow(config.retryConfig.backoffMultiplier, retryCount);
        
        console.log(`[AI-${provider.toUpperCase()}] Retrying in ${delay}ms (attempt ${retryCount + 1}/${config.retryConfig.maxRetries})`);
        
        await this.sleep(delay);
        return this.chatCompletion(provider, request, retryCount + 1);
      }
      
      // Transform to standard error
      throw new AIProviderError(
        provider,
        error.response?.status,
        this.isRetryableError(error),
        error.response?.data?.error?.message || error.message
      );
    }
  }
  
  private formatRequest(provider: AIProvider, request: ChatCompletionRequest, config: AIProviderConfig) {
    const basePayload = {
      model: config.model,
      messages: request.messages,
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens ?? Math.min(config.maxTokens, 4096),
      top_p: request.topP ?? 1,
      stream: request.stream ?? false,
    };
    
    // Provider-specific formatting
    if (provider === 'deepseek') {
      return {
        ...basePayload,
        // DeepSeek specific parameters
        stop: null,
      };
    } else if (provider === 'openai') {
      return {
        ...basePayload,
        // OpenAI specific parameters
        presence_penalty: 0,
        frequency_penalty: 0,
      };
    }
    
    return basePayload;
  }
  
  private estimateTokens(messages: ChatMessage[]): number {
    // Rough token estimation: ~4 characters per token
    const totalChars = messages.reduce((sum, msg) => sum + msg.content.length, 0);
    return Math.ceil(totalChars / 4);
  }
  
  private isRetryableError(error: any): boolean {
    if (!error.response) return true; // Network errors are retryable
    
    const status = error.response.status;
    return status >= 500 || status === 408 || status === 429;
  }
  
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  // Health check for a specific provider
  async healthCheck(provider: AIProvider): Promise<{
    status: 'healthy' | 'degraded' | 'down';
    responseTime: number;
    error?: string;
  }> {
    const startTime = Date.now();
    
    try {
      const testRequest: ChatCompletionRequest = {
        messages: [{ role: 'user', content: 'Hello' }],
        maxTokens: 5,
        temperature: 0,
      };
      
      await this.chatCompletion(provider, testRequest);
      const responseTime = Date.now() - startTime;
      
      return {
        status: responseTime < 5000 ? 'healthy' : 'degraded',
        responseTime,
      };
    } catch (error: any) {
      const responseTime = Date.now() - startTime;
      
      return {
        status: 'down',
        responseTime,
        error: error.message,
      };
    }
  }
}

// Singleton instance
export const aiClient = new AIClient();