import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Crown, Brain, Download, BarChart3,
  Zap, Lock, CheckCircle, XCircle,
  AlertTriangle, TrendingUp, Users,
  Calendar, Clock, Shield, Star
} from 'lucide-react';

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

interface EnhancedSubscriptionStatusProps {
  showUpgradePrompt?: boolean;
  onUpgradeClick?: () => void;
}

export default function EnhancedSubscriptionStatus({ 
  showUpgradePrompt = true,
  onUpgradeClick 
}: EnhancedSubscriptionStatusProps) {
  const { user } = useAuth();
  const [upgradeLoading, setUpgradeLoading] = useState(false);

  // Fetch subscription information
  const { 
    data: subscription, 
    isLoading, 
    error,
    refetch
  } = useQuery<SubscriptionData>({
    queryKey: ['/api/subscription/info'],
    enabled: !!user,
    refetchInterval: 60000, // Refetch every minute to keep limits updated
  });

  const handleUpgrade = async () => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }

    setUpgradeLoading(true);
    try {
      // Redirect to pricing page with current plan context
      window.location.href = `/pricing?current=${subscription?.plan.id}&upgrade=true`;
    } catch (error) {
      console.error('Upgrade error:', error);
    } finally {
      setUpgradeLoading(false);
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'explorer': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'global-citizen': return 'bg-green-50 text-green-700 border-green-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-50 text-green-700 border-green-200';
      case 'trialing': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'past_due': return 'bg-red-50 text-red-700 border-red-200';
      case 'canceled': return 'bg-gray-50 text-gray-700 border-gray-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const formatResetDate = (dateString: string) => {
    const date = new Date(dateString);
    const days = Math.ceil((date.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Resets today';
    if (days === 1) return 'Resets tomorrow';
    return `Resets in ${days} days`;
  };

  if (isLoading) {
    return (
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <div className="space-y-3">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
            <Skeleton className="h-2 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !subscription) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-red-700">
            <XCircle className="w-5 h-5" />
            <span>Unable to load subscription information</span>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refetch()}
            className="mt-2"
            data-testid="button-retry-subscription"
          >
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Calculate usage percentage for AI conversations
  const aiUsagePercentage = subscription.usage.aiConversations.limit
    ? (subscription.usage.aiConversations.used / subscription.usage.aiConversations.limit) * 100
    : 0;

  const isNearLimit = aiUsagePercentage >= 80;
  const isAtLimit = subscription.usage.aiConversations.limit && 
    subscription.usage.aiConversations.used >= subscription.usage.aiConversations.limit;

  return (
    <Card className={`border-2 transition-all ${subscription.plan.tier === 'explorer' ? 'border-blue-200 bg-blue-50' : 'border-green-200 bg-green-50'} ${isAtLimit ? 'shadow-lg' : 'shadow-sm'}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {subscription.plan.tier === 'explorer' ? (
              <Star className="w-6 h-6 text-blue-500" />
            ) : (
              <Crown className="w-6 h-6 text-green-500" />
            )}
            
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                {subscription.plan.name} Plan
                <Badge className={getTierColor(subscription.plan.tier)}>
                  {subscription.plan.tier === 'explorer' ? 'Free' : '$37.50/month'}
                </Badge>
              </CardTitle>
              
              <div className="flex items-center gap-2 mt-1">
                <Badge className={getStatusColor(subscription.status)}>
                  {subscription.status}
                </Badge>
                
                <span className="text-sm text-gray-600">
                  {subscription.usage.children.active} of {subscription.usage.children.limit} children
                </span>
              </div>
            </div>
          </div>

          {subscription.plan.tier === 'explorer' && showUpgradePrompt && (
            <Button 
              onClick={handleUpgrade}
              disabled={upgradeLoading}
              className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-semibold px-6"
              data-testid="button-upgrade-primary"
            >
              <Crown className="w-4 h-4 mr-2" />
              {upgradeLoading ? 'Loading...' : 'Upgrade Now'}
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Trial Banner */}
        {subscription.status === 'trialing' && subscription.trialEndsAt && (
          <div className="p-4 bg-blue-100 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span className="font-semibold text-blue-900">Free Trial Active</span>
            </div>
            <p className="text-sm text-blue-700 mb-3">
              Trial ends {new Date(subscription.trialEndsAt).toLocaleDateString()}
            </p>
            <Button 
              onClick={handleUpgrade}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              data-testid="button-subscribe-trial"
            >
              {upgradeLoading ? 'Loading...' : 'Subscribe Now'}
            </Button>
          </div>
        )}

        {/* AI Usage Tracking */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-500" />
              <span className="font-medium">AI Learning Sessions</span>
            </div>
            <div className="text-right">
              <div className="font-semibold">
                {subscription.usage.aiConversations.used}
                {subscription.usage.aiConversations.limit ? `/${subscription.usage.aiConversations.limit}` : ' (unlimited)'}
                <span className="text-sm text-gray-500 ml-1">this week</span>
              </div>
              {subscription.usage.aiConversations.limit && (
                <div className="text-xs text-gray-500">
                  {formatResetDate(subscription.usage.aiConversations.resetDate)}
                </div>
              )}
            </div>
          </div>

          {subscription.usage.aiConversations.limit && (
            <>
              <Progress 
                value={aiUsagePercentage} 
                className={`h-3 ${isNearLimit ? 'bg-red-200' : 'bg-gray-200'}`}
                data-testid="progress-ai-usage"
              />
              
              {isAtLimit && (
                <div className="flex items-center gap-2 p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-orange-900">
                      Weekly AI limit reached! 
                    </p>
                    <p className="text-xs text-orange-700 mt-1">
                      Upgrade to Global Citizen for unlimited AI tutoring sessions.
                    </p>
                  </div>
                  <Button 
                    size="sm" 
                    onClick={handleUpgrade}
                    className="bg-orange-500 hover:bg-orange-600 text-white"
                    data-testid="button-upgrade-limit-reached"
                  >
                    Upgrade
                  </Button>
                </div>
              )}
              
              {isNearLimit && !isAtLimit && (
                <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <TrendingUp className="w-5 h-5 text-yellow-500" />
                  <div className="flex-1 text-sm text-yellow-800">
                    You're at {Math.round(aiUsagePercentage)}% of your weekly AI limit. 
                    <span className="font-medium ml-1">Consider upgrading</span> to avoid learning interruptions.
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Feature List */}
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-900 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Your Plan Features
          </h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(subscription.features).map(([feature, enabled]) => {
              const featureNames = {
                aiTutorConversations: 'AI Tutoring',
                unlimitedAI: 'Unlimited AI',
                offlineContent: 'Offline Learning',
                advancedAnalytics: 'Advanced Analytics',
                prioritySupport: 'Priority Support',
                voiceInteractions: 'Voice Learning',
                customCurriculum: 'Custom Curriculum'
              };

              const iconMap = {
                aiTutorConversations: Brain,
                unlimitedAI: Zap,
                offlineContent: Download,
                advancedAnalytics: BarChart3,
                prioritySupport: Shield,
                voiceInteractions: Brain,
                customCurriculum: Star
              };

              const IconComponent = iconMap[feature as keyof typeof iconMap] || CheckCircle;

              return (
                <div 
                  key={feature}
                  className={`flex items-center gap-2 p-2 rounded-md ${
                    enabled 
                      ? 'bg-green-50 border border-green-200' 
                      : 'bg-gray-50 border border-gray-200'
                  }`}
                >
                  {enabled ? (
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  )}
                  <span className={`text-sm ${enabled ? 'text-green-700' : 'text-gray-500'}`}>
                    {featureNames[feature as keyof typeof featureNames]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upgrade CTA for Explorer users */}
        {subscription.plan.tier === 'explorer' && showUpgradePrompt && (
          <div className="p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border-2 border-dashed border-blue-300">
            <div className="flex items-center gap-3 mb-3">
              <Crown className="w-6 h-6 text-blue-600" />
              <div>
                <h4 className="font-semibold text-blue-900">
                  Unlock Your Child's Full Potential
                </h4>
                <p className="text-sm text-blue-700">
                  Join 2,000+ worldschooling families with unlimited AI learning
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-2xl font-bold text-green-600">
                  $37.50<span className="text-sm font-normal text-gray-600">/month</span>
                </div>
                <div className="text-xs text-gray-600">
                  ✨ 7-day free trial • Cancel anytime
                </div>
              </div>
              
              <Button 
                onClick={handleUpgrade}
                className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-semibold px-6"
                data-testid="button-upgrade-cta"
              >
                Start Free Trial
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}