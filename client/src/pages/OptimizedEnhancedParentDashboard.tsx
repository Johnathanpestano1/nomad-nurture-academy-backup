import React, { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Download, Settings, Brain, Crown, Lock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { apiRequest } from '@/lib/queryClient';
import { useFreemium } from '@/hooks/useFreemium';
import { UpgradePromptModal } from '@/components/freemium/UpgradePromptModal';
import { Badge } from '@/components/ui/badge';

// Optimized Components (Lazy loaded)
const SubscriptionStatus = React.lazy(() => import('@/components/dashboard/SubscriptionStatus'));
const ChildSelector = React.lazy(() => import('@/components/dashboard/ChildSelector'));
const OptimizedTabs = React.lazy(() => import('@/components/dashboard/OptimizedTabs'));

interface Child {
  id: string;
  name: string;
  age: number;
  ageGroup: string;
  enrolledAt: string;
  avatar?: string;
}

interface AIUsageData {
  childId: string;
  thisMonth: {
    totalConversations: number;
    totalTokens: number;
    totalCostCents: number;
    deepseekUsage: { conversations: number; tokens: number; costCents: number; };
    openaiUsage: { conversations: number; tokens: number; costCents: number; };
    dailyUsage: Array<{
      date: string;
      conversations: number;
      tokens: number;
      costCents: number;
      deepseekTokens: number;
      openaiTokens: number;
    }>;
  };
  limits: {
    dailyTokenLimit: number | null;
    dailyRequestLimit: number | null;
    monthlyBudgetCents: number | null;
  };
  recentInteractions: Array<{
    id: string;
    type: string;
    subject: string;
    duration: number;
    timestamp: string;
    model: string;
    tokens: number;
    costCents: number;
  }>;
}

interface LearningProgress {
  childId: string;
  overallProgress: number;
  lessonsCompleted: number;
  totalLessons: number;
  timeSpentMinutes: number;
  averageScore: number;
  subjectProgress: Array<{
    subject: string;
    progress: number;
    lessonsCompleted: number;
    totalLessons: number;
  }>;
}

interface SubscriptionInfo {
  plan: 'explorer' | 'global-citizen';
  status: string;
  billingPeriod?: string;
  childrenCount?: number;
  features: {
    dailyTokenLimit: number | null;
    dailyRequestLimit: number | null;
    modelAccess: string[];
    voiceEnabled: boolean;
  };
}

// Memoized query options
const createChildrenQueryOptions = (isAuthenticated: boolean) => ({
  queryKey: ['/api/children'] as const,
  enabled: isAuthenticated,
  staleTime: 5 * 60 * 1000, // 5 minutes
});

const createSubscriptionQueryOptions = (isAuthenticated: boolean) => ({
  queryKey: ['/api/subscription/info'] as const,
  enabled: isAuthenticated,
  staleTime: 10 * 60 * 1000, // 10 minutes
});

const createAIUsageQueryOptions = (isAuthenticated: boolean, selectedChild: string, timeRange: string) => ({
  queryKey: ['/api/ai-usage/analytics', selectedChild, timeRange] as const,
  enabled: isAuthenticated && !!selectedChild,
  staleTime: 2 * 60 * 1000, // 2 minutes
});

const createLearningProgressQueryOptions = (isAuthenticated: boolean, selectedChild: string) => ({
  queryKey: ['/api/learning/progress', selectedChild] as const,
  enabled: isAuthenticated && !!selectedChild,
  staleTime: 5 * 60 * 1000, // 5 minutes
});

export default function OptimizedEnhancedParentDashboard() {
  const { user, isAuthenticated } = useAuth();
  const { 
    canAccessFeature, 
    triggerUpgradePrompt, 
    limits, 
    subscription,
    currentTier 
  } = useFreemium();
  const [selectedChild, setSelectedChild] = useState<string>('');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [upgradePrompt, setUpgradePrompt] = useState({ isOpen: false, reason: '', feature: '' });

  // Optimized query options using useMemo
  const childrenQueryOptions = useMemo(() => createChildrenQueryOptions(isAuthenticated), [isAuthenticated]);
  const subscriptionQueryOptions = useMemo(() => createSubscriptionQueryOptions(isAuthenticated), [isAuthenticated]);
  const aiUsageQueryOptions = useMemo(() => createAIUsageQueryOptions(isAuthenticated, selectedChild, timeRange), [isAuthenticated, selectedChild, timeRange]);
  const learningProgressQueryOptions = useMemo(() => createLearningProgressQueryOptions(isAuthenticated, selectedChild), [isAuthenticated, selectedChild]);

  // Parallel data fetching with React Query
  const { data: children = [], isLoading: childrenLoading } = useQuery<Child[]>(childrenQueryOptions);
  const { data: subscriptionInfo, isLoading: subscriptionLoading } = useQuery<SubscriptionInfo>(subscriptionQueryOptions);
  const { data: aiUsageData, isLoading: aiUsageLoading } = useQuery<AIUsageData>(aiUsageQueryOptions);
  const { data: learningProgress, isLoading: learningLoading } = useQuery<LearningProgress>(learningProgressQueryOptions);

  // Optimized event handlers with useCallback
  const handleChildSelect = useCallback((childId: string) => {
    setSelectedChild(childId);
  }, []);

  const handleTimeRangeChange = useCallback((range: '7d' | '30d' | '90d') => {
    setTimeRange(range);
  }, []);

  const exportUsageReport = useCallback(async () => {
    if (!selectedChild) return;
    
    // Check if user can export reports (premium feature)
    if (!canAccessFeature('advancedAnalytics')) {
      setUpgradePrompt({
        isOpen: true,
        reason: 'Export detailed usage reports',
        feature: 'Advanced Analytics'
      });
      return;
    }
    
    try {
      const response = await apiRequest('GET', `/api/ai-usage/export?childId=${selectedChild}&timeRange=${timeRange}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-usage-report-${selectedChild}-${timeRange}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Export failed:', error);
    }
  }, [selectedChild, timeRange, canAccessFeature]);

  // Set default child when data loads (optimized)
  const defaultChild = useMemo(() => children.length > 0 ? children[0].id : '', [children]);
  
  React.useEffect(() => {
    if (defaultChild && !selectedChild) {
      setSelectedChild(defaultChild);
    }
  }, [defaultChild, selectedChild]);

  // Memoized current child
  const currentChild = useMemo(() => 
    children.find((child: Child) => child.id === selectedChild), 
    [children, selectedChild]
  );

  // Loading check optimization
  const isInitialLoading = useMemo(() => 
    childrenLoading || subscriptionLoading, 
    [childrenLoading, subscriptionLoading]
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="text-center">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Parent Access Required</h2>
              <p className="text-gray-600 mb-4">
                Please log in to access your family's learning dashboard.
              </p>
              <Button onClick={() => window.location.href = '/api/auth/demo-login'}>
                Sign In
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isInitialLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6" data-testid="enhanced-parent-dashboard">
      {/* Optimized Header */}
      <div className="max-w-7xl mx-auto mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Enhanced Parent Dashboard
              </h1>
              {currentTier === 'free' && (
                <Badge variant="outline" className="flex items-center gap-1" data-testid="badge-free-tier">
                  <Crown className="w-3 h-3" />
                  Free Tier
                </Badge>
              )}
              {currentTier !== 'free' && (
                <Badge variant="default" className="flex items-center gap-1" data-testid="badge-premium-tier">
                  <Crown className="w-3 h-3 text-yellow-300" />
                  {currentTier === 'premium' ? 'Premium' : 'Family'}
                </Badge>
              )}
            </div>
            <p className="text-gray-600">
              Monitor learning progress and AI usage analytics for your family
              {currentTier === 'free' && (
                <span className="block text-sm text-blue-600 mt-1">
                  📈 Upgrade for advanced analytics and unlimited access
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full sm:w-auto">
            {/* Time Range Selector */}
            <Select value={timeRange} onValueChange={handleTimeRangeChange}>
              <SelectTrigger className="w-full sm:w-32" data-testid="select-time-range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>

            {/* AI Usage Analytics */}
            <Button 
              variant="outline"
              className="flex items-center gap-2 w-full sm:w-auto"
              onClick={() => {
                if (!canAccessFeature('advancedAnalytics')) {
                  setUpgradePrompt({
                    isOpen: true,
                    reason: 'Access detailed AI usage analytics and insights',
                    feature: 'Advanced Analytics'
                  });
                } else {
                  window.location.href = '/ai-usage';
                }
              }}
              data-testid="button-ai-usage"
            >
              <Brain className="w-4 h-4" />
              {!canAccessFeature('advancedAnalytics') && <Lock className="w-3 h-3" />}
              <span className="hidden sm:inline">AI Usage Analytics</span>
              <span className="sm:hidden">AI Analytics</span>
              {!canAccessFeature('advancedAnalytics') && (
                <Badge variant="secondary" className="ml-1 text-xs">Pro</Badge>
              )}
            </Button>

            {/* Export Report */}
            <Button 
              variant="outline" 
              className="flex items-center gap-2 w-full sm:w-auto"
              onClick={exportUsageReport}
              disabled={!selectedChild}
              data-testid="button-export-report"
            >
              <Download className="w-4 h-4" />
              {!canAccessFeature('advancedAnalytics') && <Lock className="w-3 h-3" />}
              <span className="hidden sm:inline">Export Report</span>
              <span className="sm:hidden">Export</span>
              {!canAccessFeature('advancedAnalytics') && (
                <Badge variant="secondary" className="ml-1 text-xs">Pro</Badge>
              )}
            </Button>

            {/* Settings */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-full sm:w-auto"
              data-testid="button-settings"
            >
              <Settings className="w-4 h-4" />
              <span className="sr-only">Settings</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Lazy-loaded Components with Suspense */}
        <React.Suspense fallback={<div className="h-16 bg-gray-200 animate-pulse rounded"></div>}>
          {subscriptionInfo && <SubscriptionStatus subscriptionInfo={subscriptionInfo} />}
        </React.Suspense>

        <React.Suspense fallback={<div className="h-20 bg-gray-200 animate-pulse rounded"></div>}>
          <ChildSelector 
            children={children}
            selectedChild={selectedChild}
            onChildSelect={handleChildSelect}
          />
        </React.Suspense>

        {currentChild && (
          <React.Suspense fallback={<div className="h-96 bg-gray-200 animate-pulse rounded"></div>}>
            <OptimizedTabs
              currentChild={currentChild}
              aiUsageData={aiUsageData}
              learningProgress={learningProgress}
              subscriptionInfo={subscriptionInfo}
              aiUsageLoading={aiUsageLoading}
              learningLoading={learningLoading}
            />
          </React.Suspense>
        )}
        
        {/* Upgrade Prompt Modal */}
        <UpgradePromptModal
          isOpen={upgradePrompt.isOpen}
          onClose={() => setUpgradePrompt({ isOpen: false, reason: '', feature: '' })}
          reason={upgradePrompt.reason}
          blockedFeature={upgradePrompt.feature}
          currentTier={currentTier}
        />
      </div>
    </div>
  );
}