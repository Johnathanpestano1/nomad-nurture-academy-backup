import { Router } from "express";

const router = Router();

// Demo endpoints that simulate AI responses without requiring authentication
// These show how the intelligent routing and tier enforcement would work

// Mock AI responses for demo purposes
const MOCK_RESPONSES = {
  text_tutoring: {
    content: "Great question about fractions! Think of a pizza cut into equal slices. If you have a pizza cut into 4 equal pieces and you eat 1 piece, you've eaten 1/4 (one-fourth) of the pizza. The bottom number (4) tells us how many total pieces there are, and the top number (1) tells us how many pieces you have. So 1/4 means 1 piece out of 4 total pieces. Want to try another example?",
    provider: "deepseek",
    model: "deepseek-v3.1",
    cost: 0.000845,
    requestDurationMs: 1250,
    interactionType: "text_tutoring",
    usage: {
      promptTokens: 45,
      completionTokens: 89,
      totalTokens: 134
    }
  },
  voice_interactions: {
    content: "Hi there! I'm so happy to help you with your math homework! 😊 Addition can be really fun once you get the hang of it. Let's start with something simple - if you have 2 cookies and someone gives you 3 more cookies, how many cookies do you have altogether? You can count them: 2... 3, 4, 5! So 2 + 3 = 5. What addition problem are you working on? I'm here to help!",
    provider: "openai",
    model: "gpt-4o",
    cost: 0.002145,
    requestDurationMs: 890,
    interactionType: "voice_interactions",
    usage: {
      promptTokens: 38,
      completionTokens: 76,
      totalTokens: 114
    }
  },
  assessments: {
    content: "Here's a fun addition quiz for you! 🌟\n\n**Question 1:** Sarah has 3 apples and her friend gives her 2 more. How many apples does Sarah have now?\na) 4 apples  b) 5 apples  c) 6 apples\n\n**Question 2:** In the park, Tom counted 4 birds in a tree. Then 3 more birds came. How many birds are there total?\na) 6 birds  b) 7 birds  c) 8 birds\n\n**Question 3:** Emma collected 2 seashells in the morning and 4 more in the afternoon. How many seashells did she collect altogether?\na) 5 seashells  b) 6 seashells  c) 7 seashells\n\n**Answers:** 1-b, 2-b, 3-b",
    provider: "deepseek",
    model: "deepseek-v3.1",
    cost: 0.001456,
    requestDurationMs: 1890,
    interactionType: "assessments",
    usage: {
      promptTokens: 42,
      completionTokens: 156,
      totalTokens: 198
    }
  },
  feedback: {
    content: "Great effort! I can see you're working hard on this math problem. The question was 'What is 2 + 2?' and you answered 5. That's very close! When we add 2 + 2, let's count together: Start with 2, then add 2 more... 2, 3, 4! So 2 + 2 = 4. You were just one number away! Keep practicing - you're doing wonderfully. Try using your fingers or small objects to count if it helps. Want to try another addition problem?",
    provider: "deepseek",
    model: "deepseek-v3.1",
    cost: 0.000723,
    requestDurationMs: 1120,
    interactionType: "feedback",
    usage: {
      promptTokens: 35,
      completionTokens: 92,
      totalTokens: 127
    }
  }
};

// Demo test endpoints (no authentication required)
router.post("/demo/:interactionType", async (req, res) => {
  try {
    const { interactionType } = req.params;
    const { content } = req.body;

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

    // Get mock response for the interaction type
    const response = MOCK_RESPONSES[interactionType as keyof typeof MOCK_RESPONSES];
    
    if (!response) {
      return res.status(400).json({ 
        error: "Invalid interaction type",
        availableTypes: Object.keys(MOCK_RESPONSES)
      });
    }

    // Add some randomization to make it feel more realistic
    const randomizedResponse = {
      ...response,
      requestDurationMs: response.requestDurationMs + Math.floor(Math.random() * 500) - 250,
      cost: response.cost * (0.8 + Math.random() * 0.4), // ±20% variation
      usage: {
        ...response.usage,
        totalTokens: response.usage.totalTokens + Math.floor(Math.random() * 20) - 10
      }
    };

    // Simulate tier enforcement (reduced probability for better demo experience)
    if (Math.random() < 0.02) { // 2% chance of hitting a limit
      return res.status(429).json({
        error: "Daily token limit reached (10,000 tokens). Upgrade to Basic tier for higher limits.",
        tierInfo: {
          currentTier: "freemium",
          dailyTokensUsed: 9950,
          dailyTokensLimit: 10000,
          upgradeRecommendation: "Basic tier provides 50,000 daily tokens"
        }
      });
    }

    res.json({
      success: true,
      data: randomizedResponse,
      demoInfo: {
        message: "This is a demo response showing intelligent AI routing",
        routing: {
          text_tutoring: "DeepSeek V3.1 - Optimized for structured educational content",
          voice_interactions: "GPT-4o - Optimized for natural conversation",
          assessments: "DeepSeek V3.1 - Best for structured assessment generation",
          feedback: "DeepSeek V3.1 - Educational feedback and encouragement"
        }[interactionType] || "Unknown routing"
      }
    });

  } catch (error) {
    console.error(`Error in demo ${req.params.interactionType}:`, error);
    res.status(500).json({ 
      error: `Failed to simulate ${req.params.interactionType}`,
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Demo health status
router.get("/demo/health", async (req, res) => {
  res.json({
    success: true,
    data: {
      providers: {
        deepseek: {
          status: "healthy",
          lastCheck: new Date(),
          responseTime: 1200
        },
        openai: {
          status: "healthy",
          lastCheck: new Date(),
          responseTime: 850
        }
      },
      routing: {
        text_tutoring: "deepseek (primary)",
        voice_interactions: "openai (primary)",
        assessments: "deepseek (primary)",
        feedback: "deepseek (primary)"
      },
      timestamp: new Date()
    }
  });
});

// Demo tier status
router.get("/demo/tier-status", async (req, res) => {
  res.json({
    success: true,
    data: {
      currentTier: "freemium",
      limits: {
        dailyTokens: 10000,
        monthlyTokens: 100000,
        dailyRequests: 20,
        monthlyRequests: 200,
        features: ['text_tutoring', 'basic_assessments']
      },
      usage: {
        dailyTokens: 7500,
        monthlyTokens: 45000,
        dailyRequests: 15,
        monthlyRequests: 89
      },
      utilizationPercent: {
        dailyTokens: 75,
        monthlyTokens: 45,
        dailyRequests: 75,
        monthlyRequests: 44.5
      },
      needsUpgrade: true,
      upgradeRecommendation: "Based on your usage patterns, Basic tier would provide better value and access to voice interactions."
    }
  });
});

// Demo analytics
router.get("/demo/analytics", async (req, res) => {
  res.json({
    success: true,
    data: {
      overview: {
        totalTokens: 45670,
        totalCost: 0.0856,
        totalRequests: 89,
        avgResponseTime: 1180
      },
      byChild: {
        "demo-child-1": {
          name: "Emma",
          totalTokens: 28450,
          totalCost: 0.0534,
          totalRequests: 56,
          interactionTypes: {
            text_tutoring: { count: 34, tokens: 18200, cost: 0.0342 },
            assessments: { count: 22, tokens: 10250, cost: 0.0192 }
          }
        },
        "demo-child-2": {
          name: "Alex",
          totalTokens: 17220,
          totalCost: 0.0322,
          totalRequests: 33,
          interactionTypes: {
            text_tutoring: { count: 20, tokens: 11800, cost: 0.0221 },
            voice_interactions: { count: 8, tokens: 3420, cost: 0.0064 },
            assessments: { count: 5, tokens: 2000, cost: 0.0037 }
          }
        }
      },
      byModel: {
        "deepseek-v3.1": { tokens: 38450, cost: 0.0721, requests: 76 },
        "gpt-4o": { tokens: 7220, cost: 0.0135, requests: 13 }
      },
      byInteractionType: {
        text_tutoring: { tokens: 30000, cost: 0.0563, requests: 54 },
        voice_interactions: { tokens: 3420, cost: 0.0064, requests: 8 },
        assessments: { tokens: 12250, cost: 0.0229, requests: 27 }
      },
      tierStatus: {
        currentTier: "freemium",
        usage: { dailyTokens: 7500, monthlyTokens: 45000, dailyRequests: 15, monthlyRequests: 89 },
        limits: { dailyTokens: 10000, monthlyTokens: 100000, dailyRequests: 20, monthlyRequests: 200 },
        utilizationPercent: { dailyTokens: 75, monthlyTokens: 45, dailyRequests: 75, monthlyRequests: 44.5 },
        needsUpgrade: true
      }
    }
  });
});

export default router;