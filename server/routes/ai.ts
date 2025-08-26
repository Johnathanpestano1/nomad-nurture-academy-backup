import { Router } from "express";
import { intelligentAiService } from "../services/ai-service.js";
import { storage } from "../storage";
import { z } from "zod";

const router = Router();

// Validation schemas
const generateLessonSchema = z.object({
  childId: z.string(),
  subject: z.string(),
  ageBand: z.string(),
  learningObjectives: z.array(z.string()),
  additionalContext: z.string().optional(),
});

const provideFeedbackSchema = z.object({
  childId: z.string(),
  childResponse: z.string(),
  lessonContext: z.string(),
  correctAnswer: z.string().optional(),
});

const generateAssessmentSchema = z.object({
  childId: z.string(),
  subject: z.string(),
  ageBand: z.string(),
  topics: z.array(z.string()),
});

const aiConfigSchema = z.object({
  provider: z.enum(["deepseek", "openai"]),
  model: z.string(),
  apiKey: z.string(),
  baseUrl: z.string().optional(),
  maxTokens: z.number().default(4000),
  temperature: z.number().min(0).max(2).default(0.7),
  rateLimitRpm: z.number().default(60),
  rateLimitTpm: z.number().default(100000),
  priority: z.number().default(1),
  active: z.boolean().default(true),
});

// Initialize intelligent AI service
(async () => {
  try {
    await intelligentAiService.initialize();
    console.log("✓ Intelligent AI service initialized");
  } catch (error) {
    console.error("✗ Failed to initialize intelligent AI service:", error);
  }
})();

// Generate lesson content with AI
router.post("/generate-lesson", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId, subject, ageBand, learningObjectives, additionalContext } = 
      generateLessonSchema.parse(req.body);

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== req.user.claims.sub) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Generate lesson using intelligent AI routing
    const aiResponse = await intelligentAiService.routeRequest(
      'content_generation',
      {
        messages: [
          {
            role: 'system',
            content: `You are an expert educational content creator. Create engaging, age-appropriate lessons for children aged ${ageBand}.`
          },
          {
            role: 'user',
            content: `Create a lesson on ${subject} with these objectives: ${learningObjectives.join(', ')}. ${additionalContext || ''}`
          }
        ],
        temperature: 0.7,
        maxTokens: 2000
      },
      {
        childId,
        userId: req.user.claims.sub,
        subject,
        ageBand,
        activityId: undefined,
        lessonId: undefined
      }
    );

    // Parse the AI response and create lesson record
    let lessonContent;
    try {
      lessonContent = JSON.parse(aiResponse.content);
    } catch {
      // If not valid JSON, treat as text content
      lessonContent = {
        title: `${subject} Lesson`,
        description: "AI-generated lesson content",
        content: aiResponse.content,
        activities: [],
      };
    }

    // Store lesson in database
    const lesson = await storage.createLesson({
      id: `lesson_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      childId,
      title: lessonContent.title || `${subject} Lesson`,
      description: lessonContent.description || "",
      content: lessonContent,
      subject,
      ageBand,
      difficulty: 1,
      estimatedDurationMin: lessonContent.estimatedDuration || 30,
      learningObjectives,
      aiProvider: aiResponse.provider,
      aiModel: aiResponse.model,
      generationPrompt: JSON.stringify({ subject, ageBand, learningObjectives, additionalContext }),
      status: "active",
    });

    res.json({
      success: true,
      lesson,
      aiResponse: {
        provider: aiResponse.provider,
        model: aiResponse.model,
        cost: aiResponse.cost,
        duration: aiResponse.requestDurationMs,
      },
    });

  } catch (error) {
    console.error("Error generating lesson:", error);
    res.status(500).json({ 
      error: "Failed to generate lesson",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Provide AI feedback on child's work
router.post("/provide-feedback", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId, childResponse, lessonContext, correctAnswer } = 
      provideFeedbackSchema.parse(req.body);

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== req.user.claims.sub) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Generate feedback using AI
    const aiResponse = await aiService.provideFeedback(
      childId,
      req.user.claims.sub,
      childResponse,
      lessonContext,
      correctAnswer
    );

    res.json({
      success: true,
      feedback: aiResponse.content,
      aiResponse: {
        provider: aiResponse.provider,
        model: aiResponse.model,
        cost: aiResponse.cost,
        duration: aiResponse.requestDurationMs,
      },
    });

  } catch (error) {
    console.error("Error providing feedback:", error);
    res.status(500).json({ 
      error: "Failed to provide feedback",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Generate assessment with AI
router.post("/generate-assessment", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId, subject, ageBand, topics } = 
      generateAssessmentSchema.parse(req.body);

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== req.user.claims.sub) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Generate assessment using AI
    const aiResponse = await aiService.generateAssessment(
      childId,
      req.user.claims.sub,
      subject,
      ageBand,
      topics
    );

    // Parse the AI response
    let assessmentContent;
    try {
      assessmentContent = JSON.parse(aiResponse.content);
    } catch {
      // If not valid JSON, return error
      throw new Error("AI returned invalid assessment format");
    }

    res.json({
      success: true,
      assessment: assessmentContent,
      aiResponse: {
        provider: aiResponse.provider,
        model: aiResponse.model,
        cost: aiResponse.cost,
        duration: aiResponse.requestDurationMs,
      },
    });

  } catch (error) {
    console.error("Error generating assessment:", error);
    res.status(500).json({ 
      error: "Failed to generate assessment",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Get AI usage statistics for a child
router.get("/usage/:childId", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const { timeRange } = req.query;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== req.user.claims.sub) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Parse time range if provided
    let timeRangeFilter;
    if (timeRange === "week") {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      timeRangeFilter = { start: weekAgo, end: new Date() };
    } else if (timeRange === "month") {
      const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      timeRangeFilter = { start: monthAgo, end: new Date() };
    }

    // Get usage data
    const [usageHistory, usageStats] = await Promise.all([
      storage.getAiUsage(childId, timeRangeFilter),
      storage.getAiUsageStats(childId),
    ]);

    res.json({
      success: true,
      stats: usageStats,
      history: usageHistory,
    });

  } catch (error) {
    console.error("Error fetching AI usage:", error);
    res.status(500).json({ 
      error: "Failed to fetch usage data",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Get health status of AI providers
router.get("/health", async (req, res) => {
  try {
    const healthStatus = aiService.getHealthStatus();
    
    res.json({
      success: true,
      providers: healthStatus,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error("Error fetching health status:", error);
    res.status(500).json({ 
      error: "Failed to fetch health status",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Admin routes for AI configuration management
router.post("/admin/config", async (req, res) => {
  try {
    // Note: In production, add admin authentication check
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const configData = aiConfigSchema.parse(req.body);

    // Add the AI provider configuration
    await aiService.addProvider({
      ...configData,
    });

    res.json({
      success: true,
      message: `AI provider ${configData.provider} configured successfully`,
    });

  } catch (error) {
    console.error("Error configuring AI provider:", error);
    res.status(500).json({ 
      error: "Failed to configure AI provider",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Trigger health checks manually
router.post("/admin/health-check", async (req, res) => {
  try {
    // Note: In production, add admin authentication check
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    await aiService.performHealthChecks();
    
    res.json({
      success: true,
      message: "Health checks completed",
      providers: aiService.getHealthStatus(),
    });

  } catch (error) {
    console.error("Error performing health checks:", error);
    res.status(500).json({ 
      error: "Failed to perform health checks",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Get lessons for a child
router.get("/lessons/:childId", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== req.user.claims.sub) {
      return res.status(403).json({ error: "Access denied" });
    }

    const lessons = await storage.getLessons(childId);
    
    res.json({
      success: true,
      lessons,
    });

  } catch (error) {
    console.error("Error fetching lessons:", error);
    res.status(500).json({ 
      error: "Failed to fetch lessons",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Update lesson progress
router.put("/lessons/:lessonId/progress", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { lessonId } = req.params;
    const { childId, ...progressUpdates } = req.body;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== req.user.claims.sub) {
      return res.status(403).json({ error: "Access denied" });
    }

    const progress = await storage.updateLessonProgress(
      childId,
      lessonId,
      progressUpdates
    );
    
    res.json({
      success: true,
      progress,
    });

  } catch (error) {
    console.error("Error updating lesson progress:", error);
    res.status(500).json({ 
      error: "Failed to update progress",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;