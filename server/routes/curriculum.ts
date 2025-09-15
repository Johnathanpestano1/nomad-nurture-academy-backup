import { Router } from "express";
import { storage } from "../storage";
import { isAuthenticated } from "../replitAuth";
import { z } from "zod";
import { getAgeBandFromAge, AGE_BANDS, AGE_BAND_DISPLAY, type AgeBandType } from "@shared/constants";

const router = Router();

// Curriculum structure for comprehensive learning framework
const curriculumStructure = {
  "toddler_2_4": {
    subjects: {
      "Nutrition & Food Discovery": {
        moduleCode: "M1",
        learningObjectives: [
          "Develop positive relationships with diverse, colorful foods",
          "Understand basic concepts of 'growing foods' vs. 'sometimes foods'",
          "Explore food traditions from different cultures",
          "Practice basic food safety and hygiene"
        ],
        keySkills: [
          "Color recognition in foods",
          "Basic vocabulary for foods in multiple languages",
          "Understanding where food comes from",
          "Cultural awareness through food"
        ],
        aiContext: {
          contentGenerationPrompts: [
            "Create playful, age-appropriate explanations for 2-4 year olds",
            "Use simple language with lots of visual and sensory descriptions",
            "Include cultural diversity and respect for all food traditions",
            "Focus on positive associations with healthy foods"
          ],
          personalizationFactors: [
            "Child's cultural background",
            "Preferred foods and interests",
            "Attention span (5-10 minutes max)",
            "Visual learning preference"
          ],
          recommendedApproaches: {
            deepseek: [
              "Structured information about food groups and nutrition",
              "Step-by-step explanations of food preparation",
              "Factual content about where foods come from"
            ],
            openai: [
              "Creative storytelling about food adventures",
              "Imaginative scenarios and food-related games",
              "Conversational interactions about food preferences"
            ]
          }
        }
      },
      "Climate & Environment": {
        moduleCode: "M2",
        learningObjectives: [
          "Understand weather patterns and seasonal changes",
          "Learn about different animals and their habitats",
          "Develop appreciation for nature and outdoor activities",
          "Practice simple environmental care habits"
        ],
        keySkills: [
          "Weather observation and description",
          "Animal recognition and habitat matching",
          "Basic environmental stewardship",
          "Seasonal activity awareness"
        ]
      }
    }
  },
  "junior_5_7": {
    subjects: {
      "Advanced Nutrition Science": {
        moduleCode: "M1",
        learningObjectives: [
          "Understand food groups and their functions in the body",
          "Learn about sustainable food systems and environmental impact", 
          "Develop skills in reading basic nutrition information",
          "Compare cultural food traditions and their nutritional value"
        ],
        keySkills: [
          "Basic nutrition label reading",
          "Understanding of body systems and nutrition",
          "Environmental impact awareness",
          "Cultural food knowledge"
        ],
        aiContext: {
          contentGenerationPrompts: [
            "Explain concepts with age-appropriate scientific details",
            "Connect nutrition to body systems children can understand",
            "Include interactive elements and discovery-based learning",
            "Incorporate global perspectives and cultural respect"
          ],
          personalizationFactors: [
            "Reading level and comprehension",
            "Interest in science and experimentation",
            "Cultural background and food experiences",
            "Learning style (visual, auditory, kinesthetic)"
          ],
          recommendedApproaches: {
            deepseek: [
              "Scientific explanations of nutrition and body systems",
              "Research-based information about food and health",
              "Structured lessons on sustainable food systems"
            ],
            openai: [
              "Interactive experiments and hands-on activities",
              "Creative scenarios for practicing nutrition concepts",
              "Conversational guidance through complex topics"
            ]
          }
        }
      },
      "Climate Action & Sustainability": {
        moduleCode: "M2",
        learningObjectives: [
          "Understand basic climate science and weather systems",
          "Learn about renewable energy and conservation",
          "Develop problem-solving skills for environmental challenges",
          "Practice community action and leadership"
        ],
        keySkills: [
          "Basic climate science understanding",
          "Renewable energy awareness",
          "Problem-solving for environment",
          "Community leadership skills"
        ]
      }
    }
  },
  "tween_8_12": {
    subjects: {
      "Advanced Nutrition Science & Research Literacy": {
        moduleCode: "M1",
        learningObjectives: [
          "Critically evaluate nutrition research studies and methodology",
          "Analyze global dietary patterns and their health outcomes",
          "Understand evidence-based nutrition across the lifespan",
          "Develop skills in fact-checking nutrition claims"
        ],
        keySkills: [
          "Research methodology understanding",
          "Statistical literacy and critical thinking",
          "Global nutrition pattern analysis",
          "Bias recognition and fact-checking"
        ],
        aiContext: {
          contentGenerationPrompts: [
            "Present complex research concepts in accessible ways",
            "Encourage critical thinking and analysis",
            "Support evidence-based reasoning",
            "Foster scientific skepticism and inquiry"
          ],
          personalizationFactors: [
            "Advanced reading comprehension",
            "Interest in scientific research",
            "Critical thinking development level",
            "Future academic/career interests"
          ],
          recommendedApproaches: {
            deepseek: [
              "Detailed analysis of research studies and methodology",
              "Structured guidance through complex data interpretation",
              "Systematic approaches to evaluating evidence"
            ],
            openai: [
              "Socratic questioning to develop critical thinking",
              "Interactive discussions about research implications",
              "Creative scenarios for applying research skills"
            ]
          }
        }
      },
      "Climate Science & Policy": {
        moduleCode: "M2",
        learningObjectives: [
          "Understand advanced climate science and modeling",
          "Analyze climate policies and their effectiveness",
          "Develop research and advocacy skills",
          "Lead community climate action projects"
        ],
        keySkills: [
          "Advanced climate modeling",
          "Policy analysis and evaluation",
          "Research and advocacy skills",
          "Climate action project leadership"
        ]
      }
    }
  }
};

// Schema for AI context enrichment
const enrichContextSchema = z.object({
  childId: z.string(),
  ageBand: z.enum(["toddler_2_4", "junior_5_7", "tween_8_12"]),
  subject: z.string(),
  topic: z.string(),
  difficulty: z.number().min(1).max(5).optional(),
  conversationHistory: z.array(z.any()).optional(),
  learningObjectives: z.array(z.string()).optional(),
});

// AI-optimized content delivery context enrichment
function enrichContextForAI(params: z.infer<typeof enrichContextSchema>) {
  const { childId, ageBand, subject, topic, difficulty, conversationHistory, learningObjectives } = params;
  
  const curriculum = curriculumStructure[ageBand as keyof typeof curriculumStructure];
  const subjectData = curriculum?.subjects[subject as keyof typeof curriculum.subjects];
  
  if (!curriculum || !subjectData) {
    throw new Error(`No curriculum found for age band ${ageBand} and subject ${subject}`);
  }

  const baseContext = {
    ageBand,
    ageGroupName: AGE_BANDS[ageBand],
    subject,
    topic,
    moduleCode: subjectData.moduleCode,
    curriculum: {
      learningObjectives: subjectData.learningObjectives,
      keySkills: subjectData.keySkills,
      aiContext: subjectData.aiContext
    },
    difficulty: difficulty || 3,
    estimatedDuration: getEstimatedDuration(ageBand, difficulty || 3)
  };

  // AI provider routing guidance
  const routingGuidance = {
    deepseekOptimal: [
      "structured explanations",
      "factual content",
      "step-by-step instructions",
      "research-based information",
      "systematic approaches"
    ].some(keyword => topic.toLowerCase().includes(keyword)),
    
    openaiOptimal: [
      "creative",
      "story",
      "imagination",
      "roleplay",
      "conversation",
      "discussion"
    ].some(keyword => topic.toLowerCase().includes(keyword))
  };

  // Personalization factors based on conversation history
  const personalization = analyzePersonalizationNeeds(conversationHistory || [], ageBand);

  return {
    ...baseContext,
    routing: routingGuidance,
    personalization,
    enrichedPrompt: generateEnrichedPrompt(baseContext, personalization, topic),
    adaptationRules: getAdaptationRules(ageBand)
  };
}

function getEstimatedDuration(ageBand: string, difficulty: number): number {
  const baseDurations = {
    "toddler_2_4": 10,  // 10 minutes base for toddlers
    "junior_5_7": 20,  // 20 minutes base for young children
    "tween_8_12": 30  // 30 minutes base for older children
  };
  
  const difficultyMultiplier = {
    1: 0.7,  // Easy: 70% of base time
    2: 0.85, // Slightly easy: 85% of base time
    3: 1.0,  // Medium: 100% of base time
    4: 1.3,  // Hard: 130% of base time
    5: 1.6   // Very hard: 160% of base time
  };

  const baseDuration = baseDurations[ageBand as keyof typeof baseDurations] || 20;
  const multiplier = difficultyMultiplier[difficulty as keyof typeof difficultyMultiplier] || 1.0;
  
  return Math.round(baseDuration * multiplier);
}

function analyzePersonalizationNeeds(conversationHistory: any[], ageBand: string) {
  // Analyze recent conversation patterns to determine personalization needs
  const recentMessages = conversationHistory.slice(-10); // Last 10 messages
  
  const personalizations = {
    strugglingAreas: [] as string[],
    preferredDifficulty: 3,
    learningStyle: "balanced",
    engagementLevel: "medium",
    culturalConsiderations: [] as string[]
  };

  // Detect struggling areas from conversation patterns
  const strugglingKeywords = ["confused", "don't understand", "help", "explain again", "difficult"];
  const masteringKeywords = ["easy", "got it", "understand", "know", "simple"];
  
  recentMessages.forEach((msg: any) => {
    if (msg.role === "user" && msg.content) {
      const content = msg.content.toLowerCase();
      
      if (strugglingKeywords.some(keyword => content.includes(keyword))) {
        personalizations.preferredDifficulty = Math.max(1, personalizations.preferredDifficulty - 0.5);
      }
      
      if (masteringKeywords.some(keyword => content.includes(keyword))) {
        personalizations.preferredDifficulty = Math.min(5, personalizations.preferredDifficulty + 0.5);
      }
    }
  });

  return personalizations;
}

function generateEnrichedPrompt(context: any, personalization: any, topic: string): string {
  const { ageBand, ageGroupName, curriculum, difficulty } = context;
  
  let prompt = `You are tutoring a child in the "${ageGroupName}" age group (${ageBand} years old) about "${topic}".

CURRICULUM CONTEXT:
- Learning Objectives: ${curriculum.learningObjectives.join(", ")}
- Key Skills: ${curriculum.keySkills.join(", ")}
- Difficulty Level: ${difficulty}/5

PERSONALIZATION:
- Preferred difficulty: ${personalization.preferredDifficulty}/5
- Learning style: ${personalization.learningStyle}
- Engagement level: ${personalization.engagementLevel}

AGE-APPROPRIATE GUIDELINES:
`;

  if (ageBand === "toddler_2_4") {
    prompt += `- Use very simple language and short sentences
- Include lots of sensory descriptions (colors, textures, sounds)
- Keep interactions to 2-3 minutes at a time
- Use repetition and positive reinforcement
- Include movement and hands-on activities
- Connect to familiar experiences and objects`;
  } else if (ageBand === "junior_5_7") {
    prompt += `- Use clear, concrete language with some new vocabulary
- Encourage questions and curiosity
- Include interactive elements and discovery-based learning
- Connect to real-world applications
- Support early independence while providing guidance
- Include collaborative and social learning opportunities`;
  } else if (ageBand === "tween_8_12") {
    prompt += `- Encourage critical thinking and analysis
- Present complex concepts in structured, logical ways
- Support independent research and exploration
- Challenge assumptions and encourage evidence-based reasoning
- Include real-world problem-solving scenarios
- Foster leadership and peer teaching opportunities`;
  }

  prompt += `

CULTURAL SENSITIVITY:
- Respect diverse family traditions and backgrounds
- Include global perspectives when relevant
- Avoid assumptions about family structure or resources
- Celebrate cultural diversity in examples and scenarios

Please provide an educational response that follows these guidelines while addressing the topic "${topic}".`;

  return prompt;
}

function getAdaptationRules(ageBand: string) {
  return {
    difficultyAdjustment: {
      enabled: true,
      factors: ["response_time", "question_frequency", "comprehension_indicators"],
      thresholds: {
        "toddler_2_4": { struggling: 0.3, mastering: 0.8 },
        "junior_5_7": { struggling: 0.4, mastering: 0.85 },
        "tween_8_12": { struggling: 0.5, mastering: 0.9 }
      }[ageBand]
    },
    misconceptionDetection: {
      enabled: true,
      commonMisconceptions: getCurriculumMisconceptions(ageBand)
    },
    personalizedContent: {
      enabled: true,
      adaptationSpeed: ageBand === "toddler_2_4" ? "fast" : ageBand === "junior_5_7" ? "medium" : "gradual"
    }
  };
}

function getCurriculumMisconceptions(ageBand: string): string[] {
  const misconceptions = {
    "toddler_2_4": [
      "All vegetables taste bad",
      "Candy is a food group",
      "Food magically appears in stores",
      "Only some families eat 'real' food"
    ],
    "junior_5_7": [
      "Carbohydrates are always bad",
      "Organic means no chemicals at all",
      "Supplements can replace whole foods",
      "Traditional foods are less nutritious than modern foods"
    ],
    "tween_8_12": [
      "Correlation always implies causation in nutrition studies",
      "All processed foods are equally unhealthy",
      "Individual dietary needs are the same for everyone",
      "Media nutrition claims are always scientifically accurate"
    ]
  };
  
  return misconceptions[ageBand as keyof typeof misconceptions] || [];
}

// Routes

// Get curriculum structure for an age band
router.get("/structure/:ageBand", isAuthenticated, async (req, res) => {
  try {
    const { ageBand } = req.params;
    
    if (!Object.keys(AGE_BANDS).includes(ageBand)) {
      return res.status(400).json({ error: "Invalid age band" });
    }
    
    const structure = curriculumStructure[ageBand as keyof typeof curriculumStructure];
    
    res.json({
      ageBand,
      ageGroupName: AGE_BANDS[ageBand as keyof typeof AGE_BANDS],
      structure,
      metadata: {
        totalSubjects: Object.keys(structure.subjects).length,
        estimatedDuration: Object.values(structure.subjects).reduce((total, subject) => total + 60, 0) // Default 60 min per subject
      }
    });
  } catch (error) {
    console.error("Error fetching curriculum structure:", error);
    res.status(500).json({ error: "Failed to fetch curriculum structure" });
  }
});

// Get enriched AI context for content delivery
router.post("/enrich-context", isAuthenticated, async (req, res) => {
  try {
    const validatedData = enrichContextSchema.parse(req.body);
    const enrichedContext = enrichContextForAI(validatedData);
    
    res.json({
      success: true,
      context: enrichedContext
    });
  } catch (error) {
    console.error("Error enriching context:", error);
    res.status(400).json({ 
      error: "Failed to enrich context",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Get learning path recommendations for a child
router.post("/learning-path", isAuthenticated, async (req, res) => {
  try {
    const { childId, ageBand, currentLevel, interests } = req.body;
    
    // Get child's current progress and preferences
    // This would normally query the database, but for now we'll generate recommendations
    const recommendations = generateLearningPath(ageBand, currentLevel || 1, interests || []);
    
    res.json({
      success: true,
      childId,
      ageBand,
      recommendations
    });
  } catch (error) {
    console.error("Error generating learning path:", error);
    res.status(500).json({ error: "Failed to generate learning path" });
  }
});

function generateLearningPath(ageBand: string, currentLevel: number, interests: string[]) {
  const curriculum = curriculumStructure[ageBand as keyof typeof curriculumStructure];
  
  if (!curriculum) {
    throw new Error(`No curriculum found for age band ${ageBand}`);
  }

  const subjects = Object.keys(curriculum.subjects);
  const path = [];

  // Generate adaptive learning sequence
  for (const subject of subjects) {
    const subjectData = curriculum.subjects[subject as keyof typeof curriculum.subjects];
    
    // Create steps based on learning objectives
    const steps = subjectData.learningObjectives.map((objective: string, index: number) => ({
      id: `${ageBand}-${subject}-${index + 1}`,
      title: objective,
      subject,
      difficulty: Math.min(5, currentLevel + index),
      estimatedDuration: getEstimatedDuration(ageBand, currentLevel + index),
      type: "lesson",
      prerequisites: index > 0 ? [`${ageBand}-${subject}-${index}`] : [],
      skills: subjectData.keySkills.slice(0, index + 1)
    }));

    path.push(...steps);
  }

  // Sort by difficulty and dependencies
  return path.sort((a, b) => a.difficulty - b.difficulty);
}

// Enhanced adaptive learning routes

// Get adaptive learning path with AI integration
router.get("/learning-path/:childId", isAuthenticated, async (req, res) => {
  try {
    const { childId } = req.params;
    
    // Handle demo users without database access
    if (childId === "demo-child-1" || childId === "demo-child-2") {
      const demoPath = generateDemoLearningPath(childId);
      return res.json(demoPath);
    }

    // For real users, get from database
    // TODO: Implement database lookup for child progress
    res.json([]);
  } catch (error) {
    console.error("Error fetching learning path:", error);
    res.status(500).json({ error: "Failed to fetch learning path" });
  }
});

// Update learning progress with adaptive difficulty adjustment
router.post("/progress/update", isAuthenticated, async (req, res) => {
  try {
    const { childId, lessonId, performance, timeSpent, responses, conversationHistory } = req.body;
    
    // Analyze performance for adaptive adjustments
    const analysis = analyzePerformanceForAdaptation({
      performance,
      timeSpent,
      responses,
      conversationHistory
    });
    
    // Detect misconceptions
    const misconceptions = detectMisconceptions(responses, conversationHistory);
    
    // Generate next recommendations
    const nextRecommendations = generateAdaptiveRecommendations(childId, analysis, misconceptions);
    
    res.json({
      success: true,
      analysis,
      misconceptions,
      adaptiveAdjustments: {
        difficultyAdjustment: analysis.suggestedDifficultyChange,
        focusAreas: analysis.strugglingConcepts,
        reinforcementNeeded: misconceptions.length > 0
      },
      nextRecommendations
    });
  } catch (error) {
    console.error("Error updating progress:", error);
    res.status(500).json({ error: "Failed to update progress" });
  }
});

// AI-optimized content enrichment for tutoring
router.post("/ai-context/enrich", isAuthenticated, async (req, res) => {
  try {
    const { childId, topic, conversationHistory, currentDifficulty, strugglingAreas } = req.body;
    
    const enrichedContext = await enrichContextForTutoring({
      childId,
      topic,
      conversationHistory: conversationHistory || [],
      currentDifficulty: currentDifficulty || 3,
      strugglingAreas: strugglingAreas || []
    });
    
    res.json({
      success: true,
      deepseekContext: enrichedContext.deepseekPrompt,
      openaiContext: enrichedContext.openaiPrompt,
      routingRecommendation: enrichedContext.preferredProvider,
      adaptiveSettings: enrichedContext.adaptiveSettings,
      misconceptionFlags: enrichedContext.misconceptionFlags
    });
  } catch (error) {
    console.error("Error enriching AI context:", error);
    res.status(500).json({ error: "Failed to enrich AI context" });
  }
});

// Misconception detection endpoint
router.post("/misconceptions/detect", isAuthenticated, async (req, res) => {
  try {
    const { childId, subject, responses, conversationHistory } = req.body;
    
    const detectedMisconceptions = detectMisconceptions(responses, conversationHistory);
    const remediation = generateRemediationPlan(detectedMisconceptions, subject);
    
    res.json({
      success: true,
      misconceptions: detectedMisconceptions,
      remediation,
      severity: detectedMisconceptions.length > 2 ? "high" : detectedMisconceptions.length > 0 ? "medium" : "low"
    });
  } catch (error) {
    console.error("Error detecting misconceptions:", error);
    res.status(500).json({ error: "Failed to detect misconceptions" });
  }
});

// Helper functions for enhanced adaptive learning

function generateDemoLearningPath(childId: string) {
  const isEmma = childId === "demo-child-1";
  const ageBand = isEmma ? "junior_5_7" : "tween_8_12";
  
  const demoPath = [
    {
      id: `${childId}-nutrition-1`,
      title: isEmma ? "Exploring Colorful Foods" : "Understanding Food Groups",
      subject: isEmma ? "Advanced Nutrition Science" : "Advanced Nutrition Science & Research Literacy",
      difficulty: isEmma ? 2 : 4,
      estimatedDuration: isEmma ? 15 : 25,
      type: "lesson",
      status: "available",
      progress: 0,
      aiOptimized: true,
      skills: isEmma ? ["Color recognition in foods", "Basic vocabulary"] : ["Research methodology", "Critical thinking"]
    },
    {
      id: `${childId}-climate-1`,
      title: isEmma ? "Weather and Seasons" : "Climate Science Fundamentals",
      subject: isEmma ? "Climate Action & Sustainability" : "Climate Science & Policy",
      difficulty: isEmma ? 2 : 4,
      estimatedDuration: isEmma ? 20 : 30,
      type: "lesson",
      status: "locked",
      progress: 0,
      aiOptimized: true,
      skills: isEmma ? ["Weather observation", "Seasonal awareness"] : ["Climate modeling", "Policy analysis"]
    }
  ];
  
  return demoPath;
}

function analyzePerformanceForAdaptation(params: {
  performance: any;
  timeSpent: number;
  responses: any[];
  conversationHistory: any[];
}) {
  const { performance, timeSpent, responses, conversationHistory } = params;
  
  // Analyze conversation patterns for difficulty adjustment
  const analysis = {
    comprehensionLevel: calculateComprehensionLevel(responses, conversationHistory),
    engagementLevel: calculateEngagementLevel(conversationHistory, timeSpent),
    strugglingConcepts: identifyStrugglingSoncepts(responses, conversationHistory),
    masteredConcepts: identifyMasteredConcepts(responses, conversationHistory),
    suggestedDifficultyChange: 0,
    recommendedApproach: "balanced"
  };
  
  // Determine difficulty adjustment
  if (analysis.comprehensionLevel < 0.6 || analysis.engagementLevel < 0.4) {
    analysis.suggestedDifficultyChange = -1; // Decrease difficulty
    analysis.recommendedApproach = "supportive";
  } else if (analysis.comprehensionLevel > 0.9 && analysis.engagementLevel > 0.8) {
    analysis.suggestedDifficultyChange = 1; // Increase difficulty
    analysis.recommendedApproach = "challenging";
  }
  
  return analysis;
}

function detectMisconceptions(responses: any[], conversationHistory: any[]): any[] {
  const misconceptions: any[] = [];
  
  // Common misconception patterns
  const misconceptionPatterns = [
    {
      pattern: /all.*bad|never.*good|always.*unhealthy/i,
      concept: "absolutist thinking about nutrition",
      severity: "medium",
      remediation: "Explain nutritional nuance and balance"
    },
    {
      pattern: /organic.*no.*chemical|natural.*always.*better/i,
      concept: "misunderstanding of chemical composition",
      severity: "high",
      remediation: "Clarify that everything is made of chemicals, including natural foods"
    },
    {
      pattern: /climate.*not.*real|weather.*same.*climate/i,
      concept: "climate vs weather confusion",
      severity: "high",
      remediation: "Distinguish between weather patterns and climate trends"
    }
  ];
  
  // Analyze recent conversation for misconceptions
  const recentContent = conversationHistory
    .slice(-10)
    .map(msg => msg.content || msg.message || "")
    .join(" ");
  
  misconceptionPatterns.forEach(pattern => {
    if (pattern.pattern.test(recentContent)) {
      misconceptions.push({
        concept: pattern.concept,
        severity: pattern.severity,
        evidence: recentContent.match(pattern.pattern)?.[0] || "",
        remediation: pattern.remediation,
        detectedAt: new Date().toISOString()
      });
    }
  });
  
  return misconceptions;
}

function generateRemediationPlan(misconceptions: any[], subject: string) {
  return misconceptions.map(misconception => ({
    misconception: misconception.concept,
    strategy: "guided discovery",
    activities: [
      "Interactive Q&A to surface assumptions",
      "Evidence-based examples",
      "Guided practice with feedback",
      "Concept reinforcement through application"
    ],
    aiGuidance: {
      deepseek: "Provide structured, evidence-based corrections",
      openai: "Use socratic questioning to guide discovery"
    },
    estimatedTime: 10,
    difficulty: "adaptive"
  }));
}

function generateAdaptiveRecommendations(childId: string, analysis: any, misconceptions: any[]): any[] {
  const recommendations: any[] = [];
  
  // Based on struggling concepts
  analysis.strugglingConcepts.forEach((concept: string) => {
    recommendations.push({
      type: "remediation",
      title: `Extra Practice: ${concept}`,
      difficulty: Math.max(1, analysis.suggestedDifficultyChange),
      reason: "Identified as challenging area",
      aiOptimized: true
    });
  });
  
  // Based on misconceptions
  misconceptions.forEach(misconception => {
    recommendations.push({
      type: "misconception_correction",
      title: `Clarifying: ${misconception.concept}`,
      difficulty: 2,
      reason: "Misconception detected",
      priority: misconception.severity === "high" ? "urgent" : "normal",
      aiOptimized: true
    });
  });
  
  // Based on mastered concepts
  analysis.masteredConcepts.forEach((concept: string) => {
    recommendations.push({
      type: "advancement",
      title: `Advanced ${concept}`,
      difficulty: analysis.suggestedDifficultyChange + 3,
      reason: "Concept mastered, ready for advancement",
      aiOptimized: true
    });
  });
  
  return recommendations.slice(0, 5); // Limit to 5 recommendations
}

async function enrichContextForTutoring(params: {
  childId: string;
  topic: string;
  conversationHistory: any[];
  currentDifficulty: number;
  strugglingAreas: string[];
}) {
  const { childId, topic, conversationHistory, currentDifficulty, strugglingAreas } = params;
  
  // Get child's age band for demo users
  const ageBand = childId === "demo-child-1" ? "junior_5_7" : "tween_8_12";
  
  // Analyze conversation for personalization
  const personalization = analyzePersonalizationNeeds(conversationHistory, ageBand);
  
  // Generate AI-specific prompts
  const deepseekPrompt = generateDeepseekPrompt(topic, ageBand, currentDifficulty, strugglingAreas, personalization);
  const openaiPrompt = generateOpenaiPrompt(topic, ageBand, currentDifficulty, strugglingAreas, personalization);
  
  // Determine preferred AI provider based on topic and needs
  const preferredProvider = determineOptimalProvider(topic, strugglingAreas, personalization);
  
  return {
    deepseekPrompt,
    openaiPrompt,
    preferredProvider,
    adaptiveSettings: {
      difficulty: currentDifficulty,
      personalizedApproach: personalization.recommendedApproach || 'balanced',
      focusAreas: strugglingAreas,
      misconceptionFlags: detectMisconceptions([], conversationHistory)
    },
    misconceptionFlags: detectMisconceptions([], conversationHistory)
  };
}

function generateDeepseekPrompt(topic: string, ageBand: string, difficulty: number, strugglingAreas: string[], personalization: any) {
  return `You are an expert educator providing structured, evidence-based tutoring for a ${ageBand} year old child.

TOPIC: ${topic}
DIFFICULTY LEVEL: ${difficulty}/5
STRUGGLING AREAS: ${strugglingAreas.join(", ") || "None identified"}

TEACHING APPROACH:
- Provide clear, factual explanations with logical structure
- Use step-by-step breakdowns for complex concepts
- Include relevant research and evidence when appropriate
- Focus on building systematic understanding

PERSONALIZATION:
- Learning style: ${personalization.learningStyle}
- Preferred difficulty: ${personalization.preferredDifficulty}/5
- Engagement level: ${personalization.engagementLevel}

Please provide a comprehensive, structured response that builds understanding systematically.`;
}

function generateOpenaiPrompt(topic: string, ageBand: string, difficulty: number, strugglingAreas: string[], personalization: any) {
  return `You are a creative, engaging tutor helping a ${ageBand} year old child explore and understand concepts through interactive conversation.

TOPIC: ${topic}
DIFFICULTY LEVEL: ${difficulty}/5
AREAS NEEDING SUPPORT: ${strugglingAreas.join(", ") || "None identified"}

TEACHING APPROACH:
- Use creative storytelling and imaginative scenarios
- Encourage curiosity through questions and discovery
- Make learning interactive and conversational
- Connect concepts to the child's interests and experiences

PERSONALIZATION:
- Learning style: ${personalization.learningStyle}
- Engagement level: ${personalization.engagementLevel}
- Cultural considerations: ${personalization.culturalConsiderations.join(", ") || "None noted"}

Create an engaging, age-appropriate response that sparks curiosity and deeper understanding.`;
}

function determineOptimalProvider(topic: string, strugglingAreas: string[], personalization: any) {
  // DeepSeek optimal for structured, factual content
  const deepseekKeywords = ["research", "facts", "data", "systematic", "methodology", "analysis"];
  
  // OpenAI optimal for creative, conversational content
  const openaiKeywords = ["creative", "story", "imagination", "discussion", "exploration", "discovery"];
  
  const topicLower = topic.toLowerCase();
  const hasStruggling = strugglingAreas.length > 0;
  
  if (hasStruggling) {
    // Use OpenAI for struggling students (more supportive, conversational)
    return "openai";
  }
  
  if (deepseekKeywords.some(keyword => topicLower.includes(keyword))) {
    return "deepseek";
  }
  
  if (openaiKeywords.some(keyword => topicLower.includes(keyword))) {
    return "openai";
  }
  
  // Default based on engagement level
  return personalization.engagementLevel === "high" ? "openai" : "deepseek";
}

function calculateComprehensionLevel(responses: any[], conversationHistory: any[]): number {
  // Analyze response quality and understanding indicators
  const indicators = {
    correctAnswers: 0,
    totalQuestions: 0,
    confusionMarkers: 0,
    confidenceMarkers: 0
  };
  
  conversationHistory.forEach(msg => {
    const content = (msg.content || msg.message || "").toLowerCase();
    
    // Count confusion markers
    if (content.includes("confused") || content.includes("don't understand") || content.includes("help")) {
      indicators.confusionMarkers++;
    }
    
    // Count confidence markers
    if (content.includes("got it") || content.includes("understand") || content.includes("makes sense")) {
      indicators.confidenceMarkers++;
    }
  });
  
  // Calculate comprehension score (0-1)
  const baseScore = 0.7; // Default moderate comprehension
  const confusionPenalty = indicators.confusionMarkers * 0.1;
  const confidenceBonus = indicators.confidenceMarkers * 0.1;
  
  return Math.max(0, Math.min(1, baseScore - confusionPenalty + confidenceBonus));
}

function calculateEngagementLevel(conversationHistory: any[], timeSpent: number): number {
  const messageCount = conversationHistory.length;
  const averageResponseTime = timeSpent / Math.max(1, messageCount);
  
  // Engagement based on interaction frequency and time spent
  let engagementScore = 0.5; // Base score
  
  if (messageCount > 10) engagementScore += 0.2;
  if (averageResponseTime < 30) engagementScore += 0.2; // Quick responses indicate engagement
  if (averageResponseTime > 120) engagementScore -= 0.2; // Very slow responses may indicate disengagement
  
  return Math.max(0, Math.min(1, engagementScore));
}

function identifyStrugglingSoncepts(responses: any[], conversationHistory: any[]): string[] {
  const strugglingConcepts: string[] = [];
  const recentContent = conversationHistory.slice(-10).map(msg => msg.content || msg.message || "").join(" ");
  
  // Pattern matching for struggling areas
  const patterns = [
    { pattern: /difficult.*nutrition|confuse.*food/i, concept: "Nutrition concepts" },
    { pattern: /don't.*understand.*climate|climate.*hard/i, concept: "Climate science" },
    { pattern: /math.*difficult|number.*confusing/i, concept: "Mathematical concepts" },
    { pattern: /reading.*hard|words.*difficult/i, concept: "Reading comprehension" }
  ];
  
  patterns.forEach(p => {
    if (p.pattern.test(recentContent)) {
      strugglingConcepts.push(p.concept);
    }
  });
  
  return strugglingConcepts;
}

function identifyMasteredConcepts(responses: any[], conversationHistory: any[]): string[] {
  const masteredConcepts: string[] = [];
  const recentContent = conversationHistory.slice(-10).map(msg => msg.content || msg.message || "").join(" ");
  
  // Pattern matching for mastered areas
  const patterns = [
    { pattern: /easy.*nutrition|understand.*food.*well/i, concept: "Basic nutrition" },
    { pattern: /got.*climate|understand.*weather/i, concept: "Basic climate concepts" },
    { pattern: /good.*math|easy.*numbers/i, concept: "Mathematical basics" },
    { pattern: /read.*well|understand.*reading/i, concept: "Reading skills" }
  ];
  
  patterns.forEach(p => {
    if (p.pattern.test(recentContent)) {
      masteredConcepts.push(p.concept);
    }
  });
  
  return masteredConcepts;
}

export default router;