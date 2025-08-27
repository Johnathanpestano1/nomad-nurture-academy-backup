import { 
  getUserSubscriptionTier,
  canUseGPT4o,
  hasUnlimitedConversations,
  canAccessAdvancedFeatures,
  canAccessCustomPersonalities,
  hasPriorityRouting,
  SUBSCRIPTION_TIERS,
  TIER_FEATURES
} from '../middleware/ai-permissions.js';

/**
 * Utility functions for subscription tier checking in various contexts
 */

/**
 * Get user's tier features with friendly names
 */
export async function getUserTierFeatures(userId) {
  const tier = await getUserSubscriptionTier(userId);
  const features = TIER_FEATURES[tier];
  
  return {
    tier,
    tierName: tier.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
    features: {
      conversationsPerMonth: features.conversationsPerMonth,
      allowedModels: features.allowedModels,
      hasUnlimitedConversations: features.hasUnlimitedConversations,
      canAccessGPT4o: features.canAccessGPT4o,
      hasAdvancedFeatures: features.hasAdvancedFeatures,
      hasPriorityRouting: features.hasPriorityRouting,
      hasCustomPersonalities: features.hasCustomPersonalities,
      dailyLimit: features.dailyLimit
    },
    permissions: {
      canUseOpenAI: await canUseGPT4o(userId),
      hasUnlimited: await hasUnlimitedConversations(userId),
      hasAdvanced: await canAccessAdvancedFeatures(userId),
      hasCustom: await canAccessCustomPersonalities(userId),
      hasPriority: await hasPriorityRouting(userId)
    }
  };
}

/**
 * Check if user can perform a specific action
 */
export async function canPerformAction(userId, action, model = 'deepseek') {
  const actions = {
    'chat': true, // All tiers can chat
    'gpt4o_chat': () => canUseGPT4o(userId),
    'advanced_features': () => canAccessAdvancedFeatures(userId),
    'custom_personalities': () => canAccessCustomPersonalities(userId),
    'priority_routing': () => hasPriorityRouting(userId),
    'unlimited_conversations': () => hasUnlimitedConversations(userId)
  };

  const actionCheck = actions[action];
  if (!actionCheck) return false;
  
  return typeof actionCheck === 'function' ? await actionCheck() : actionCheck;
}

/**
 * Get upgrade path recommendations
 */
export async function getUpgradePath(userId) {
  const currentTier = await getUserSubscriptionTier(userId);
  
  const upgradePaths = {
    [SUBSCRIPTION_TIERS.EXPLORER]: {
      nextTier: SUBSCRIPTION_TIERS.GLOBAL_CITIZEN,
      benefits: ['Unlimited conversations', 'GPT-4o access', 'Voice interactions'],
      reason: 'Remove conversation limits and unlock advanced AI models'
    },
    [SUBSCRIPTION_TIERS.GLOBAL_CITIZEN]: {
      nextTier: SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE,
      benefits: ['Priority routing', 'Advanced features', 'Detailed analytics'],
      reason: 'Get faster responses and advanced educational features'
    },
    [SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE]: {
      nextTier: SUBSCRIPTION_TIERS.EDUCATIONAL_PIONEER,
      benefits: ['Custom AI personalities', 'Specialized tutoring', 'Premium content'],
      reason: 'Personalized AI tutoring experience for your child'
    },
    [SUBSCRIPTION_TIERS.EDUCATIONAL_PIONEER]: {
      nextTier: null,
      benefits: [],
      reason: 'You have the highest tier available!'
    }
  };

  return upgradePaths[currentTier] || upgradePaths[SUBSCRIPTION_TIERS.EXPLORER];
}

/**
 * Get tier comparison for pricing page
 */
export function getTierComparison() {
  return Object.entries(TIER_FEATURES).map(([tier, features]) => ({
    tier,
    name: tier.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
    price: getTierPrice(tier),
    features: {
      conversations: features.conversationsPerMonth ? `${features.conversationsPerMonth}/month` : 'Unlimited',
      models: features.allowedModels.join(', ').toUpperCase(),
      advancedFeatures: features.hasAdvancedFeatures ? 'Yes' : 'No',
      priorityRouting: features.hasPriorityRouting ? 'Yes' : 'No',
      customPersonalities: features.hasCustomPersonalities ? 'Yes' : 'No'
    },
    popular: tier === SUBSCRIPTION_TIERS.GLOBAL_CITIZEN,
    recommended: tier === SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE
  }));
}

/**
 * Get tier pricing (would integrate with actual pricing system)
 */
function getTierPrice(tier) {
  const pricing = {
    [SUBSCRIPTION_TIERS.EXPLORER]: { monthly: 0, annual: 0 },
    [SUBSCRIPTION_TIERS.GLOBAL_CITIZEN]: { monthly: 16, annual: 144 }, // 25% off annually
    [SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE]: { monthly: 29, annual: 261 }, // 25% off annually
    [SUBSCRIPTION_TIERS.EDUCATIONAL_PIONEER]: { monthly: 49, annual: 441 } // 25% off annually
  };

  return pricing[tier] || pricing[SUBSCRIPTION_TIERS.EXPLORER];
}

/**
 * Check tier eligibility for specific feature
 */
export async function checkFeatureEligibility(userId, feature) {
  const features = await getUserTierFeatures(userId);
  
  const eligibility = {
    gpt4o: features.permissions.canUseOpenAI,
    unlimited: features.permissions.hasUnlimited,
    advanced: features.permissions.hasAdvanced,
    custom: features.permissions.hasCustom,
    priority: features.permissions.hasPriority
  };

  return {
    eligible: eligibility[feature] || false,
    currentTier: features.tier,
    requiredTier: getRequiredTierForFeature(feature),
    upgradeNeeded: !eligibility[feature]
  };
}

/**
 * Get minimum tier required for a feature
 */
function getRequiredTierForFeature(feature) {
  const requirements = {
    gpt4o: SUBSCRIPTION_TIERS.GLOBAL_CITIZEN,
    unlimited: SUBSCRIPTION_TIERS.GLOBAL_CITIZEN,
    advanced: SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE,
    custom: SUBSCRIPTION_TIERS.EDUCATIONAL_PIONEER,
    priority: SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE
  };

  return requirements[feature] || SUBSCRIPTION_TIERS.EXPLORER;
}

/**
 * Generate tier-specific error messages with upgrade prompts
 */
export async function generateUpgradePrompt(userId, blockedFeature, requestedModel = null) {
  const currentTier = await getUserSubscriptionTier(userId);
  const requiredTier = getRequiredTierForFeature(blockedFeature);
  
  const messages = {
    gpt4o: {
      title: 'GPT-4o Access Required',
      message: `GPT-4o requires ${requiredTier.replace('_', ' ')} or higher plan. You're currently on ${currentTier.replace('_', ' ')}.`,
      benefits: ['Advanced reasoning capabilities', 'Better complex problem solving', 'Enhanced creativity']
    },
    unlimited: {
      title: 'Conversation Limit Reached',
      message: `You've reached your monthly conversation limit. Upgrade to ${requiredTier.replace('_', ' ')} for unlimited access.`,
      benefits: ['Unlimited conversations', 'No monthly limits', 'Continuous learning']
    },
    advanced: {
      title: 'Advanced Features Required',
      message: `Advanced features require ${requiredTier.replace('_', ' ')} plan. Unlock priority routing and detailed analytics.`,
      benefits: ['Priority AI routing', 'Advanced assessment tools', 'Detailed progress analytics']
    },
    custom: {
      title: 'Custom AI Personalities',
      message: `Custom AI personalities require ${requiredTier.replace('_', ' ')} plan. Get personalized tutoring experiences.`,
      benefits: ['Custom AI personalities', 'Specialized tutoring styles', 'Premium educational content']
    },
    priority: {
      title: 'Priority Routing',
      message: `Priority routing requires ${requiredTier.replace('_', ' ')} plan. Get faster AI responses.`,
      benefits: ['Priority queue access', 'Faster response times', 'Better performance during peak hours']
    }
  };

  const prompt = messages[blockedFeature] || messages.unlimited;
  
  return {
    ...prompt,
    currentTier,
    requiredTier,
    upgradeUrl: `/pricing?upgrade=${requiredTier}&feature=${blockedFeature}`,
    canUpgrade: true
  };
}

export default {
  getUserTierFeatures,
  canPerformAction,
  getUpgradePath,
  getTierComparison,
  checkFeatureEligibility,
  generateUpgradePrompt
};