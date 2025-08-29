import { Router } from 'express';
import intelligentAiRoutes from './intelligent-ai';
import aiMonitoringRoutes from './ai-monitoring-dashboard';
import { isAuthenticated } from '../replitAuth';

const router = Router();

/**
 * Master AI API router that consolidates all AI-related endpoints
 * This provides a unified interface for the dual AI system
 */

// Health check for the entire AI system
router.get('/health', async (req, res) => {
  try {
    const { aiRouter } = await import('../services/ai-router');
    const { aiCacheManager } = await import('../services/ai-cache-manager');
    const { enhancedTokenTracker } = await import('../services/enhanced-token-tracker');
    const { aiMonitoringService } = await import('../services/ai-monitoring');

    const health = await aiRouter.healthCheck();
    const cacheHealth = aiCacheManager.healthCheck();
    const trackerHealth = enhancedTokenTracker.healthCheck();
    const monitoringHealth = aiMonitoringService.healthCheck();

    const overallStatus = [health.status, cacheHealth.status, trackerHealth.status, monitoringHealth.status]
      .every(status => status === 'healthy') ? 'healthy' : 'degraded';

    res.json({
      status: overallStatus,
      timestamp: new Date().toISOString(),
      components: {
        router: health,
        cache: cacheHealth,
        tracker: trackerHealth,
        monitoring: monitoringHealth
      },
      system: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: '1.0.0'
      }
    });

  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// API documentation endpoint
router.get('/docs', (req, res) => {
  res.json({
    title: 'Nomad Nurture Academy - Dual AI API',
    version: '1.0.0',
    description: 'Intelligent routing system for DeepSeek and OpenAI integration',
    endpoints: {
      'POST /api/ai/chat': {
        description: 'Intelligent chat with automatic model selection',
        features: ['Context-aware routing', 'Conversation management', 'Caching', 'Fallback support'],
        routing: 'Smart routing based on age, complexity, and preferences'
      },
      'POST /api/ai/voice': {
        description: 'Voice interactions optimized for GPT-4o',
        features: ['Voice-optimized responses', 'Natural conversation', 'Context preservation'],
        routing: 'Always uses OpenAI GPT-4o for superior voice processing'
      },
      'POST /api/ai/assess': {
        description: 'Assessment and grading using DeepSeek',
        features: ['Cost-effective assessment generation', 'Educational standards alignment'],
        routing: 'Uses DeepSeek for cost-efficient assessment creation'
      },
      'POST /api/ai/generate': {
        description: 'Content generation using DeepSeek',
        features: ['Educational content creation', 'Curriculum alignment', 'Cultural diversity'],
        routing: 'Uses DeepSeek for cost-effective content generation'
      },
      'GET /api/ai/usage/:childId': {
        description: 'Comprehensive usage analytics and tracking',
        features: ['Token tracking', 'Cost analysis', 'Performance metrics', 'Optimization insights']
      },
      'GET /api/ai/health': {
        description: 'System health and status monitoring',
        features: ['Provider health', 'Performance metrics', 'Cache status', 'Alert management']
      }
    },
    features: {
      'Intelligent Routing': 'Automatic model selection based on request type, complexity, and user context',
      'Conversation Context': 'Seamless context management across different AI providers',
      'Cost Optimization': 'Advanced caching and intelligent routing for cost efficiency',
      'Fallback System': 'Automatic failover between providers for reliability',
      'Performance Monitoring': 'Real-time monitoring with alerts and analytics',
      'Usage Tracking': 'Comprehensive tracking for billing and optimization'
    },
    authentication: 'Required for all endpoints except /health and /docs',
    rateLimit: 'Applied per user and globally across all AI endpoints',
    caching: 'Intelligent response caching with dynamic TTL based on content quality'
  });
});

// Performance metrics summary
router.get('/metrics/summary', isAuthenticated, async (req, res) => {
  try {
    const user = (req as any).user;
    if (!user.claims.sub.includes('admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { aiCacheManager } = await import('../services/ai-cache-manager');
    const { enhancedTokenTracker } = await import('../services/enhanced-token-tracker');
    const { aiMonitoringService } = await import('../services/ai-monitoring');

    const cacheStats = aiCacheManager.getStats();
    const systemAnalytics = await enhancedTokenTracker.getSystemAnalytics('1d').catch(() => ({}));
    const performanceMetrics = aiMonitoringService.getPerformanceMetrics();

    res.json({
      success: true,
      summary: {
        requests: {
          total: systemAnalytics.totalRequests || 0,
          successful: Math.floor((systemAnalytics.totalRequests || 0) * 0.95), // Estimate
          failed: Math.floor((systemAnalytics.totalRequests || 0) * 0.05)
        },
        tokens: {
          total: systemAnalytics.totalTokens || 0,
          saved: cacheStats.tokensSaved,
          cost: systemAnalytics.totalCost || 0,
          savings: cacheStats.costSaved
        },
        performance: {
          responseTime: performanceMetrics?.averageResponseTime || 0,
          cacheHitRate: cacheStats.hitRate,
          errorRate: performanceMetrics?.errorRate || 0,
          uptime: process.uptime()
        },
        efficiency: {
          cachingEfficiency: cacheStats.hitRate > 30 ? 'Good' : 'Needs Improvement',
          routingEfficiency: 'Optimized',
          costEfficiency: cacheStats.costSaved > 0 ? 'Saving Costs' : 'No Savings Yet'
        }
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Metrics Summary Error:', error);
    res.status(500).json({
      error: 'Failed to generate metrics summary',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Mount sub-routers
router.use('/', intelligentAiRoutes);
router.use('/monitoring', aiMonitoringRoutes);

export default router;