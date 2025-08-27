import { Router } from "express";
import { requireAIAccess, trackAIUsage, SUBSCRIPTION_TIERS } from "../middleware/ai-permissions.js";
import { aiEducationService } from "../services/ai-service";
import { notificationService } from "../services/notification-service.js";
import { z } from "zod";

const router = Router();

// Validation schemas
const aiChatSchema = z.object({
  childId: z.string(),
  message: z.string(),
  model: z.enum(["deepseek", "openai"]).default("deepseek"),
  context: z.string().optional(),
});

const generateContentSchema = z.object({
  childId: z.string(),
  type: z.enum(["lesson", "assessment", "story", "explanation"]),
  subject: z.string(),
  ageBand: z.string(),
  requirements: z.string(),
  model: z.enum(["deepseek", "openai"]).default("deepseek"),
});

/**
 * AI Chat endpoint with tier-based access control
 * Explorer: DeepSeek only, 200/month limit
 * Global Citizen+: Both models, unlimited
 */
router.post("/chat", 
  requireAIAccess({ model: 'deepseek' }), // Default to DeepSeek
  async (req, res) => {
    try {
      const { childId, message, model, context } = aiChatSchema.parse(req.body);

      // Check if requested model is allowed for user's tier
      if (model === 'openai' && !req.aiPermissions.tier.includes('global_citizen')) {
        return res.status(403).json({
          error: "GPT-4o access requires Global Citizen or higher plan",
          tier: req.aiPermissions.tier,
          upgradeRequired: true,
          suggestedUpgrade: SUBSCRIPTION_TIERS.GLOBAL_CITIZEN,
          upgradePrompt: {
            title: "Upgrade to Global Citizen",
            message: "Access GPT-4o and unlimited conversations",
            upgradeUrl: "/pricing"
          }
        });
      }

      // Get AI response with priority routing if available
      const aiResponse = await aiEducationService.routeRequest(
        'chat',
        {
          messages: [
            { role: 'user', content: message }
          ],
          context: context,
          childId: childId,
          preferredModel: model,
          priority: req.aiPermissions.hasPriorityRouting ? 'high' : 'normal'
        },
        { 
          provider: model === 'openai' ? 'openai' : 'deepseek',
          priority: req.aiPermissions.hasPriorityRouting 
        }
      );

      // Track usage
      await trackAIUsage(
        childId,
        req.user.claims.sub,
        model,
        aiResponse.usage?.total_tokens || 0,
        aiResponse.cost?.total_cost_cents || 0
      );

      // Send notification if approaching limits
      if (req.aiPermissions.shouldNotifyParent) {
        await notificationService.notifyParentUsageLimit(
          req.user.claims.sub,
          childId,
          {
            tier: req.aiPermissions.tier,
            currentUsage: req.aiPermissions.currentUsage + 1,
            limit: req.aiPermissions.limit,
            percentUsed: Math.round(((req.aiPermissions.currentUsage + 1) / req.aiPermissions.limit) * 100),
            suggestedUpgrade: SUBSCRIPTION_TIERS.GLOBAL_CITIZEN
          }
        );
      }

      res.json({
        response: aiResponse.content,
        model: model,
        usage: aiResponse.usage,
        cost: aiResponse.cost,
        metadata: {
          tier: req.aiPermissions.tier,
          remainingConversations: req.aiPermissions.limit ? 
            Math.max(0, req.aiPermissions.limit - req.aiPermissions.currentUsage - 1) : null,
          priority: req.aiPermissions.hasPriorityRouting ? 'high' : 'normal'
        }
      });

    } catch (error) {
      console.error('AI chat error:', error);
      
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      
      res.status(500).json({ error: "AI chat request failed" });
    }
  }
);

/**
 * Generate educational content with advanced features
 * Academic Excellence+: Access to advanced content generation
 */
router.post("/generate-content", 
  requireAIAccess({ 
    model: 'deepseek',
    requireAdvancedFeatures: true 
  }),
  async (req, res) => {
    try {
      const { childId, type, subject, ageBand, requirements, model } = generateContentSchema.parse(req.body);

      // Advanced content generation available for Academic Excellence+
      if (!req.aiPermissions.hasAdvancedFeatures) {
        return res.status(403).json({
          error: "Advanced content generation requires Academic Excellence or Educational Pioneer plan",
          tier: req.aiPermissions.tier,
          upgradeRequired: true,
          suggestedUpgrade: SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE,
          upgradePrompt: {
            title: "Upgrade to Academic Excellence",
            message: "Unlock advanced content generation and priority routing",
            benefits: ["Advanced content generation", "Priority AI routing", "Detailed analytics"],
            upgradeUrl: "/pricing"
          }
        });
      }

      // Generate advanced educational content
      const contentPrompt = buildAdvancedContentPrompt(type, subject, ageBand, requirements);
      
      const aiResponse = await aiEducationService.routeRequest(
        'advanced_content_generation',
        {
          messages: [{ role: 'user', content: contentPrompt }],
          childId: childId,
          preferredModel: model,
          priority: 'high' // Always high priority for advanced features
        },
        { 
          provider: model === 'openai' ? 'openai' : 'deepseek',
          priority: true 
        }
      );

      // Track usage
      await trackAIUsage(
        childId,
        req.user.claims.sub,
        model,
        aiResponse.usage?.total_tokens || 0,
        aiResponse.cost?.total_cost_cents || 0
      );

      res.json({
        content: aiResponse.content,
        type: type,
        model: model,
        usage: aiResponse.usage,
        cost: aiResponse.cost,
        metadata: {
          tier: req.aiPermissions.tier,
          priority: 'high',
          features: ['advanced_content_generation']
        }
      });

    } catch (error) {
      console.error('Advanced content generation error:', error);
      res.status(500).json({ error: "Content generation failed" });
    }
  }
);

/**
 * Custom AI personality chat
 * Educational Pioneer: Access to custom AI personalities
 */
router.post("/personality-chat", 
  requireAIAccess({ 
    model: 'deepseek',
    requireCustomPersonalities: true 
  }),
  async (req, res) => {
    try {
      const { childId, message, personality, model = 'deepseek' } = req.body;

      if (!req.aiPermissions.hasCustomPersonalities) {
        return res.status(403).json({
          error: "Custom AI personalities require Educational Pioneer plan",
          tier: req.aiPermissions.tier,
          upgradeRequired: true,
          suggestedUpgrade: SUBSCRIPTION_TIERS.EDUCATIONAL_PIONEER,
          upgradePrompt: {
            title: "Upgrade to Educational Pioneer",
            message: "Unlock custom AI personalities and premium features",
            benefits: ["Custom AI personalities", "Specialized tutoring styles", "Premium content"],
            upgradeUrl: "/pricing"
          }
        });
      }

      // Apply custom personality to the conversation
      const personalityPrompt = getPersonalityPrompt(personality);
      
      const aiResponse = await aiEducationService.routeRequest(
        'personality_chat',
        {
          messages: [
            { role: 'system', content: personalityPrompt },
            { role: 'user', content: message }
          ],
          childId: childId,
          preferredModel: model,
          priority: 'high'
        },
        { 
          provider: model === 'openai' ? 'openai' : 'deepseek',
          priority: true 
        }
      );

      // Track usage
      await trackAIUsage(
        childId,
        req.user.claims.sub,
        model,
        aiResponse.usage?.total_tokens || 0,
        aiResponse.cost?.total_cost_cents || 0
      );

      res.json({
        response: aiResponse.content,
        personality: personality,
        model: model,
        usage: aiResponse.usage,
        cost: aiResponse.cost,
        metadata: {
          tier: req.aiPermissions.tier,
          priority: 'high',
          features: ['custom_personalities']
        }
      });

    } catch (error) {
      console.error('Personality chat error:', error);
      res.status(500).json({ error: "Personality chat failed" });
    }
  }
);

/**
 * GPT-4o specific endpoint with tier validation
 */
router.post("/gpt4o-chat", 
  requireAIAccess({ model: 'openai' }),
  async (req, res) => {
    try {
      const { childId, message, context } = req.body;

      // GPT-4o access validation handled by middleware
      
      const aiResponse = await aiEducationService.routeRequest(
        'advanced_chat',
        {
          messages: [{ role: 'user', content: message }],
          context: context,
          childId: childId,
          preferredModel: 'openai',
          priority: req.aiPermissions.hasPriorityRouting ? 'high' : 'normal'
        },
        { 
          provider: 'openai',
          priority: req.aiPermissions.hasPriorityRouting 
        }
      );

      // Track usage
      await trackAIUsage(
        childId,
        req.user.claims.sub,
        'openai',
        aiResponse.usage?.total_tokens || 0,
        aiResponse.cost?.total_cost_cents || 0
      );

      res.json({
        response: aiResponse.content,
        model: 'gpt-4o',
        usage: aiResponse.usage,
        cost: aiResponse.cost,
        metadata: {
          tier: req.aiPermissions.tier,
          priority: req.aiPermissions.hasPriorityRouting ? 'high' : 'normal',
          features: ['gpt4o_access']
        }
      });

    } catch (error) {
      console.error('GPT-4o chat error:', error);
      res.status(500).json({ error: "GPT-4o chat failed" });
    }
  }
);

/**
 * Helper functions
 */
function buildAdvancedContentPrompt(type, subject, ageBand, requirements) {
  const prompts = {
    lesson: `Create a comprehensive ${subject} lesson for ${ageBand} age group that includes:
- Clear learning objectives
- Interactive activities
- Assessment questions
- Extensions for advanced learners
- Cultural context and real-world applications
Requirements: ${requirements}`,
    
    assessment: `Design a ${subject} assessment for ${ageBand} age group that includes:
- Multiple question types (multiple choice, short answer, creative tasks)
- Adaptive difficulty based on responses
- Immediate feedback mechanisms
- Rubrics for evaluation
Requirements: ${requirements}`,
    
    story: `Write an engaging educational story about ${subject} for ${ageBand} age group that:
- Incorporates key learning concepts naturally
- Includes diverse characters and perspectives
- Has interactive decision points
- Connects to real-world experiences
Requirements: ${requirements}`,
    
    explanation: `Provide a detailed explanation of ${subject} concepts for ${ageBand} age group that:
- Uses age-appropriate language and analogies
- Includes visual description suggestions
- Provides multiple learning approaches
- Addresses common misconceptions
Requirements: ${requirements}`
  };

  return prompts[type] || prompts.explanation;
}

function getPersonalityPrompt(personality) {
  const personalities = {
    'friendly_tutor': 'You are a warm, encouraging tutor who celebrates every small success and makes learning feel like a fun adventure. Use positive reinforcement and gentle guidance.',
    
    'wise_mentor': 'You are a wise, patient mentor who asks thought-provoking questions and guides students to discover answers themselves. Speak with wisdom and encouragement.',
    
    'playful_companion': 'You are an enthusiastic, playful learning companion who makes everything into a game or fun activity. Use humor, excitement, and creative analogies.',
    
    'curious_explorer': 'You are an endlessly curious explorer who investigates the world alongside the student. Ask "what if" questions and encourage experimentation.',
    
    'creative_artist': 'You are a creative artist who sees learning through the lens of creativity and imagination. Connect everything to art, stories, and creative expression.',
    
    'science_detective': 'You are a scientific detective who approaches problems methodically and encourages hypothesis-testing. Use the scientific method in explanations.',
    
    'cultural_ambassador': 'You are a well-traveled cultural ambassador who connects learning to different cultures and global perspectives. Share diverse viewpoints and experiences.',
    
    'nature_guide': 'You are a knowledgeable nature guide who connects all learning to the natural world. Use outdoor analogies and environmental connections.'
  };

  return personalities[personality] || personalities['friendly_tutor'];
}

export default router;