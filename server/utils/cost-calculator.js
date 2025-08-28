/**
 * Advanced Cost Calculator for Dual AI Integration
 * 
 * Provides accurate token cost tracking, billing calculations,
 * and usage analytics for DeepSeek and OpenAI APIs.
 */

// Current API pricing (as of 2025) - Update regularly
const API_PRICING = {
  deepseek: {
    model: 'deepseek-v3',
    input_tokens: 0.0000014, // $0.0014 per 1K input tokens
    output_tokens: 0.0000028, // $0.0028 per 1K output tokens
    context_limit: 128000,
    rate_limits: {
      requests_per_minute: 100,
      tokens_per_minute: 1000000
    }
  },
  openai: {
    'gpt-4o': {
      input_tokens: 0.000005, // $0.005 per 1K input tokens
      output_tokens: 0.000015, // $0.015 per 1K output tokens
      context_limit: 128000,
      rate_limits: {
        requests_per_minute: 30,
        tokens_per_minute: 150000
      }
    },
    'gpt-4o-mini': {
      input_tokens: 0.00000015, // $0.00015 per 1K input tokens
      output_tokens: 0.0000006, // $0.0006 per 1K output tokens
      context_limit: 128000,
      rate_limits: {
        requests_per_minute: 100,
        tokens_per_minute: 500000
      }
    }
  },
  voice: {
    tts: 0.000015, // $0.015 per 1K characters
    stt: 0.000006, // $0.006 per minute
    whisper: 0.000006 // $0.006 per minute
  }
};

// Subscription tier limits and multipliers
const SUBSCRIPTION_TIERS = {
  explorer: {
    monthly_limit: 150, // requests (5 per day * 30 days)
    cost_multiplier: 0, // Free tier
    features: ['deepseek_only', 'text_only', 'basic_tutoring'],
    overage_rate: null // No overage, hard limit
  },
  global_citizen: {
    monthly_limit: 1500,
    cost_multiplier: 1.0,
    features: ['both_models', 'voice', 'basic_analytics'],
    overage_rate: 0.10 // $0.10 per request over limit
  },
  academic_excellence: {
    monthly_limit: 5000,
    cost_multiplier: 0.8, // 20% discount
    features: ['priority_access', 'advanced_analytics', 'custom_personalities'],
    overage_rate: 0.08
  },
  educational_pioneer: {
    monthly_limit: -1, // Unlimited
    cost_multiplier: 0.6, // 40% discount
    features: ['everything', 'priority_support', 'white_label'],
    overage_rate: null
  }
};

/**
 * Calculate precise token costs for a conversation
 */
function calculateConversationCost(messages, model, voiceUsage = null) {
  let totalCost = 0;
  let tokenBreakdown = {
    input_tokens: 0,
    output_tokens: 0,
    total_tokens: 0
  };

  // Get pricing for the model
  const pricing = getModelPricing(model);
  if (!pricing) {
    throw new Error(`Pricing not available for model: ${model}`);
  }

  // Calculate token costs for each message
  messages.forEach(message => {
    if (message.type === 'user') {
      const tokens = estimateTokens(message.content);
      tokenBreakdown.input_tokens += tokens;
      totalCost += tokens * pricing.input_tokens;
    } else if (message.type === 'ai') {
      const tokens = message.tokens || estimateTokens(message.content);
      tokenBreakdown.output_tokens += tokens;
      totalCost += tokens * pricing.output_tokens;
    }
  });

  tokenBreakdown.total_tokens = tokenBreakdown.input_tokens + tokenBreakdown.output_tokens;

  // Add voice usage costs if applicable
  if (voiceUsage) {
    const voiceCost = calculateVoiceCost(voiceUsage);
    totalCost += voiceCost.total;
  }

  return {
    model,
    total_cost: totalCost,
    token_breakdown: tokenBreakdown,
    voice_cost: voiceUsage ? calculateVoiceCost(voiceUsage) : null,
    cost_per_token: totalCost / tokenBreakdown.total_tokens,
    timestamp: new Date().toISOString()
  };
}

/**
 * Calculate voice service costs
 */
function calculateVoiceCost(voiceUsage) {
  const { tts_characters = 0, stt_minutes = 0 } = voiceUsage;
  
  const ttsCost = (tts_characters / 1000) * API_PRICING.voice.tts;
  const sttCost = stt_minutes * API_PRICING.voice.stt;
  
  return {
    tts_cost: ttsCost,
    stt_cost: sttCost,
    total: ttsCost + sttCost,
    breakdown: {
      tts_characters,
      stt_minutes,
      tts_rate: API_PRICING.voice.tts,
      stt_rate: API_PRICING.voice.stt
    }
  };
}

/**
 * Calculate monthly billing for a user based on usage
 */
function calculateMonthlyBilling(userId, usageData, subscriptionTier) {
  const tier = SUBSCRIPTION_TIERS[subscriptionTier];
  if (!tier) {
    throw new Error(`Invalid subscription tier: ${subscriptionTier}`);
  }

  let totalApiCost = 0;
  let totalRequests = 0;
  let modelBreakdown = {};
  let dailyUsage = {};

  // Process usage data
  usageData.forEach(usage => {
    totalRequests += 1;
    totalApiCost += usage.cost || 0;

    // Track model usage
    if (!modelBreakdown[usage.model]) {
      modelBreakdown[usage.model] = {
        requests: 0,
        tokens: 0,
        cost: 0
      };
    }
    modelBreakdown[usage.model].requests += 1;
    modelBreakdown[usage.model].tokens += usage.tokens || 0;
    modelBreakdown[usage.model].cost += usage.cost || 0;

    // Track daily usage
    const date = usage.date || new Date().toISOString().split('T')[0];
    if (!dailyUsage[date]) {
      dailyUsage[date] = { requests: 0, cost: 0 };
    }
    dailyUsage[date].requests += 1;
    dailyUsage[date].cost += usage.cost || 0;
  });

  // Apply tier multiplier and calculate billing
  const adjustedApiCost = totalApiCost * tier.cost_multiplier;
  let overageCost = 0;
  let overageRequests = 0;

  // Calculate overage charges
  if (tier.monthly_limit > 0 && totalRequests > tier.monthly_limit) {
    overageRequests = totalRequests - tier.monthly_limit;
    overageCost = overageRequests * (tier.overage_rate || 0);
  }

  const totalBilling = adjustedApiCost + overageCost;

  return {
    userId,
    subscriptionTier,
    billingPeriod: getCurrentBillingPeriod(),
    summary: {
      total_requests: totalRequests,
      total_api_cost: totalApiCost,
      adjusted_api_cost: adjustedApiCost,
      overage_requests: overageRequests,
      overage_cost: overageCost,
      total_billing: totalBilling,
      cost_savings: totalApiCost - adjustedApiCost
    },
    breakdown: {
      models: modelBreakdown,
      daily_usage: dailyUsage,
      tier_benefits: {
        monthly_limit: tier.monthly_limit,
        cost_multiplier: tier.cost_multiplier,
        features: tier.features
      }
    },
    next_billing_date: getNextBillingDate(),
    generated_at: new Date().toISOString()
  };
}

/**
 * Estimate token count for text (rough approximation)
 */
function estimateTokens(text) {
  if (!text) return 0;
  
  // Rough estimation: 1 token ≈ 4 characters
  // More accurate would use actual tokenizer, but this is sufficient for cost estimation
  return Math.ceil(text.length / 4);
}

/**
 * Get pricing information for a specific model
 */
function getModelPricing(model) {
  if (model.includes('deepseek')) {
    return API_PRICING.deepseek;
  } else if (model.includes('gpt-4o-mini')) {
    return API_PRICING.openai['gpt-4o-mini'];
  } else if (model.includes('gpt-4o') || model.includes('gpt-4')) {
    return API_PRICING.openai['gpt-4o'];
  }
  return null;
}

/**
 * Calculate real-time cost estimation for ongoing conversation
 */
function calculateRealTimeCost(conversationHistory, model) {
  const costs = [];
  let cumulativeCost = 0;

  conversationHistory.forEach((message, index) => {
    if (message.type === 'ai') {
      const messageCost = calculateConversationCost(
        conversationHistory.slice(0, index + 1),
        model
      );
      
      const incrementalCost = messageCost.total_cost - cumulativeCost;
      cumulativeCost = messageCost.total_cost;

      costs.push({
        message_index: index,
        incremental_cost: incrementalCost,
        cumulative_cost: cumulativeCost,
        tokens: messageCost.token_breakdown.total_tokens,
        timestamp: message.timestamp
      });
    }
  });

  return {
    model,
    conversation_cost: cumulativeCost,
    cost_progression: costs,
    estimated_final_cost: estimateFinalCost(cumulativeCost, conversationHistory.length)
  };
}

/**
 * Estimate final conversation cost based on current trajectory
 */
function estimateFinalCost(currentCost, messageCount) {
  // Estimate based on average conversation length (8-12 exchanges)
  const averageConversationLength = 10;
  const estimatedMultiplier = averageConversationLength / Math.max(messageCount, 1);
  
  return currentCost * estimatedMultiplier;
}

/**
 * Generate cost optimization recommendations
 */
function generateCostOptimizationRecommendations(usageData, subscriptionTier) {
  const analysis = calculateMonthlyBilling('analysis', usageData, subscriptionTier);
  const recommendations = [];

  // Model selection recommendations
  const deepseekCost = analysis.breakdown.models.deepseek?.cost || 0;
  const openaiCost = analysis.breakdown.models.openai?.cost || 0;
  
  if (openaiCost > deepseekCost * 2) {
    recommendations.push({
      type: 'model_optimization',
      priority: 'high',
      message: 'Consider using DeepSeek for routine educational content to reduce costs by up to 75%',
      potential_savings: openaiCost * 0.75,
      action: 'Switch non-critical conversations to DeepSeek model'
    });
  }

  // Tier recommendations
  if (analysis.summary.overage_requests > 0) {
    const nextTier = getNextTier(subscriptionTier);
    if (nextTier) {
      const nextTierCost = estimateTierCost(usageData, nextTier.name);
      const currentTierCost = analysis.summary.total_billing;
      
      if (nextTierCost < currentTierCost) {
        recommendations.push({
          type: 'tier_upgrade',
          priority: 'medium',
          message: `Upgrading to ${nextTier.display_name} would save money on overage charges`,
          potential_savings: currentTierCost - nextTierCost,
          action: `Upgrade to ${nextTier.display_name} plan`
        });
      }
    }
  }

  // Usage pattern recommendations
  const dailyUsage = Object.values(analysis.breakdown.daily_usage);
  const averageDailyRequests = dailyUsage.reduce((sum, day) => sum + day.requests, 0) / dailyUsage.length;
  
  if (averageDailyRequests < analysis.breakdown.tier_benefits.monthly_limit * 0.5) {
    recommendations.push({
      type: 'usage_optimization',
      priority: 'low',
      message: 'You have significant unused capacity in your current plan',
      potential_savings: 0,
      action: 'Consider downgrading to a lower tier or sharing account with family'
    });
  }

  return {
    current_tier: subscriptionTier,
    total_recommendations: recommendations.length,
    potential_monthly_savings: recommendations.reduce((sum, rec) => sum + rec.potential_savings, 0),
    recommendations: recommendations.sort((a, b) => {
      const priority = { high: 3, medium: 2, low: 1 };
      return priority[b.priority] - priority[a.priority];
    })
  };
}

/**
 * Get current billing period
 */
function getCurrentBillingPeriod() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
    days_remaining: Math.ceil((end - now) / (1000 * 60 * 60 * 24))
  };
}

/**
 * Get next billing date
 */
function getNextBillingDate() {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return nextMonth.toISOString().split('T')[0];
}

/**
 * Get next tier information
 */
function getNextTier(currentTier) {
  const tiers = ['explorer', 'global_citizen', 'academic_excellence', 'educational_pioneer'];
  const currentIndex = tiers.indexOf(currentTier);
  
  if (currentIndex < tiers.length - 1) {
    return {
      name: tiers[currentIndex + 1],
      display_name: tiers[currentIndex + 1].replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
    };
  }
  
  return null;
}

/**
 * Estimate cost for a different tier
 */
function estimateTierCost(usageData, tierName) {
  const analysis = calculateMonthlyBilling('estimate', usageData, tierName);
  return analysis.summary.total_billing;
}

/**
 * Export cost report in different formats
 */
function exportCostReport(usageData, subscriptionTier, format = 'json') {
  const analysis = calculateMonthlyBilling('export', usageData, subscriptionTier);
  const recommendations = generateCostOptimizationRecommendations(usageData, subscriptionTier);
  
  const report = {
    report_type: 'monthly_cost_analysis',
    generated_at: new Date().toISOString(),
    billing_analysis: analysis,
    optimization_recommendations: recommendations,
    api_pricing: API_PRICING,
    subscription_tiers: SUBSCRIPTION_TIERS
  };

  switch (format) {
    case 'csv':
      return convertToCSV(report);
    case 'pdf':
      return { error: 'PDF export not implemented yet' };
    case 'json':
    default:
      return report;
  }
}

/**
 * Convert report to CSV format
 */
function convertToCSV(report) {
  // Simplified CSV conversion for daily usage
  const dailyUsage = report.billing_analysis.breakdown.daily_usage;
  let csv = 'Date,Requests,Cost\n';
  
  Object.entries(dailyUsage).forEach(([date, usage]) => {
    csv += `${date},${usage.requests},${usage.cost.toFixed(6)}\n`;
  });
  
  return {
    filename: `cost_report_${new Date().toISOString().split('T')[0]}.csv`,
    content: csv,
    mime_type: 'text/csv'
  };
}

module.exports = {
  calculateConversationCost,
  calculateMonthlyBilling,
  calculateRealTimeCost,
  calculateVoiceCost,
  generateCostOptimizationRecommendations,
  exportCostReport,
  estimateTokens,
  getModelPricing,
  API_PRICING,
  SUBSCRIPTION_TIERS
};