import { createContext, useContext, useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';

interface FreemiumLimits {
  activitiesPerDay: number;
  activitiesPerWeek: number;
  activitiesPerMonth: number;
  childrenMax: number;
  parentDashboardAccess: boolean;
  advancedAnalytics: boolean;
  standardsAlignment: boolean;
  offlineMode: boolean;
  customAssessments: boolean;
  prioritySupport: boolean;
}

interface FreemiumUsage {
  activitiesToday: number;
  activitiesThisWeek: number;
  activitiesThisMonth: number;
  childrenCount: number;
  lastResetDate: string;
}

interface SubscriptionInfo {
  tier: 'free' | 'premium' | 'family';
  status: 'active' | 'inactive' | 'cancelled' | 'trial';
  expiresAt?: string;
  trialEndsAt?: string;
  features: string[];
}

export const FREEMIUM_LIMITS: Record<string, FreemiumLimits> = {
  free: {
    activitiesPerDay: 2, // Reduced from 3
    activitiesPerWeek: 10, // Reduced from 15
    activitiesPerMonth: 30, // Reduced from 50
    childrenMax: 1,
    parentDashboardAccess: true, // FIXED: Allow dashboard access for free tier
    advancedAnalytics: false,
    standardsAlignment: false,
    offlineMode: false,
    customAssessments: false,
    prioritySupport: false,
  },
  premium: {
    activitiesPerDay: 10,
    activitiesPerWeek: 50,
    activitiesPerMonth: 200,
    childrenMax: 3,
    parentDashboardAccess: true,
    advancedAnalytics: true,
    standardsAlignment: true,
    offlineMode: true,
    customAssessments: false,
    prioritySupport: false,
  },
  family: {
    activitiesPerDay: -1, // Unlimited
    activitiesPerWeek: -1,
    activitiesPerMonth: -1,
    childrenMax: -1,
    parentDashboardAccess: true,
    advancedAnalytics: true,
    standardsAlignment: true,
    offlineMode: true,
    customAssessments: true,
    prioritySupport: true,
  },
};

export const SUBSCRIPTION_PRICING = {
  premium: {
    monthly: 19.99,
    yearly: 199.99,
    trialDays: 14,
  },
  family: {
    monthly: 39.99,
    yearly: 399.99,
    trialDays: 14,
  },
};

interface FreemiumContextType {
  subscription: SubscriptionInfo | null;
  usage: FreemiumUsage | null;
  limits: FreemiumLimits;
  currentTier: 'free' | 'premium' | 'family';
  isLoading: boolean;
  canAccessFeature: (feature: keyof FreemiumLimits) => boolean;
  canPerformActivity: () => boolean;
  getRemainingActivities: (period: 'day' | 'week' | 'month') => number;
  triggerUpgradePrompt: (reason?: string, blockedFeature?: string) => void;
  recordActivity: () => Promise<void>;
  checkUsageLimit: (activityType?: string) => {
    allowed: boolean;
    reason?: string;
    upgradeReason?: string;
  };
}

export const FreemiumContext = createContext<FreemiumContextType | undefined>(undefined);

// CRITICAL SECURITY FIX: Mapping function to standardize tier names
// Maps database tier names to consistent freemium tier names
const mapDatabaseTierToStandardTier = (dbTier: string | null | undefined): 'free' | 'premium' | 'family' => {
  // Handle null/undefined values silently for unauthenticated flows
  if (dbTier === null || dbTier === undefined) {
    return 'free';
  }

  switch (dbTier) {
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
      console.warn(`Unknown subscription tier: "${dbTier}", defaulting to 'free'`);
      return 'free'; // Default to free tier for safety
  }
};

export const useFreemium = () => {
  const context = useContext(FreemiumContext);
  if (!context) {
    // Conservative fallback defaults to prevent bypass
    console.warn('useFreemium hook used outside FreemiumProvider, providing conservative fallback defaults');
    return {
      subscription: null,
      usage: null,
      limits: FREEMIUM_LIMITS.free,
      currentTier: 'free' as const,
      isLoading: false,
      canAccessFeature: () => false,
      canPerformActivity: () => false, // Conservative: deny activities
      getRemainingActivities: () => 0,
      checkUsageLimit: () => ({ 
        allowed: false, 
        reason: 'Freemium context not available',
        upgradeReason: 'Please reload the page or upgrade to continue'
      }),
      triggerUpgradePrompt: () => {},
      recordActivity: async () => {}
    };
  }
  return context;
};

// Custom hook for freemium management
export const useFreemiumData = () => {
  const [upgradePromptData, setUpgradePromptData] = useState<{
    isOpen: boolean;
    reason?: string;
    blockedFeature?: string;
  }>({ isOpen: false });

  // Fetch subscription info
  const { data: subscription, isLoading: subscriptionLoading } = useQuery({
    queryKey: ['/api/subscription/info'],
    retry: false,
  });

  // Fetch usage data
  const { data: usage, isLoading: usageLoading } = useQuery({
    queryKey: ['/api/freemium/usage'],
    retry: false,
  });

  // Record activity mutation
  const recordActivityMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('POST', '/api/freemium/record-activity');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/freemium/usage'] });
    },
  });

  // SECURITY FIX: Map database tier to standard tier name to prevent authorization bypass
  const dbTier = (subscription as SubscriptionInfo)?.tier;
  const currentTier = mapDatabaseTierToStandardTier(dbTier);
  const limits = FREEMIUM_LIMITS[currentTier];
  const isLoading = subscriptionLoading || usageLoading;

  const canAccessFeature = (feature: keyof FreemiumLimits): boolean => {
    if (currentTier === 'family') return true;
    return limits[feature] as boolean;
  };

  const canPerformActivity = (): boolean => {
    if (!usage) return false; // Conservative: deny if usage data is not loaded
    if (currentTier === 'family') return true; // Unlimited for family plan
    
    const usageData = usage as FreemiumUsage;
    const dailyCheck = limits.activitiesPerDay === -1 || usageData.activitiesToday < limits.activitiesPerDay;
    const weeklyCheck = limits.activitiesPerWeek === -1 || usageData.activitiesThisWeek < limits.activitiesPerWeek;
    const monthlyCheck = limits.activitiesPerMonth === -1 || usageData.activitiesThisMonth < limits.activitiesPerMonth;
    
    return dailyCheck && weeklyCheck && monthlyCheck;
  };

  const getRemainingActivities = (period: 'day' | 'week' | 'month'): number => {
    if (!usage) return 0;
    if (currentTier === 'family') return -1; // Unlimited
    
    const usageData = usage as FreemiumUsage;
    switch (period) {
      case 'day':
        return Math.max(0, limits.activitiesPerDay - usageData.activitiesToday);
      case 'week':
        return Math.max(0, limits.activitiesPerWeek - usageData.activitiesThisWeek);
      case 'month':
        return Math.max(0, limits.activitiesPerMonth - usageData.activitiesThisMonth);
      default:
        return 0;
    }
  };

  const checkUsageLimit = (activityType?: string) => {
    if (!usage) return { allowed: true };
    if (currentTier === 'family') return { allowed: true };

    const usageData = usage as FreemiumUsage;
    
    // Check daily limit first
    if (limits.activitiesPerDay !== -1 && usageData.activitiesToday >= limits.activitiesPerDay) {
      return {
        allowed: false,
        reason: 'Daily activity limit reached',
        upgradeReason: `You've completed ${usageData.activitiesToday} activities today. Upgrade to continue learning!`
      };
    }

    // Check weekly limit
    if (limits.activitiesPerWeek !== -1 && usageData.activitiesThisWeek >= limits.activitiesPerWeek) {
      return {
        allowed: false,
        reason: 'Weekly activity limit reached',
        upgradeReason: `You've completed ${usageData.activitiesThisWeek} activities this week. Upgrade for unlimited learning!`
      };
    }

    // Check monthly limit
    if (limits.activitiesPerMonth !== -1 && usageData.activitiesThisMonth >= limits.activitiesPerMonth) {
      return {
        allowed: false,
        reason: 'Monthly activity limit reached',
        upgradeReason: `You've completed ${usageData.activitiesThisMonth} activities this month. Time to upgrade!`
      };
    }

    return { allowed: true };
  };

  const triggerUpgradePrompt = (reason?: string, blockedFeature?: string) => {
    setUpgradePromptData({
      isOpen: true,
      reason,
      blockedFeature,
    });
  };

  const recordActivity = async () => {
    await recordActivityMutation.mutateAsync();
  };

  return {
    subscription,
    usage,
    limits,
    isLoading,
    currentTier,
    canAccessFeature,
    canPerformActivity,
    getRemainingActivities,
    checkUsageLimit,
    triggerUpgradePrompt,
    recordActivity,
    upgradePromptData,
    setUpgradePromptData,
  };
};