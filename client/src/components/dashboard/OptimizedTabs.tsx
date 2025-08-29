import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import LearningProgressCard from './LearningProgressCard';
import AIUsageCard from './AIUsageCard';
import RecentInteractionsList from './RecentInteractionsList';
const AIAnalyticsTab = React.lazy(() => import('./AIAnalyticsTab'));
const LearningProgressTab = React.lazy(() => import('./LearningProgressTab'));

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
    deepseekUsage: { conversations: number; tokens: number; };
    openaiUsage: { conversations: number; tokens: number; };
    dailyUsage: Array<{
      date: string;
      conversations: number;
      tokens: number;
      deepseekTokens: number;
      openaiTokens: number;
    }>;
  };
  limits: {
    dailyTokenLimit: number | null;
    dailyRequestLimit: number | null;
  };
  recentInteractions: Array<{
    id: string;
    type: string;
    subject: string;
    duration: number;
    timestamp: string;
    model: string;
    tokens: number;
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

interface OptimizedTabsProps {
  currentChild: Child;
  aiUsageData?: AIUsageData;
  learningProgress?: LearningProgress;
  subscriptionInfo?: SubscriptionInfo;
  aiUsageLoading: boolean;
  learningLoading: boolean;
}

const OptimizedTabs = React.memo<OptimizedTabsProps>(({
  currentChild,
  aiUsageData,
  learningProgress,
  subscriptionInfo,
  aiUsageLoading,
  learningLoading
}) => {
  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:grid-cols-none">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="ai-analytics">AI Analytics</TabsTrigger>
        <TabsTrigger value="learning">Learning Progress</TabsTrigger>
      </TabsList>

      {/* Overview Tab */}
      <TabsContent value="overview" className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          <LearningProgressCard 
            learningProgress={learningProgress}
            isLoading={learningLoading}
          />
          <AIUsageCard 
            aiUsageData={aiUsageData}
            subscriptionInfo={subscriptionInfo}
            isLoading={aiUsageLoading}
          />
        </div>

        {aiUsageData?.recentInteractions && aiUsageData.recentInteractions.length > 0 && (
          <RecentInteractionsList interactions={aiUsageData.recentInteractions} />
        )}
      </TabsContent>

      {/* AI Analytics Tab */}
      <TabsContent value="ai-analytics" className="space-y-6">
        <React.Suspense fallback={<div className="animate-pulse h-32 bg-gray-200 rounded"></div>}>
          <AIAnalyticsTab 
            aiUsageData={aiUsageData}
            subscriptionInfo={subscriptionInfo}
            isLoading={aiUsageLoading}
          />
        </React.Suspense>
      </TabsContent>

      {/* Learning Progress Tab */}
      <TabsContent value="learning" className="space-y-6">
        <React.Suspense fallback={<div className="animate-pulse h-32 bg-gray-200 rounded"></div>}>
          <LearningProgressTab 
            learningProgress={learningProgress}
            isLoading={learningLoading}
          />
        </React.Suspense>
      </TabsContent>

    </Tabs>
  );
});

OptimizedTabs.displayName = 'OptimizedTabs';

export default OptimizedTabs;