/**
 * Subscription Type Definitions
 *
 * Standardized subscription types used throughout the application.
 * This ensures consistency between frontend, backend, and Stripe integration.
 */

/**
 * Subscription tier types
 * - freemium: Free tier with limited features
 * - explorer: Explorer tier (formerly "premium")
 * - global_citizen: Global Citizen tier (formerly "family")
 */
export type SubscriptionTier = 'freemium' | 'explorer' | 'global_citizen';

/**
 * Subscription status
 */
export type SubscriptionStatus =
  | 'active'
  | 'canceled'
  | 'past_due'
  | 'unpaid'
  | 'trialing'
  | 'incomplete';

/**
 * User subscription information
 */
export interface UserSubscription {
  id: number;
  userId: number;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  currentPeriodStart?: Date;
  currentPeriodEnd?: Date;
  cancelAtPeriodEnd?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Subscription tier features and limits
 */
export interface TierFeatures {
  tier: SubscriptionTier;
  name: string;
  price: number; // in cents
  features: {
    maxChildren: number;
    aiTutoringMinutes: number; // per month
    voiceInteractions: number; // per month
    offlineLearningPacks: boolean;
    culturalAdaptation: boolean;
    communityAccess: boolean;
    worldschoolingFeatures: boolean;
    parentAnalytics: boolean;
    prioritySupport: boolean;
  };
}

/**
 * Tier feature definitions
 */
export const TIER_FEATURES: Record<SubscriptionTier, TierFeatures> = {
  freemium: {
    tier: 'freemium',
    name: 'Free Trial',
    price: 0,
    features: {
      maxChildren: 1,
      aiTutoringMinutes: 30,
      voiceInteractions: 50,
      offlineLearningPacks: false,
      culturalAdaptation: false,
      communityAccess: false,
      worldschoolingFeatures: false,
      parentAnalytics: false,
      prioritySupport: false,
    },
  },
  explorer: {
    tier: 'explorer',
    name: 'Explorer',
    price: 2900, // $29/month
    features: {
      maxChildren: 3,
      aiTutoringMinutes: 300,
      voiceInteractions: 500,
      offlineLearningPacks: true,
      culturalAdaptation: true,
      communityAccess: true,
      worldschoolingFeatures: true,
      parentAnalytics: true,
      prioritySupport: false,
    },
  },
  global_citizen: {
    tier: 'global_citizen',
    name: 'Global Citizen',
    price: 4900, // $49/month
    features: {
      maxChildren: 10,
      aiTutoringMinutes: -1, // unlimited
      voiceInteractions: -1, // unlimited
      offlineLearningPacks: true,
      culturalAdaptation: true,
      communityAccess: true,
      worldschoolingFeatures: true,
      parentAnalytics: true,
      prioritySupport: true,
    },
  },
};

/**
 * Check if a tier has access to a specific feature
 */
export function hasTierFeature(
  tier: SubscriptionTier,
  feature: keyof TierFeatures['features']
): boolean {
  return TIER_FEATURES[tier].features[feature] === true ||
         TIER_FEATURES[tier].features[feature] === -1;
}

/**
 * Check if a tier allows a specific number of children
 */
export function canAddChild(tier: SubscriptionTier, currentChildren: number): boolean {
  const maxChildren = TIER_FEATURES[tier].features.maxChildren;
  return currentChildren < maxChildren;
}

/**
 * Get tier display name
 */
export function getTierDisplayName(tier: SubscriptionTier): string {
  return TIER_FEATURES[tier].name;
}

/**
 * Check if tier is premium (paid)
 */
export function isPremiumTier(tier: SubscriptionTier): boolean {
  return tier === 'explorer' || tier === 'global_citizen';
}
