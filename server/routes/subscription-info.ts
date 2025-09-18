import type { Express, Request, Response } from "express";
import { db } from "../db";
import { userSubscriptions, users, children } from "@shared/schema";
import { eq, and, count } from "drizzle-orm";
import { isAuthenticated, AuthenticatedRequest } from "../replitAuth";

interface SubscriptionData {
  plan: {
    id: string;
    name: string;
    tier: 'explorer' | 'global-citizen';
    childrenCount: number;
    monthlyPrice: number;
  };
  status: 'active' | 'trialing' | 'past_due' | 'canceled';
  currentPeriodEnd: string;
  trialEndsAt: string | null;
  usage: {
    aiConversations: {
      used: number;
      limit: number | null; // null means unlimited
      resetDate: string;
    };
    offlineDownloads: {
      used: number;
      limit: number;
    };
    children: {
      active: number;
      limit: number;
    };
  };
  features: {
    aiTutorConversations: boolean;
    unlimitedAI: boolean;
    offlineContent: boolean;
    advancedAnalytics: boolean;
    prioritySupport: boolean;
    voiceInteractions: boolean;
    customCurriculum: boolean;
  };
}

// Helper function to get subscription data with usage tracking
async function getSubscriptionInfo(userId: string): Promise<SubscriptionData> {
  try {
    // Get user's subscription
    const [subscription] = await db
      .select({
        id: userSubscriptions.id,
        planId: userSubscriptions.planId,
        tier: userSubscriptions.tier,
        status: userSubscriptions.status,
        currentPeriodEnd: userSubscriptions.currentPeriodEnd,
        trialEnd: userSubscriptions.trialEnd,
        stripeSubscriptionId: userSubscriptions.stripeSubscriptionId
      })
      .from(userSubscriptions)
      .where(and(
        eq(userSubscriptions.userId, userId),
        eq(userSubscriptions.status, 'active')
      ))
      .limit(1);

    // Default to Explorer plan if no subscription found
    if (!subscription) {
      return getDefaultExplorerPlan(userId);
    }

    // Map plan information
    const planInfo = getPlanInfo(subscription.planId || 'explorer');
    
    // Get AI usage for this user
    const aiUsage = await getAIUsageStats(userId);
    
    // Get children count for this user
    const childrenCount = await getChildrenCount(userId);

    // Determine trial status
    const isTrialing = subscription.trialEnd && new Date() < subscription.trialEnd;
    const trialEndsAt = isTrialing ? subscription.trialEnd?.toISOString() || null : null;

    return {
      plan: {
        id: planInfo.id,
        name: planInfo.name,
        tier: planInfo.tier,
        childrenCount: planInfo.childrenLimit,
        monthlyPrice: planInfo.price
      },
      status: subscription.status as 'active' | 'trialing' | 'past_due' | 'canceled',
      currentPeriodEnd: subscription.currentPeriodEnd?.toISOString() || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      trialEndsAt,
      usage: {
        aiConversations: {
          used: aiUsage.weeklyRequests,
          limit: planInfo.weeklyAILimit,
          resetDate: getNextWeekResetDate().toISOString()
        },
        offlineDownloads: {
          used: 0, // TODO: Implement offline download tracking
          limit: planInfo.offlineDownloadLimit
        },
        children: {
          active: childrenCount,
          limit: planInfo.childrenLimit
        }
      },
      features: planInfo.features
    };

  } catch (error) {
    console.error('Error getting subscription info:', error);
    return getDefaultExplorerPlan(userId);
  }
}

// Default Explorer plan data
function getDefaultExplorerPlan(userId: string): SubscriptionData {
  return {
    plan: {
      id: 'explorer',
      name: 'Explorer',
      tier: 'explorer',
      childrenCount: 1,
      monthlyPrice: 0
    },
    status: 'active',
    currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    trialEndsAt: null,
    usage: {
      aiConversations: {
        used: 0,
        limit: 3,
        resetDate: getNextWeekResetDate().toISOString()
      },
      offlineDownloads: {
        used: 0,
        limit: 0
      },
      children: {
        active: 1,
        limit: 1
      }
    },
    features: {
      aiTutorConversations: true,
      unlimitedAI: false,
      offlineContent: false,
      advancedAnalytics: false,
      prioritySupport: false,
      voiceInteractions: true,
      customCurriculum: false
    }
  };
}

// Plan configuration mapping
function getPlanInfo(planId: string) {
  const plans = {
    'explorer': {
      id: 'explorer',
      name: 'Explorer',
      tier: 'explorer' as const,
      price: 0,
      childrenLimit: 1,
      weeklyAILimit: 3,
      offlineDownloadLimit: 0,
      features: {
        aiTutorConversations: true,
        unlimitedAI: false,
        offlineContent: false,
        advancedAnalytics: false,
        prioritySupport: false,
        voiceInteractions: true,
        customCurriculum: false
      }
    },
    'global_citizen': {
      id: 'global_citizen',
      name: 'Global Citizen',
      tier: 'global-citizen' as const,
      price: 37.50,
      childrenLimit: 6,
      weeklyAILimit: null, // Unlimited
      offlineDownloadLimit: -1, // Unlimited
      features: {
        aiTutorConversations: true,
        unlimitedAI: true,
        offlineContent: true,
        advancedAnalytics: true,
        prioritySupport: true,
        voiceInteractions: true,
        customCurriculum: true
      }
    },
    'global-citizen': {
      id: 'global-citizen',
      name: 'Global Citizen',
      tier: 'global-citizen' as const,
      price: 37.50,
      childrenLimit: 6,
      weeklyAILimit: null,
      offlineDownloadLimit: -1,
      features: {
        aiTutorConversations: true,
        unlimitedAI: true,
        offlineContent: true,
        advancedAnalytics: true,
        prioritySupport: true,
        voiceInteractions: true,
        customCurriculum: true
      }
    }
  };

  return plans[planId as keyof typeof plans] || plans.explorer;
}

// Get AI usage statistics for a user
async function getAIUsageStats(userId: string) {
  try {
    // TODO: Implement actual AI usage tracking from database
    // For now return mock data
    return {
      dailyRequests: 0,
      weeklyRequests: 0,
      monthlyRequests: 0
    };
  } catch (error) {
    console.error('Error getting AI usage stats:', error);
    return { dailyRequests: 0, weeklyRequests: 0, monthlyRequests: 0 };
  }
}

// Get children count for a user
async function getChildrenCount(userId: string): Promise<number> {
  try {
    const [result] = await db
      .select({ count: count() })
      .from(children)
      .where(eq(children.parentId, userId));
    return result?.count || 0;
  } catch (error) {
    console.error('Error getting children count:', error);
    return 0;
  }
}

// Get next week reset date (Sunday at midnight)
function getNextWeekResetDate(): Date {
  const now = new Date();
  const nextSunday = new Date(now);
  nextSunday.setDate(now.getDate() + (7 - now.getDay()));
  nextSunday.setHours(0, 0, 0, 0);
  return nextSunday;
}

export default function subscriptionInfoRoutes(app: Express) {
  // GET /api/subscription/info - Get user subscription information
  app.get('/api/subscription/info', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ 
          error: 'UNAUTHORIZED',
          message: 'User authentication required' 
        });
      }
      
      const subscriptionData = await getSubscriptionInfo(userId);
      res.json(subscriptionData);
    } catch (error) {
      console.error('Subscription info error:', error);
      // Ensure we always return JSON, never HTML
      res.status(500).json({ 
        error: 'SUBSCRIPTION_INFO_FAILED',
        message: 'Unable to fetch subscription information',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // GET /api/subscription/usage/:childId - Get usage for specific child
  app.get('/api/subscription/usage/:childId', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { childId } = req.params;
      
      // TODO: Implement child-specific usage tracking
      const usage = {
        aiSessions: {
          today: 0,
          thisWeek: 0,
          thisMonth: 0
        },
        features: {
          voiceInteractions: 0,
          assessments: 0,
          customActivities: 0
        },
        limits: {
          aiSessionsPerWeek: 3,
          childrenMax: 1
        }
      };

      res.json(usage);
    } catch (error) {
      console.error('Usage tracking error:', error);
      res.status(500).json({ 
        error: 'USAGE_TRACKING_FAILED',
        message: 'Unable to fetch usage information' 
      });
    }
  });

  // GET /api/subscription/limits - Get user tier limits
  app.get('/api/subscription/limits', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const subscriptionData = await getSubscriptionInfo(userId);
      
      const limits = {
        tier: subscriptionData.plan.tier,
        children: {
          current: subscriptionData.usage.children.active,
          limit: subscriptionData.usage.children.limit
        },
        aiSessions: {
          used: subscriptionData.usage.aiConversations.used,
          limit: subscriptionData.usage.aiConversations.limit,
          resetDate: subscriptionData.usage.aiConversations.resetDate
        },
        features: subscriptionData.features,
        upgradeUrl: '/pricing'
      };

      res.json(limits);
    } catch (error) {
      console.error('Limits check error:', error);
      res.status(500).json({ 
        error: 'LIMITS_CHECK_FAILED',
        message: 'Unable to check subscription limits' 
      });
    }
  });
}