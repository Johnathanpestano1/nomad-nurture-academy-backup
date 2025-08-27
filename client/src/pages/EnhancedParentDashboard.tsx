import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { 
  User, 
  BookOpen, 
  TrendingUp, 
  Calendar, 
  Star, 
  Globe,
  Download,
  Settings,
  Award,
  BarChart3,
  Brain,
  Target,
  Users,
  Bot,
  DollarSign,
  Clock,
  MessageSquare,
  Zap,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  ExternalLink,
  PieChart
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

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

function EnhancedParentDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [selectedChild, setSelectedChild] = useState<string>('');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  // Fetch children data
  const { data: children = [], isLoading: childrenLoading } = useQuery<Child[]>({
    queryKey: ['/api/children'],
    enabled: isAuthenticated
  });

  // Fetch subscription info
  const { data: subscriptionInfo, isLoading: subscriptionLoading } = useQuery<SubscriptionInfo>({
    queryKey: ['/api/subscription/info'],
    enabled: isAuthenticated
  });

  // Fetch AI usage data for selected child
  const { data: aiUsageData, isLoading: aiUsageLoading } = useQuery<AIUsageData>({
    queryKey: ['/api/ai-usage/analytics', selectedChild, timeRange],
    enabled: isAuthenticated && !!selectedChild
  });

  // Fetch learning progress for selected child
  const { data: learningProgress, isLoading: learningLoading } = useQuery<LearningProgress>({
    queryKey: ['/api/learning/progress', selectedChild],
    enabled: isAuthenticated && !!selectedChild
  });

  // Set default child when data loads
  React.useEffect(() => {
    if (children.length > 0 && !selectedChild) {
      setSelectedChild(children[0].id);
    }
  }, [children, selectedChild]);

  const exportUsageReport = async () => {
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
  };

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

  if (childrenLoading || subscriptionLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const currentChild = children.find((child: Child) => child.id === selectedChild);
  const formatCost = (cents: number) => `$${(cents / 100).toFixed(2)}`;
  const formatTokens = (tokens: number) => tokens.toLocaleString();

  const projectedMonthlyCost = aiUsageData?.thisMonth.totalCostCents 
    ? Math.round((aiUsageData.thisMonth.totalCostCents / new Date().getDate()) * 30)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 p-6" data-testid="enhanced-parent-dashboard">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Enhanced Parent Dashboard
            </h1>
            <p className="text-gray-600">
              Monitor learning progress and AI usage analytics for your family
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Time Range Selector */}
            <Select value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
              <SelectTrigger className="w-32" data-testid="select-time-range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>

            {/* Export Report */}
            <Button 
              variant="outline" 
              className="flex items-center gap-2"
              onClick={exportUsageReport}
              disabled={!selectedChild}
              data-testid="button-export-report"
            >
              <Download className="w-4 h-4" />
              Export Report
            </Button>

            {/* Settings */}
            <Button variant="ghost" size="icon" data-testid="button-settings">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
        {/* Subscription Status */}
        {subscriptionInfo && (
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-blue-900 mb-1">
                    {subscriptionInfo.plan === 'explorer' ? 'Explorer Plan' : 'Global Citizen Plan'}
                  </h3>
                  <p className="text-blue-700 text-sm">
                    {subscriptionInfo.plan === 'explorer' 
                      ? `${subscriptionInfo.features.dailyRequestLimit || 0} daily AI requests • Text-only`
                      : 'Unlimited AI usage • Voice + Text'
                    }
                  </p>
                </div>
                {subscriptionInfo.plan === 'explorer' && (
                  <Button size="sm" onClick={() => window.location.href = '/pricing'}>
                    <Zap className="w-4 h-4 mr-1" />
                    Upgrade
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Child Selection */}
        {children.length > 0 && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
                <span className="font-medium text-gray-700 text-sm sm:text-base">Viewing data for:</span>
                <div className="flex gap-1 sm:gap-2 flex-wrap">
                  {children.map((child: Child) => (
                    <Button
                      key={child.id}
                      variant={selectedChild === child.id ? 'default' : 'outline'}
                      onClick={() => setSelectedChild(child.id)}
                      className="flex items-center gap-2"
                      data-testid={`button-child-${child.name.toLowerCase()}`}
                    >
                      {child.avatar && (
                        <img
                          src={child.avatar}
                          alt={child.name}
                          className="w-6 h-6 rounded-full"
                        />
                      )}
                      {child.name} ({child.age})
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {currentChild && (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:grid-cols-none">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="ai-analytics">AI Analytics</TabsTrigger>
              <TabsTrigger value="learning">Learning Progress</TabsTrigger>
              <TabsTrigger value="costs">Cost Analysis</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Child Overview Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Learning Progress Card */}
                <Card className="h-fit">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-blue-600" />
                      Learning Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {learningLoading ? (
                      <div className="animate-pulse space-y-3">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-8 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ) : learningProgress ? (
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium">Overall Progress</span>
                            <span className="text-sm text-gray-600">{learningProgress.overallProgress}%</span>
                          </div>
                          <Progress value={learningProgress.overallProgress} className="h-3" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-center">
                          <div>
                            <div className="text-2xl font-bold text-green-600">
                              {learningProgress.lessonsCompleted}
                            </div>
                            <div className="text-xs text-gray-500">Lessons Completed</div>
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-blue-600">
                              {Math.round(learningProgress.timeSpentMinutes / 60)}h
                            </div>
                            <div className="text-xs text-gray-500">Time Spent</div>
                          </div>
                        </div>

                        <div>
                          <div className="text-sm font-medium mb-2">Average Score</div>
                          <div className="flex items-center gap-2">
                            <Progress value={learningProgress.averageScore} className="flex-1 h-2" />
                            <span className="text-sm font-medium">{learningProgress.averageScore}%</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-gray-500">
                        No learning data available
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* AI Usage Summary Card */}
                <Card className="h-fit">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bot className="w-5 h-5 text-purple-600" />
                      AI Usage This Month
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {aiUsageLoading ? (
                      <div className="animate-pulse space-y-3">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-8 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ) : aiUsageData ? (
                      <div className="space-y-4">
                        {/* Usage Limits */}
                        {subscriptionInfo?.features.dailyRequestLimit && (
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium">Daily Conversations</span>
                              <span className="text-sm text-gray-600">
                                {Math.round(aiUsageData.thisMonth.totalConversations / new Date().getDate())}/{subscriptionInfo.features.dailyRequestLimit}
                              </span>
                            </div>
                            <Progress 
                              value={(Math.round(aiUsageData.thisMonth.totalConversations / new Date().getDate()) / subscriptionInfo.features.dailyRequestLimit) * 100} 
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

                        <div>
                          <div className="text-sm font-medium mb-2">Cost This Month</div>
                          <div className="flex items-center justify-between">
                            <span className="text-lg font-bold text-green-600">
                              {formatCost(aiUsageData.thisMonth.totalCostCents)}
                            </span>
                            <span className="text-xs text-gray-500">
                              Projected: {formatCost(projectedMonthlyCost)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-gray-500">
                        No AI usage data available
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Recent AI Interactions */}
              {aiUsageData?.recentInteractions && aiUsageData.recentInteractions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-blue-600" />
                      Recent AI Interactions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {aiUsageData.recentInteractions.slice(0, 5).map((interaction) => (
                        <div key={interaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="capitalize">
                              {interaction.type}
                            </Badge>
                            <div>
                              <div className="text-sm font-medium">{interaction.subject}</div>
                              <div className="text-xs text-gray-500">
                                {new Date(interaction.timestamp).toLocaleDateString()} • {interaction.duration}min
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-medium">
                              {interaction.model === 'deepseek' ? '🔥 DeepSeek' : '🤖 GPT-4o'}
                            </div>
                            <div className="text-xs text-gray-500">
                              {formatTokens(interaction.tokens)} tokens • {formatCost(interaction.costCents)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* AI Analytics Tab */}
            <TabsContent value="ai-analytics" className="space-y-6">
              {aiUsageData && (
                <>
                  {/* Usage Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                        <CardTitle className="text-sm font-medium">Total Conversations</CardTitle>
                        <MessageSquare className="w-4 h-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{aiUsageData.thisMonth.totalConversations}</div>
                        <p className="text-xs text-muted-foreground">
                          This month
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                        <CardTitle className="text-sm font-medium">Tokens Used</CardTitle>
                        <Zap className="w-4 h-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{formatTokens(aiUsageData.thisMonth.totalTokens)}</div>
                        <p className="text-xs text-muted-foreground">
                          Total this month
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                        <CardTitle className="text-sm font-medium">Cost This Month</CardTitle>
                        <DollarSign className="w-4 h-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{formatCost(aiUsageData.thisMonth.totalCostCents)}</div>
                        <p className="text-xs text-muted-foreground">
                          Projected: {formatCost(projectedMonthlyCost)}
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                        <CardTitle className="text-sm font-medium">Avg Daily Use</CardTitle>
                        <Clock className="w-4 h-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {Math.round(aiUsageData.thisMonth.totalConversations / new Date().getDate())}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Conversations per day
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Model Distribution */}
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
                              value={(aiUsageData.thisMonth.deepseekUsage.conversations / aiUsageData.thisMonth.totalConversations) * 100} 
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
                              value={(aiUsageData.thisMonth.openaiUsage.conversations / aiUsageData.thisMonth.totalConversations) * 100} 
                              className="h-3 bg-blue-100"
                            />
                            <div className="text-xs text-gray-500 mt-1">
                              {formatTokens(aiUsageData.thisMonth.openaiUsage.tokens)} tokens • {formatCost(aiUsageData.thisMonth.openaiUsage.costCents)}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Usage Patterns */}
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
                            <Badge className="bg-orange-100 text-orange-700">
                              {aiUsageData.thisMonth.deepseekUsage.conversations > aiUsageData.thisMonth.openaiUsage.conversations ? 'DeepSeek' : 'GPT-4o'}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Tier Limits & Recommendations */}
                  <Card className="border-yellow-200 bg-yellow-50">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-yellow-800">
                        <AlertTriangle className="w-5 h-5" />
                        Usage Insights & Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {subscriptionInfo?.plan === 'explorer' && aiUsageData.thisMonth.totalConversations > 600 && (
                          <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
                            <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                            <div>
                              <div className="font-medium text-gray-900">Consider Upgrading</div>
                              <div className="text-sm text-gray-600">
                                Your child is actively using AI features. Global Citizen plan offers unlimited usage and voice interactions.
                              </div>
                              <Button size="sm" className="mt-2" onClick={() => window.location.href = '/pricing'}>
                                View Plans
                              </Button>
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
                </>
              )}
            </TabsContent>

            {/* Learning Progress Tab */}
            <TabsContent value="learning" className="space-y-6">
              {learningProgress && (
                <>
                  {/* Subject Progress */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5 text-blue-600" />
                        Subject Progress
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {learningProgress.subjectProgress.map((subject, index) => (
                          <div key={index}>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium">{subject.subject}</span>
                              <span className="text-sm text-gray-600">
                                {subject.lessonsCompleted}/{subject.totalLessons} lessons • {subject.progress}%
                              </span>
                            </div>
                            <Progress value={subject.progress} className="h-3" />
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Learning Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                        <CardTitle className="text-sm font-medium">Total Time</CardTitle>
                        <Clock className="w-4 h-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{Math.round(learningProgress.timeSpentMinutes / 60)}h {learningProgress.timeSpentMinutes % 60}m</div>
                        <p className="text-xs text-muted-foreground">
                          Learning time
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                        <CardTitle className="text-sm font-medium">Lessons Completed</CardTitle>
                        <BookOpen className="w-4 h-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{learningProgress.lessonsCompleted}</div>
                        <p className="text-xs text-muted-foreground">
                          Out of {learningProgress.totalLessons} total
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                        <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                        <Star className="w-4 h-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{learningProgress.averageScore}%</div>
                        <p className="text-xs text-muted-foreground">
                          Excellent progress!
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}
            </TabsContent>

            {/* Cost Analysis Tab */}
            <TabsContent value="costs" className="space-y-6">
              {aiUsageData && (
                <>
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
                                {formatCost(aiUsageData.thisMonth.totalCostCents)}
                              </div>
                              <div className="text-xs text-gray-500">Current Month</div>
                            </div>
                            <div>
                              <div className="text-lg font-bold text-blue-600">
                                {formatCost(projectedMonthlyCost)}
                              </div>
                              <div className="text-xs text-gray-500">Projected Total</div>
                            </div>
                            <div>
                              <div className="text-lg font-bold text-purple-600">
                                {formatCost(Math.round(aiUsageData.thisMonth.totalCostCents / Math.max(1, aiUsageData.thisMonth.totalConversations)))}
                              </div>
                              <div className="text-xs text-gray-500">Per Conversation</div>
                            </div>
                            <div>
                              <div className="text-lg font-bold text-orange-600">
                                {aiUsageData.thisMonth.totalTokens > 0 ? formatCost(Math.round((aiUsageData.thisMonth.totalCostCents / aiUsageData.thisMonth.totalTokens) * 1000)) : '$0.00'}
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
                </>
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}

export default EnhancedParentDashboard;