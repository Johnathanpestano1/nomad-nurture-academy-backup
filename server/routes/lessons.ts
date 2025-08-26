import { Router } from "express";
import { storage } from "../storage";
import { intelligentAiService } from "../services/ai-service.js";
import { z } from "zod";

const router = Router();

// Lesson generation schema
const lessonGenerationSchema = z.object({
  childId: z.string(),
  subject: z.string(),
  topic: z.string(),
  learningObjectives: z.array(z.string()),
  difficulty: z.number().min(1).max(5),
  duration: z.number().min(15).max(180), // 15 minutes to 3 hours
  personalizations: z.object({
    childPreferences: z.any().optional(),
    learningStyle: z.string().optional(),
    interests: z.array(z.string()).optional(),
  }).optional(),
});

// Get lessons for a specific child
router.get("/:childId?", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims.sub;

    if (childId) {
      // Verify child belongs to authenticated user
      const child = await storage.getChild(childId);
      if (!child || child.parentId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Get lessons for specific child
      const lessons = await storage.getLessonsForChild(childId);
      
      res.json({
        success: true,
        data: lessons,
      });
    } else {
      // Get all children and their lessons
      const children = await storage.getChildren(userId);
      const allLessons = [];

      for (const child of children) {
        const lessons = await storage.getLessonsForChild(child.id);
        allLessons.push(...lessons);
      }

      res.json({
        success: true,
        data: allLessons,
      });
    }

  } catch (error) {
    console.error("Error fetching lessons:", error);
    res.status(500).json({ 
      error: "Failed to fetch lessons",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Generate new AI-powered lesson
router.post("/generate", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const userId = req.user.claims.sub;
    const lessonData = lessonGenerationSchema.parse(req.body);

    // Verify child belongs to authenticated user
    const child = await storage.getChild(lessonData.childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Initialize AI service if needed
    if (!intelligentAiService.initialized) {
      await intelligentAiService.initialize();
    }

    // Get child's AI preferences and learning context
    const childContext = {
      age: child.age,
      grade: child.grade,
      interests: child.interests || [],
      learningStyle: child.learningStyle,
      aiPreferences: child.aiPreferences || {},
    };

    // Create detailed prompt for lesson generation
    const prompt = `Create a comprehensive lesson plan for a ${child.age}-year-old child.

Subject: ${lessonData.subject}
Topic: ${lessonData.topic}
Duration: ${lessonData.duration} minutes
Difficulty Level: ${lessonData.difficulty}/5

Learning Objectives:
${lessonData.learningObjectives.map(obj => `- ${obj}`).join('\n')}

Child Context:
- Age: ${childContext.age}
- Grade: ${childContext.grade || 'Not specified'}
- Learning Style: ${childContext.learningStyle || 'Not specified'}
- Interests: ${childContext.interests.join(', ') || 'Not specified'}
- AI Conversation Style: ${childContext.aiPreferences.conversationStyle || 'friendly'}

Please create a detailed lesson plan in JSON format with the following structure:
{
  "title": "Engaging lesson title",
  "overview": "Brief lesson overview",
  "sections": [
    {
      "title": "Section title",
      "duration": "estimated minutes",
      "activities": ["activity 1", "activity 2"],
      "materials": ["material 1", "material 2"],
      "instructions": "Detailed instructions"
    }
  ],
  "assessmentQuestions": ["question 1", "question 2"],
  "extensionActivities": ["extension 1", "extension 2"],
  "adaptations": {
    "easier": "Suggestions for making it easier",
    "harder": "Suggestions for making it harder"
  }
}

Make the lesson engaging, age-appropriate, and aligned with the child's interests and learning style.`;

    // Generate lesson using AI with context
    const aiResponse = await intelligentAiService.routeRequest(
      'content_generation',
      {
        messages: [
          {
            role: 'system',
            content: 'You are an expert educational content creator who specializes in creating personalized lessons for children. Always respond with valid JSON.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        maxTokens: 3000
      },
      {
        childId: lessonData.childId,
        userId,
        subjectArea: lessonData.subject,
        learningObjective: lessonData.learningObjectives.join(', '),
        lessonId: undefined,
        activityId: undefined
      }
    );

    // Parse AI response and create lesson
    let lessonContent;
    try {
      lessonContent = JSON.parse(aiResponse.content);
    } catch (parseError) {
      // If JSON parsing fails, create a structured lesson from the text response
      lessonContent = {
        title: `${lessonData.subject}: ${lessonData.topic}`,
        overview: aiResponse.content.substring(0, 200) + "...",
        sections: [
          {
            title: "Main Lesson",
            duration: lessonData.duration,
            activities: ["AI-generated content"],
            instructions: aiResponse.content
          }
        ],
        assessmentQuestions: [],
        extensionActivities: [],
        adaptations: { easier: "", harder: "" }
      };
    }

    // Create lesson record
    const lesson = await storage.createLesson({
      childId: lessonData.childId,
      title: lessonContent.title,
      description: lessonContent.overview,
      content: lessonContent,
      subject: lessonData.subject,
      ageBand: `${child.age}-${child.age + 2}`,
      difficulty: lessonData.difficulty,
      estimatedDurationMin: lessonData.duration,
      learningObjectives: lessonData.learningObjectives,
      aiProvider: aiResponse.provider,
      aiModel: aiResponse.model,
      generationPrompt: prompt,
      personalizations: {
        childPreferences: childContext.aiPreferences,
        learningStyle: childContext.learningStyle,
        difficulty: lessonData.difficulty.toString(),
        interests: childContext.interests
      },
      status: "active"
    });

    res.json({
      success: true,
      data: {
        lesson,
        aiMetadata: {
          provider: aiResponse.provider,
          model: aiResponse.model,
          cost: aiResponse.cost,
          tokens: aiResponse.usage.totalTokens,
          requestDurationMs: aiResponse.requestDurationMs
        }
      },
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Invalid lesson generation request",
        details: error.errors
      });
    }

    console.error("Error generating lesson:", error);
    res.status(500).json({ 
      error: "Failed to generate lesson",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Start a lesson (create progress tracking)
router.post("/:lessonId/start", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { lessonId } = req.params;
    const { childId } = req.body;
    const userId = req.user.claims.sub;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get lesson and verify it belongs to the child
    const lesson = await storage.getLesson(lessonId);
    if (!lesson || lesson.childId !== childId) {
      return res.status(404).json({ error: "Lesson not found" });
    }

    // Check if progress already exists
    let progress = await storage.getLessonProgress(lessonId, childId);
    
    if (progress) {
      // Update existing progress to mark as in progress
      progress = await storage.updateLessonProgress(progress.id, {
        status: "in_progress",
        lastAccessedAt: new Date()
      });
    } else {
      // Create new progress record
      progress = await storage.createLessonProgress({
        lessonId,
        childId,
        status: "in_progress",
        progress: 0,
        timeSpent: 0,
        strugglingAreas: [],
        masterededConcepts: [],
        aiInteractions: 0,
        lastAccessedAt: new Date()
      });
    }

    res.json({
      success: true,
      data: progress,
    });

  } catch (error) {
    console.error("Error starting lesson:", error);
    res.status(500).json({ 
      error: "Failed to start lesson",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Update lesson progress
router.put("/:lessonId/progress", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { lessonId } = req.params;
    const userId = req.user.claims.sub;
    const updateData = req.body;

    // Verify lesson and child access
    const lesson = await storage.getLesson(lessonId);
    if (!lesson) {
      return res.status(404).json({ error: "Lesson not found" });
    }

    const child = await storage.getChild(lesson.childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get existing progress
    const progress = await storage.getLessonProgress(lessonId, lesson.childId);
    if (!progress) {
      return res.status(404).json({ error: "Progress not found" });
    }

    // Update progress
    const updatedProgress = await storage.updateLessonProgress(progress.id, {
      ...updateData,
      lastAccessedAt: new Date()
    });

    res.json({
      success: true,
      data: updatedProgress,
    });

  } catch (error) {
    console.error("Error updating lesson progress:", error);
    res.status(500).json({ 
      error: "Failed to update progress",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Get lesson analytics for a child
router.get("/analytics/:childId", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims.sub;

    // Verify child belongs to authenticated user
    const child = await storage.getChild(childId);
    if (!child || child.parentId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    const lessons = await storage.getLessonsForChild(childId);
    const completedLessons = lessons.filter(l => l.progress?.status === "completed");
    const inProgressLessons = lessons.filter(l => l.progress?.status === "in_progress");
    
    const analytics = {
      totalLessons: lessons.length,
      completedLessons: completedLessons.length,
      inProgressLessons: inProgressLessons.length,
      totalTimeSpent: lessons.reduce((sum, l) => sum + (l.progress?.timeSpent || 0), 0),
      averageScore: completedLessons.length > 0
        ? completedLessons.reduce((sum, l) => sum + (l.progress?.completionScore || 0), 0) / completedLessons.length
        : 0,
      totalAiInteractions: lessons.reduce((sum, l) => sum + (l.progress?.aiInteractions || 0), 0),
      
      subjectBreakdown: lessons.reduce((subjects: any, lesson) => {
        if (!subjects[lesson.subject]) {
          subjects[lesson.subject] = { total: 0, completed: 0, timeSpent: 0 };
        }
        subjects[lesson.subject].total += 1;
        if (lesson.progress?.status === "completed") {
          subjects[lesson.subject].completed += 1;
        }
        subjects[lesson.subject].timeSpent += lesson.progress?.timeSpent || 0;
        return subjects;
      }, {}),
      
      recentActivity: lessons
        .filter(l => l.progress)
        .sort((a, b) => new Date(b.progress!.lastAccessedAt || b.createdAt).getTime() - 
                      new Date(a.progress!.lastAccessedAt || a.createdAt).getTime())
        .slice(0, 10)
    };

    res.json({
      success: true,
      data: analytics,
    });

  } catch (error) {
    console.error("Error fetching lesson analytics:", error);
    res.status(500).json({ 
      error: "Failed to fetch analytics",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;