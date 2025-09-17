/**
 * 🚀 LAUNCH-READY SUBSCRIPTION MIDDLEWARE
 * Comprehensive subscription enforcement for Nomad Nurture Academy's $37.50/month Global Citizen system
 */

import { Request, Response, NextFunction } from 'express';
import { storage } from '../storage';

interface AuthenticatedRequest extends Request {
  user: {
    claims: {
      sub: string;
    };
  };
}

interface SubscriptionEnforcementOptions {
  feature?: 'unlimitedAI' | 'offlineContent' | 'advancedAnalytics' | 'prioritySupport' | 'voiceInteractions' | 'customCurriculum';
  gracefulDegradation?: boolean;
  allowDemo?: boolean;
  trackUsage?: boolean;
}

/**
 * Middleware to enforce subscription requirements and track usage
 */
export function requireSubscriptionFeature(
  feature: SubscriptionEnforcementOptions['feature'],
  options: Omit<SubscriptionEnforcementOptions, 'feature'> = {}
) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.claims?.sub;
      
      if (!userId) {
        return res.status(401).json({ 
          message: 'Authentication required',
          code: 'AUTH_REQUIRED'
        });
      }

      // Get user subscription
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(403).json({
          message: 'Subscription information not found',
          code: 'SUBSCRIPTION_NOT_FOUND'
        });
      }

      // Check if user has access to the feature
      const hasAccess = feature ? subscription.features[feature] : true;
      
      if (!hasAccess) {
        // Track blocked feature access for analytics
        if (options.trackUsage) {
          await trackFeatureBlocked(userId, feature, subscription.plan.tier);
        }

        if (options.gracefulDegradation) {
          // Add subscription info to request for graceful degradation
          req.subscription = {
            ...subscription,
            featureBlocked: feature,
            reason: 'FEATURE_NOT_AVAILABLE'
          };
          return next();
        }

        return res.status(403).json({
          message: `This feature requires Global Citizen subscription`,
          code: 'FEATURE_REQUIRES_UPGRADE',
          feature,
          currentPlan: subscription.plan.tier,
          upgradeUrl: '/pricing?feature=' + feature,
          details: {
            featureName: getFeatureName(feature),
            description: getFeatureDescription(feature),
            pricing: {
              monthly: 37.50,
              trial: '7-day free trial',
              benefits: getFeatureBenefits(feature)
            }
          }
        });
      }

      // Track successful feature usage
      if (options.trackUsage && feature) {
        await trackFeatureUsage(userId, feature, subscription.plan.tier);
      }

      // Add subscription info to request for downstream use
      req.subscription = subscription;
      next();

    } catch (error) {
      console.error('Subscription enforcement error:', error);
      
      if (options.allowDemo) {
        // In demo mode, allow access but mark as demo
        req.subscription = {
          plan: { tier: 'demo' },
          isDemo: true
        };
        return next();
      }

      res.status(500).json({
        message: 'Subscription verification failed',
        code: 'SUBSCRIPTION_CHECK_FAILED'
      });
    }
  };
}

/**
 * Middleware to enforce AI usage limits for Explorer users
 */
export function enforceAIUsageLimits() {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.claims?.sub;
      const childId = req.body?.childId || req.params?.childId;
      
      if (!userId) {
        return res.status(401).json({ 
          message: 'Authentication required',
          code: 'AUTH_REQUIRED'
        });
      }

      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(403).json({
          message: 'Subscription information not found',
          code: 'SUBSCRIPTION_NOT_FOUND'
        });
      }

      // Global Citizen users have unlimited access
      if (subscription.features.unlimitedAI) {
        req.subscription = subscription;
        return next();
      }

      // Explorer users: Check weekly limit
      const { aiConversations } = subscription.usage;
      
      if (aiConversations.limit && aiConversations.used >= aiConversations.limit) {
        // Track limit reached event
        await trackUsageLimitReached(userId, 'ai-conversations', subscription.plan.tier);

        return res.status(429).json({
          message: 'Weekly AI conversation limit reached',
          code: 'AI_LIMIT_REACHED',
          usage: aiConversations,
          upgradeUrl: '/pricing?reason=ai-limit',
          details: {
            resetDate: aiConversations.resetDate,
            plan: subscription.plan.tier,
            upgradeMessage: 'Upgrade to Global Citizen for unlimited AI tutoring sessions',
            pricing: {
              monthly: 37.50,
              trial: '7-day free trial',
              features: ['Unlimited AI sessions', 'Up to 6 children', 'Advanced analytics']
            }
          }
        });
      }

      // Approaching limit warning (80% usage)
      const usagePercentage = (aiConversations.used / aiConversations.limit) * 100;
      if (usagePercentage >= 80) {
        await trackUsageWarning(userId, 'ai-conversations', usagePercentage, subscription.plan.tier);
      }

      req.subscription = subscription;
      next();

    } catch (error) {
      console.error('AI usage enforcement error:', error);
      res.status(500).json({
        message: 'Usage limit check failed',
        code: 'USAGE_CHECK_FAILED'
      });
    }
  };
}

/**
 * Middleware for Global Citizen only features
 */
export function requireGlobalCitizenPlan(options: { feature?: string } = {}) {
  return requireSubscriptionFeature('unlimitedAI', {
    trackUsage: true,
    gracefulDegradation: false,
    ...options
  });
}

/**
 * Middleware for active subscription (any paid plan)
 */
export function requireActiveSubscription(options: { allowDemo?: boolean } = {}) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.claims?.sub;
      
      if (!userId) {
        return res.status(401).json({ 
          message: 'Authentication required',
          code: 'AUTH_REQUIRED'
        });
      }

      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription || subscription.status !== 'active') {
        if (options.allowDemo) {
          req.subscription = { plan: { tier: 'demo' }, isDemo: true };
          return next();
        }

        return res.status(403).json({
          message: 'Active subscription required',
          code: 'ACTIVE_SUBSCRIPTION_REQUIRED',
          upgradeUrl: '/pricing',
          details: {
            currentStatus: subscription?.status || 'none',
            upgradeMessage: 'Subscribe to access this feature',
            pricing: {
              explorer: 'Free (limited features)',
              globalCitizen: '$37.50/month (unlimited access)'
            }
          }
        });
      }

      req.subscription = subscription;
      next();

    } catch (error) {
      console.error('Active subscription check error:', error);
      res.status(500).json({
        message: 'Subscription verification failed',
        code: 'SUBSCRIPTION_CHECK_FAILED'
      });
    }
  };
}

// Utility functions
function getFeatureName(feature?: string): string {
  const names = {
    unlimitedAI: 'Unlimited AI Tutoring',
    offlineContent: 'Offline Learning Content',
    advancedAnalytics: 'Advanced Learning Analytics',
    prioritySupport: 'Priority Support',
    voiceInteractions: 'Voice Learning Mode',
    customCurriculum: 'Custom Curriculum Paths'
  };
  return names[feature as keyof typeof names] || 'Premium Feature';
}

function getFeatureDescription(feature?: string): string {
  const descriptions = {
    unlimitedAI: 'Access unlimited AI tutoring sessions for personalized learning',
    offlineContent: 'Download lessons and activities for learning anywhere, anytime',
    advancedAnalytics: 'Deep insights into learning patterns and skill development',
    prioritySupport: 'Get faster response times and dedicated assistance',
    voiceInteractions: 'Interactive voice conversations for immersive learning',
    customCurriculum: 'Personalized learning journeys tailored to your child'
  };
  return descriptions[feature as keyof typeof descriptions] || 'Premium functionality available with Global Citizen subscription';
}

function getFeatureBenefits(feature?: string): string[] {
  const benefits = {
    unlimitedAI: ['No weekly session limits', 'Personalized tutoring', '24/7 availability'],
    offlineContent: ['Perfect for travel', 'No internet required', 'Sync when reconnected'],
    advancedAnalytics: ['Detailed progress reports', 'Learning pattern insights', 'Parent coaching tips'],
    prioritySupport: ['Faster response times', 'Dedicated support team', 'Phone support available'],
    voiceInteractions: ['Natural conversation', 'Pronunciation practice', 'Hands-free learning'],
    customCurriculum: ['Tailored to interests', 'Adaptive difficulty', 'Goal-oriented paths']
  };
  return benefits[feature as keyof typeof benefits] || ['Premium functionality', 'Enhanced experience', 'Priority access'];
}

// Analytics tracking functions
async function trackFeatureUsage(userId: string, feature: string, tier: string): Promise<void> {
  try {
    // In production, this would log to analytics service
    console.log(`Feature usage: ${userId} used ${feature} on ${tier} plan`);
    
    // Could send to analytics service like Mixpanel, Amplitude, etc.
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'feature_used', {
        event_category: 'subscription',
        event_label: feature,
        custom_parameter: tier
      });
    }
  } catch (error) {
    console.error('Failed to track feature usage:', error);
  }
}

async function trackFeatureBlocked(userId: string, feature: string | undefined, tier: string): Promise<void> {
  try {
    console.log(`Feature blocked: ${userId} blocked from ${feature} on ${tier} plan`);
    
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'feature_blocked', {
        event_category: 'subscription',
        event_label: feature || 'unknown',
        custom_parameter: tier
      });
    }
  } catch (error) {
    console.error('Failed to track feature block:', error);
  }
}

async function trackUsageLimitReached(userId: string, limitType: string, tier: string): Promise<void> {
  try {
    console.log(`Usage limit reached: ${userId} hit ${limitType} limit on ${tier} plan`);
    
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'usage_limit_reached', {
        event_category: 'subscription',
        event_label: limitType,
        custom_parameter: tier
      });
    }
  } catch (error) {
    console.error('Failed to track usage limit:', error);
  }
}

async function trackUsageWarning(userId: string, limitType: string, percentage: number, tier: string): Promise<void> {
  try {
    console.log(`Usage warning: ${userId} at ${percentage}% of ${limitType} limit on ${tier} plan`);
    
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'usage_warning', {
        event_category: 'subscription',
        event_label: limitType,
        value: Math.round(percentage),
        custom_parameter: tier
      });
    }
  } catch (error) {
    console.error('Failed to track usage warning:', error);
  }
}

// Type extensions for Request object
declare global {
  namespace Express {
    interface Request {
      subscription?: any;
    }
  }
}