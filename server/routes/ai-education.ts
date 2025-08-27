import { Router } from 'express';
import { isAuthenticated } from '../replitAuth';
import { aiEducationService, InteractionType, SubscriptionTier } from '../services/ai-service';
import { z } from 'zod';

const router = Router();

// Validation schemas
const educationalQuerySchema = z.object({
  query: z.string().min(1).max(1000),
  interactionType: z.enum([
    'text-tutoring', 
    'voice-interaction', 
    'assessment', 
    'creative-writing', 
    'problem-solving', 
    'explanation', 
    'quiz',
    'conversation-practice'
  ]).optional().default('text-tutoring'),
  lessonContext: z.object({
    subject: z.string(),
    topic: z.string(),
    difficulty: z.number().min(1).max(5).default(3),
    objectives: z.array(z.string()).default([]),
    currentProgress: z.number().min(0).max(100).optional(),
    timeRemaining: z.number().min(1).optional(),
    activityType: z.enum(['lesson', 'practice', 'assessment', 'game']).optional()
  }),
  childProfile: z.object({
    id: z.string(),
    name: z.string(),
    age: z.number().min(2).max(18),
    grade: z.string().optional(),
    learningStyle: z.string().optional(),
    interests: z.array(z.string()).optional(),
    strengths: z.array(z.string()).optional(),
    challenges: z.array(z.string()).optional(),
    preferredLanguage: z.string().optional(),
    culturalBackground: z.string().optional()
  }),
  subscriptionTier: z.enum(['explorer', 'global-citizen', 'premium']).default('explorer')
});

// Process educational query with AI
router.post('/query', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const validatedData = educationalQuerySchema.parse(req.body);
    
    const {
      query,
      interactionType,
      lessonContext,
      childProfile,
      subscriptionTier
    } = validatedData;

    // Process the educational query
    const result = await aiEducationService.processEducationalQuery(
      childProfile.id,
      query,
      lessonContext,
      childProfile,
      interactionType,
      subscriptionTier
    );

    // Log successful interaction
    console.log(`✅ Educational query processed for child ${childProfile.name} (${childProfile.id})`);
    console.log(`📊 Tokens used: ${result.tokensUsed}, Cost: $${(result.costCents / 100).toFixed(4)}, Model: ${result.modelUsed}`);

    res.json({
      success: true,
      data: {
        response: result.response,
        modelUsed: result.modelUsed,
        conversationId: result.conversationId,
        usage: {
          tokensUsed: result.tokensUsed,
          costCents: result.costCents,
          processingTime: result.metadata.processingTime
        },
        educational: {
          tags: result.metadata.educationalTags,
          nextSuggestions: result.metadata.nextSuggestions,
          difficultyAdjustment: result.metadata.difficultyAdjustment
        }
      }
    });

  } catch (error: any) {
    console.error('❌ Educational query error:', error);
    
    // Handle specific error types
    if (error.message.includes('Usage limit reached')) {
      return res.status(429).json({
        success: false,
        error: 'Usage limit reached',
        message: error.message,
        type: 'USAGE_LIMIT_EXCEEDED'
      });
    }

    if (error.message.includes('failed')) {
      return res.status(503).json({
        success: false,
        error: 'AI service unavailable',
        message: 'Our AI tutoring service is temporarily unavailable. Please try again shortly.',
        type: 'SERVICE_UNAVAILABLE'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Processing failed',
      message: 'Failed to process educational query',
      type: 'PROCESSING_ERROR'
    });
  }
});

// Check usage limits for a child
router.get('/usage/:childId', isAuthenticated, async (req: any, res) => {
  try {
    const { childId } = req.params;
    const { tier = 'explorer' } = req.query;
    
    const usageLimit = await aiEducationService.checkUsageLimits(childId, tier as SubscriptionTier);
    const statistics = aiEducationService.getUsageStatistics(childId);

    res.json({
      success: true,
      data: {
        limits: usageLimit,
        statistics,
        warnings: usageLimit.isLimitReached ? ['Monthly conversation limit reached'] : []
      }
    });

  } catch (error: any) {
    console.error('❌ Usage check error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check usage limits',
      message: error.message
    });
  }
});

// Get optimal AI model recommendation
router.post('/model-recommendation', isAuthenticated, async (req: any, res) => {
  try {
    const {
      interactionType,
      childAge,
      subscriptionTier,
      modelPreference
    } = req.body;

    const recommendedModel = aiEducationService.selectAIModel(
      interactionType as InteractionType,
      childAge,
      subscriptionTier as SubscriptionTier,
      modelPreference
    );

    res.json({
      success: true,
      data: {
        recommendedModel,
        reasoning: `Selected ${recommendedModel} for ${interactionType} interaction`,
        alternatives: Object.keys(aiEducationService).filter(model => model !== recommendedModel)
      }
    });

  } catch (error: any) {
    console.error('❌ Model recommendation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get model recommendation',
      message: error.message
    });
  }
});

// Bulk usage analytics for parent dashboard
router.get('/analytics/:parentId', isAuthenticated, async (req: any, res) => {
  try {
    const { parentId } = req.params;
    const { childIds } = req.query; // Comma-separated child IDs
    
    if (!childIds) {
      return res.status(400).json({
        success: false,
        error: 'Missing child IDs',
        message: 'Please provide childIds query parameter'
      });
    }

    const childIdArray = childIds.split(',');
    const analytics: Record<string, any> = {};

    for (const childId of childIdArray) {
      const statistics = aiEducationService.getUsageStatistics(childId);
      const usageLimit = await aiEducationService.checkUsageLimits(childId, 'explorer'); // Default check
      
      analytics[childId] = {
        statistics,
        limits: usageLimit,
        status: usageLimit.isLimitReached ? 'limited' : 'active'
      };
    }

    res.json({
      success: true,
      data: {
        analytics,
        summary: {
          totalChildren: childIdArray.length,
          totalConversations: Object.values(analytics).reduce((sum: number, child: any) => 
            sum + child.statistics.monthlyConversations, 0),
          totalCost: Object.values(analytics).reduce((sum: number, child: any) => 
            sum + child.statistics.totalCost, 0)
        }
      }
    });

  } catch (error: any) {
    console.error('❌ Analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get analytics',
      message: error.message
    });
  }
});

// Health check for AI education service
router.get('/health', async (req, res) => {
  try {
    // Quick service health check
    const testChild = {
      id: 'health-check',
      name: 'Test',
      age: 8
    };
    
    const testContext = {
      subject: 'Math',
      topic: 'Addition',
      difficulty: 2,
      objectives: ['Basic addition']
    };

    // This should be fast and not count against limits
    const startTime = Date.now();
    const recommendedModel = aiEducationService.selectAIModel(
      'text-tutoring',
      testChild.age,
      'explorer'
    );
    const responseTime = Date.now() - startTime;

    res.json({
      success: true,
      status: 'healthy',
      data: {
        serviceAvailable: true,
        responseTime,
        recommendedModel,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error: any) {
    console.error('❌ Health check error:', error);
    res.status(503).json({
      success: false,
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

export default router;