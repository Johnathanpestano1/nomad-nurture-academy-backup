/**
 * AI Testing Utilities with Mock Responses for Development
 * 
 * This module provides comprehensive testing infrastructure for dual AI integration
 * including mock responses, testing scenarios, and development helpers.
 */

const crypto = require('crypto');

// Mock response patterns for different AI models
const AI_MOCK_RESPONSES = {
  deepseek: {
    patterns: {
      educational: [
        "That's a great question! Let me explain this in a simple way...",
        "I love how curious you are! Here's what I think about that...",
        "Excellent thinking! Let's explore this together...",
        "What a wonderful question! Let me break this down for you..."
      ],
      encouraging: [
        "You're doing amazing! Keep up the great work!",
        "I can see you're really thinking hard about this. That's fantastic!",
        "Your curiosity is wonderful! Let's discover more together.",
        "Great job! You're learning so much!"
      ],
      creative: [
        "Let's imagine together! What if we could...",
        "That sounds like the beginning of an amazing story!",
        "I love your creative thinking! Let's build on that idea...",
        "What an imaginative way to think about this!"
      ]
    },
    characteristics: {
      responseLength: { min: 50, max: 300 },
      complexity: 'moderate',
      tone: 'friendly',
      emoji_usage: 'moderate'
    }
  },
  openai: {
    patterns: {
      educational: [
        "Let me help you understand this step by step...",
        "Here's a clear explanation that I think you'll find helpful...",
        "I'll explain this in a way that makes sense for your age level...",
        "Great question! Let me walk you through this concept..."
      ],
      encouraging: [
        "You're making excellent progress!",
        "I'm impressed by your thoughtful questions!",
        "Your learning journey is going wonderfully!",
        "Keep asking such insightful questions!"
      ],
      creative: [
        "Let's explore this creative idea together...",
        "Your imagination is leading us to interesting places!",
        "I love how you're thinking outside the box!",
        "What a creative perspective! Let's develop it further..."
      ]
    },
    characteristics: {
      responseLength: { min: 75, max: 400 },
      complexity: 'detailed',
      tone: 'supportive',
      emoji_usage: 'minimal'
    }
  }
};

// Realistic usage patterns for testing
const USAGE_PATTERNS = {
  light_user: {
    daily_requests: { min: 3, max: 8 },
    session_length: { min: 5, max: 15 }, // minutes
    preferred_times: ['16:00-18:00', '19:00-21:00']
  },
  medium_user: {
    daily_requests: { min: 8, max: 20 },
    session_length: { min: 10, max: 30 },
    preferred_times: ['15:00-17:00', '19:00-21:00']
  },
  heavy_user: {
    daily_requests: { min: 20, max: 50 },
    session_length: { min: 20, max: 45 },
    preferred_times: ['14:00-16:00', '17:00-19:00', '20:00-22:00']
  }
};

// Cost simulation for different tiers
const TIER_COSTS = {
  explorer: {
    daily_limit: 10,
    cost_per_token: 0,
    features: ['deepseek_only', 'text_only']
  },
  global_citizen: {
    daily_limit: 50,
    cost_per_token: 0.001,
    features: ['both_models', 'voice', 'unlimited_basic']
  },
  academic_excellence: {
    daily_limit: 200,
    cost_per_token: 0.0008,
    features: ['priority_access', 'advanced_features', 'analytics']
  },
  educational_pioneer: {
    daily_limit: -1, // unlimited
    cost_per_token: 0.0005,
    features: ['everything', 'priority_support', 'custom_personalities']
  }
};

/**
 * Generate mock AI response based on model and context
 */
function generateMockResponse(model, context = {}) {
  const modelConfig = AI_MOCK_RESPONSES[model];
  if (!modelConfig) {
    throw new Error(`Unknown AI model: ${model}`);
  }

  const { subject = 'general', messageType = 'educational', childAge = 8 } = context;
  const patterns = modelConfig.patterns[messageType] || modelConfig.patterns.educational;
  const baseResponse = patterns[Math.floor(Math.random() * patterns.length)];

  // Add subject-specific context
  let response = baseResponse;
  if (subject !== 'general') {
    response += ` In ${subject}, `;
  }

  // Add age-appropriate complexity
  if (childAge <= 5) {
    response += "Let's keep this simple and fun! ";
  } else if (childAge <= 8) {
    response += "Here's something cool to think about: ";
  } else {
    response += "This is where it gets really interesting: ";
  }

  // Simulate realistic response length
  const { min, max } = modelConfig.characteristics.responseLength;
  const targetLength = Math.floor(Math.random() * (max - min)) + min;
  
  while (response.length < targetLength) {
    response += " This helps us understand the concept better.";
  }

  return {
    content: response.substring(0, targetLength) + "...",
    model,
    timestamp: new Date().toISOString(),
    tokens: Math.floor(response.length / 4), // Rough token estimation
    metadata: {
      subject,
      messageType,
      childAge,
      complexity: modelConfig.characteristics.complexity
    }
  };
}

/**
 * Simulate API latency based on model and load
 */
function simulateLatency(model, load = 'normal') {
  const baseLatency = {
    deepseek: { min: 800, max: 2000 },
    openai: { min: 1200, max: 3500 }
  };

  const loadMultiplier = {
    light: 0.7,
    normal: 1.0,
    heavy: 1.5,
    overloaded: 2.5
  };

  const { min, max } = baseLatency[model];
  const multiplier = loadMultiplier[load] || 1.0;
  
  return Math.floor((Math.random() * (max - min) + min) * multiplier);
}

/**
 * Generate realistic conversation session
 */
function generateMockConversation(options = {}) {
  const {
    model = 'deepseek',
    messageCount = 5,
    subject = 'mathematics',
    childAge = 8,
    userTier = 'explorer'
  } = options;

  const conversation = [];
  const sessionId = crypto.randomUUID();
  let totalTokens = 0;

  for (let i = 0; i < messageCount; i++) {
    // User message
    const userMessage = {
      id: crypto.randomUUID(),
      type: 'user',
      content: `Sample user question ${i + 1} about ${subject}`,
      timestamp: new Date(Date.now() - (messageCount - i) * 2 * 60 * 1000).toISOString()
    };
    conversation.push(userMessage);

    // AI response
    const aiResponse = generateMockResponse(model, {
      subject,
      messageType: i % 2 === 0 ? 'educational' : 'encouraging',
      childAge
    });
    
    aiResponse.id = crypto.randomUUID();
    aiResponse.type = 'ai';
    aiResponse.timestamp = new Date(Date.now() - (messageCount - i) * 2 * 60 * 1000 + 60000).toISOString();
    
    conversation.push(aiResponse);
    totalTokens += aiResponse.tokens;
  }

  return {
    sessionId,
    conversation,
    metadata: {
      subject,
      childAge,
      model,
      userTier,
      totalTokens,
      estimatedCost: calculateMockCost(totalTokens, userTier),
      duration: messageCount * 2, // Estimate 2 minutes per exchange
      startTime: conversation[0]?.timestamp,
      endTime: conversation[conversation.length - 1]?.timestamp
    }
  };
}

/**
 * Calculate mock cost based on usage
 */
function calculateMockCost(tokens, tier) {
  const tierInfo = TIER_COSTS[tier];
  if (!tierInfo) return 0;
  
  if (tier === 'explorer') return 0; // Free tier
  
  return tokens * tierInfo.cost_per_token;
}

/**
 * Generate test family with realistic AI usage
 */
function generateTestFamily(familyType = 'medium_user') {
  const familyId = crypto.randomUUID();
  const parentId = crypto.randomUUID();
  
  const children = Array.from({ length: Math.floor(Math.random() * 3) + 1 }, (_, i) => ({
    id: crypto.randomUUID(),
    parentId,
    name: `Child ${i + 1}`,
    age: Math.floor(Math.random() * 10) + 3, // Ages 3-12
    gradeLevel: `Grade ${Math.floor(Math.random() * 8) + 1}`,
    aiPreferences: {
      preferredModel: Math.random() > 0.6 ? 'openai' : 'deepseek',
      conversationStyle: ['friendly', 'playful', 'encouraging'][Math.floor(Math.random() * 3)],
      voiceSettings: {
        enabled: Math.random() > 0.4,
        speed: 0.8 + Math.random() * 0.4,
        pitch: 0.9 + Math.random() * 0.2
      }
    }
  }));

  const usage = generateFamilyUsagePattern(familyType, children);

  return {
    family: {
      id: familyId,
      parentId,
      name: `Test Family ${familyId.substring(0, 8)}`,
      tier: ['explorer', 'global_citizen', 'academic_excellence'][Math.floor(Math.random() * 3)],
      created: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString()
    },
    parent: {
      id: parentId,
      email: `parent_${parentId.substring(0, 8)}@example.com`,
      name: `Parent ${parentId.substring(0, 8)}`,
      role: 'parent'
    },
    children,
    usage
  };
}

/**
 * Generate realistic usage patterns for a family
 */
function generateFamilyUsagePattern(familyType, children) {
  const pattern = USAGE_PATTERNS[familyType];
  const usage = [];

  // Generate 30 days of usage
  for (let day = 0; day < 30; day++) {
    const date = new Date(Date.now() - day * 24 * 60 * 60 * 1000);
    
    children.forEach(child => {
      const dailyRequests = Math.floor(
        Math.random() * (pattern.daily_requests.max - pattern.daily_requests.min) 
        + pattern.daily_requests.min
      );

      for (let req = 0; req < dailyRequests; req++) {
        const session = generateMockConversation({
          model: child.aiPreferences.preferredModel,
          messageCount: Math.floor(Math.random() * 10) + 3,
          subject: ['mathematics', 'science', 'language', 'history'][Math.floor(Math.random() * 4)],
          childAge: child.age
        });

        usage.push({
          childId: child.id,
          date: date.toISOString().split('T')[0],
          sessionId: session.sessionId,
          tokens: session.metadata.totalTokens,
          cost: session.metadata.estimatedCost,
          duration: session.metadata.duration,
          model: session.metadata.model,
          subject: session.metadata.subject
        });
      }
    });
  }

  return usage;
}

/**
 * Health check simulation for AI services
 */
function simulateHealthCheck(service) {
  const healthStatuses = ['healthy', 'degraded', 'unhealthy'];
  const weights = service === 'openai' ? [0.85, 0.10, 0.05] : [0.90, 0.08, 0.02];
  
  const random = Math.random();
  let cumulativeWeight = 0;
  
  for (let i = 0; i < healthStatuses.length; i++) {
    cumulativeWeight += weights[i];
    if (random < cumulativeWeight) {
      return {
        service,
        status: healthStatuses[i],
        latency: simulateLatency(service),
        timestamp: new Date().toISOString(),
        details: {
          apiVersion: service === 'openai' ? 'v1' : 'v2.1',
          region: ['us-east-1', 'us-west-2', 'eu-west-1'][Math.floor(Math.random() * 3)],
          load: ['light', 'normal', 'heavy'][Math.floor(Math.random() * 3)]
        }
      };
    }
  }
}

/**
 * Performance benchmark simulation
 */
function generatePerformanceBenchmark(model, testType = 'standard') {
  const benchmarkTests = {
    standard: {
      iterations: 100,
      messageLength: 200,
      complexity: 'medium'
    },
    stress: {
      iterations: 1000,
      messageLength: 500,
      complexity: 'high'
    },
    burst: {
      iterations: 50,
      messageLength: 100,
      complexity: 'low'
    }
  };

  const test = benchmarkTests[testType];
  const results = [];

  for (let i = 0; i < test.iterations; i++) {
    const latency = simulateLatency(model, Math.random() > 0.8 ? 'heavy' : 'normal');
    const tokens = Math.floor(test.messageLength * (0.8 + Math.random() * 0.4));
    
    results.push({
      iteration: i + 1,
      latency,
      tokens,
      success: Math.random() > 0.02, // 2% failure rate
      timestamp: new Date().toISOString()
    });
  }

  const successfulResults = results.filter(r => r.success);
  const latencies = successfulResults.map(r => r.latency);
  const tokens = successfulResults.map(r => r.tokens);

  return {
    model,
    testType,
    summary: {
      totalRequests: test.iterations,
      successfulRequests: successfulResults.length,
      successRate: (successfulResults.length / test.iterations) * 100,
      averageLatency: latencies.reduce((a, b) => a + b, 0) / latencies.length,
      p95Latency: latencies.sort((a, b) => a - b)[Math.floor(latencies.length * 0.95)],
      p99Latency: latencies.sort((a, b) => a - b)[Math.floor(latencies.length * 0.99)],
      averageTokens: tokens.reduce((a, b) => a + b, 0) / tokens.length,
      totalTokens: tokens.reduce((a, b) => a + b, 0)
    },
    results: results.slice(0, 10) // Return first 10 for detailed view
  };
}

module.exports = {
  generateMockResponse,
  simulateLatency,
  generateMockConversation,
  generateTestFamily,
  simulateHealthCheck,
  generatePerformanceBenchmark,
  calculateMockCost,
  AI_MOCK_RESPONSES,
  USAGE_PATTERNS,
  TIER_COSTS
};