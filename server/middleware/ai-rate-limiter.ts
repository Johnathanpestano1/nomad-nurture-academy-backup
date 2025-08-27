import { Request, Response, NextFunction } from 'express';
import { AIProvider, AI_PROVIDERS, RateLimitState, RateLimitError } from '../config/ai-config';

// In-memory rate limit tracking (in production, use Redis)
const rateLimitStore = new Map<string, RateLimitState>();

// Clean up expired rate limit entries every 5 minutes
setInterval(() => {
  const now = new Date();
  for (const [key, state] of Array.from(rateLimitStore.entries())) {
    const windowAge = now.getTime() - state.windowStart.getTime();
    if (windowAge > 60000) { // 1 minute window
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

interface RateLimitRequest extends Request {
  aiProvider?: AIProvider;
  estimatedTokens?: number;
  userId?: string;
}

export function createAIRateLimiter(provider: AIProvider) {
  const config = AI_PROVIDERS[provider];
  
  return (req: RateLimitRequest, res: Response, next: NextFunction) => {
    const userId = req.userId || req.ip;
    const key = `${provider}:${userId}`;
    const now = new Date();
    
    // Get or create rate limit state
    let state = rateLimitStore.get(key);
    if (!state || (now.getTime() - state.windowStart.getTime()) > 60000) {
      // Create new 1-minute window
      state = {
        provider,
        windowStart: now,
        requestCount: 0,
        tokenCount: 0,
      };
    }
    
    // Check request rate limit
    if (state.requestCount >= config.rateLimit.requestsPerMinute) {
      const resetTime = new Date(state.windowStart.getTime() + 60000);
      res.status(429).json({
        error: 'Rate limit exceeded',
        provider,
        resetTime: resetTime.toISOString(),
        limit: config.rateLimit.requestsPerMinute,
        type: 'requests',
      });
      return;
    }
    
    // Check token rate limit (if estimated tokens provided)
    const estimatedTokens = req.estimatedTokens || 1000; // Default estimate
    if (state.tokenCount + estimatedTokens > config.rateLimit.tokensPerMinute) {
      const resetTime = new Date(state.windowStart.getTime() + 60000);
      res.status(429).json({
        error: 'Token rate limit exceeded',
        provider,
        resetTime: resetTime.toISOString(),
        limit: config.rateLimit.tokensPerMinute,
        type: 'tokens',
      });
      return;
    }
    
    // Update counters
    state.requestCount++;
    state.tokenCount += estimatedTokens;
    rateLimitStore.set(key, state);
    
    // Add rate limit headers
    res.set({
      'X-RateLimit-Provider': provider,
      'X-RateLimit-Requests-Remaining': String(config.rateLimit.requestsPerMinute - state.requestCount),
      'X-RateLimit-Tokens-Remaining': String(config.rateLimit.tokensPerMinute - state.tokenCount),
      'X-RateLimit-Reset': String(Math.ceil((state.windowStart.getTime() + 60000) / 1000)),
    });
    
    // Store provider for downstream middleware
    req.aiProvider = provider;
    next();
  };
}

// Global rate limiter that applies to all AI operations
export function globalAIRateLimiter(req: RateLimitRequest, res: Response, next: NextFunction) {
  const userId = req.userId || req.ip;
  const key = `global:${userId}`;
  const now = new Date();
  
  let state = rateLimitStore.get(key);
  if (!state || (now.getTime() - state.windowStart.getTime()) > 60000) {
    state = {
      provider: 'deepseek', // Default for typing
      windowStart: now,
      requestCount: 0,
      tokenCount: 0,
    };
  }
  
  // Global limits (more generous than individual providers)
  const globalLimits = {
    requestsPerMinute: 200,
    tokensPerMinute: 300000,
  };
  
  if (state.requestCount >= globalLimits.requestsPerMinute) {
    res.status(429).json({
      error: 'Global AI rate limit exceeded',
      resetTime: new Date(state.windowStart.getTime() + 60000).toISOString(),
      limit: globalLimits.requestsPerMinute,
      type: 'global-requests',
    });
    return;
  }
  
  state.requestCount++;
  rateLimitStore.set(key, state);
  
  next();
}

// Rate limit info endpoint
export function getRateLimitInfo(provider: AIProvider, userId: string) {
  const key = `${provider}:${userId}`;
  const state = rateLimitStore.get(key);
  const config = AI_PROVIDERS[provider];
  
  if (!state) {
    return {
      provider,
      requestsRemaining: config.rateLimit.requestsPerMinute,
      tokensRemaining: config.rateLimit.tokensPerMinute,
      resetTime: null,
    };
  }
  
  const now = new Date();
  const windowAge = now.getTime() - state.windowStart.getTime();
  
  if (windowAge > 60000) {
    // Window expired
    return {
      provider,
      requestsRemaining: config.rateLimit.requestsPerMinute,
      tokensRemaining: config.rateLimit.tokensPerMinute,
      resetTime: null,
    };
  }
  
  return {
    provider,
    requestsRemaining: config.rateLimit.requestsPerMinute - state.requestCount,
    tokensRemaining: config.rateLimit.tokensPerMinute - state.tokenCount,
    resetTime: new Date(state.windowStart.getTime() + 60000),
  };
}