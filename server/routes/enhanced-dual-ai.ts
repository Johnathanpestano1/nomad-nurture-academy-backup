import { Router } from "express";
import { storage } from "../storage";
import { isAuthenticated } from "../replitAuth";
import { z } from "zod";

const router = Router();

// Enhanced AI request schemas with curriculum integration
const enhancedChatRequestSchema = z.object({
  message: z.string().min(1).max(2000),
  conversationId: z.string().optional(),
  childId: z.string().optional(),
  curriculumContext: z.object({
    ageBand: z.enum(["toddler_2_4", "junior_5_7", "tween_8_12"]).optional(),
    subject: z.string().optional(),
    topic: z.string().optional(),
    learningObjectives: z.array(z.string()).optional(),
    difficulty: z.number().min(1).max(5).optional(),
    pathId: z.string().optional(),
    moduleCode: z.string().optional(),
  }).optional(),
  adaptiveSettings: z.object({
    personalizedDifficulty: z.number().min(1).max(5).optional(),
    learningStyle: z.enum(["visual", "auditory", "kinesthetic", "reading", "balanced"]).optional(),
    strugglingAreas: z.array(z.string()).optional(),
    masteredConcepts: z.array(z.string()).optional(),
    culturalConsiderations: z.array(z.string()).optional(),
  }).optional(),
});

const conversationAnalysisSchema = z.object({
  conversationId: z.string(),
  childId: z.string(),
  analysisTypes: z.array(z.enum(["misconception", "mastery", "engagement", "difficulty"])),
  conversationHistory: z.array(z.any()),
});

// Enhanced AI provider routing with curriculum optimization
function determineOptimalProvider(
  message: string, 
  curriculumContext?: any, 
  adaptiveSettings?: any
): "deepseek" | "openai" {
  const messageContent = message.toLowerCase();
  
  // Curriculum-based routing rules
  if (curriculumContext) {
    const { ageBand, subject, topic } = curriculumContext;
    
    // Age-band specific routing
    if (ageBand === "toddler_2_4") {
      // For toddlers, prioritize conversational and creative content
      if (messageContent.includes("story") || messageContent.includes("play") || 
          messageContent.includes("imagine") || messageContent.includes("fun")) {
        return "openai";
      }
    }
    
    if (ageBand === "tween_8_12") {
      // For older children, prioritize research and analytical content
      if (subject === "Advanced Nutrition Science & Research Literacy" ||
          messageContent.includes("research") || messageContent.includes("study") ||
          messageContent.includes("analyze") || messageContent.includes("evidence")) {
        return "deepseek";
      }
    }
    
    // Subject-specific routing
    if (subject?.includes("Science") || subject?.includes("Research")) {
      return "deepseek";
    }
    
    if (subject?.includes("Creative") || subject?.includes("Art") || subject?.includes("Story")) {
      return "openai";
    }
  }
  
  // Learning style based routing
  if (adaptiveSettings?.learningStyle === "visual" || adaptiveSettings?.learningStyle === "creative") {
    return "openai";
  }
  
  if (adaptiveSettings?.learningStyle === "analytical" || adaptiveSettings?.learningStyle === "reading") {
    return "deepseek";
  }
  
  // Content-based routing (existing logic)
  if (
    messageContent.includes("how are you") ||
    messageContent.includes("tell me about") ||
    messageContent.includes("story") ||
    messageContent.includes("creative") ||
    messageContent.includes("imagine") ||
    messageContent.includes("roleplay") ||
    messageContent.includes("pretend")
  ) {
    return "openai";
  }

  if (
    messageContent.includes("explain") ||
    messageContent.includes("calculate") ||
    messageContent.includes("solve") ||
    messageContent.includes("define") ||
    messageContent.includes("what is") ||
    messageContent.includes("how to") ||
    messageContent.includes("research") ||
    messageContent.includes("analyze")
  ) {
    return "deepseek";
  }

  // Default to DeepSeek for educational content
  return "deepseek";
}

// Generate enriched prompt for AI providers with curriculum context
function generateEnrichedPrompt(
  message: string,
  curriculumContext: any,
  adaptiveSettings: any,
  conversationHistory: any[] = []
): string {
  let enrichedPrompt = "";

  // Add curriculum context
  if (curriculumContext) {
    const { ageBand, subject, topic, learningObjectives, difficulty, moduleCode } = curriculumContext;
    
    enrichedPrompt += `CURRICULUM CONTEXT:
- Age Band: ${ageBand}
- Subject: ${subject}
- Topic: ${topic}
- Module: ${moduleCode}
- Learning Objectives: ${learningObjectives?.join(", ") || "General exploration"}
- Difficulty Level: ${difficulty}/5

`;
  }

  // Add adaptive personalization
  if (adaptiveSettings) {
    const { personalizedDifficulty, learningStyle, strugglingAreas, masteredConcepts } = adaptiveSettings;
    
    enrichedPrompt += `PERSONALIZATION:
- Preferred Difficulty: ${personalizedDifficulty}/5
- Learning Style: ${learningStyle}
- Struggling Areas: ${strugglingAreas?.join(", ") || "None identified"}
- Mastered Concepts: ${masteredConcepts?.join(", ") || "Building foundation"}

`;
  }

  // Add conversation analysis
  if (conversationHistory.length > 0) {
    const recentPerformance = analyzeRecentPerformance(conversationHistory);
    enrichedPrompt += `RECENT PERFORMANCE:
- Engagement Level: ${recentPerformance.engagement}
- Comprehension Level: ${recentPerformance.comprehension}
- Question Quality: ${recentPerformance.questionQuality}
- Needs Encouragement: ${recentPerformance.needsEncouragement}

`;
  }

  // Add age-appropriate guidance
  if (curriculumContext?.ageBand) {
    enrichedPrompt += getAgeAppropriateGuidance(curriculumContext.ageBand);
  }

  enrichedPrompt += `ORIGINAL MESSAGE: "${message}"

Please provide an educational response that:
1. Addresses the original message appropriately
2. Follows the curriculum context and learning objectives
3. Adapts to the child's personalized settings and recent performance
4. Maintains age-appropriate language and engagement
5. Encourages continued learning and curiosity`;

  return enrichedPrompt;
}

function getAgeAppropriateGuidance(ageBand: string): string {
  const guidelines = {
    "toddler_2_4": `AGE-APPROPRIATE GUIDELINES (2-4 years):
- Use very simple language and short sentences (5-8 words max)
- Include lots of sensory descriptions (colors, sounds, textures)
- Keep interactions brief (2-3 minutes)
- Use repetition and positive reinforcement
- Connect to familiar objects and experiences
- Include movement and hands-on suggestions
- Celebrate small achievements enthusiastically

`,
    "junior_5_7": `AGE-APPROPRIATE GUIDELINES (5-7 years):
- Use clear, concrete language with some new vocabulary
- Encourage questions and natural curiosity
- Include interactive elements and discovery-based learning
- Connect concepts to real-world applications
- Support growing independence while providing guidance
- Include collaborative and social learning opportunities
- Use examples from their expanding world experience

`,
    "tween_8_12": `AGE-APPROPRIATE GUIDELINES (8-12 years):
- Encourage critical thinking and analytical reasoning
- Present complex concepts in structured, logical sequences
- Support independent research and exploration
- Challenge assumptions and encourage evidence-based thinking
- Include real-world problem-solving scenarios
- Foster leadership and peer teaching opportunities
- Respect their developing identity and interests

`
  };

  return guidelines[ageBand as keyof typeof guidelines] || "";
}

function analyzeRecentPerformance(conversationHistory: any[]) {
  const recentMessages = conversationHistory.slice(-6); // Last 6 messages
  
  let engagement = "medium";
  let comprehension = "good";
  let questionQuality = "moderate";
  let needsEncouragement = false;

  // Analyze engagement patterns
  const userMessages = recentMessages.filter(msg => msg.role === "user");
  if (userMessages.length === 0) {
    engagement = "low";
    needsEncouragement = true;
  } else if (userMessages.length >= 3) {
    engagement = "high";
  }

  // Analyze comprehension indicators
  const comprehensionKeywords = {
    struggling: ["confused", "don't understand", "help", "explain again", "difficult", "hard"],
    understanding: ["got it", "understand", "easy", "know", "clear", "makes sense"]
  };

  let strugglingCount = 0;
  let understandingCount = 0;

  userMessages.forEach(msg => {
    const content = msg.content?.toLowerCase() || "";
    
    comprehensionKeywords.struggling.forEach(keyword => {
      if (content.includes(keyword)) strugglingCount++;
    });
    
    comprehensionKeywords.understanding.forEach(keyword => {
      if (content.includes(keyword)) understandingCount++;
    });
  });

  if (strugglingCount > understandingCount) {
    comprehension = "struggling";
    needsEncouragement = true;
  } else if (understandingCount > strugglingCount) {
    comprehension = "excellent";
  }

  // Analyze question quality
  const questionIndicators = userMessages.filter(msg => 
    (msg.content?.includes("?") || msg.content?.toLowerCase().includes("why") || 
     msg.content?.toLowerCase().includes("how") || msg.content?.toLowerCase().includes("what"))
  );

  if (questionIndicators.length >= 2) {
    questionQuality = "high";
  } else if (questionIndicators.length === 0) {
    questionQuality = "low";
    needsEncouragement = true;
  }

  return { engagement, comprehension, questionQuality, needsEncouragement };
}

// Misconception detection and analysis
function detectMisconceptions(conversationHistory: any[], ageBand: string, subject: string) {
  const commonMisconceptions = {
    "toddler_2_4": {
      "Nutrition & Food Discovery": [
        { concept: "Food groups", patterns: ["candy is healthy", "vegetables are yucky", "all snacks are bad"] },
        { concept: "Food origins", patterns: ["food comes from stores", "farmers don't make food"] }
      ]
    },
    "junior_5_7": {
      "Advanced Nutrition Science": [
        { concept: "Carbohydrates", patterns: ["carbs are bad", "bread makes you fat", "sugar is energy"] },
        { concept: "Organic foods", patterns: ["organic has no chemicals", "natural is always better"] }
      ]
    },
    "tween_8_12": {
      "Advanced Nutrition Science & Research Literacy": [
        { concept: "Research interpretation", patterns: ["correlation means causation", "one study proves everything"] },
        { concept: "Dietary requirements", patterns: ["everyone needs the same diet", "supplements replace food"] }
      ]
    }
  };

  const detectedMisconceptions = [];
  const ageBandMisconceptions = commonMisconceptions[ageBand as keyof typeof commonMisconceptions];
  
  if (ageBandMisconceptions && ageBandMisconceptions[subject as keyof typeof ageBandMisconceptions]) {
    const subjectMisconceptions = ageBandMisconceptions[subject as keyof typeof ageBandMisconceptions];
    
    // Check recent messages for misconception patterns
    const recentUserMessages = conversationHistory
      .filter(msg => msg.role === "user")
      .slice(-5);

    subjectMisconceptions.forEach((misconception: any) => {
      misconception.patterns.forEach((pattern: string) => {
        recentUserMessages.forEach((msg: any) => {
          if (msg.content?.toLowerCase().includes(pattern)) {
            detectedMisconceptions.push({
              concept: misconception.concept,
              evidence: msg.content,
              confidence: 0.8,
              severity: "medium"
            });
          }
        });
      });
    });
  }

  return detectedMisconceptions;
}

// Routes

// Enhanced chat endpoint with curriculum integration
router.post("/enhanced-chat", isAuthenticated, async (req: any, res) => {
  try {
    const validatedData = enhancedChatRequestSchema.parse(req.body);
    const { message, curriculumContext, adaptiveSettings, conversationId, childId } = validatedData;

    // Determine optimal AI provider
    const provider = determineOptimalProvider(message, curriculumContext, adaptiveSettings);
    
    // Get conversation history for context
    const conversationHistory = conversationId ? 
      await getConversationHistory(conversationId) : [];

    // Generate enriched prompt
    const enrichedPrompt = generateEnrichedPrompt(
      message, 
      curriculumContext, 
      adaptiveSettings, 
      conversationHistory
    );

    // This would normally call the actual AI service
    // For now, we'll return a detailed response structure
    const response = await generateMockEnhancedResponse(
      provider, 
      enrichedPrompt, 
      curriculumContext, 
      adaptiveSettings
    );

    // Detect misconceptions
    const misconceptions = detectMisconceptions(
      [...conversationHistory, { role: "user", content: message }],
      curriculumContext?.ageBand || "junior_5_7",
      curriculumContext?.subject || "General"
    );

    res.json({
      success: true,
      response: response.content,
      metadata: {
        provider,
        model: provider === "openai" ? "gpt-4o" : "deepseek-v3",
        enrichedPrompt: enrichedPrompt.length > 100 ? 
          enrichedPrompt.substring(0, 100) + "..." : enrichedPrompt,
        curriculumAlignment: curriculumContext,
        adaptiveAdjustments: response.adaptiveAdjustments,
        misconceptionsDetected: misconceptions,
        learningInsights: response.learningInsights,
        recommendedActions: response.recommendedActions
      }
    });

  } catch (error) {
    console.error("Enhanced chat error:", error);
    res.status(500).json({ 
      error: "Failed to process enhanced chat request",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Conversation analysis endpoint
router.post("/analyze-conversation", isAuthenticated, async (req: any, res) => {
  try {
    const { conversationId, childId, analysisTypes, conversationHistory } = 
      conversationAnalysisSchema.parse(req.body);

    const analyses = {};

    for (const analysisType of analysisTypes) {
      switch (analysisType) {
        case "misconception":
          analyses[analysisType] = detectMisconceptions(
            conversationHistory, 
            "junior_5_7", // This would come from child data
            "General"
          );
          break;
        
        case "mastery":
          analyses[analysisType] = analyzeMasteryLevel(conversationHistory);
          break;
        
        case "engagement":
          analyses[analysisType] = analyzeEngagementLevel(conversationHistory);
          break;
        
        case "difficulty":
          analyses[analysisType] = analyzeDifficultyLevel(conversationHistory);
          break;
      }
    }

    res.json({
      success: true,
      conversationId,
      childId,
      analyses,
      recommendations: generateAdaptiveRecommendations(analyses),
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error("Conversation analysis error:", error);
    res.status(500).json({ 
      error: "Failed to analyze conversation",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Helper functions

async function getConversationHistory(conversationId: string) {
  // This would normally query the database
  return [];
}

async function generateMockEnhancedResponse(
  provider: string, 
  enrichedPrompt: string, 
  curriculumContext: any, 
  adaptiveSettings: any
) {
  // Simulate AI processing time
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

  const baseResponses = {
    deepseek: {
      "Nutrition & Food Discovery": "Let's explore the fascinating world of nutrition! Based on your learning level, I'll explain how different foods help our bodies grow and stay healthy. Did you know that colorful fruits and vegetables contain special nutrients called vitamins that help different parts of your body?",
      "Advanced Nutrition Science": "Excellent question about nutrition research! Let's examine this systematically. When we look at scientific studies about nutrition, we need to consider the methodology, sample size, and potential confounding variables. This helps us understand what the evidence actually tells us.",
      "default": "This is an educational topic that requires structured, evidence-based explanation. Let me break this down step by step to help you understand the underlying concepts and their real-world applications."
    },
    openai: {
      "Nutrition & Food Discovery": "What an awesome question! 🌟 I love how curious you are about this! Let me tell you something really cool - imagine your body is like a amazing machine that needs different types of fuel to work perfectly. Just like how cars need gas, your body needs healthy foods to help you run, play, and grow big and strong!",
      "Creative Activities": "Oh wow, what a wonderful imagination you have! Let's go on an amazing adventure together. Close your eyes and imagine we're explorers discovering something incredible. What do you think we might find on our journey?",
      "default": "That's such a thoughtful question! I can tell you're really thinking deeply about this. Let me help you explore this topic in a fun and engaging way that connects to things you already know and love."
    }
  };

  const providerResponses = baseResponses[provider as keyof typeof baseResponses];
  const subjectKey = curriculumContext?.subject || "default";
  let content = providerResponses[subjectKey as keyof typeof providerResponses] || providerResponses.default;

  // Add adaptive adjustments based on settings
  const adaptiveAdjustments = [];
  
  if (adaptiveSettings?.personalizedDifficulty && adaptiveSettings.personalizedDifficulty < 3) {
    content = content.replace(/complex/g, "simple").replace(/sophisticated/g, "easy");
    adaptiveAdjustments.push("Simplified language for current difficulty level");
  }
  
  if (adaptiveSettings?.strugglingAreas?.length > 0) {
    content += ` Remember, we're taking this step by step, and it's perfectly okay to ask questions if anything isn't clear!`;
    adaptiveAdjustments.push("Added encouragement due to recent struggles");
  }

  return {
    content,
    adaptiveAdjustments,
    learningInsights: {
      conceptsIntroduced: curriculumContext?.learningObjectives || [],
      difficultyLevel: adaptiveSettings?.personalizedDifficulty || 3,
      engagementStrategies: provider === "openai" ? ["storytelling", "imagination", "emotional connection"] : ["logical progression", "evidence-based", "systematic explanation"]
    },
    recommendedActions: [
      "Continue with current difficulty level",
      "Monitor comprehension indicators",
      "Prepare follow-up questions to deepen understanding"
    ]
  };
}

function analyzeMasteryLevel(conversationHistory: any[]) {
  // Placeholder implementation
  return {
    overallLevel: 3.5,
    conceptMastery: [
      { concept: "Basic nutrition", level: 4.0 },
      { concept: "Food groups", level: 3.2 },
      { concept: "Healthy choices", level: 3.8 }
    ]
  };
}

function analyzeEngagementLevel(conversationHistory: any[]) {
  const recentMessages = conversationHistory.slice(-10);
  const userMessages = recentMessages.filter(msg => msg.role === "user");
  
  return {
    participationLevel: Math.min(5, userMessages.length),
    questionQuality: userMessages.filter(msg => msg.content?.includes("?")).length,
    persistenceLevel: Math.min(5, conversationHistory.length / 2)
  };
}

function analyzeDifficultyLevel(conversationHistory: any[]) {
  const performance = analyzeRecentPerformance(conversationHistory);
  
  let recommendedAdjustment = 0;
  
  if (performance.comprehension === "struggling") {
    recommendedAdjustment = -1;
  } else if (performance.comprehension === "excellent" && performance.engagement === "high") {
    recommendedAdjustment = 1;
  }

  return {
    currentLevel: 3,
    recommendedAdjustment,
    reasoning: `Based on comprehension: ${performance.comprehension}, engagement: ${performance.engagement}`
  };
}

function generateAdaptiveRecommendations(analyses: any) {
  const recommendations = [];
  
  if (analyses.misconception?.length > 0) {
    recommendations.push("Address detected misconceptions with targeted explanations");
  }
  
  if (analyses.difficulty?.recommendedAdjustment > 0) {
    recommendations.push("Increase difficulty level to maintain challenge");
  } else if (analyses.difficulty?.recommendedAdjustment < 0) {
    recommendations.push("Reduce difficulty level to improve comprehension");
  }
  
  if (analyses.engagement?.participationLevel < 3) {
    recommendations.push("Implement engagement strategies to increase participation");
  }

  return recommendations;
}

export default router;