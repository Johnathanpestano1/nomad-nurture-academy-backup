import { Request, Response, NextFunction } from 'express';
import { db } from '../db';
import { userSubscriptions, children } from '@shared/schema';
import { eq, and } from 'drizzle-orm';

// CRITICAL SECURITY FIX: Mapping function to standardize tier names
// Maps database planId to consistent tier names for authorization
const mapDatabasePlanToTier = (planId: string | null | undefined): 'free' | 'premium' | 'family' => {
  switch (planId) {
    case 'explorer':
      return 'free';
    case 'global_citizen':
    case 'global-citizen':
      return 'premium';
    case 'family':
      return 'family';
    case 'free':
      return 'free';
    case 'premium':
      return 'premium';
    default:
      console.warn(`Unknown subscription planId: ${planId}, defaulting to 'free'`);
      return 'free'; // Default to free tier for safety
  }
};

// Helper function to get tier limits
const getTierLimits = (tier: 'free' | 'premium' | 'family') => {
  switch (tier) {
    case 'free':
      return { maxChildren: 1, features: ['basic'] };
    case 'premium':
      return { maxChildren: 6, features: ['basic', 'ai', 'analytics'] };
    case 'family':
      return { maxChildren: -1, features: ['basic', 'ai', 'analytics', 'premium'] }; // Unlimited
    default:
      return { maxChildren: 1, features: ['basic'] };
  }
};

export interface AuthenticatedRequest extends Request {
  user: {
    claims: {
      sub: string;
      email: string;
      first_name?: string;
      last_name?: string;
    };
  };
}

export interface SubscriptionInfo {
  hasActiveSubscription: boolean;
  planId: string | null;
  tier?: 'free' | 'premium' | 'family';
  maxChildren: number;
  subscriptionStatus: string | null;
  currentPeriodEnd: Date | null;
}

/**
 * Middleware to verify user has an active subscription
 * Blocks access if subscription is expired or invalid
 */
export const requireActiveSubscription = async (
  req: AuthenticatedRequest, 
  res: Response, 
  next: NextFunction
) => {
  try {
    const userId = req.user.claims.sub;
    
    // Get user's active subscription
    const [subscription] = await db
      .select({
        id: userSubscriptions.id,
        planId: userSubscriptions.planId,
        status: userSubscriptions.status,
        currentPeriodEnd: userSubscriptions.currentPeriodEnd,
        stripeSubscriptionId: userSubscriptions.stripeSubscriptionId
      })
      .from(userSubscriptions)
      .where(and(
        eq(userSubscriptions.userId, userId),
        eq(userSubscriptions.status, 'active')
      ))
      .limit(1);

    // Handle users without subscription records - treat as free tier Explorer users
    if (!subscription) {
      console.log(`📋 No subscription found for user ${userId}, treating as free tier Explorer user`);
      
      // Default to Explorer plan (free tier) for users without subscription records
      const tier = 'free';
      const tierLimits = getTierLimits(tier);
      
      // Attach free tier subscription info to request
      (req as any).subscription = {
        hasActiveSubscription: true, // Free tier is still "active" 
        planId: 'explorer', // Default to explorer plan
        tier: tier,
        maxChildren: tierLimits.maxChildren,
        subscriptionStatus: 'active', // Free tier counts as active
        currentPeriodEnd: null // Free tier has no expiration
      };

      return next(); // Allow free tier users through
    }

    // Check if subscription is expired
    if (subscription.currentPeriodEnd && new Date() > subscription.currentPeriodEnd) {
      return res.status(403).json({
        error: 'SUBSCRIPTION_EXPIRED',
        message: 'Subscription has expired. Please renew to continue accessing premium features',
        upgradeUrl: '/pricing'
      });
    }

    // SECURITY FIX: Use standardized tier system for authorization
    const tier = mapDatabasePlanToTier(subscription.planId);
    const tierLimits = getTierLimits(tier);
    
    // Attach subscription info to request for downstream use
    (req as any).subscription = {
      hasActiveSubscription: true,
      planId: subscription.planId, // Keep original for database operations
      tier: tier, // Standardized tier for authorization
      maxChildren: tierLimits.maxChildren,
      subscriptionStatus: subscription.status,
      currentPeriodEnd: subscription.currentPeriodEnd
    };

    next();
  } catch (error) {
    console.error('Subscription verification error:', error);
    res.status(500).json({ 
      error: 'SUBSCRIPTION_CHECK_FAILED',
      message: 'Unable to verify subscription status' 
    });
  }
};

/**
 * Middleware to verify user can access specific child based on plan limits
 * Checks if user has reached their child limit
 */
export const requireChildAccess = async (
  req: AuthenticatedRequest, 
  res: Response, 
  next: NextFunction
) => {
  try {
    const userId = req.user.claims.sub;
    const { childId } = req.params;

    // Get user's subscription info
    const [subscription] = await db
      .select({
        planId: userSubscriptions.planId,
        status: userSubscriptions.status
      })
      .from(userSubscriptions)
      .where(and(
        eq(userSubscriptions.userId, userId),
        eq(userSubscriptions.status, 'active')
      ))
      .limit(1);

    if (!subscription) {
      return res.status(403).json({
        error: 'SUBSCRIPTION_REQUIRED',
        message: 'Active subscription required to access child profiles'
      });
    }

    // Get user's children count
    const userChildren = await db
      .select({ id: children.id })
      .from(children)
      .where(and(
        eq(children.parentId, userId),
        eq(children.archived, false)
      ));

    // SECURITY FIX: Use standardized tier system for child limits
    const tier = mapDatabasePlanToTier(subscription.planId);
    const tierLimits = getTierLimits(tier);
    const maxChildren = tierLimits.maxChildren;
    
    // If accessing specific child, verify ownership
    if (childId) {
      const hasAccess = userChildren.some(child => child.id === childId);
      if (!hasAccess) {
        return res.status(403).json({
          error: 'CHILD_ACCESS_DENIED',
          message: 'You do not have access to this child profile'
        });
      }
    }

    // Check plan limits for child creation (if this is a POST request)
    if (req.method === 'POST' && userChildren.length >= maxChildren) {
      return res.status(403).json({
        error: 'CHILD_LIMIT_EXCEEDED',
        message: `Your ${subscription.planId} plan allows up to ${maxChildren} child profile(s). Upgrade to add more children.`,
        upgradeUrl: '/pricing',
        currentCount: userChildren.length,
        maxAllowed: maxChildren
      });
    }

    // Attach child access info to request
    (req as any).childAccess = {
      maxChildren,
      currentCount: userChildren.length,
      planId: subscription.planId
    };

    next();
  } catch (error) {
    console.error('Child access verification error:', error);
    res.status(500).json({ 
      error: 'CHILD_ACCESS_CHECK_FAILED',
      message: 'Unable to verify child access permissions' 
    });
  }
};

/**
 * Middleware specifically for Global Citizen Plan features
 * Blocks access to premium features for Explorer plan users
 */
export const requireGlobalCitizenPlan = async (
  req: AuthenticatedRequest, 
  res: Response, 
  next: NextFunction
) => {
  try {
    const userId = req.user.claims.sub;
    
    // Get user's subscription
    const [subscription] = await db
      .select({
        planId: userSubscriptions.planId,
        status: userSubscriptions.status
      })
      .from(userSubscriptions)
      .where(and(
        eq(userSubscriptions.userId, userId),
        eq(userSubscriptions.status, 'active')
      ))
      .limit(1);

    if (!subscription) {
      return res.status(403).json({
        error: 'SUBSCRIPTION_REQUIRED',
        message: 'Global Citizen Plan subscription required for this feature'
      });
    }

    // SECURITY FIX: Use standardized tier system for premium feature access
    const tier = mapDatabasePlanToTier(subscription.planId);
    if (tier !== 'premium' && tier !== 'family') {
      return res.status(403).json({
        error: 'PLAN_UPGRADE_REQUIRED',
        message: 'This feature requires a Premium or Family Plan. Upgrade to access premium learning features.',
        upgradeUrl: '/pricing',
        currentPlan: subscription.planId,
        requiredPlan: 'premium',
        currentTier: tier
      });
    }

    next();
  } catch (error) {
    console.error('Global Citizen plan verification error:', error);
    res.status(500).json({ 
      error: 'PLAN_CHECK_FAILED',
      message: 'Unable to verify plan access' 
    });
  }
};

/**
 * Helper function to get subscription info for any user
 */
export const getSubscriptionInfo = async (userId: string): Promise<SubscriptionInfo> => {
  try {
    const [subscription] = await db
      .select({
        planId: userSubscriptions.planId,
        status: userSubscriptions.status,
        currentPeriodEnd: userSubscriptions.currentPeriodEnd
      })
      .from(userSubscriptions)
      .where(and(
        eq(userSubscriptions.userId, userId),
        eq(userSubscriptions.status, 'active')
      ))
      .limit(1);

    if (!subscription) {
      return {
        hasActiveSubscription: false,
        planId: null,
        tier: 'free',
        maxChildren: 0,
        subscriptionStatus: null,
        currentPeriodEnd: null
      };
    }

    const isExpired = subscription.currentPeriodEnd && new Date() > subscription.currentPeriodEnd;
    
    // SECURITY FIX: Use standardized tier system
    const tier = mapDatabasePlanToTier(subscription.planId);
    const tierLimits = getTierLimits(tier);
    
    return {
      hasActiveSubscription: !isExpired,
      planId: subscription.planId, // Keep original for database operations
      tier: tier, // Standardized tier for authorization
      maxChildren: tierLimits.maxChildren,
      subscriptionStatus: subscription.status,
      currentPeriodEnd: subscription.currentPeriodEnd
    };
  } catch (error) {
    console.error('Error getting subscription info:', error);
    return {
      hasActiveSubscription: false,
      planId: null,
      tier: 'free',
      maxChildren: 0,
      subscriptionStatus: null,
      currentPeriodEnd: null
    };
  }
};