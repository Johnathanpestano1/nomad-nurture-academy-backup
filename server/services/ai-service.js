import { storage } from "../storage.js";

// LAUNCH-READY TIER LIMITS - Explorer vs Global Citizen ($37.50/month)
const TIER_LIMITS = {
  // Explorer Plan (Free) - 3 AI sessions per week
  explorer: {
    dailyTokens: 1000,
    weeklyTokens: 3000,   // ~3 sessions per week
    monthlyTokens: 12000, // ~3 sessions per week * 4 weeks
    dailyRequests: 1,     // 1 session per day max
    weeklyRequests: 3,    // 3 sessions per week total
    monthlyRequests: 12,  // 3 sessions per week * 4 weeks
    children: 1,          // 1 child only
    features: ['text_tutoring', 'basic_activities', 'basic_progress']
  },
  // Global Citizen Plan ($37.50/month) - Unlimited AI + Premium Features
  'global-citizen': {
    dailyTokens: -1,      // Unlimited
    weeklyTokens: -1,     // Unlimited
    monthlyTokens: -1,    // Unlimited
    dailyRequests: -1,    // Unlimited
    weeklyRequests: -1,   // Unlimited
    monthlyRequests: -1,  // Unlimited
    children: 6,          // Up to 6 children
    features: ['text_tutoring', 'voice_interactions', 'assessments', 'feedback', 'advanced_analytics', 'offline_content', 'premium_curriculum', 'custom_assessments']
  },
  // Legacy support (map to new system)
  freemium: {
    dailyTokens: 1000,
    weeklyTokens: 3000,
    monthlyTokens: 12000,
    dailyRequests: 1,
    weeklyRequests: 3,
    monthlyRequests: 12,
    children: 1,
    features: ['text_tutoring', 'basic_activities']
  },
  premium: {
    dailyTokens: -1,
    weeklyTokens: -1,
    monthlyTokens: -1,
    dailyRequests: -1,
    weeklyRequests: -1,
    monthlyRequests: -1,
    children: 6,
    features: ['text_tutoring', 'voice_interactions', 'assessments', 'feedback', 'advanced_analytics', 'offline_content', 'premium_curriculum']
  }
};

// Model routing configuration
const MODEL_ROUTING = {
  text_tutoring: {
    primary: 'deepseek',
    fallback: 'openai',
    model: 'deepseek-v3.1',
    fallbackModel: 'gpt-4o-mini'
  },
  voice_interactions: {
    primary: 'openai',
    fallback: 'deepseek', 
    model: 'gpt-4o',
    fallbackModel: 'deepseek-v3.1'
  },
  assessments: {
    primary: 'deepseek',
    fallback: 'openai',
    model: 'deepseek-v3.1',
    fallbackModel: 'gpt-4o-mini'
  },
  feedback: {
    primary: 'deepseek',
    fallback: 'openai',
    model: 'deepseek-v3.1',
    fallbackModel: 'gpt-4o'
  },
  content_generation: {
    primary: 'deepseek',
    fallback: 'openai',
    model: 'deepseek-v3.1',
    fallbackModel: 'gpt-4o'
  }
};

// Cost per token (in USD)
const TOKEN_COSTS = {
  'deepseek-v3.1': { input: 0.00000055, output: 0.0000022 },
  'gpt-4o': { input: 0.0000025, output: 0.00001 },
  'gpt-4o-mini': { input: 0.00000015, output: 0.0000006 }
};

class IntelligentAiService {
  constructor() {
    this.providers = new Map();
    this.healthStatus = new Map();
    this.initialized = false;
  }

  async initialize() {
    try {
      // Initialize provider configurations
      await this.loadProviderConfigs();
      
      // Perform initial health checks
      await this.performHealthChecks();
      
      this.initialized = true;
      console.log('✓ Intelligent AI Service initialized');
    } catch (error) {
      console.error('✗ Failed to initialize AI service:', error.message);
      // Continue with fallback mode
      this.initializeFallbackMode();
    }
  }

  async loadProviderConfigs() {
    // Try to load from database first
    try {
      const configs = await storage.getApiConfigurations();
      
      for (const config of configs) {
        this.providers.set(config.provider, {
          provider: config.provider,
          model: config.model,
          apiKey: this.decryptApiKey(config.apiKey),
          baseUrl: config.baseUrl || this.getDefaultBaseUrl(config.provider),
          maxTokens: config.maxTokens || 4000,
          temperature: parseFloat(config.temperature || '0.7'),
          rateLimitRpm: config.rateLimitRpm || 60,
          rateLimitTpm: config.rateLimitTpm || 100000,
          priority: config.priority || 1,
          active: config.active ?? true
        });
      }
    } catch (error) {
      console.warn('Database not available, using environment variables');
    }

    // Fallback to environment variables
    if (this.providers.size === 0) {
      this.initializeFromEnvironment();
    }
  }

  initializeFromEnvironment() {
    if (process.env.DEEPSEEK_API_KEY) {
      this.providers.set('deepseek', {
        provider: 'deepseek',
        model: 'deepseek-v3.1',
        apiKey: process.env.DEEPSEEK_API_KEY,
        baseUrl: 'https://api.deepseek.com',
        maxTokens: 4000,
        temperature: 0.7,
        rateLimitRpm: 60,
        rateLimitTpm: 100000,
        priority: 1,
        active: true
      });
    }

    if (process.env.OPENAI_API_KEY) {
      this.providers.set('openai', {
        provider: 'openai',
        model: 'gpt-4o',
        apiKey: process.env.OPENAI_API_KEY,
        baseUrl: 'https://api.openai.com/v1',
        maxTokens: 4000,
        temperature: 0.7,
        rateLimitRpm: 60,
        rateLimitTpm: 100000,
        priority: 2,
        active: true
      });
    }
  }

  initializeFallbackMode() {
    console.log('⚠ Running in fallback mode with limited functionality');
    this.initialized = true;
  }

  getDefaultBaseUrl(provider) {
    const urls = {
      deepseek: 'https://api.deepseek.com',
      openai: 'https://api.openai.com/v1'
    };
    return urls[provider] || '';
  }

  decryptApiKey(encryptedKey) {
    // Simple base64 decoding - in production use proper encryption
    try {
      return Buffer.from(encryptedKey, 'base64').toString();
    } catch {
      return encryptedKey; // Assume it's already decrypted
    }
  }

  async performHealthChecks() {
    const checks = Array.from(this.providers.entries()).map(async ([provider, config]) => {
      if (!config.active) return;

      try {
        const isHealthy = await this.checkProviderHealth(provider, config);
        this.healthStatus.set(provider, {
          status: isHealthy ? 'healthy' : 'unhealthy',
          lastCheck: new Date(),
          responseTime: 0
        });
      } catch (error) {
        this.healthStatus.set(provider, {
          status: 'unhealthy',
          lastCheck: new Date(),
          error: error.message
        });
      }
    });

    await Promise.all(checks);
  }

  async checkProviderHealth(provider, config) {
    const testRequest = {
      messages: [{ role: 'user', content: 'Hi' }],
      maxTokens: 5,
      temperature: 0.1
    };

    try {
      const startTime = Date.now();
      await this.makeApiRequest(provider, config, testRequest);
      const responseTime = Date.now() - startTime;
      
      // Update response time
      const health = this.healthStatus.get(provider) || {};
      health.responseTime = responseTime;
      this.healthStatus.set(provider, health);
      
      return true;
    } catch {
      return false;
    }
  }

  // Intelligent routing based on interaction type
  async routeRequest(interactionType, request, metadata) {
    if (!this.initialized) {
      throw new Error('AI service not initialized');
    }

    // Check tier limits first
    await this.enforceTierLimits(metadata.userId, metadata.childId, interactionType);

    // Get routing configuration
    const routing = MODEL_ROUTING[interactionType] || MODEL_ROUTING.text_tutoring;
    
    // Try primary provider first
    let provider = routing.primary;
    let model = routing.model;
    
    // Check if primary provider is healthy
    const primaryHealth = this.healthStatus.get(provider);
    if (!primaryHealth || primaryHealth.status !== 'healthy') {
      console.log(`Primary provider ${provider} unhealthy, switching to fallback`);
      provider = routing.fallback;
      model = routing.fallbackModel;
    }

    // Check if fallback provider is healthy
    const fallbackHealth = this.healthStatus.get(provider);
    if (!fallbackHealth || fallbackHealth.status !== 'healthy') {
      throw new Error('All AI providers are currently unavailable');
    }

    // Execute the request
    return await this.executeRequest(provider, model, request, metadata, interactionType);
  }

  async enforceTierLimits(userId, childId, interactionType) {
    // Get user's subscription tier (default to explorer)
    const userTier = await this.getUserTier(userId);
    const limits = TIER_LIMITS[userTier] || TIER_LIMITS.explorer;

    // Check if interaction type is allowed for this tier
    if (!limits.features.includes(interactionType)) {
      const errorMessage = userTier === 'explorer' 
        ? `🌟 Upgrade to Global Citizen ($37.50/month) to unlock ${interactionType.replace('_', ' ')}! Join 2,000+ worldschooling families.`
        : `Feature ${interactionType} not available in ${userTier} tier.`;
      
      const error = new Error(errorMessage);
      error.code = 'FEATURE_GATED';
      error.requiredTier = 'global-citizen';
      error.currentTier = userTier;
      error.upgradeUrl = '/pricing';
      throw error;
    }

    // Get current usage for all time periods
    const usage = await this.getUsageForPeriod(childId, userId);
    
    // Check limits (skip if -1 = unlimited)
    if (limits.dailyTokens !== -1 && usage.dailyTokens >= limits.dailyTokens) {
      const error = new Error(`Daily AI limit reached! You've used your ${limits.dailyRequests} session(s) for today. Upgrade to Global Citizen for unlimited AI tutoring.`);
      error.code = 'DAILY_LIMIT_REACHED';
      error.upgradeUrl = '/pricing';
      throw error;
    }

    if (limits.weeklyTokens !== -1 && usage.weeklyTokens >= limits.weeklyTokens) {
      const error = new Error(`Weekly AI limit reached! You've used all ${limits.weeklyRequests} sessions this week. Upgrade to Global Citizen for unlimited learning.`);
      error.code = 'WEEKLY_LIMIT_REACHED';
      error.upgradeUrl = '/pricing';
      throw error;
    }

    if (limits.monthlyTokens !== -1 && usage.monthlyTokens >= limits.monthlyTokens) {
      const error = new Error(`Monthly AI limit reached! Upgrade to Global Citizen for unlimited sessions.`);
      error.code = 'MONTHLY_LIMIT_REACHED';
      error.upgradeUrl = '/pricing';
      throw error;
    }

    // Check request limits
    if (limits.dailyRequests !== -1 && usage.dailyRequests >= limits.dailyRequests) {
      const error = new Error(`You've completed your AI session for today! Come back tomorrow, or upgrade to Global Citizen for unlimited sessions.`);
      error.code = 'DAILY_REQUESTS_REACHED';
      error.upgradeUrl = '/pricing';
      throw error;
    }

    if (limits.weeklyRequests !== -1 && usage.weeklyRequests >= limits.weeklyRequests) {
      const error = new Error(`You've used all ${limits.weeklyRequests} AI sessions this week! Upgrade to Global Citizen to continue learning.`);
      error.code = 'WEEKLY_REQUESTS_REACHED';
      error.upgradeUrl = '/pricing';
      throw error;
    }

    if (limits.monthlyRequests !== -1 && usage.monthlyRequests >= limits.monthlyRequests) {
      const error = new Error(`Monthly AI session limit reached! Upgrade to Global Citizen for unlimited learning adventures.`);
      error.code = 'MONTHLY_REQUESTS_REACHED';
      error.upgradeUrl = '/pricing';
      throw error;
    }
  }

  async getUserTier(userId) {
    try {
      // Query user's subscription from the database
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription || subscription.status !== 'active') {
        return 'explorer'; // Default to explorer for free users
      }
      
      // Map database plan IDs to tier system
      switch (subscription.planId) {
        case 'global_citizen':
        case 'global-citizen':
          return 'global-citizen';
        case 'premium':
          return 'global-citizen'; // Map premium to global-citizen
        case 'explorer':
        case 'freemium':
        default:
          return 'explorer';
      }
    } catch (error) {
      console.error('Error getting user tier:', error);
      return 'explorer'; // Safe default
    }
  }

  async getUsageForPeriod(childId, userId) {
    try {
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
      startOfWeek.setHours(0, 0, 0, 0);
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      // Get daily usage
      const dailyUsage = await storage.getAiUsage(childId, {
        start: startOfDay,
        end: now
      });

      // Get weekly usage
      const weeklyUsage = await storage.getAiUsage(childId, {
        start: startOfWeek,
        end: now
      });

      // Get monthly usage
      const monthlyUsage = await storage.getAiUsage(childId, {
        start: startOfMonth,
        end: now
      });

      return {
        dailyTokens: dailyUsage.reduce((sum, usage) => sum + (usage.totalTokens || 0), 0),
        weeklyTokens: weeklyUsage.reduce((sum, usage) => sum + (usage.totalTokens || 0), 0),
        monthlyTokens: monthlyUsage.reduce((sum, usage) => sum + (usage.totalTokens || 0), 0),
        dailyRequests: dailyUsage.length,
        weeklyRequests: weeklyUsage.length,
        monthlyRequests: monthlyUsage.length
      };
    } catch (error) {
      console.error('Error getting usage:', error);
      return { 
        dailyTokens: 0, 
        weeklyTokens: 0, 
        monthlyTokens: 0, 
        dailyRequests: 0, 
        weeklyRequests: 0, 
        monthlyRequests: 0 
      };
    }
  }

  async executeRequest(provider, model, request, metadata, interactionType) {
    const startTime = Date.now();
    const config = this.providers.get(provider);
    
    if (!config) {
      throw new Error(`Provider ${provider} not configured`);
    }

    try {
      // Make the API request
      const response = await this.makeApiRequest(provider, config, request, model);
      const duration = Date.now() - startTime;

      // Calculate cost
      const cost = this.calculateCost(model, response.usage);

      // Track usage
      await this.trackUsage({
        childId: metadata.childId,
        userId: metadata.userId,
        provider,
        model,
        interactionType,
        promptTokens: response.usage.promptTokens,
        completionTokens: response.usage.completionTokens,
        totalTokens: response.usage.totalTokens,
        cost,
        requestDurationMs: duration,
        success: true,
        metadata: {
          activityId: metadata.activityId,
          lessonId: metadata.lessonId,
          subject: metadata.subject,
          ageBand: metadata.ageBand
        }
      });

      return {
        content: response.content,
        usage: response.usage,
        provider,
        model,
        requestDurationMs: duration,
        cost,
        interactionType
      };

    } catch (error) {
      // Track failed usage
      await this.trackUsage({
        childId: metadata.childId,
        userId: metadata.userId,
        provider,
        model,
        interactionType,
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        cost: 0,
        requestDurationMs: Date.now() - startTime,
        success: false,
        errorMessage: error.message,
        metadata: {
          activityId: metadata.activityId,
          lessonId: metadata.lessonId,
          subject: metadata.subject,
          ageBand: metadata.ageBand
        }
      });

      throw error;
    }
  }

  async makeApiRequest(provider, config, request, modelOverride) {
    const model = modelOverride || config.model;
    const url = provider === 'deepseek' 
      ? `${config.baseUrl}/chat/completions`
      : `${config.baseUrl}/chat/completions`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: request.messages,
        temperature: request.temperature || config.temperature,
        max_tokens: request.maxTokens || config.maxTokens,
        stream: false
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`${provider} API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    return {
      content: data.choices[0].message.content,
      usage: {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      }
    };
  }

  calculateCost(model, usage) {
    const pricing = TOKEN_COSTS[model];
    if (!pricing) return 0;

    const inputCost = usage.promptTokens * pricing.input;
    const outputCost = usage.completionTokens * pricing.output;
    return inputCost + outputCost;
  }

  async trackUsage(usage) {
    try {
      await storage.trackAiUsage({
        id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...usage
      });
    } catch (error) {
      console.error('Failed to track AI usage:', error);
    }
  }

  // Public API methods for different interaction types

  async generateTextTutoring(childId, userId, subject, content, context = {}) {
    const request = {
      messages: [
        {
          role: 'system',
          content: `You are an expert tutor for children. Provide clear, age-appropriate explanations for ${subject}. Be encouraging and patient.`
        },
        {
          role: 'user',
          content: `Help me understand: ${content}`
        }
      ],
      temperature: 0.7,
      maxTokens: 500
    };

    return await this.routeRequest('text_tutoring', request, {
      childId,
      userId,
      subject,
      ...context
    });
  }

  async processVoiceInteraction(childId, userId, transcript, context = {}) {
    const request = {
      messages: [
        {
          role: 'system',
          content: 'You are a friendly AI tutor having a conversation with a child. Respond naturally and encouragingly to their voice input.'
        },
        {
          role: 'user',
          content: transcript
        }
      ],
      temperature: 0.8,
      maxTokens: 300
    };

    return await this.routeRequest('voice_interactions', request, {
      childId,
      userId,
      interactionType: 'voice',
      ...context
    });
  }

  async generateAssessment(childId, userId, subject, ageBand, topics, context = {}) {
    const request = {
      messages: [
        {
          role: 'system',
          content: `Create an age-appropriate assessment for ${ageBand} children covering ${subject}. Format as JSON with questions, options, and correct answers.`
        },
        {
          role: 'user',
          content: `Create an assessment covering: ${topics.join(', ')}`
        }
      ],
      temperature: 0.6,
      maxTokens: 1000
    };

    return await this.routeRequest('assessments', request, {
      childId,
      userId,
      subject,
      ageBand,
      ...context
    });
  }

  async provideFeedback(childId, userId, studentResponse, context = {}) {
    const request = {
      messages: [
        {
          role: 'system',
          content: 'Provide constructive, encouraging feedback on a child\'s work. Focus on effort and improvement.'
        },
        {
          role: 'user',
          content: `Please provide feedback on this response: ${studentResponse}`
        }
      ],
      temperature: 0.6,
      maxTokens: 300
    };

    return await this.routeRequest('feedback', request, {
      childId,
      userId,
      ...context
    });
  }

  // Analytics methods for parent dashboard

  async getAnalytics(userId, timeRange = 'month') {
    try {
      const childProfiles = await storage.getChildProfiles(userId);
      const analytics = {
        overview: {
          totalTokens: 0,
          totalCost: 0,
          totalRequests: 0,
          avgResponseTime: 0
        },
        byChild: {},
        byModel: {},
        byInteractionType: {},
        timeline: [],
        tierStatus: await this.getTierStatus(userId)
      };

      // Get usage for each child
      for (const child of childProfiles) {
        const usage = await storage.getAiUsage(child.id, this.getTimeRange(timeRange));
        
        analytics.byChild[child.id] = {
          name: child.name,
          totalTokens: usage.reduce((sum, u) => sum + (u.totalTokens || 0), 0),
          totalCost: usage.reduce((sum, u) => sum + (u.cost || 0), 0),
          totalRequests: usage.length,
          interactionTypes: this.groupBy(usage, 'interactionType')
        };

        // Aggregate for overview
        analytics.overview.totalTokens += analytics.byChild[child.id].totalTokens;
        analytics.overview.totalCost += analytics.byChild[child.id].totalCost;
        analytics.overview.totalRequests += analytics.byChild[child.id].totalRequests;

        // Group by model and interaction type
        usage.forEach(u => {
          if (!analytics.byModel[u.model]) {
            analytics.byModel[u.model] = { tokens: 0, cost: 0, requests: 0 };
          }
          analytics.byModel[u.model].tokens += u.totalTokens || 0;
          analytics.byModel[u.model].cost += u.cost || 0;
          analytics.byModel[u.model].requests += 1;

          if (!analytics.byInteractionType[u.interactionType]) {
            analytics.byInteractionType[u.interactionType] = { tokens: 0, cost: 0, requests: 0 };
          }
          analytics.byInteractionType[u.interactionType].tokens += u.totalTokens || 0;
          analytics.byInteractionType[u.interactionType].cost += u.cost || 0;
          analytics.byInteractionType[u.interactionType].requests += 1;
        });
      }

      return analytics;
    } catch (error) {
      console.error('Error getting analytics:', error);
      return null;
    }
  }

  async getTierStatus(userId) {
    const tier = await this.getUserTier(userId);
    const limits = TIER_LIMITS[tier];
    const usage = await this.getUserUsageForPeriod(userId);

    return {
      currentTier: tier,
      limits,
      usage,
      utilizationPercent: {
        dailyTokens: (usage.dailyTokens / limits.dailyTokens) * 100,
        monthlyTokens: (usage.monthlyTokens / limits.monthlyTokens) * 100,
        dailyRequests: (usage.dailyRequests / limits.dailyRequests) * 100,
        monthlyRequests: (usage.monthlyRequests / limits.monthlyRequests) * 100
      },
      needsUpgrade: usage.monthlyTokens > limits.monthlyTokens * 0.8 || usage.monthlyRequests > limits.monthlyRequests * 0.8
    };
  }

  async getUserUsageForPeriod(userId) {
    try {
      const childProfiles = await storage.getChildProfiles(userId);
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      let dailyTokens = 0, monthlyTokens = 0, dailyRequests = 0, monthlyRequests = 0;

      for (const child of childProfiles) {
        const dailyUsage = await storage.getAiUsage(child.id, { start: startOfDay, end: now });
        const monthlyUsage = await storage.getAiUsage(child.id, { start: startOfMonth, end: now });

        dailyTokens += dailyUsage.reduce((sum, u) => sum + (u.totalTokens || 0), 0);
        monthlyTokens += monthlyUsage.reduce((sum, u) => sum + (u.totalTokens || 0), 0);
        dailyRequests += dailyUsage.length;
        monthlyRequests += monthlyUsage.length;
      }

      return { dailyTokens, monthlyTokens, dailyRequests, monthlyRequests };
    } catch (error) {
      console.error('Error getting user usage:', error);
      return { dailyTokens: 0, monthlyTokens: 0, dailyRequests: 0, monthlyRequests: 0 };
    }
  }

  getTimeRange(range) {
    const now = new Date();
    switch (range) {
      case 'day':
        return { start: new Date(now.getFullYear(), now.getMonth(), now.getDate()), end: now };
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return { start: weekAgo, end: now };
      case 'month':
        return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now };
      default:
        return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now };
    }
  }

  groupBy(array, key) {
    return array.reduce((groups, item) => {
      const value = item[key];
      if (!groups[value]) {
        groups[value] = { count: 0, tokens: 0, cost: 0 };
      }
      groups[value].count += 1;
      groups[value].tokens += item.totalTokens || 0;
      groups[value].cost += item.cost || 0;
      return groups;
    }, {});
  }

  // Health and status methods
  getHealthStatus() {
    const status = {};
    this.healthStatus.forEach((health, provider) => {
      status[provider] = health;
    });
    return status;
  }

  async refreshHealthChecks() {
    await this.performHealthChecks();
    return this.getHealthStatus();
  }
}

// Export singleton instance
export const intelligentAiService = new IntelligentAiService();