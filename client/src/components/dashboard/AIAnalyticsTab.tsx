import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  MessageSquare,
  Zap,
  DollarSign,
  Clock,
  PieChart,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  TrendingUp
} from 'lucide-react';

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

interface AIAnalyticsTabProps {
  aiUsageData?: AIUsageData;
  subscriptionInfo?: SubscriptionInfo;
  isLoading: boolean;
}

const AIAnalyticsTab = React.memo<AIAnalyticsTabProps>(({ aiUsageData, subscriptionInfo, isLoading }) => {
  const formatCost = React.useCallback((cents: number) => `$${(cents / 100).toFixed(2)}`, []);
  const formatTokens = React.useCallback((tokens: number) => tokens.toLocaleString(), []);

  const metrics = React.useMemo(() => {
    if (!aiUsageData) return null;

    return {
      totalConversations: aiUsageData.thisMonth.totalConversations,
      totalTokens: aiUsageData.thisMonth.totalTokens,
      totalCost: aiUsageData.thisMonth.totalCostCents,
      dailyAverage: Math.round(aiUsageData.thisMonth.totalConversations / new Date().getDate()),
      preferredModel: aiUsageData.thisMonth.deepseekUsage.conversations > aiUsageData.thisMonth.openaiUsage.conversations ? 'DeepSeek' : 'GPT-4o'
    };
  }, [aiUsageData]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!aiUsageData || !metrics) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">No AI usage data available for analytics</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Usage Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium">Total Conversations</CardTitle>
            <MessageSquare className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalConversations}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium">Tokens Used</CardTitle>
            <Zap className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatTokens(metrics.totalTokens)}</div>
            <p className="text-xs text-muted-foreground">Total this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium">Cost This Month</CardTitle>
            <DollarSign className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCost(metrics.totalCost)}</div>
            <p className="text-xs text-muted-foreground">Current spend</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium">Avg Daily Use</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.dailyAverage}</div>
            <p className="text-xs text-muted-foreground">Conversations per day</p>
          </CardContent>
        </Card>
      </div>

      {/* Model Distribution & Usage Patterns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-blue-600" />
              Model Usage Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium flex items-center gap-2">
                    🔥 DeepSeek
                    <Badge variant="secondary">Cost-effective</Badge>
                  </span>
                  <span className="text-sm text-gray-600">
                    {aiUsageData.thisMonth.deepseekUsage.conversations} conversations
                  </span>
                </div>
                <Progress 
                  value={(aiUsageData.thisMonth.deepseekUsage.conversations / metrics.totalConversations) * 100} 
                  className="h-3 bg-orange-100"
                />
                <div className="text-xs text-gray-500 mt-1">
                  {formatTokens(aiUsageData.thisMonth.deepseekUsage.tokens)} tokens • {formatCost(aiUsageData.thisMonth.deepseekUsage.costCents)}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium flex items-center gap-2">
                    🤖 GPT-4o
                    <Badge variant="secondary">Advanced</Badge>
                  </span>
                  <span className="text-sm text-gray-600">
                    {aiUsageData.thisMonth.openaiUsage.conversations} conversations
                  </span>
                </div>
                <Progress 
                  value={(aiUsageData.thisMonth.openaiUsage.conversations / metrics.totalConversations) * 100} 
                  className="h-3 bg-blue-100"
                />
                <div className="text-xs text-gray-500 mt-1">
                  {formatTokens(aiUsageData.thisMonth.openaiUsage.tokens)} tokens • {formatCost(aiUsageData.thisMonth.openaiUsage.costCents)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-green-600" />
              Usage Patterns
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium mb-2">Peak Usage Time</div>
                <Badge className="bg-green-100 text-green-700">Morning (9-11 AM)</Badge>
              </div>
              
              <div>
                <div className="text-sm font-medium mb-2">Most Used Feature</div>
                <Badge className="bg-blue-100 text-blue-700">AI Tutoring</Badge>
              </div>
              
              <div>
                <div className="text-sm font-medium mb-2">Average Session</div>
                <Badge className="bg-purple-100 text-purple-700">12 minutes</Badge>
              </div>

              <div>
                <div className="text-sm font-medium mb-2">Preferred Model</div>
                <Badge className="bg-orange-100 text-orange-700">{metrics.preferredModel}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage Insights & Recommendations */}
      <Card className="border-yellow-200 bg-yellow-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-800">
            <AlertTriangle className="w-5 h-5" />
            Usage Insights & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {subscriptionInfo?.plan === 'explorer' && metrics.totalConversations > 600 && (
              <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
                <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <div className="font-medium text-gray-900">Consider Upgrading</div>
                  <div className="text-sm text-gray-600">
                    Your child is actively using AI features. Global Citizen plan offers unlimited usage and voice interactions.
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <div className="font-medium text-gray-900">Optimal Usage Pattern</div>
                <div className="text-sm text-gray-600">
                  Your child is using AI effectively for learning with consistent daily engagement.
                </div>
              </div>
            </div>

            {aiUsageData.thisMonth.deepseekUsage.costCents > aiUsageData.thisMonth.openaiUsage.costCents * 5 && (
              <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
                <DollarSign className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <div className="font-medium text-gray-900">Cost Optimization</div>
                  <div className="text-sm text-gray-600">
                    Great job! Using DeepSeek for most interactions is saving approximately {formatCost(aiUsageData.thisMonth.openaiUsage.costCents * 5 - aiUsageData.thisMonth.deepseekUsage.costCents)} this month.
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
});

AIAnalyticsTab.displayName = 'AIAnalyticsTab';

export default AIAnalyticsTab;