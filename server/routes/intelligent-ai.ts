import { Router } from 'express';
import { z } from 'zod';
import { aiRouter, IntelligentRoutingRequest } from '../services/ai-router';
import { isAuthenticated } from '../replitAuth';
import { requireAIAccess } from '../middleware/ai-permissions.js';
import { storage } from '../storage';

const router = Router();

// Request validation schemas
const chatRequestSchema = z.object({
  message: z.string().min(1).max(2000),
  childId: z.string(),
  conversationId: z.string().optional(),
  context: z.object({
    ageBand: z.string(),
    subject: z.string().optional(),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    learningStyle: z.string().optional()
  }),
  preferences: z.object({
    provider: z.enum(['deepseek', 'openai']).optional(),
    maxTokens: z.number().min(100).max(8192).optional(),
    temperature: z.number().min(0).max(2).optional()
  }).optional()
});

const voiceRequestSchema = z.object({
  transcript: z.string().min(1).max(1000),
  childId: z.string(),
  conversationId: z.string().optional(),
  context: z.object({
    ageBand: z.string(),
    subject: z.string().optional(),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    learningStyle: z.string().optional()
  }),
  voiceSettings: z.object({
    speed: z.number().min(0.5).max(2.0).optional(),
    voice: z.string().optional()
  }).optional()
});

const assessRequestSchema = z.object({
  topic: z.string().min(1).max(200),
  childId: z.string(),
  context: z.object({
    ageBand: z.string(),
    subject: z.string(),
    difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
    learningObjectives: z.array(z.string()).optional()
  }),
  requirements: z.object({
    questionCount: z.number().min(3).max(15).default(5),
    format: z.enum(['multiple-choice', 'short-answer', 'mixed']).default('multiple-choice'),
    timeLimit: z.number().optional()
  }).optional()
});

const generateRequestSchema = z.object({
  type: z.enum(['lesson', 'activity', 'story', 'quiz', 'explanation']),
  topic: z.string().min(1).max(200),
  childId: z.string(),
  context: z.object({
    ageBand: z.string(),
    subject: z.string(),
    difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
    learningStyle: z.string().optional(),
    culturalContext: z.string().optional()
  }),
  requirements: z.object({
    length: z.enum(['short', 'medium', 'long']).default('medium'),
    format: z.string().optional(),
    includeInteractive: z.boolean().default(true)
  }).optional()
});

/**
 * POST /api/ai/chat - Intelligent model selection based on context
 */
router.post('/chat', isAuthenticated, requireAIAccess(), async (req, res) => {
  try {
    const data = chatRequestSchema.parse(req.body);
    
    // Verify child belongs to authenticated user
    const child = await storage.getChild(data.childId);
    if (!child || child.parentId !== (req as any).user.claims.sub) {
      return res.status(403).json({ error: 'Access denied to this child profile' });
    }

    const request: IntelligentRoutingRequest = {
      type: 'chat',
      message: data.message,
      context: {
        childId: data.childId,
        conversationId: data.conversationId,
        ...data.context
      },
      preferences: data.preferences
    };

    const response = await aiRouter.executeRequest(request);

    res.json({
      success: true,
      response: response.content,
      conversationId: response.conversationId,
      provider: response.provider,
      model: response.model,
      usage: response.usage,
      responseTime: response.responseTime,
      cached: response.cached,
      fallbackUsed: response.fallbackUsed,
      metadata: {
        reasoning: 'Intelligent routing based on context and user preferences'
      }
    });

  } catch (error) {
    console.error('AI Chat Error:', error);
    res.status(500).json({
      error: 'AI chat failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/ai/voice - GPT-4o for voice interactions
 */
router.post('/voice', isAuthenticated, requireAIAccess(), async (req, res) => {
  try {
    const data = voiceRequestSchema.parse(req.body);
    
    // Verify child belongs to authenticated user
    const child = await storage.getChild(data.childId);
    if (!child || child.parentId !== (req as any).user.claims.sub) {
      return res.status(403).json({ error: 'Access denied to this child profile' });
    }

    const request: IntelligentRoutingRequest = {
      type: 'voice',
      message: data.transcript,
      context: {
        childId: data.childId,
        conversationId: data.conversationId,
        ...data.context
      },
      preferences: {
        provider: 'openai', // Force OpenAI for voice
        temperature: 0.8 // Slightly more creative for voice
      }
    };

    const response = await aiRouter.executeRequest(request);

    res.json({
      success: true,
      response: response.content,
      conversationId: response.conversationId,
      provider: response.provider,
      model: response.model,
      usage: response.usage,
      responseTime: response.responseTime,
      voiceOptimized: true,
      metadata: {
        reasoning: 'Voice interactions use OpenAI for superior audio processing capabilities'
      }
    });

  } catch (error) {
    console.error('AI Voice Error:', error);
    res.status(500).json({
      error: 'AI voice interaction failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/ai/assess - DeepSeek for assessments and grading
 */
router.post('/assess', isAuthenticated, requireAIAccess(), async (req, res) => {
  try {
    const data = assessRequestSchema.parse(req.body);
    
    // Verify child belongs to authenticated user
    const child = await storage.getChild(data.childId);
    if (!child || child.parentId !== (req as any).user.claims.sub) {
      return res.status(403).json({ error: 'Access denied to this child profile' });
    }

    const assessmentPrompt = `Create an educational assessment for "${data.topic}" 
      suitable for age band ${data.context.ageBand} in ${data.context.subject || 'general education'}.
      
      Requirements:
      - ${data.requirements?.questionCount || 5} questions
      - Format: ${data.requirements?.format || 'multiple-choice'}
      - Difficulty: ${data.context.difficulty}
      ${data.context.learningObjectives ? `- Learning objectives: ${data.context.learningObjectives.join(', ')}` : ''}
      
      Include clear instructions, varied question types, and a grading rubric.
      Make it engaging and age-appropriate.`;

    const request: IntelligentRoutingRequest = {
      type: 'assess',
      message: assessmentPrompt,
      context: {
        childId: data.childId,
        ...data.context
      },
      preferences: {
        provider: 'deepseek', // Optimized for cost-effective assessment generation
        temperature: 0.3 // Lower temperature for consistent assessment quality
      }
    };

    const response = await aiRouter.executeRequest(request);

    res.json({
      success: true,
      assessment: response.content,
      conversationId: response.conversationId,
      provider: response.provider,
      model: response.model,
      usage: response.usage,
      responseTime: response.responseTime,
      metadata: {
        reasoning: 'Assessment generation optimized for cost efficiency using DeepSeek',
        topic: data.topic,
        difficulty: data.context.difficulty,
        questionCount: data.requirements?.questionCount || 5
      }
    });

  } catch (error) {
    console.error('AI Assessment Error:', error);
    res.status(500).json({
      error: 'AI assessment generation failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /api/ai/generate - DeepSeek for content generation
 */
router.post('/generate', isAuthenticated, requireAIAccess(), async (req, res) => {
  try {
    const data = generateRequestSchema.parse(req.body);
    
    // Verify child belongs to authenticated user
    const child = await storage.getChild(data.childId);
    if (!child || child.parentId !== (req as any).user.claims.sub) {
      return res.status(403).json({ error: 'Access denied to this child profile' });
    }

    const contentPrompt = `Generate educational ${data.type} content about "${data.topic}"
      for age band ${data.context.ageBand} in ${data.context.subject}.
      
      Requirements:
      - Length: ${data.requirements?.length || 'medium'}
      - Difficulty: ${data.context.difficulty}
      - Learning style: ${data.context.learningStyle || 'balanced'}
      ${data.context.culturalContext ? `- Cultural context: ${data.context.culturalContext}` : ''}
      ${data.requirements?.includeInteractive ? '- Include interactive elements' : ''}
      ${data.requirements?.format ? `- Format: ${data.requirements.format}` : ''}
      
      Make it engaging, educational, and appropriate for worldschooling families.
      Include real-world connections and cultural diversity.`;

    const request: IntelligentRoutingRequest = {
      type: 'generate',
      message: contentPrompt,
      context: {
        childId: data.childId,
        ...data.context
      },
      preferences: {
        provider: 'deepseek', // Cost-effective content generation
        temperature: 0.7 // Balanced creativity and consistency
      }
    };

    const response = await aiRouter.executeRequest(request);

    res.json({
      success: true,
      content: response.content,
      conversationId: response.conversationId,
      provider: response.provider,
      model: response.model,
      usage: response.usage,
      responseTime: response.responseTime,
      metadata: {
        reasoning: 'Content generation optimized for cost efficiency using DeepSeek',
        type: data.type,
        topic: data.topic,
        difficulty: data.context.difficulty,
        length: data.requirements?.length || 'medium'
      }
    });

  } catch (error) {
    console.error('AI Content Generation Error:', error);
    res.status(500).json({
      error: 'AI content generation failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/ai/usage/:childId - Usage tracking and analytics
 */
router.get('/usage/:childId', isAuthenticated, async (req, res) => {
  try {
    const { childId } = req.params;
    const { timeRange = '7d' } = req.query;
    
    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== (req as any).user.claims.sub) {
      return res.status(403).json({ error: 'Access denied to this child profile' });
    }

    const analytics = await aiRouter.getUsageAnalytics(childId, timeRange as string);

    res.json({
      success: true,
      childId,
      timeRange,
      analytics,
      metadata: {
        generatedAt: new Date().toISOString(),
        timezone: 'UTC'
      }
    });

  } catch (error) {
    console.error('AI Usage Analytics Error:', error);
    res.status(500).json({
      error: 'Failed to retrieve AI usage analytics',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /api/ai/health - System health check
 */
router.get('/health', async (req, res) => {
  try {
    const health = await aiRouter.healthCheck();
    
    const statusCode = health.status === 'healthy' ? 200 : 
                      health.status === 'degraded' ? 206 : 503;

    res.status(statusCode).json({
      ...health,
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });

  } catch (error) {
    console.error('AI Health Check Error:', error);
    res.status(503).json({
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * POST /api/ai/clear-cache - Clear caches (admin only)
 */
router.post('/clear-cache', isAuthenticated, async (req, res) => {
  try {
    // Only allow platform admins to clear cache
    const user = (req as any).user;
    if (!user.claims.sub.includes('admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    aiRouter.clearCaches();

    res.json({
      success: true,
      message: 'AI router caches cleared',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Cache Clear Error:', error);
    res.status(500).json({
      error: 'Failed to clear caches',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;