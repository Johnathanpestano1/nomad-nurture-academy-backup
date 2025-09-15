import { Router } from 'express';
import { createAIRateLimiter, globalAIRateLimiter } from '../middleware/ai-rate-limiter';
import { aiClient } from '../services/ai-client';
import { tokenTracker } from '../services/token-tracker';
import { AIProvider, getRecommendedProvider } from '../config/ai-config';
import { isAuthenticated } from '../replitAuth';
import { requireActiveSubscription, requireGlobalCitizenPlan, type AuthenticatedRequest } from '../middleware/subscription-guard';

const router = Router();

// AI Chat Endpoint with Provider Selection and Tracking - SECURITY FIX: Requires premium subscription
router.post('/:provider', isAuthenticated, requireGlobalCitizenPlan, createAIRateLimiter('deepseek'), async (req, res) => {
  try {
    const provider = req.params.provider as AIProvider;
    const { messages, temperature, maxTokens, context = 'general' } = req.body;
    const userId = (req.user as any)?.claims?.sub || req.ip;
    
    // Get chat completion from AI client
    const result = await aiClient.chatCompletion(provider, {
      messages,
      temperature,
      maxTokens,
    });
    
    // Track token usage
    const usageRecord = tokenTracker.recordUsage(result.usage, {
      userId,
      context,
      sessionId: req.headers['x-session-id'] as string,
    });
    
    res.json({
      content: result.content,
      provider: result.provider,
      model: result.model,
      responseTime: result.responseTime,
      usage: {
        tokens: result.usage.totalTokens,
        cost: result.usage.cost,
      },
    });
  } catch (error: any) {
    console.error('AI Chat error:', error);
    res.status(error.statusCode || 500).json({
      error: error.message,
      provider: req.params.provider,
      retryable: error.retryable || false,
    });
  }
});

// Smart AI Chat with Automatic Provider Selection - SECURITY FIX: Requires premium subscription  
router.post('/smart', isAuthenticated, requireGlobalCitizenPlan, globalAIRateLimiter, async (req, res) => {
  try {
    const { messages, context = 'tutoring', temperature, maxTokens } = req.body;
    const userId = (req.user as any)?.claims?.sub || req.ip;
    
    // Get recommended provider based on context
    const provider = getRecommendedProvider(context as any);
    
    // Apply provider-specific rate limiting
    const rateLimiter = createAIRateLimiter(provider);
    await new Promise((resolve, reject) => {
      rateLimiter(req, res, (err: any) => {
        if (err) reject(err);
        else resolve(true);
      });
    });
    
    // Get chat completion
    const result = await aiClient.chatCompletion(provider, {
      messages,
      temperature,
      maxTokens,
    });
    
    // Track usage
    const usageRecord = tokenTracker.recordUsage(result.usage, {
      userId,
      context,
      sessionId: req.headers['x-session-id'] as string,
    });
    
    res.json({
      content: result.content,
      provider: result.provider,
      model: result.model,
      responseTime: result.responseTime,
      usage: {
        tokens: result.usage.totalTokens,
        cost: result.usage.cost,
      },
      selectedProvider: provider,
    });
  } catch (error: any) {
    console.error('Smart AI Chat error:', error);
    res.status(error.statusCode || 500).json({
      error: error.message,
      retryable: error.retryable || false,
    });
  }
});

// Token Usage Analytics
router.get('/usage/summary', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { days = 7 } = req.query;
    
    const startDate = new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000);
    const summaries = tokenTracker.getUsageSummary({
      userId,
      startDate,
    });
    
    res.json({
      summaries,
      timeframe: { days: parseInt(days), startDate },
    });
  } catch (error: any) {
    console.error('Usage summary error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Usage Limits Check
router.get('/usage/limits', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { timeframe = 'hour' } = req.query;
    
    const limits = tokenTracker.checkUsageLimits(userId, timeframe as any);
    
    res.json({ limits, timeframe });
  } catch (error: any) {
    console.error('Usage limits error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Cost Breakdown
router.get('/usage/costs', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { days = 7 } = req.query;
    
    const breakdown = tokenTracker.getCostBreakdown(userId, parseInt(days));
    
    res.json({ breakdown, days: parseInt(days) });
  } catch (error: any) {
    console.error('Cost breakdown error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;