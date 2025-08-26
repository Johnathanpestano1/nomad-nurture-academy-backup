import { Router } from "express";
import { storage } from "../storage";
import { isAuthenticated } from "../replitAuth";
import { z } from "zod";

const router = Router();

// Age band and curriculum structure definitions
const AGE_BANDS = {
  "2-4": "Wee Explorers",
  "5-7": "Junior Problem-Solvers", 
  "8-12": "Tech-Savvy Tweens"
} as const;

// Curriculum structure for comprehensive learning framework
const curriculumStructure = {
  "2-4": {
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
  "5-7": {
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
  "8-12": {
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
  ageBand: z.enum(["2-4", "5-7", "8-12"]),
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
    "2-4": 10,  // 10 minutes base for toddlers
    "5-7": 20,  // 20 minutes base for young children
    "8-12": 30  // 30 minutes base for older children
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

  if (ageBand === "2-4") {
    prompt += `- Use very simple language and short sentences
- Include lots of sensory descriptions (colors, textures, sounds)
- Keep interactions to 2-3 minutes at a time
- Use repetition and positive reinforcement
- Include movement and hands-on activities
- Connect to familiar experiences and objects`;
  } else if (ageBand === "5-7") {
    prompt += `- Use clear, concrete language with some new vocabulary
- Encourage questions and curiosity
- Include interactive elements and discovery-based learning
- Connect to real-world applications
- Support early independence while providing guidance
- Include collaborative and social learning opportunities`;
  } else if (ageBand === "8-12") {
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
        "2-4": { struggling: 0.3, mastering: 0.8 },
        "5-7": { struggling: 0.4, mastering: 0.85 },
        "8-12": { struggling: 0.5, mastering: 0.9 }
      }[ageBand]
    },
    misconceptionDetection: {
      enabled: true,
      commonMisconceptions: getCurriculumMisconceptions(ageBand)
    },
    personalizedContent: {
      enabled: true,
      adaptationSpeed: ageBand === "2-4" ? "fast" : ageBand === "5-7" ? "medium" : "gradual"
    }
  };
}

function getCurriculumMisconceptions(ageBand: string): string[] {
  const misconceptions = {
    "2-4": [
      "All vegetables taste bad",
      "Candy is a food group",
      "Food magically appears in stores",
      "Only some families eat 'real' food"
    ],
    "5-7": [
      "Carbohydrates are always bad",
      "Organic means no chemicals at all",
      "Supplements can replace whole foods",
      "Traditional foods are less nutritious than modern foods"
    ],
    "8-12": [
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

export default router;