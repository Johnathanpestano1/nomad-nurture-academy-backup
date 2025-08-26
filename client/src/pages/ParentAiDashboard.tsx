import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Brain, 
  DollarSign, 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  Crown,
  Loader2,
  Bot,
  Mic,
  FileText,
  CheckCircle2,
  BarChart3
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AnalyticsData {
  overview: {
    totalTokens: number;
    totalCost: number;
    totalRequests: number;
    avgResponseTime: number;
  };
  byChild: Record<string, {
    name: string;
    totalTokens: number;
    totalCost: number;
    totalRequests: number;
    interactionTypes: Record<string, { count: number; tokens: number; cost: number }>;
  }>;
  byModel: Record<string, { tokens: number; cost: number; requests: number }>;
  byInteractionType: Record<string, { tokens: number; cost: number; requests: number }>;
  tierStatus: {
    currentTier: string;
    limits: any;
    usage: any;
    utilizationPercent: Record<string, number>;
    needsUpgrade: boolean;
  };
}

export default function ParentAiDashboard() {
  const { toast } = useToast();
  const [timeRange, setTimeRange] = useState("month");
  const [selectedChild, setSelectedChild] = useState<string>("all");

  // Analytics data query
  const { data: analytics, isLoading, error } = useQuery({
    queryKey: ["/api/ai/analytics", timeRange],
    retry: 1,
    refetchInterval: 60000, // Refresh every minute
  });

  const getInteractionTypeIcon = (type: string) => {
    switch (type) {
      case 'text_tutoring':
        return <FileText className="h-4 w-4" />;
      case 'voice_interactions':
        return <Mic className="h-4 w-4" />;
      case 'assessments':
        return <CheckCircle2 className="h-4 w-4" />;
      default:
        return <Bot className="h-4 w-4" />;
    }
  };

  const getInteractionTypeLabel = (type: string) => {
    switch (type) {
      case 'text_tutoring':
        return 'Text Tutoring';
      case 'voice_interactions':
        return 'Voice Chat';
      case 'assessments':
        return 'Assessments';
      case 'feedback':
        return 'AI Feedback';
      default:
        return type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  const getTierBadgeColor = (tier: string) => {
    switch (tier) {
      case 'freemium':
        return 'secondary';
      case 'basic':
        return 'default';
      case 'premium':
        return 'default';
      default:
        return 'secondary';
    }
  };

  const getUtilizationColor = (percent: number) => {
    if (percent >= 90) return 'text-red-600';
    if (percent >= 75) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="container mx-auto p-6">
        <Alert className="max-w-md mx-auto">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Unable to load AI analytics. Please check your connection and try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="h-8 w-8 text-purple-600" />
          <h1 className="text-3xl font-bold">AI Analytics Dashboard</h1>
        </div>
        
        <div className="flex gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32" data-testid="select-time-range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tier Status Alert */}
      {analytics.tierStatus.needsUpgrade && (
        <Alert className="border-yellow-200 bg-yellow-50">
          <Crown className="h-4 w-4 text-yellow-600" />
          <AlertDescription>
            <strong>Approaching Usage Limits</strong> - You're using {Math.round(analytics.tierStatus.utilizationPercent.monthlyTokens)}% of your monthly tokens. 
            <Button variant="link" className="p-0 ml-2 h-auto" data-testid="button-upgrade">
              Upgrade for unlimited access →
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="children" data-testid="tab-children">By Child</TabsTrigger>
          <TabsTrigger value="models" data-testid="tab-models">AI Models</TabsTrigger>
          <TabsTrigger value="tier" data-testid="tab-tier">Tier & Limits</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Tokens</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-tokens">
                  {analytics.overview.totalTokens.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  AI processing units used
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-cost">
                  ${analytics.overview.totalCost.toFixed(4)}
                </div>
                <p className="text-xs text-muted-foreground">
                  AI usage costs
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">AI Interactions</CardTitle>
                <Bot className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-requests">
                  {analytics.overview.totalRequests.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  Total AI requests
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Response</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-avg-response">
                  {analytics.overview.avgResponseTime || 1200}ms
                </div>
                <p className="text-xs text-muted-foreground">
                  Response time
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Interaction Types Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>AI Interaction Types</CardTitle>
              <CardDescription>Usage breakdown by interaction type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {Object.entries(analytics.byInteractionType).map(([type, data]) => (
                  <div key={type} className="flex items-center space-x-2 p-3 border rounded-lg">
                    {getInteractionTypeIcon(type)}
                    <div className="flex-1">
                      <div className="font-medium">{getInteractionTypeLabel(type)}</div>
                      <div className="text-sm text-muted-foreground">
                        {data.requests} requests • {data.tokens.toLocaleString()} tokens
                      </div>
                      <div className="text-xs text-muted-foreground">
                        ${data.cost.toFixed(4)} cost
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Children Tab */}
        <TabsContent value="children" className="space-y-6">
          <div className="grid gap-6">
            {Object.entries(analytics.byChild).map(([childId, childData]) => (
              <Card key={childId}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    {childData.name}
                  </CardTitle>
                  <CardDescription>
                    AI usage analytics for this child
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3 mb-6">
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold text-blue-600" data-testid={`child-tokens-${childId}`}>
                        {childData.totalTokens.toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">Tokens Used</div>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold text-green-600" data-testid={`child-cost-${childId}`}>
                        ${childData.totalCost.toFixed(4)}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Cost</div>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold text-purple-600" data-testid={`child-requests-${childId}`}>
                        {childData.totalRequests}
                      </div>
                      <div className="text-sm text-muted-foreground">AI Interactions</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-medium">Interaction Types</h4>
                    {Object.entries(childData.interactionTypes).map(([type, typeData]) => (
                      <div key={type} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          {getInteractionTypeIcon(type)}
                          <span className="font-medium">{getInteractionTypeLabel(type)}</span>
                        </div>
                        <div className="text-right text-sm">
                          <div>{typeData.count} uses</div>
                          <div className="text-muted-foreground">{typeData.tokens.toLocaleString()} tokens</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Models Tab */}
        <TabsContent value="models" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI Model Usage
              </CardTitle>
              <CardDescription>
                Performance and usage breakdown by AI model
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {Object.entries(analytics.byModel).map(([model, data]) => (
                  <div key={model} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${
                        model.includes('deepseek') ? 'bg-blue-500' : 'bg-green-500'
                      }`} />
                      <div>
                        <div className="font-medium">{model}</div>
                        <div className="text-sm text-muted-foreground">
                          {model.includes('deepseek') ? 'Primary - Text & Assessments' : 'Fallback - Voice & General'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium" data-testid={`model-requests-${model}`}>
                        {data.requests} requests
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {data.tokens.toLocaleString()} tokens • ${data.cost.toFixed(4)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tier & Limits Tab */}
        <TabsContent value="tier" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5" />
                Current Tier: <Badge variant={getTierBadgeColor(analytics.tierStatus.currentTier)}>
                  {analytics.tierStatus.currentTier}
                </Badge>
              </CardTitle>
              <CardDescription>
                Usage limits and recommendations for your current plan
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Daily Tokens</span>
                    <span className={getUtilizationColor(analytics.tierStatus.utilizationPercent.dailyTokens)}>
                      {Math.round(analytics.tierStatus.utilizationPercent.dailyTokens)}%
                    </span>
                  </div>
                  <Progress 
                    value={analytics.tierStatus.utilizationPercent.dailyTokens} 
                    className="h-2"
                    data-testid="progress-daily-tokens"
                  />
                  <div className="text-xs text-muted-foreground">
                    {analytics.tierStatus.usage.dailyTokens.toLocaleString()} / {analytics.tierStatus.limits.dailyTokens.toLocaleString()}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Monthly Tokens</span>
                    <span className={getUtilizationColor(analytics.tierStatus.utilizationPercent.monthlyTokens)}>
                      {Math.round(analytics.tierStatus.utilizationPercent.monthlyTokens)}%
                    </span>
                  </div>
                  <Progress 
                    value={analytics.tierStatus.utilizationPercent.monthlyTokens} 
                    className="h-2"
                    data-testid="progress-monthly-tokens"
                  />
                  <div className="text-xs text-muted-foreground">
                    {analytics.tierStatus.usage.monthlyTokens.toLocaleString()} / {analytics.tierStatus.limits.monthlyTokens.toLocaleString()}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Daily Requests</span>
                    <span className={getUtilizationColor(analytics.tierStatus.utilizationPercent.dailyRequests)}>
                      {Math.round(analytics.tierStatus.utilizationPercent.dailyRequests)}%
                    </span>
                  </div>
                  <Progress 
                    value={analytics.tierStatus.utilizationPercent.dailyRequests} 
                    className="h-2"
                    data-testid="progress-daily-requests"
                  />
                  <div className="text-xs text-muted-foreground">
                    {analytics.tierStatus.usage.dailyRequests} / {analytics.tierStatus.limits.dailyRequests}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Monthly Requests</span>
                    <span className={getUtilizationColor(analytics.tierStatus.utilizationPercent.monthlyRequests)}>
                      {Math.round(analytics.tierStatus.utilizationPercent.monthlyRequests)}%
                    </span>
                  </div>
                  <Progress 
                    value={analytics.tierStatus.utilizationPercent.monthlyRequests} 
                    className="h-2"
                    data-testid="progress-monthly-requests"
                  />
                  <div className="text-xs text-muted-foreground">
                    {analytics.tierStatus.usage.monthlyRequests} / {analytics.tierStatus.limits.monthlyRequests}
                  </div>
                </div>
              </div>

              {/* Available Features */}
              <div>
                <h4 className="font-medium mb-3">Available Features</h4>
                <div className="flex flex-wrap gap-2">
                  {analytics.tierStatus.limits.features.map((feature: string) => (
                    <Badge key={feature} variant="outline" className="text-xs">
                      {getInteractionTypeLabel(feature)}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Upgrade Recommendation */}
              {analytics.tierStatus.needsUpgrade && (
                <Alert className="border-blue-200 bg-blue-50">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <AlertDescription>
                    <strong>Upgrade Recommended</strong> - Based on your usage patterns, upgrading would provide better value and unlimited access to advanced features.
                    <div className="mt-2">
                      <Button variant="outline" size="sm" data-testid="button-view-plans">
                        View Plans
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}