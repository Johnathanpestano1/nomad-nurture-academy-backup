/**
 * AI Model Selection Service
 * 
 * Intelligently routes requests between DeepSeek V3.1 and GPT-4o based on:
 * - Interaction type (tutoring, assessment, voice, chat)
 * - Child age and developmental stage
 * - Subscription tier (Explorer vs Global Citizen)
 * - Content type and complexity
 * 
 * Business Logic:
 * - DeepSeek: Cost-efficient for tutoring, assessments, educational content
 * - GPT-4o: Premium for voice interactions, Global Citizen subscribers, creative content
 */

export type InteractionType = "tutoring" | "assessment" | "voice" | "chat";
export type AIProvider = "deepseek" | "openai";
export type SubscriptionTier = "explorer" | "global-citizen" | "pro";

export interface ModelSelectionInput {
  interactionType: InteractionType;
  childAge?: number;
  subscriptionTier?: SubscriptionTier;
  messageContent?: string;
  subject?: string;
  context?: {
    subject?: string;
    difficulty?: string;
    ageBand?: string;
    isCreative?: boolean;
    isAnalytical?: boolean;
  };
}

export interface ModelSelectionResult {
  provider: AIProvider;
  model: string;
  reasoning: string;
  costTier: "low" | "medium" | "high";
  estimatedCost: {
    inputTokenCost: number;
    outputTokenCost: number;
  };
}

/**
 * Main model selection function implementing business logic
 */
export function selectAIModel(input: ModelSelectionInput): ModelSelectionResult {
  const {
    interactionType,
    childAge,
    subscriptionTier,
    messageContent,
    context
  } = input;

  // Route to DeepSeek for cost efficiency on tutoring and assessments
  if (interactionType === "tutoring" || interactionType === "assessment") {
    return {
      provider: "deepseek",
      model: "deepseek-v3.1",
      reasoning: `${interactionType} interactions optimized for DeepSeek's analytical strengths and cost efficiency`,
      costTier: "low",
      estimatedCost: {
        inputTokenCost: 0.00000055,  // $0.55 per 1M tokens
        outputTokenCost: 0.0000022   // $2.2 per 1M tokens
      }
    };
  }

  // Route to GPT-4o for voice/real-time interactions
  if (interactionType === "voice") {
    return {
      provider: "openai",
      model: "gpt-4o",
      reasoning: "Voice interactions require GPT-4o's superior conversational abilities and real-time optimization",
      costTier: "high",
      estimatedCost: {
        inputTokenCost: 0.0000025,   // $2.5 per 1M tokens
        outputTokenCost: 0.00001     // $10 per 1M tokens
      }
    };
  }

  // Route to GPT-4o for Global Citizen subscribers
  if (subscriptionTier === "global-citizen" || subscriptionTier === "pro") {
    return {
      provider: "openai",
      model: "gpt-4o",
      reasoning: "Global Citizen subscribers receive premium GPT-4o access for enhanced learning experience",
      costTier: "high",
      estimatedCost: {
        inputTokenCost: 0.0000025,
        outputTokenCost: 0.00001
      }
    };
  }

  // Enhanced content-based routing for chat interactions
  if (interactionType === "chat" && messageContent) {
    const content = messageContent.toLowerCase();
    
    // Creative, emotional, or conversational content → GPT-4o
    const creativeKeywords = [
      "how are you", "tell me about", "story", "creative", "imagine",
      "roleplay", "pretend", "feel", "emotion", "friend", "chat"
    ];
    
    const isCreativeContent = creativeKeywords.some(keyword => content.includes(keyword)) ||
                             context?.subject === "creative-writing" ||
                             context?.subject === "storytelling" ||
                             context?.subject === "social-emotional" ||
                             context?.isCreative;

    if (isCreativeContent) {
      return {
        provider: "openai",
        model: "gpt-4o",
        reasoning: "Creative and conversational content optimized for GPT-4o's strengths",
        costTier: "medium",
        estimatedCost: {
          inputTokenCost: 0.0000025,
          outputTokenCost: 0.00001
        }
      };
    }

    // Educational, analytical, or factual content → DeepSeek
    const analyticalKeywords = [
      "explain", "calculate", "solve", "define", "what is", "how to",
      "formula", "method", "analyze", "compare", "list", "describe"
    ];
    
    const isAnalyticalContent = analyticalKeywords.some(keyword => content.includes(keyword)) ||
                               ["math", "science", "history", "geography"].includes(context?.subject || "") ||
                               context?.isAnalytical;

    if (isAnalyticalContent) {
      return {
        provider: "deepseek",
        model: "deepseek-v3.1", 
        reasoning: "Educational and analytical content optimized for DeepSeek's cost-effectiveness",
        costTier: "low",
        estimatedCost: {
          inputTokenCost: 0.00000055,
          outputTokenCost: 0.0000022
        }
      };
    }
  }

  // Age-based routing for ambiguous content
  if (childAge) {
    // Younger children (2-6) benefit from GPT-4o's better conversational abilities
    if (childAge <= 6) {
      return {
        provider: "openai",
        model: "gpt-4o",
        reasoning: "Younger children benefit from GPT-4o's superior conversational and engagement capabilities",
        costTier: "medium",
        estimatedCost: {
          inputTokenCost: 0.0000025,
          outputTokenCost: 0.00001
        }
      };
    }
    
    // Older children (7+) can effectively use either model, default to cost-efficient
    if (childAge >= 7) {
      return {
        provider: "deepseek",
        model: "deepseek-v3.1",
        reasoning: "Older children can effectively learn with cost-efficient DeepSeek for structured content",
        costTier: "low",
        estimatedCost: {
          inputTokenCost: 0.00000055,
          outputTokenCost: 0.0000022
        }
      };
    }
  }

  // Default to cost-effective option
  return {
    provider: "deepseek",
    model: "deepseek-v3.1",
    reasoning: "Default to cost-effective DeepSeek for general educational content",
    costTier: "low",
    estimatedCost: {
      inputTokenCost: 0.00000055,
      outputTokenCost: 0.0000022
    }
  };
}

/**
 * Simplified interface matching user's original function signature
 */
export function selectAIModelSimple(
  interactionType: InteractionType,
  childAge?: number,
  subscriptionTier?: SubscriptionTier
): AIProvider {
  const result = selectAIModel({
    interactionType,
    childAge,
    subscriptionTier
  });
  
  return result.provider;
}

/**
 * Get cost savings estimate when using DeepSeek vs GPT-4o
 */
export function getCostSavings(tokens: number): {
  deepseekCost: number;
  openaiCost: number;
  savings: number;
  savingsPercentage: number;
} {
  // Assume 75% input tokens, 25% output tokens (typical conversation)
  const inputTokens = Math.floor(tokens * 0.75);
  const outputTokens = Math.floor(tokens * 0.25);
  
  const deepseekCost = (inputTokens * 0.00000055) + (outputTokens * 0.0000022);
  const openaiCost = (inputTokens * 0.0000025) + (outputTokens * 0.00001);
  
  const savings = openaiCost - deepseekCost;
  const savingsPercentage = (savings / openaiCost) * 100;
  
  return {
    deepseekCost,
    openaiCost,
    savings,
    savingsPercentage
  };
}

/**
 * Get model capabilities comparison
 */
export function getModelCapabilities() {
  return {
    "deepseek-v3.1": {
      strengths: [
        "Cost-effective at $0.55/$2.2 per 1M tokens",
        "Excellent for analytical and educational content",
        "Strong structured output generation",
        "Reliable for assessments and tutoring",
        "Good factual accuracy"
      ],
      limitations: [
        "Less conversational than GPT-4o",
        "Limited creative and emotional intelligence",
        "No real-time voice optimization"
      ],
      bestFor: ["tutoring", "assessment", "structured learning", "factual Q&A"]
    },
    "gpt-4o": {
      strengths: [
        "Superior conversational abilities",
        "Excellent creative and emotional intelligence",
        "Real-time voice interaction optimization", 
        "Better engagement for younger children",
        "Advanced reasoning for complex topics"
      ],
      limitations: [
        "Higher cost at $2.5/$10 per 1M tokens",
        "4.5x more expensive than DeepSeek"
      ],
      bestFor: ["voice interactions", "creative content", "emotional support", "premium subscribers"]
    }
  };
}