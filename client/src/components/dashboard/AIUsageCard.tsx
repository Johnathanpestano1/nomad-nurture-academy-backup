import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Bot } from 'lucide-react';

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

interface AIUsageCardProps {
  aiUsageData?: AIUsageData;
  subscriptionInfo?: SubscriptionInfo;
  isLoading: boolean;
}

const AIUsageCard = React.memo<AIUsageCardProps>(({ aiUsageData, subscriptionInfo, isLoading }) => {
  const formatTokens = React.useCallback((tokens: number) => tokens.toLocaleString(), []);
  
  const dailyAverage = React.useMemo(() => {
    if (!aiUsageData?.thisMonth.totalConversations) return 0;
    return Math.round(aiUsageData.thisMonth.totalConversations / new Date().getDate());
  }, [aiUsageData?.thisMonth.totalConversations]);

  if (isLoading) {
    return (
      <Card className="h-full min-h-[280px]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-purple-600" />
            AI Usage This Month
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!aiUsageData) {
    return (
      <Card className="h-full min-h-[280px]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-purple-600" />
            AI Usage This Month
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 text-gray-500">
            No AI usage data available
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full min-h-[280px]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-purple-600" />
          AI Usage This Month
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Usage Limits */}
          {subscriptionInfo?.features.dailyRequestLimit && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Daily Conversations</span>
                <span className="text-sm text-gray-600">
                  {dailyAverage}/{subscriptionInfo.features.dailyRequestLimit}
                </span>
              </div>
              <Progress 
                value={(dailyAverage / subscriptionInfo.features.dailyRequestLimit) * 100} 
                className="h-3"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {aiUsageData.thisMonth.totalConversations}
              </div>
              <div className="text-xs text-gray-500">Conversations</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">
                {formatTokens(aiUsageData.thisMonth.totalTokens)}
              </div>
              <div className="text-xs text-gray-500">Tokens Used</div>
            </div>
          </div>

        </div>
      </CardContent>
    </Card>
  );
});

AIUsageCard.displayName = 'AIUsageCard';

export default AIUsageCard;