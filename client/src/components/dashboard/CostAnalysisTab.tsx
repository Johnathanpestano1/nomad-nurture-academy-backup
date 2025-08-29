import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { DollarSign, TrendingDown, CheckCircle, Bot, Clock } from 'lucide-react';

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

interface CostAnalysisTabProps {
  aiUsageData?: AIUsageData;
  isLoading: boolean;
}

const CostAnalysisTab = React.memo<CostAnalysisTabProps>(({ aiUsageData, isLoading }) => {
  const formatCost = React.useCallback((cents: number) => `$${(cents / 100).toFixed(2)}`, []);
  const formatTokens = React.useCallback((tokens: number) => tokens.toLocaleString(), []);

  const costMetrics = React.useMemo(() => {
    if (!aiUsageData) return null;

    const projectedMonthlyCost = Math.round((aiUsageData.thisMonth.totalCostCents / new Date().getDate()) * 30);
    const avgCostPerConversation = aiUsageData.thisMonth.totalConversations > 0 
      ? Math.round(aiUsageData.thisMonth.totalCostCents / aiUsageData.thisMonth.totalConversations)
      : 0;
    const avgCostPer1KTokens = aiUsageData.thisMonth.totalTokens > 0 
      ? Math.round((aiUsageData.thisMonth.totalCostCents / aiUsageData.thisMonth.totalTokens) * 1000)
      : 0;

    return {
      currentMonth: aiUsageData.thisMonth.totalCostCents,
      projectedTotal: projectedMonthlyCost,
      perConversation: avgCostPerConversation,
      per1KTokens: avgCostPer1KTokens
    };
  }, [aiUsageData]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="animate-pulse space-y-4">
              <div className="h-6 bg-gray-200 rounded w-1/3"></div>
              <div className="grid grid-cols-2 gap-6">
                <div className="h-24 bg-gray-200 rounded"></div>
                <div className="h-24 bg-gray-200 rounded"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!aiUsageData || !costMetrics) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">No cost data available for analysis</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cost Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            Cost Breakdown by Model
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-orange-50 rounded-lg">
                <h3 className="font-semibold text-orange-800 mb-3 flex items-center gap-2">
                  🔥 DeepSeek Usage
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Conversations:</span>
                    <span className="font-medium">{aiUsageData.thisMonth.deepseekUsage.conversations}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Tokens:</span>
                    <span className="font-medium">{formatTokens(aiUsageData.thisMonth.deepseekUsage.tokens)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Cost:</span>
                    <span className="font-medium text-green-600">{formatCost(aiUsageData.thisMonth.deepseekUsage.costCents)}</span>
                  </div>
                  <div className="text-xs text-orange-600 mt-2">
                    ~$0.0002 per 1K tokens
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                  🤖 GPT-4o Usage
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Conversations:</span>
                    <span className="font-medium">{aiUsageData.thisMonth.openaiUsage.conversations}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Tokens:</span>
                    <span className="font-medium">{formatTokens(aiUsageData.thisMonth.openaiUsage.tokens)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Cost:</span>
                    <span className="font-medium text-green-600">{formatCost(aiUsageData.thisMonth.openaiUsage.costCents)}</span>
                  </div>
                  <div className="text-xs text-blue-600 mt-2">
                    ~$0.005 per 1K tokens
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-3">Monthly Summary</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-green-600">
                    {formatCost(costMetrics.currentMonth)}
                  </div>
                  <div className="text-xs text-gray-500">Current Month</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-blue-600">
                    {formatCost(costMetrics.projectedTotal)}
                  </div>
                  <div className="text-xs text-gray-500">Projected Total</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-purple-600">
                    {formatCost(costMetrics.perConversation)}
                  </div>
                  <div className="text-xs text-gray-500">Per Conversation</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-orange-600">
                    {formatCost(costMetrics.per1KTokens)}
                  </div>
                  <div className="text-xs text-gray-500">Per 1K Tokens</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cost Optimization Tips */}
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <TrendingDown className="w-5 h-5" />
            Cost Optimization Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <div className="font-medium text-gray-900">Use DeepSeek for General Learning</div>
                <div className="text-sm text-gray-600">
                  DeepSeek is 25x more cost-effective and perfect for most educational interactions.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <Bot className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <div className="font-medium text-gray-900">Reserve GPT-4o for Complex Tasks</div>
                <div className="text-sm text-gray-600">
                  Use GPT-4o for advanced reasoning, creative writing, or complex problem solving.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <Clock className="w-5 h-5 text-purple-600 mt-0.5" />
              <div>
                <div className="font-medium text-gray-900">Encourage Focused Sessions</div>
                <div className="text-sm text-gray-600">
                  Shorter, focused learning sessions are more effective and cost-efficient.
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
});

CostAnalysisTab.displayName = 'CostAnalysisTab';

export default CostAnalysisTab;