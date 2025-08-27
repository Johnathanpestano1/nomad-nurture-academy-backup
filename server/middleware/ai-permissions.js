import { db } from "../db.js";
import { users, children, aiUsage } from "@shared/schema";
import { eq, and, sql, gte } from "drizzle-orm";

// Subscription tier definitions
export const SUBSCRIPTION_TIERS = {
  EXPLORER: 'explorer',
  GLOBAL_CITIZEN: 'global_citizen',
  ACADEMIC_EXCELLENCE: 'academic_excellence',
  EDUCATIONAL_PIONEER: 'educational_pioneer'
};

// Tier features and limits
export const TIER_FEATURES = {
  [SUBSCRIPTION_TIERS.EXPLORER]: {
    conversationsPerMonth: 200,
    allowedModels: ['deepseek'],
    hasUnlimitedConversations: false,
    canAccessGPT4o: false,
    hasAdvancedFeatures: false,
    hasPriorityRouting: false,
    hasCustomPersonalities: false,
    dailyLimit: Math.ceil(200 / 30) // ~7 per day
  },
  [SUBSCRIPTION_TIERS.GLOBAL_CITIZEN]: {
    conversationsPerMonth: null, // unlimited
    allowedModels: ['deepseek', 'openai'],
    hasUnlimitedConversations: true,
    canAccessGPT4o: true,
    hasAdvancedFeatures: false,
    hasPriorityRouting: false,
    hasCustomPersonalities: false,
    dailyLimit: null
  },
  [SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE]: {
    conversationsPerMonth: null, // unlimited
    allowedModels: ['deepseek', 'openai'],
    hasUnlimitedConversations: true,
    canAccessGPT4o: true,
    hasAdvancedFeatures: true,
    hasPriorityRouting: true,
    hasCustomPersonalities: false,
    dailyLimit: null
  },
  [SUBSCRIPTION_TIERS.EDUCATIONAL_PIONEER]: {
    conversationsPerMonth: null, // unlimited
    allowedModels: ['deepseek', 'openai'],
    hasUnlimitedConversations: true,
    canAccessGPT4o: true,
    hasAdvancedFeatures: true,
    hasPriorityRouting: true,
    hasCustomPersonalities: true,
    dailyLimit: null
  }
};

/**
 * Get user's current subscription tier
 */
export async function getUserSubscriptionTier(userId) {
  try {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) return SUBSCRIPTION_TIERS.EXPLORER; // default
    
    // Check billingInfo for subscriptionTier
    const billingInfo = user.billingInfo || {};
    return billingInfo.subscriptionTier || SUBSCRIPTION_TIERS.EXPLORER;
  } catch (error) {
    console.error('Error getting subscription tier:', error);
    return SUBSCRIPTION_TIERS.EXPLORER; // fail-safe default
  }
}

/**
 * Check if user can use GPT-4o model
 */
export async function canUseGPT4o(userId) {
  const tier = await getUserSubscriptionTier(userId);
  const features = TIER_FEATURES[tier];
  return features.canAccessGPT4o && features.allowedModels.includes('openai');
}

/**
 * Check if user has unlimited conversations
 */
export async function hasUnlimitedConversations(userId) {
  const tier = await getUserSubscriptionTier(userId);
  const features = TIER_FEATURES[tier];
  return features.hasUnlimitedConversations;
}

/**
 * Check if user can access advanced features
 */
export async function canAccessAdvancedFeatures(userId) {
  const tier = await getUserSubscriptionTier(userId);
  const features = TIER_FEATURES[tier];
  return features.hasAdvancedFeatures;
}

/**
 * Check if user has priority routing
 */
export async function hasPriorityRouting(userId) {
  const tier = await getUserSubscriptionTier(userId);
  const features = TIER_FEATURES[tier];
  return features.hasPriorityRouting;
}

/**
 * Check if user can access custom AI personalities
 */
export async function canAccessCustomPersonalities(userId) {
  const tier = await getUserSubscriptionTier(userId);
  const features = TIER_FEATURES[tier];
  return features.hasCustomPersonalities;
}

/**
 * Get current month's usage for a child
 */
export async function getMonthlyUsage(childId) {
  try {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const result = await db
      .select({
        totalConversations: sql`count(*)`
      })
      .from(aiUsage)
      .where(and(
        eq(aiUsage.childId, childId),
        gte(aiUsage.createdAt, startOfMonth)
      ));

    return parseInt(result[0]?.totalConversations || 0);
  } catch (error) {
    console.error('Error getting monthly usage:', error);
    return 0;
  }
}

/**
 * Check usage limits and return enforcement result
 */
export async function checkUsageLimits(userId, childId, requestedModel = 'deepseek') {
  const tier = await getUserSubscriptionTier(userId);
  const features = TIER_FEATURES[tier];
  const monthlyUsage = await getMonthlyUsage(childId);

  const result = {
    canProceed: true,
    tier,
    reason: null,
    currentUsage: monthlyUsage,
    limit: features.conversationsPerMonth,
    percentUsed: features.conversationsPerMonth ? Math.round((monthlyUsage / features.conversationsPerMonth) * 100) : 0,
    shouldShowUpgradePrompt: false,
    shouldNotifyParent: false,
    suggestedUpgrade: null,
    modelAllowed: features.allowedModels.includes(requestedModel)
  };

  // Check model access
  if (!result.modelAllowed) {
    result.canProceed = false;
    result.reason = `${requestedModel === 'openai' ? 'GPT-4o' : requestedModel} model is not available in your ${tier.replace('_', ' ')} plan`;
    result.suggestedUpgrade = tier === SUBSCRIPTION_TIERS.EXPLORER ? SUBSCRIPTION_TIERS.GLOBAL_CITIZEN : null;
    result.shouldShowUpgradePrompt = true;
    return result;
  }

  // Check conversation limits
  if (features.conversationsPerMonth && monthlyUsage >= features.conversationsPerMonth) {
    result.canProceed = false;
    result.reason = `Monthly limit of ${features.conversationsPerMonth} conversations reached`;
    result.suggestedUpgrade = SUBSCRIPTION_TIERS.GLOBAL_CITIZEN;
    result.shouldShowUpgradePrompt = true;
    result.shouldNotifyParent = true;
    return result;
  }

  // Check for approaching limits (80% and 90% thresholds)
  if (features.conversationsPerMonth) {
    const percentUsed = (monthlyUsage / features.conversationsPerMonth) * 100;
    
    if (percentUsed >= 90) {
      result.shouldNotifyParent = true;
      result.shouldShowUpgradePrompt = true;
      result.suggestedUpgrade = SUBSCRIPTION_TIERS.GLOBAL_CITIZEN;
    } else if (percentUsed >= 80) {
      result.shouldNotifyParent = true;
    }
  }

  return result;
}

/**
 * Express middleware for AI route protection
 */
export function requireAIAccess(options = {}) {
  const { 
    model = 'deepseek', 
    requireAdvancedFeatures = false,
    requireCustomPersonalities = false 
  } = options;

  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          error: 'Authentication required',
          upgradeRequired: false 
        });
      }

      const userId = req.user.claims.sub;
      
      // Get childId from request
      const childId = req.body.childId || req.params.childId || req.query.childId;
      if (!childId) {
        return res.status(400).json({ 
          error: 'Child ID is required',
          upgradeRequired: false 
        });
      }

      // Verify child belongs to user
      const [child] = await db.select().from(children).where(eq(children.id, childId));
      if (!child || child.parentId !== userId) {
        return res.status(403).json({ 
          error: 'Access denied to this child',
          upgradeRequired: false 
        });
      }

      // Check usage limits and permissions
      const usageCheck = await checkUsageLimits(userId, childId, model);
      
      if (!usageCheck.canProceed) {
        return res.status(403).json({
          error: usageCheck.reason,
          tier: usageCheck.tier,
          currentUsage: usageCheck.currentUsage,
          limit: usageCheck.limit,
          upgradeRequired: true,
          suggestedUpgrade: usageCheck.suggestedUpgrade,
          upgradePrompt: getUpgradePrompt(usageCheck.tier, usageCheck.suggestedUpgrade)
        });
      }

      // Check advanced features requirement
      if (requireAdvancedFeatures && !await canAccessAdvancedFeatures(userId)) {
        return res.status(403).json({
          error: 'Advanced features require Academic Excellence or Educational Pioneer plan',
          tier: usageCheck.tier,
          upgradeRequired: true,
          suggestedUpgrade: SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE,
          upgradePrompt: getUpgradePrompt(usageCheck.tier, SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE)
        });
      }

      // Check custom personalities requirement
      if (requireCustomPersonalities && !await canAccessCustomPersonalities(userId)) {
        return res.status(403).json({
          error: 'Custom AI personalities require Educational Pioneer plan',
          tier: usageCheck.tier,
          upgradeRequired: true,
          suggestedUpgrade: SUBSCRIPTION_TIERS.EDUCATIONAL_PIONEER,
          upgradePrompt: getUpgradePrompt(usageCheck.tier, SUBSCRIPTION_TIERS.EDUCATIONAL_PIONEER)
        });
      }

      // Attach usage info to request for tracking
      req.aiPermissions = {
        tier: usageCheck.tier,
        currentUsage: usageCheck.currentUsage,
        shouldNotifyParent: usageCheck.shouldNotifyParent,
        shouldShowUpgradePrompt: usageCheck.shouldShowUpgradePrompt,
        hasPriorityRouting: await hasPriorityRouting(userId)
      };

      next();
    } catch (error) {
      console.error('AI permissions middleware error:', error);
      res.status(500).json({ 
        error: 'Permission check failed',
        upgradeRequired: false 
      });
    }
  };
}

/**
 * Get upgrade prompt message
 */
function getUpgradePrompt(currentTier, suggestedTier) {
  const tierDisplayNames = {
    [SUBSCRIPTION_TIERS.EXPLORER]: 'Explorer',
    [SUBSCRIPTION_TIERS.GLOBAL_CITIZEN]: 'Global Citizen',
    [SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE]: 'Academic Excellence',
    [SUBSCRIPTION_TIERS.EDUCATIONAL_PIONEER]: 'Educational Pioneer'
  };

  const currentDisplay = tierDisplayNames[currentTier];
  const suggestedDisplay = tierDisplayNames[suggestedTier];

  const benefits = {
    [SUBSCRIPTION_TIERS.GLOBAL_CITIZEN]: 'unlimited conversations and GPT-4o access',
    [SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE]: 'unlimited conversations, both AI models, and advanced features',
    [SUBSCRIPTION_TIERS.EDUCATIONAL_PIONEER]: 'unlimited conversations, both AI models, advanced features, and custom AI personalities'
  };

  return {
    title: `Upgrade to ${suggestedDisplay}`,
    message: `Your ${currentDisplay} plan has reached its limits. Upgrade to ${suggestedDisplay} for ${benefits[suggestedTier]}.`,
    benefits: benefits[suggestedTier],
    upgradeUrl: '/pricing',
    currentTier,
    suggestedTier
  };
}

/**
 * Track AI usage after successful request
 */
export async function trackAIUsage(childId, userId, model, tokensUsed, costCents) {
  try {
    await db.insert(aiUsage).values({
      childId,
      userId,
      modelUsed: model,
      tokensUsed,
      costCents,
      createdAt: new Date()
    });

    // Check if we should send parent notifications
    const usageCheck = await checkUsageLimits(userId, childId, model);
    if (usageCheck.shouldNotifyParent) {
      await scheduleParentNotification(userId, childId, usageCheck);
    }
  } catch (error) {
    console.error('Error tracking AI usage:', error);
  }
}

/**
 * Schedule parent notification for usage limits
 */
async function scheduleParentNotification(userId, childId, usageCheck) {
  // Implementation would integrate with notification service
  const notification = {
    userId,
    childId,
    type: usageCheck.percentUsed >= 90 ? 'limit_approaching' : 'usage_warning',
    message: usageCheck.percentUsed >= 90 
      ? `Your child has used ${usageCheck.currentUsage}/${usageCheck.limit} AI conversations this month (${usageCheck.percentUsed}%). Consider upgrading for unlimited access.`
      : `Your child has used ${usageCheck.currentUsage}/${usageCheck.limit} AI conversations this month (${usageCheck.percentUsed}%).`,
    metadata: {
      tier: usageCheck.tier,
      currentUsage: usageCheck.currentUsage,
      limit: usageCheck.limit,
      percentUsed: usageCheck.percentUsed,
      suggestedUpgrade: usageCheck.suggestedUpgrade
    },
    createdAt: new Date()
  };

  console.log('📧 Scheduled parent notification:', notification);
  
  // In a real implementation, this would:
  // 1. Store in notifications table
  // 2. Send email via email service
  // 3. Push browser notification if user is online
  // 4. Add to in-app notification center
}

export default {
  requireAIAccess,
  canUseGPT4o,
  hasUnlimitedConversations,
  canAccessAdvancedFeatures,
  canAccessCustomPersonalities,
  hasPriorityRouting,
  checkUsageLimits,
  trackAIUsage,
  getUserSubscriptionTier,
  SUBSCRIPTION_TIERS,
  TIER_FEATURES
};