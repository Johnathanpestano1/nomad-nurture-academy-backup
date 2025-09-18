import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface SubscriptionPlan {
  id: string;
  name: string;
  tier: 'explorer' | 'global-citizen';
  childrenCount: number;
  monthlyPrice: number;
}

interface UsageData {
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
}

interface SubscriptionFeatures {
  aiTutorConversations: boolean;
  unlimitedAI: boolean;
  offlineContent: boolean;
  advancedAnalytics: boolean;
  prioritySupport: boolean;
  voiceInteractions: boolean;
  customCurriculum: boolean;
}

interface SubscriptionData {
  plan: SubscriptionPlan;
  status: 'active' | 'trialing' | 'past_due' | 'canceled';
  currentPeriodEnd: string;
  trialEndsAt: string | null;
  usage: UsageData;
  features: SubscriptionFeatures;
}

interface FreemiumContextType {
  subscription: SubscriptionData | null;
  loading: boolean;
  error: Error | null;
  isGlobalCitizen: boolean;
  isExplorer: boolean;
  canUseFeature: (feature: keyof SubscriptionFeatures) => boolean;
  hasReachedAILimit: boolean;
  aiUsagePercentage: number;
  showUpgradePrompt: (reason?: string) => void;
  refreshSubscription: () => Promise<void>;
  trackFeatureUsage: (feature: string, childId?: string) => Promise<void>;
}

const FreemiumContext = createContext<FreemiumContextType | undefined>(undefined);

export const useFreemium = () => {
  const context = useContext(FreemiumContext);
  if (context === undefined) {
    throw new Error('useFreemium must be used within a FreemiumProvider');
  }
  return context;
};

interface FreemiumProviderProps {
  children: ReactNode;
}

export const FreemiumProvider: React.FC<FreemiumProviderProps> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [upgradePromptCount, setUpgradePromptCount] = useState(0);

  // Fetch subscription data with JSON verification and fallbacks
  const { 
    data: subscription, 
    isLoading: loading, 
    error,
    refetch
  } = useQuery<SubscriptionData>({
    queryKey: ['/api/subscription/info'],
    enabled: isAuthenticated && !!user,
    refetchInterval: 60000, // Refetch every minute for real-time usage updates
    staleTime: 30000, // Consider data stale after 30 seconds
    queryFn: async () => {
      try {
        const response = await fetch('/api/subscription/info', {
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          }
        });

        // Verify response status and content type
        if (!response.ok) {
          throw new Error(`Subscription API error: ${response.status}`);
        }

        const contentType = response.headers.get('content-type');
        if (!contentType?.includes('application/json')) {
          console.warn('Subscription API returned non-JSON response, using fallback');
          throw new Error('Invalid response format from subscription API');
        }

        const data = await response.json();
        
        // Verify the response has the expected structure
        if (!data || typeof data !== 'object') {
          throw new Error('Invalid subscription data structure');
        }

        // Ensure required fields exist with fallbacks
        const verified: SubscriptionData = {
          plan: {
            id: data.plan?.id || 'explorer',
            name: data.plan?.name || 'Explorer',
            tier: data.plan?.tier || 'explorer',
            childrenCount: data.plan?.childrenCount || 1,
            monthlyPrice: data.plan?.monthlyPrice || 0
          },
          status: data.status || 'active',
          currentPeriodEnd: data.currentPeriodEnd || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          trialEndsAt: data.trialEndsAt || null,
          usage: {
            aiConversations: {
              used: data.usage?.aiConversations?.used || 0,
              limit: data.usage?.aiConversations?.limit ?? 3,
              resetDate: data.usage?.aiConversations?.resetDate || new Date().toISOString()
            },
            offlineDownloads: {
              used: data.usage?.offlineDownloads?.used || 0,
              limit: data.usage?.offlineDownloads?.limit || 0
            },
            children: {
              active: data.usage?.children?.active || 0,
              limit: data.usage?.children?.limit || 1
            }
          },
          features: {
            aiTutorConversations: data.features?.aiTutorConversations ?? true,
            unlimitedAI: data.features?.unlimitedAI ?? false,
            offlineContent: data.features?.offlineContent ?? false,
            advancedAnalytics: data.features?.advancedAnalytics ?? false,
            prioritySupport: data.features?.prioritySupport ?? false,
            voiceInteractions: data.features?.voiceInteractions ?? true,
            customCurriculum: data.features?.customCurriculum ?? false
          }
        };

        return verified;
      } catch (error) {
        console.error('Subscription fetch error:', error);
        
        // Return safe fallback data for Explorer tier
        const fallbackData: SubscriptionData = {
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
              resetDate: new Date().toISOString()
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
        
        return fallbackData;
      }
    }
  });

  // Computed values
  const isGlobalCitizen = subscription?.plan?.tier === 'global-citizen';
  const isExplorer = subscription?.plan?.tier === 'explorer';

  // Check if user has reached AI conversation limit
  const hasReachedAILimit = subscription?.usage?.aiConversations?.limit 
    ? subscription.usage.aiConversations.used >= subscription.usage.aiConversations.limit
    : false;

  // Calculate AI usage percentage
  const aiUsagePercentage = subscription?.usage?.aiConversations?.limit
    ? (subscription.usage.aiConversations.used / subscription.usage.aiConversations.limit) * 100
    : 0;

  // Feature access control
  const canUseFeature = (feature: keyof SubscriptionFeatures): boolean => {
    if (!subscription) return false;
    return subscription.features[feature] || false;
  };

  // Show upgrade prompts with intelligent rate limiting
  const showUpgradePrompt = (reason?: string) => {
    // Rate limit upgrade prompts to avoid spam
    if (upgradePromptCount >= 3) {
      console.log('Upgrade prompt rate limited');
      return;
    }

    setUpgradePromptCount(prev => prev + 1);

    const messages = {
      'ai-limit': 'You\'ve reached your weekly AI tutoring limit! Upgrade to Global Citizen for unlimited learning sessions.',
      'premium-feature': 'This feature is available with Global Citizen subscription. Unlock unlimited learning for just $37.50/month.',
      'child-limit': 'Explorer plans support 1 child. Upgrade to Global Citizen to add up to 6 children.',
      'analytics': 'Advanced analytics and progress tracking are available with Global Citizen subscription.',
      'offline': 'Offline learning content is available for Global Citizen subscribers.',
      'default': 'Upgrade to Global Citizen to unlock all premium features for just $37.50/month!'
    };

    const message = messages[reason as keyof typeof messages] || messages.default;

    toast({
      title: "Unlock Your Child's Full Potential",
      description: message,
      duration: 8000,
      action: {
        altText: "Upgrade Now",
        onClick: () => {
          window.location.href = `/pricing?upgrade=true&reason=${reason || 'feature'}`;
        }
      }
    });

    // Track upgrade prompt event
    if (window.gtag) {
      window.gtag('event', 'upgrade_prompt_shown', {
        event_category: 'subscription',
        event_label: reason || 'generic',
        value: upgradePromptCount
      });
    }
  };

  // Refresh subscription data
  const refreshSubscription = async () => {
    try {
      await refetch();
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/info'] });
    } catch (error) {
      console.error('Failed to refresh subscription:', error);
      toast({
        title: "Error",
        description: "Failed to refresh subscription information. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Track feature usage for analytics and enforcement
  const trackFeatureUsage = async (feature: string, childId?: string) => {
    try {
      if (!isAuthenticated || !user) return;

      // Log feature usage for analytics
      await fetch('/api/analytics/feature-usage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          childId,
          feature,
          plan: subscription?.plan?.tier || 'explorer',
          timestamp: new Date().toISOString()
        })
      });

      // For AI conversations, refresh usage data
      if (feature === 'ai-conversation') {
        // Delay refresh to allow backend to update
        setTimeout(() => {
          queryClient.invalidateQueries({ queryKey: ['/api/subscription/info'] });
        }, 1000);
      }
    } catch (error) {
      console.error('Failed to track feature usage:', error);
    }
  };

  // Monitor usage patterns and show proactive upgrade prompts
  useEffect(() => {
    if (!subscription || !isExplorer) return;

    const { aiConversations } = subscription.usage;
    
    // Show prompt when user is approaching limit (80% usage)
    if (aiConversations.limit && aiUsagePercentage >= 80 && aiUsagePercentage < 100) {
      const daysUntilReset = Math.ceil((new Date(aiConversations.resetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilReset <= 2 && upgradePromptCount === 0) {
        showUpgradePrompt('ai-limit-approaching');
      }
    }

    // Show prompt when limit is reached
    if (hasReachedAILimit && upgradePromptCount === 0) {
      showUpgradePrompt('ai-limit');
    }
  }, [subscription, aiUsagePercentage, hasReachedAILimit, upgradePromptCount, isExplorer]);

  // Reset upgrade prompt count daily
  useEffect(() => {
    const resetPrompts = () => {
      setUpgradePromptCount(0);
    };

    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const timeUntilMidnight = tomorrow.getTime() - now.getTime();
    const timer = setTimeout(resetPrompts, timeUntilMidnight);

    return () => clearTimeout(timer);
  }, []);

  // Enhanced error handling for subscription data
  useEffect(() => {
    if (error) {
      console.error('Subscription data error:', error);
      
      // Show user-friendly error message for critical failures
      if (error.message?.includes('network') || error.message?.includes('fetch')) {
        toast({
          title: "Connection Issue",
          description: "Unable to load subscription information. Please check your internet connection.",
          variant: "destructive"
        });
      }
    }
  }, [error, toast]);

  const contextValue: FreemiumContextType = {
    subscription,
    loading,
    error,
    isGlobalCitizen,
    isExplorer,
    canUseFeature,
    hasReachedAILimit,
    aiUsagePercentage,
    showUpgradePrompt,
    refreshSubscription,
    trackFeatureUsage
  };

  return (
    <FreemiumContext.Provider value={contextValue}>
      {children}
    </FreemiumContext.Provider>
  );
};

export default FreemiumProvider;