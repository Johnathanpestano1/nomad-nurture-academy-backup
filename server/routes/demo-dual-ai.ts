import { Router } from "express";
import { z } from "zod";

const router = Router();

// Request schemas (same as dual-ai.ts)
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

// Smart routing logic (same as dual-ai.ts)
function determineProvider(message: string, context?: any): "deepseek" | "openai" {
  const messageContent = message.toLowerCase();
  
  // Route to GPT-4o for conversational, creative, or emotional content
  if (
    messageContent.includes("how are you") ||
    messageContent.includes("tell me about") ||
    messageContent.includes("story") ||
    messageContent.includes("creative") ||
    messageContent.includes("imagine") ||
    messageContent.includes("roleplay") ||
    messageContent.includes("pretend") ||
    context?.subject === "creative-writing" ||
    context?.subject === "storytelling"
  ) {
    return "openai";
  }

  // Route to DeepSeek for educational, structured, or analytical content
  if (
    messageContent.includes("explain") ||
    messageContent.includes("calculate") ||
    messageContent.includes("solve") ||
    messageContent.includes("define") ||
    messageContent.includes("what is") ||
    messageContent.includes("how to") ||
    messageContent.includes("fraction") ||
    messageContent.includes("math") ||
    messageContent.includes("science") ||
    context?.subject === "math" ||
    context?.subject === "science" ||
    context?.subject === "history"
  ) {
    return "deepseek";
  }

  // Default to DeepSeek for cost efficiency
  return "deepseek";
}

// Generate mock responses based on provider and content
function generateMockResponse(provider: string, message: string, type: "chat" | "voice" | "assess"): any {
  const conversationId = `demo_conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  if (type === "chat") {
    let response = "";
    let tokens = 0;
    let cost = 0;

    if (provider === "openai") {
      // GPT-4o style responses (more conversational)
      if (message.toLowerCase().includes("story")) {
        response = "🌟 Let me tell you an amazing story about space adventures! Once upon a time, there was a brave young explorer named Alex who built a magical rocket ship...";
        tokens = 145;
        cost = 0.000435;
      } else if (message.toLowerCase().includes("how are you")) {
        response = "I'm doing wonderful, thank you for asking! I'm excited to help you learn new things today. What would you like to explore together?";
        tokens = 98;
        cost = 0.000294;
      } else {
        response = "That's a great question! I love how curious you are. Let me help you understand this in a fun and engaging way...";
        tokens = 87;
        cost = 0.000261;
      }
    } else {
      // DeepSeek style responses (more educational/structured)
      if (message.toLowerCase().includes("fraction")) {
        response = "Fractions represent parts of a whole. Think of a pizza: if you cut it into 4 equal slices and eat 1 slice, you've eaten 1/4 of the pizza. The top number (numerator) shows how many parts you have, and the bottom number (denominator) shows how many parts the whole is divided into.";
        tokens = 156;
        cost = 0.000429;
      } else if (message.toLowerCase().includes("math") || message.toLowerCase().includes("calculate")) {
        response = "Let's break this math problem down step by step. Mathematics is all about logical thinking and following patterns. Here's how we can approach this systematically...";
        tokens = 134;
        cost = 0.000368;
      } else {
        response = "This is an educational topic that requires structured explanation. Let me provide you with clear, step-by-step information to help you understand...";
        tokens = 112;
        cost = 0.000308;
      }
    }

    return {
      success: true,
      response,
      conversationId,
      metadata: {
        provider,
        model: provider === "openai" ? "gpt-4o" : "deepseek-v3",
        tokens,
        cost: cost.toFixed(6),
        usage: {
          tier: "global-citizen",
          used: 46,
          limit: "unlimited"
        }
      }
    };
  }

  if (type === "voice") {
    // Always use GPT-4o for voice
    const response = `Thanks for your question! ${message.includes("week") ? "There are 7 days in a week: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, and Sunday. That's a great question!" : "That's a wonderful question! Let me help you with that in a friendly way."}`;
    
    return {
      success: true,
      response,
      conversationId,
      voiceMetadata: {
        estimatedDuration: Math.ceil(response.length * 0.05),
        recommendedVoice: "alloy",
        speed: 1.0
      },
      metadata: {
        provider: "openai",
        model: "gpt-4o",
        tokens: 89,
        cost: "0.000267",
        usage: {
          tier: "global-citizen",
          used: 46,
          limit: "unlimited"
        }
      }
    };
  }

  if (type === "assess") {
    // Always use DeepSeek for assessments
    const assessment = {
      title: `Assessment: ${message}`,
      description: `A comprehensive assessment covering key concepts in ${message.toLowerCase()}`,
      questions: [
        {
          id: 1,
          question: message.includes("fraction") 
            ? "What fraction represents half of a pizza?" 
            : message.includes("week")
            ? "How many days are in a week?"
            : `What is the main concept in ${message}?`,
          type: "multiple-choice",
          options: message.includes("fraction")
            ? ["A) 1/4", "B) 1/2", "C) 3/4", "D) 1/1"]
            : message.includes("week")
            ? ["A) 5 days", "B) 6 days", "C) 7 days", "D) 8 days"]
            : ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
          correctAnswer: message.includes("fraction") ? "B" : message.includes("week") ? "C" : "B",
          explanation: message.includes("fraction")
            ? "1/2 represents exactly half of any whole, including a pizza divided into equal parts."
            : message.includes("week")
            ? "A week has 7 days, from Monday through Sunday."
            : "This demonstrates the key concept being assessed.",
          points: 1
        },
        {
          id: 2,
          question: message.includes("fraction")
            ? "If you eat 3 slices of a pizza cut into 8 pieces, what fraction did you eat?"
            : message.includes("week")
            ? "Which day comes after Wednesday?"
            : `Give an example related to ${message}`,
          type: "multiple-choice",
          options: message.includes("fraction")
            ? ["A) 3/5", "B) 3/8", "C) 5/8", "D) 8/3"]
            : message.includes("week")
            ? ["A) Tuesday", "B) Thursday", "C) Friday", "D) Monday"]
            : ["A) Example 1", "B) Example 2", "C) Example 3", "D) Example 4"],
          correctAnswer: message.includes("fraction") ? "B" : message.includes("week") ? "B" : "C",
          explanation: message.includes("fraction")
            ? "3 out of 8 pieces equals 3/8 of the whole pizza."
            : message.includes("week")
            ? "Thursday comes immediately after Wednesday in the weekly sequence."
            : "This is a practical example of the concept.",
          points: 1
        },
        {
          id: 3,
          question: message.includes("fraction")
            ? "Which fraction is larger: 1/2 or 1/4?"
            : message.includes("week")
            ? "How many weekdays are there (Monday to Friday)?"
            : `What is important to remember about ${message}?`,
          type: "multiple-choice",
          options: message.includes("fraction")
            ? ["A) 1/4", "B) 1/2", "C) They are equal", "D) Cannot determine"]
            : message.includes("week")
            ? ["A) 4 days", "B) 5 days", "C) 6 days", "D) 7 days"]
            : ["A) Point 1", "B) Point 2", "C) Point 3", "D) Point 4"],
          correctAnswer: message.includes("fraction") ? "B" : message.includes("week") ? "B" : "A",
          explanation: message.includes("fraction")
            ? "1/2 is larger because it represents a bigger portion of the whole than 1/4."
            : message.includes("week")
            ? "Monday through Friday equals 5 weekdays (excluding Saturday and Sunday)."
            : "This key point helps reinforce understanding of the concept.",
          points: 1
        }
      ],
      totalPoints: 3,
      estimatedTime: "5-8 minutes",
      difficulty: "medium"
    };

    return {
      success: true,
      assessment,
      conversationId,
      metadata: {
        provider: "deepseek",
        model: "deepseek-v3",
        tokens: 234,
        cost: "0.000643",
        usage: {
          tier: "global-citizen",
          used: 46,
          limit: "unlimited"
        }
      }
    };
  }
}

// Demo endpoints (no authentication required)
router.post("/demo-chat", async (req, res) => {
  try {
    const { message, context } = chatRequestSchema.parse(req.body);
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 400));
    
    const provider = determineProvider(message, context);
    const response = generateMockResponse(provider, message, "chat");
    
    res.json(response);
  } catch (error) {
    res.status(400).json({
      error: "Invalid request",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

router.post("/demo-voice", async (req, res) => {
  try {
    const { transcript } = voiceRequestSchema.parse(req.body);
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 300));
    
    const response = generateMockResponse("openai", transcript, "voice");
    
    res.json(response);
  } catch (error) {
    res.status(400).json({
      error: "Invalid request",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

router.post("/demo-assess", async (req, res) => {
  try {
    const { topic } = assessRequestSchema.parse(req.body);
    
    // Simulate processing delay (longer for assessment generation)
    await new Promise(resolve => setTimeout(resolve, 1200 + Math.random() * 600));
    
    const response = generateMockResponse("deepseek", topic, "assess");
    
    res.json(response);
  } catch (error) {
    res.status(400).json({
      error: "Invalid request",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Demo usage endpoint
router.get("/demo-usage", async (req, res) => {
  res.json({
    success: true,
    usage: {
      tier: "global-citizen",
      used: 46,
      limit: "unlimited"
    },
    conversations: [
      {
        id: 'demo_conv_1',
        type: 'chat',
        title: 'Math Help Session',
        messageCount: 12,
        lastMessageAt: new Date(),
        totalCost: 0.023,
      },
      {
        id: 'demo_conv_2',
        type: 'voice',
        title: 'Science Questions',
        messageCount: 8,
        lastMessageAt: new Date(Date.now() - 60000),
        totalCost: 0.045,
      },
      {
        id: 'demo_conv_3',
        type: 'assess',
        title: 'Fractions Assessment',
        messageCount: 3,
        lastMessageAt: new Date(Date.now() - 120000),
        totalCost: 0.012,
      }
    ]
  });
});

export default router;