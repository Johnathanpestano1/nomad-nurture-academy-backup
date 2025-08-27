import { Router, Request, Response } from 'express';
import { AIProvider, AI_PROVIDERS, ProviderHealth } from '../config/ai-config';
import { aiClient } from '../services/ai-client';
import { getRateLimitInfo } from '../middleware/ai-rate-limiter';

const router = Router();

// Health check cache (avoid too frequent health checks)
const healthCache = new Map<AIProvider, { health: ProviderHealth; timestamp: number }>();
const HEALTH_CACHE_TTL = 30000; // 30 seconds

// Individual provider health check
router.get('/health/:provider', async (req: Request, res: Response) => {
  try {
    const provider = req.params.provider as AIProvider;
    
    if (!AI_PROVIDERS[provider]) {
      return res.status(400).json({
        error: 'Invalid AI provider',
        validProviders: Object.keys(AI_PROVIDERS),
      });
    }
    
    // Check cache first
    const cached = healthCache.get(provider);
    const now = Date.now();
    
    if (cached && (now - cached.timestamp) < HEALTH_CACHE_TTL) {
      return res.json(cached.health);
    }
    
    // Perform health check
    const healthResult = await aiClient.healthCheck(provider);
    
    const health: ProviderHealth = {
      provider,
      status: healthResult.status,
      responseTime: healthResult.responseTime,
      lastChecked: new Date(),
      errorMessage: healthResult.error,
    };
    
    // Cache the result
    healthCache.set(provider, { health, timestamp: now });
    
    res.json(health);
  } catch (error: any) {
    res.status(500).json({
      error: 'Health check failed',
      message: error.message,
    });
  }
});

// All providers health check
router.get('/health', async (req: Request, res: Response) => {
  try {
    const providers = Object.keys(AI_PROVIDERS) as AIProvider[];
    const healthPromises = providers.map(async (provider) => {
      try {
        // Check cache first
        const cached = healthCache.get(provider);
        const now = Date.now();
        
        if (cached && (now - cached.timestamp) < HEALTH_CACHE_TTL) {
          return cached.health;
        }
        
        // Perform health check
        const healthResult = await aiClient.healthCheck(provider);
        
        const health: ProviderHealth = {
          provider,
          status: healthResult.status,
          responseTime: healthResult.responseTime,
          lastChecked: new Date(),
          errorMessage: healthResult.error,
        };
        
        // Cache the result
        healthCache.set(provider, { health, timestamp: now });
        
        return health;
      } catch (error: any) {
        return {
          provider,
          status: 'down' as const,
          responseTime: -1,
          lastChecked: new Date(),
          errorMessage: error.message,
        };
      }
    });
    
    const healthResults = await Promise.all(healthPromises);
    
    const overallStatus = healthResults.every(h => h.status === 'healthy') 
      ? 'healthy' 
      : healthResults.some(h => h.status !== 'down')
      ? 'degraded'
      : 'down';
    
    res.json({
      overallStatus,
      providers: healthResults,
      timestamp: new Date(),
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Health check failed',
      message: error.message,
    });
  }
});

// Rate limit status for a provider
router.get('/rate-limits/:provider', (req: Request, res: Response) => {
  try {
    const provider = req.params.provider as AIProvider;
    const userId = (req as any).userId || req.ip;
    
    if (!AI_PROVIDERS[provider]) {
      return res.status(400).json({
        error: 'Invalid AI provider',
        validProviders: Object.keys(AI_PROVIDERS),
      });
    }
    
    const rateLimitInfo = getRateLimitInfo(provider, userId);
    res.json(rateLimitInfo);
  } catch (error: any) {
    res.status(500).json({
      error: 'Failed to get rate limit info',
      message: error.message,
    });
  }
});

// All providers rate limit status
router.get('/rate-limits', (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId || req.ip;
    const providers = Object.keys(AI_PROVIDERS) as AIProvider[];
    
    const rateLimits = providers.reduce((acc, provider) => {
      acc[provider] = getRateLimitInfo(provider, userId);
      return acc;
    }, {} as Record<AIProvider, any>);
    
    res.json({
      userId,
      rateLimits,
      timestamp: new Date(),
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Failed to get rate limits',
      message: error.message,
    });
  }
});

// Provider configuration info (without API keys)
router.get('/config', (req: Request, res: Response) => {
  try {
    const configs = Object.entries(AI_PROVIDERS).reduce((acc, [provider, config]) => {
      acc[provider as AIProvider] = {
        name: config.name,
        model: config.model,
        maxTokens: config.maxTokens,
        rateLimit: config.rateLimit,
        timeout: config.timeout,
        costPerToken: config.costPerToken,
        retryConfig: config.retryConfig,
      };
      return acc;
    }, {} as Record<AIProvider, Partial<typeof AI_PROVIDERS[AIProvider]>>);
    
    res.json({
      providers: configs,
      timestamp: new Date(),
    });
  } catch (error: any) {
    res.status(500).json({
      error: 'Failed to get configurations',
      message: error.message,
    });
  }
});

export default router;