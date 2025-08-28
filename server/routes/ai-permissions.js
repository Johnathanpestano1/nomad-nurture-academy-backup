import { Router } from "express";
import aiPermissions, { 
  requireAIAccess, 
  checkUsageLimits, 
  getUserSubscriptionTier,
  SUBSCRIPTION_TIERS,
  TIER_FEATURES
} from "../middleware/ai-permissions.js";
import { notificationService } from "../services/notification-service.js";

const router = Router();

/**
 * Get current user's subscription tier and permissions
 */
router.get("/subscription-info", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const userId = req.user.claims.sub;
    const tier = await getUserSubscriptionTier(userId);
    const features = TIER_FEATURES[tier];

    res.json({
      tier,
      features: {
        conversationsPerMonth: features.conversationsPerMonth,
        dailyTokenLimit: features.dailyTokenLimit,
        dailyRequestLimit: features.dailyRequestLimit,
        allowedModels: features.allowedModels,
        hasUnlimitedConversations: features.hasUnlimitedConversations,
        canAccessGPT4o: features.canAccessGPT4o,
        hasAdvancedFeatures: features.hasAdvancedFeatures,
        hasPriorityRouting: features.hasPriorityRouting,
        hasCustomPersonalities: features.hasCustomPersonalities
      },
      displayName: tier.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
    });
  } catch (error) {
    console.error('Error getting subscription info:', error);
    res.status(500).json({ error: "Failed to get subscription info" });
  }
});

/**
 * Check usage limits for a specific child
 */
router.post("/check-limits", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId, model = 'deepseek' } = req.body;
    if (!childId) {
      return res.status(400).json({ error: "Child ID is required" });
    }

    const userId = req.user.claims.sub;
    const usageCheck = await checkUsageLimits(userId, childId, model);

    res.json(usageCheck);
  } catch (error) {
    console.error('Error checking usage limits:', error);
    res.status(500).json({ error: "Failed to check usage limits" });
  }
});

/**
 * Get upgrade recommendations based on usage patterns
 */
router.get("/upgrade-recommendations/:childId", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const userId = req.user.claims.sub;

    const currentTier = await getUserSubscriptionTier(userId);
    const usageCheck = await checkUsageLimits(userId, childId, 'deepseek');

    const recommendations = [];

    // Analyze usage patterns and suggest upgrades
    if (currentTier === SUBSCRIPTION_TIERS.EXPLORER) {
      if (usageCheck.percentUsed >= 70) {
        recommendations.push({
          tier: SUBSCRIPTION_TIERS.GLOBAL_CITIZEN,
          reason: "You're using 70%+ of your monthly conversations",
          benefits: ["Unlimited conversations", "Access to GPT-4o", "Voice interactions"],
          priority: "high",
          estimatedMonthlySavings: null
        });
      }

      // Check if user tried to access GPT-4o
      recommendations.push({
        tier: SUBSCRIPTION_TIERS.GLOBAL_CITIZEN,
        reason: "Unlock advanced AI capabilities",
        benefits: ["Access to GPT-4o for complex reasoning", "Voice interactions", "Unlimited conversations"],
        priority: "medium",
        estimatedMonthlySavings: null
      });
    }

    if (currentTier === SUBSCRIPTION_TIERS.GLOBAL_CITIZEN) {
      recommendations.push({
        tier: SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE,
        reason: "Enhance learning with advanced features",
        benefits: ["Priority routing for faster responses", "Advanced assessment tools", "Detailed progress analytics"],
        priority: "low",
        estimatedMonthlySavings: null
      });
    }

    if (currentTier === SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE) {
      recommendations.push({
        tier: SUBSCRIPTION_TIERS.EDUCATIONAL_PIONEER,
        reason: "Get personalized AI tutoring experience",
        benefits: ["Custom AI personalities", "Specialized tutoring styles", "Premium educational content"],
        priority: "low",
        estimatedMonthlySavings: null
      });
    }

    res.json({
      currentTier,
      currentUsage: usageCheck,
      recommendations
    });
  } catch (error) {
    console.error('Error getting upgrade recommendations:', error);
    res.status(500).json({ error: "Failed to get upgrade recommendations" });
  }
});

/**
 * Get usage analytics with tier-specific insights
 */
router.get("/usage-analytics/:childId", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { childId } = req.params;
    const { period = '30d' } = req.query;
    const userId = req.user.claims.sub;

    const tier = await getUserSubscriptionTier(userId);
    const usageCheck = await checkUsageLimits(userId, childId, 'deepseek');
    const features = TIER_FEATURES[tier];

    // Calculate analytics based on tier
    const analytics = {
      tier,
      currentPeriod: {
        usage: usageCheck.currentUsage,
        limit: usageCheck.limit,
        percentUsed: usageCheck.percentUsed,
        remainingConversations: features.conversationsPerMonth 
          ? Math.max(0, features.conversationsPerMonth - usageCheck.currentUsage)
          : null
      },
      projections: {
        monthlyTrend: usageCheck.currentUsage > 0 
          ? Math.round((usageCheck.currentUsage / new Date().getDate()) * 30)
          : 0,
        willExceedLimit: false,
        recommendUpgrade: false
      },
      tierComparison: {
        currentTierName: tier.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
        nextTierBenefits: getNextTierBenefits(tier),
        costDifference: getNextTierCostDifference(tier)
      }
    };

    // Calculate if user will exceed limit
    if (features.conversationsPerMonth) {
      const projectedUsage = (usageCheck.currentUsage / new Date().getDate()) * 30;
      analytics.projections.willExceedLimit = projectedUsage > features.conversationsPerMonth;
      analytics.projections.recommendUpgrade = projectedUsage > features.conversationsPerMonth * 0.8;
    }

    res.json(analytics);
  } catch (error) {
    console.error('Error getting usage analytics:', error);
    res.status(500).json({ error: "Failed to get usage analytics" });
  }
});

/**
 * Trigger upgrade flow for a specific tier
 */
router.post("/trigger-upgrade", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { targetTier, reason, childId } = req.body;
    const userId = req.user.claims.sub;

    // Validate target tier
    if (!Object.values(SUBSCRIPTION_TIERS).includes(targetTier)) {
      return res.status(400).json({ error: "Invalid subscription tier" });
    }

    // Send notification about upgrade opportunity
    await notificationService.notifyParentUpgradeSuggestion(
      userId,
      childId,
      await getUserSubscriptionTier(userId),
      targetTier,
      reason
    );

    // Return upgrade flow URL and information
    const upgradeInfo = {
      targetTier,
      currentTier: await getUserSubscriptionTier(userId),
      upgradeUrl: `/pricing?upgrade=${targetTier}&child=${childId}`,
      benefits: TIER_FEATURES[targetTier],
      reason
    };

    res.json({
      success: true,
      upgradeInfo,
      message: "Upgrade flow initiated"
    });
  } catch (error) {
    console.error('Error triggering upgrade flow:', error);
    res.status(500).json({ error: "Failed to trigger upgrade flow" });
  }
});

/**
 * Get parent notifications about usage and upgrades
 */
router.get("/notifications", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const userId = req.user.claims.sub;
    const { limit = 20, status = 'all' } = req.query;

    const notifications = await notificationService.getUserNotifications(userId, parseInt(limit));
    
    // Filter by status if requested
    const filteredNotifications = status === 'all' 
      ? notifications 
      : notifications.filter(n => n.status === status);

    res.json(filteredNotifications);
  } catch (error) {
    console.error('Error getting notifications:', error);
    res.status(500).json({ error: "Failed to get notifications" });
  }
});

/**
 * Mark notification as read
 */
router.post("/notifications/:notificationId/read", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const { notificationId } = req.params;
    await notificationService.markNotificationAsRead(notificationId);

    res.json({ success: true, message: "Notification marked as read" });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ error: "Failed to mark notification as read" });
  }
});

/**
 * Helper functions
 */
function getNextTierBenefits(currentTier) {
  const benefits = {
    [SUBSCRIPTION_TIERS.EXPLORER]: ["Unlimited conversations", "Access to GPT-4o", "Voice interactions"],
    [SUBSCRIPTION_TIERS.GLOBAL_CITIZEN]: ["Priority routing", "Advanced features", "Better performance"],
    [SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE]: ["Custom AI personalities", "Specialized tutoring", "Premium content"]
  };
  return benefits[currentTier] || [];
}

function getNextTierCostDifference(currentTier) {
  const pricing = {
    [SUBSCRIPTION_TIERS.EXPLORER]: 0,
    [SUBSCRIPTION_TIERS.GLOBAL_CITIZEN]: 16,
    [SUBSCRIPTION_TIERS.ACADEMIC_EXCELLENCE]: 29,
    [SUBSCRIPTION_TIERS.EDUCATIONAL_PIONEER]: 49
  };

  const currentCost = pricing[currentTier] || 0;
  const nextTierCosts = Object.entries(pricing)
    .filter(([tier, cost]) => cost > currentCost)
    .sort(([,a], [,b]) => a - b);

  if (nextTierCosts.length > 0) {
    const [nextTier, nextCost] = nextTierCosts[0];
    return {
      tier: nextTier,
      additionalCost: nextCost - currentCost,
      totalCost: nextCost
    };
  }

  return null;
}

export default router;