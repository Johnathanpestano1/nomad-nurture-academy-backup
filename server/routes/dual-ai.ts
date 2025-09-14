import { Router } from "express";
import { z } from "zod";
import { isAuthenticated } from "../replitAuth";
import { storage } from "../storage";
import { sql } from "drizzle-orm";
import OpenAI from "openai";

const router = Router();

// Initialize AI providers
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// DeepSeek configuration
const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

// Request schemas
const chatRequestSchema = z.object({
  message: z.string().min(1).max(2000),
  conversationId: z.string().optional(),
  childId: z.string().optional(),
  context: z.object({
    subject: z.string().optional(),
    difficulty: z.enum(["easy", "medium", "hard"]).optional(),
    ageBand: z.string().optional(),
  }).optional(),
});

const voiceRequestSchema = z.object({
  transcript: z.string().min(1).max(1000),
  conversationId: z.string().optional(),
  childId: z.string().optional(),
  voiceSettings: z.object({
    speed: z.number().min(0.5).max(2.0).optional(),
    voice: z.string().optional(),
  }).optional(),
});

const assessRequestSchema = z.object({
  topic: z.string().min(1).max(200),
  childId: z.string().optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  questionCount: z.number().min(3).max(15).default(5),
  format: z.enum(["multiple-choice", "short-answer", "mixed"]).default("multiple-choice"),
  context: z.object({
    ageBand: z.string().optional(),
    subject: z.string().optional(),
    learningObjectives: z.array(z.string()).optional(),
  }).optional(),
});

// Tier enforcement for conversation-based limits with DAILY limits for free tier
async function checkConversationLimits(userId: string): Promise<{ allowed: boolean; usage: any }> {
  try {
    // Get user's subscription
    const subscription = await storage.getUserSubscription(userId);
    if (!subscription) {
      return { allowed: false, usage: { tier: "none", reason: "No subscription found" } };
    }

    // Get subscription plan details
    const plan = await storage.getPricingPlan(subscription.planId);
    if (!plan) {
      return { allowed: false, usage: { tier: "unknown", reason: "Plan not found" } };
    }

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const today = now.toISOString().split('T')[0]; // YYYY-MM-DD

    // CRITICAL: For free tier (explorer), enforce DAILY limit of 5 conversations
    if (plan.name === 'explorer' || plan.id === 'explorer') {
      // Check daily usage first
      const dailyQuota = await storage.getUsageQuota(userId, today, 'daily');
      const dailyUsed = dailyQuota?.conversationsUsed || 0;
      const dailyLimit = 5; // Free tier daily limit

      if (dailyUsed >= dailyLimit) {
        return {
          allowed: false,
          usage: {
            tier: plan.name,
            used: dailyUsed,
            limit: dailyLimit,
            period: 'daily',
            reason: "Daily conversation limit exceeded (free tier)",
            upgradeReason: `You've used all ${dailyLimit} daily conversations. Upgrade to Premium for ${plan.name === 'global-citizen' ? 'unlimited' : '50'} conversations per day!`
          }
        };
      }

      // Return daily usage info for free tier
      return {
        allowed: true,
        usage: {
          tier: plan.name,
          used: dailyUsed,
          limit: dailyLimit,
          period: 'daily',
          remaining: dailyLimit - dailyUsed
        }
      };
    }

    // For premium and family tiers, check monthly limits
    let monthlyQuota = await storage.getUsageQuota(userId, currentMonth, 'monthly');
    if (!monthlyQuota) {
      // Create new quota for this month
      monthlyQuota = await storage.createUsageQuota({
        id: `quota_${userId}_${currentMonth}`,
        userId,
        planId: plan.id,
        period: 'monthly',
        date: currentMonth,
        conversationsUsed: 0,
        conversationsLimit: plan.monthlyConversations,
        resetDate: new Date(now.getFullYear(), now.getMonth() + 1, 1), // First day of next month
      });
    }

    // Check if unlimited plan (Global Citizen)
    if (plan.monthlyConversations === null || plan.name === 'global-citizen' || plan.name === 'family') {
      return { 
        allowed: true, 
        usage: { 
          tier: plan.name, 
          used: monthlyQuota.conversationsUsed, 
          limit: "unlimited",
          period: 'monthly'
        } 
      };
    }

    // Check if within monthly limits for premium plans
    if (monthlyQuota.conversationsUsed >= plan.monthlyConversations) {
      return { 
        allowed: false, 
        usage: { 
          tier: plan.name, 
          used: monthlyQuota.conversationsUsed, 
          limit: plan.monthlyConversations,
          period: 'monthly',
          reason: "Monthly conversation limit exceeded",
          upgradeReason: `Upgrade to Global Citizen for unlimited conversations!`
        } 
      };
    }

    return { 
      allowed: true, 
      usage: { 
        tier: plan.name, 
        used: monthlyQuota.conversationsUsed, 
        limit: plan.monthlyConversations,
        period: 'monthly'
      } 
    };

  } catch (error) {
    console.error("Error checking conversation limits:", error);
    return { allowed: false, usage: { tier: "error", reason: "Failed to check limits" } };
  }
}

// Enhanced AI model selection logic
function selectAIModel(
  interactionType: "tutoring" | "assessment" | "voice" | "chat",
  childAge?: number,
  subscriptionTier?: string,
  messageContent?: string,
  context?: any
): "deepseek" | "openai" {
  // Route to DeepSeek for cost efficiency on tutoring and assessment
  if (interactionType === "tutoring" || interactionType === "assessment") {
    return "deepseek";
  }

  // Route to GPT-4o for voice/real-time interactions
  if (interactionType === "voice") {
    return "openai";
  }

  // Route to GPT-4o for Global Citizen subscribers
  if (subscriptionTier === "global-citizen" || subscriptionTier === "pro") {
    return "openai";
  }

  // Enhanced content-based routing for chat interactions
  if (interactionType === "chat" && messageContent) {
    const content = messageContent.toLowerCase();
    
    // Route to GPT-4o for conversational, creative, or emotional content
    if (
      content.includes("how are you") ||
      content.includes("tell me about") ||
      content.includes("story") ||
      content.includes("creative") ||
      content.includes("imagine") ||
      content.includes("roleplay") ||
      content.includes("pretend") ||
      content.includes("feel") ||
      content.includes("emotion") ||
      context?.subject === "creative-writing" ||
      context?.subject === "storytelling" ||
      context?.subject === "social-emotional"
    ) {
      return "openai";
    }

    // Route to DeepSeek for educational, structured, or analytical content
    if (
      content.includes("explain") ||
      content.includes("calculate") ||
      content.includes("solve") ||
      content.includes("define") ||
      content.includes("what is") ||
      content.includes("how to") ||
      content.includes("formula") ||
      content.includes("method") ||
      context?.subject === "math" ||
      context?.subject === "science" ||
      context?.subject === "history" ||
      context?.subject === "geography"
    ) {
      return "deepseek";
    }
  }

  // Default to cost-effective option
  return "deepseek";
}

// Legacy function for backward compatibility
function determineProvider(message: string, context?: any): "deepseek" | "openai" {
  return selectAIModel("chat", undefined, undefined, message, context);
}

// Make API call to DeepSeek
async function callDeepSeek(messages: any[], maxTokens: number = 1000): Promise<any> {
  const response = await fetch(DEEPSEEK_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: "deepseek-v3",
      messages,
      max_tokens: maxTokens,
      temperature: 0.7,
      stream: false,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API error: ${response.status} ${errorText}`);
  }

  return response.json();
}

// Make API call to OpenAI
async function callOpenAI(messages: any[], maxTokens: number = 1000): Promise<any> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    messages,
    max_tokens: maxTokens,
    temperature: 0.7,
    stream: false,
  });

  return {
    choices: [{ message: { content: response.choices[0].message.content } }],
    usage: response.usage,
  };
}

// Track conversation usage
async function trackConversation(
  userId: string,
  childId: string | undefined,
  type: "chat" | "voice" | "assess",
  provider: string,
  model: string,
  tokens: number,
  cost: number,
  conversationId?: string
): Promise<string> {
  try {
    // Create or update conversation record
    if (!conversationId) {
      conversationId = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      await storage.createAiConversation({
        id: conversationId,
        userId,
        childId,
        type,
        title: `${type.charAt(0).toUpperCase() + type.slice(1)} conversation`,
        messageCount: 1,
        totalTokens: tokens,
        totalCost: cost.toString(),
        primaryProvider: provider,
        lastMessageAt: new Date(),
      });
    } else {
      await storage.updateAiConversation(conversationId, {
        messageCount: sql`message_count + 1`,
        totalTokens: sql`total_tokens + ${tokens}`,
        totalCost: sql`total_cost + ${cost}`,
        lastMessageAt: new Date(),
      });
    }

    // Update usage quota
    await storage.incrementConversationUsage(userId);

    return conversationId;
  } catch (error) {
    console.error("Error tracking conversation:", error);
    throw error;
  }
}

// /api/ai/chat - Smart routing between DeepSeek and GPT-4o
router.post("/chat", isAuthenticated, async (req: any, res) => {
  try {
    const { message, conversationId, childId, context } = chatRequestSchema.parse(req.body);
    const userId = req.user.claims.sub;

    // Check conversation limits
    const { allowed, usage } = await checkConversationLimits(userId);
    if (!allowed) {
      return res.status(429).json({
        error: "Conversation limit exceeded",
        usage,
        upgrade: {
          message: "Upgrade to Global Citizen for unlimited conversations",
          action: "upgrade_subscription"
        }
      });
    }

    // Get user's subscription tier for intelligent routing
    let subscriptionTier = "explorer"; // default
    try {
      const subscription = await storage.getUserSubscription(userId);
      if (subscription) {
        const plan = await storage.getPricingPlan(subscription.planId);
        if (plan) {
          subscriptionTier = plan.name;
        }
      }
    } catch (error) {
      console.warn("Failed to get subscription tier for routing:", error);
    }

    // Get child age if available
    let childAge: number | undefined;
    if (childId) {
      try {
        const child = await storage.getChild(childId);
        childAge = child?.age;
      } catch (error) {
        console.warn("Failed to get child age:", error);
      }
    }

    // Determine which provider to use with enhanced logic
    const provider = selectAIModel("tutoring", childAge, subscriptionTier, message, context);
    
    // Prepare messages
    const messages = [
      {
        role: "system",
        content: `You are a helpful AI tutor for children. Be encouraging, educational, and age-appropriate. ${
          context?.ageBand ? `The child is in ${context.ageBand}.` : ""
        } ${
          context?.subject ? `Focus on ${context.subject}.` : ""
        }`
      },
      { role: "user", content: message }
    ];

    // Get conversation history if continuing conversation
    if (conversationId) {
      try {
        const history = await storage.getConversationMessages(conversationId, 10); // Last 10 messages
        const formattedHistory = history.map((msg: any) => ({
          role: msg.role,
          content: msg.content
        }));
        messages.splice(1, 0, ...formattedHistory);
      } catch (error) {
        console.warn("Failed to load conversation history:", error);
      }
    }

    // Make API call
    let apiResponse;
    let model;
    let cost = 0;

    if (provider === "openai") {
      model = "gpt-4o";
      apiResponse = await callOpenAI(messages, 800);
      cost = (apiResponse.usage.prompt_tokens * 0.0000025) + 
            (apiResponse.usage.completion_tokens * 0.00001);
    } else {
      model = "deepseek-v3";
      apiResponse = await callDeepSeek(messages, 800);
      cost = (apiResponse.usage.prompt_tokens * 0.00000055) + 
            (apiResponse.usage.completion_tokens * 0.0000022);
    }

    const responseContent = apiResponse.choices[0].message.content;
    const totalTokens = apiResponse.usage.total_tokens;

    // Track the conversation
    const finalConversationId = await trackConversation(
      userId,
      childId,
      "chat",
      provider,
      model,
      totalTokens,
      cost,
      conversationId
    );

    // Store message in conversation
    await storage.createAiMessage({
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      conversationId: finalConversationId,
      role: "user",
      content: message,
      tokens: 0,
      cost: "0",
    });

    await storage.createAiMessage({
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      conversationId: finalConversationId,
      role: "assistant",
      content: responseContent,
      provider,
      model,
      tokens: totalTokens,
      cost: cost.toString(),
    });

    res.json({
      success: true,
      response: responseContent,
      conversationId: finalConversationId,
      metadata: {
        provider,
        model,
        tokens: totalTokens,
        cost: cost.toFixed(6),
        usage: {
          ...usage,
          used: usage.used + 1
        }
      }
    });

  } catch (error) {
    console.error("Error in chat endpoint:", error);
    res.status(500).json({
      error: "Failed to process chat request",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// /api/ai/voice - Specifically routes to GPT-4o for natural conversation
router.post("/voice", isAuthenticated, async (req: any, res) => {
  try {
    const { transcript, conversationId, childId, voiceSettings } = voiceRequestSchema.parse(req.body);
    const userId = req.user.claims.sub;

    // Check conversation limits
    const { allowed, usage } = await checkConversationLimits(userId);
    if (!allowed) {
      return res.status(429).json({
        error: "Conversation limit exceeded",
        usage,
        upgrade: {
          message: "Upgrade to Global Citizen for unlimited voice conversations",
          action: "upgrade_subscription"
        }
      });
    }

    // Prepare messages for voice interaction (GPT-4o optimized)
    const messages = [
      {
        role: "system",
        content: "You are a friendly AI tutor having a voice conversation with a child. Respond naturally, warmly, and conversationally. Keep responses concise but engaging since this will be spoken aloud. Use encouragement and ask follow-up questions to maintain engagement."
      },
      { role: "user", content: transcript }
    ];

    // Get conversation history if continuing
    if (conversationId) {
      try {
        const history = await storage.getConversationMessages(conversationId, 8); // Shorter for voice
        const formattedHistory = history.map((msg: any) => ({
          role: msg.role,
          content: msg.content
        }));
        messages.splice(1, 0, ...formattedHistory);
      } catch (error) {
        console.warn("Failed to load conversation history:", error);
      }
    }

    // Use intelligent model selection for voice interactions 
    // (will always route to GPT-4o for voice per business logic)
    const provider = selectAIModel("voice");
    const apiResponse = await callOpenAI(messages, 300); // Shorter responses for voice
    const responseContent = apiResponse.choices[0].message.content;
    const totalTokens = apiResponse.usage.total_tokens;
    const cost = (apiResponse.usage.prompt_tokens * 0.0000025) + 
                 (apiResponse.usage.completion_tokens * 0.00001);

    // Track the conversation
    const finalConversationId = await trackConversation(
      userId,
      childId,
      "voice",
      "openai",
      "gpt-4o",
      totalTokens,
      cost,
      conversationId
    );

    // Store messages
    await storage.createAiMessage({
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      conversationId: finalConversationId,
      role: "user",
      content: transcript,
      tokens: 0,
      cost: "0",
    });

    await storage.createAiMessage({
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      conversationId: finalConversationId,
      role: "assistant",
      content: responseContent,
      provider: "openai",
      model: "gpt-4o",
      tokens: totalTokens,
      cost: cost.toString(),
      metadata: {
        voiceSettings,
        duration: totalTokens * 0.05 // Rough estimate for TTS duration
      }
    });

    res.json({
      success: true,
      response: responseContent,
      conversationId: finalConversationId,
      voiceMetadata: {
        estimatedDuration: Math.ceil(responseContent.length * 0.05), // seconds
        recommendedVoice: voiceSettings?.voice || "alloy",
        speed: voiceSettings?.speed || 1.0
      },
      metadata: {
        provider: "openai",
        model: "gpt-4o",
        tokens: totalTokens,
        cost: cost.toFixed(6),
        usage: {
          ...usage,
          used: usage.used + 1
        }
      }
    });

  } catch (error) {
    console.error("Error in voice endpoint:", error);
    res.status(500).json({
      error: "Failed to process voice request",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// /api/ai/assess - Specifically routes to DeepSeek for structured assessments
router.post("/assess", isAuthenticated, async (req: any, res) => {
  try {
    const { topic, childId, difficulty, questionCount, format, context } = assessRequestSchema.parse(req.body);
    const userId = req.user.claims.sub;

    // Check conversation limits (assessments count as conversations)
    const { allowed, usage } = await checkConversationLimits(userId);
    if (!allowed) {
      return res.status(429).json({
        error: "Assessment limit exceeded",
        usage,
        upgrade: {
          message: "Upgrade to Global Citizen for unlimited assessments",
          action: "upgrade_subscription"
        }
      });
    }

    // Prepare assessment generation prompt for DeepSeek
    const assessmentPrompt = `Create a ${difficulty} level ${format} assessment about "${topic}" with ${questionCount} questions.

${context?.ageBand ? `Target age group: ${context.ageBand}` : ""}
${context?.subject ? `Subject area: ${context.subject}` : ""}
${context?.learningObjectives ? `Learning objectives: ${context.learningObjectives.join(", ")}` : ""}

Requirements:
- Generate exactly ${questionCount} questions
- Include clear, age-appropriate language
- For multiple-choice: provide 4 options (A, B, C, D) with one correct answer
- For short-answer: provide expected answer patterns
- Include a scoring rubric
- Format the response as valid JSON

JSON Structure:
{
  "title": "Assessment Title",
  "description": "Brief description",
  "questions": [
    {
      "id": 1,
      "question": "Question text",
      "type": "${format === "mixed" ? "multiple-choice or short-answer" : format}",
      "options": ["A) ...", "B) ...", "C) ...", "D) ..."] // if multiple-choice,
      "correctAnswer": "A" // or answer pattern for short-answer,
      "explanation": "Why this is correct",
      "points": 1
    }
  ],
  "totalPoints": ${questionCount},
  "estimatedTime": "10-15 minutes",
  "difficulty": "${difficulty}"
}`;

    const messages = [
      {
        role: "system",
        content: "You are an expert educational assessment creator. Generate well-structured, pedagogically sound assessments. Always respond with valid JSON only."
      },
      { role: "user", content: assessmentPrompt }
    ];

    // Use intelligent model selection for assessments
    // (will always route to DeepSeek for assessments per business logic)
    const provider = selectAIModel("assessment");
    const apiResponse = await callDeepSeek(messages, 2000);
    const responseContent = apiResponse.choices[0].message.content;
    const totalTokens = apiResponse.usage.total_tokens;
    const cost = (apiResponse.usage.prompt_tokens * 0.00000055) + 
                 (apiResponse.usage.completion_tokens * 0.0000022);

    // Parse the assessment JSON
    let assessment;
    try {
      assessment = JSON.parse(responseContent);
    } catch (parseError) {
      throw new Error("Failed to parse assessment JSON from AI response");
    }

    // Create a new conversation for this assessment
    const conversationId = await trackConversation(
      userId,
      childId,
      "assess",
      "deepseek",
      "deepseek-v3",
      totalTokens,
      cost
    );

    // Store the assessment request and response
    await storage.createAiMessage({
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      conversationId,
      role: "user",
      content: `Generate assessment: ${topic}`,
      tokens: 0,
      cost: "0",
    });

    await storage.createAiMessage({
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      conversationId,
      role: "assistant",
      content: responseContent,
      provider: "deepseek",
      model: "deepseek-v3",
      tokens: totalTokens,
      cost: cost.toString(),
    });

    res.json({
      success: true,
      assessment,
      conversationId,
      metadata: {
        provider: "deepseek",
        model: "deepseek-v3",
        tokens: totalTokens,
        cost: cost.toFixed(6),
        usage: {
          ...usage,
          used: usage.used + 1
        }
      }
    });

  } catch (error) {
    console.error("Error in assess endpoint:", error);
    res.status(500).json({
      error: "Failed to generate assessment",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Get usage statistics
router.get("/usage", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    
    // Get current usage
    const { allowed, usage } = await checkConversationLimits(userId);
    
    // Get recent conversations
    const conversations = await storage.getUserConversations(userId, 20);
    
    res.json({
      success: true,
      usage,
      conversations: conversations.map((conv: any) => ({
        id: conv.id,
        type: conv.type,
        title: conv.title,
        messageCount: conv.messageCount,
        lastMessageAt: conv.lastMessageAt,
        totalCost: parseFloat(conv.totalCost),
      }))
    });

  } catch (error) {
    console.error("Error fetching usage:", error);
    res.status(500).json({
      error: "Failed to fetch usage data",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;