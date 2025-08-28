import { useState, useEffect, useMemo, useCallback, memo, lazy, Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  Brain,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  MessageSquare,
  Zap,
  Clock,
  Download,
  AlertCircle,
  ChevronRight,
  Calendar,
  Target,
  Sparkles,
  GraduationCap,
  Users,
  BookOpen,
  Award,
  Lightbulb,
  PiggyBank,
  BarChart3,
  School
} from 'lucide-react';

// Lazy load heavy chart components
const BarChart = lazy(() => import('recharts').then(module => ({ default: module.BarChart })));
const Bar = lazy(() => import('recharts').then(module => ({ default: module.Bar })));
const LineChart = lazy(() => import('recharts').then(module => ({ default: module.LineChart })));
const Line = lazy(() => import('recharts').then(module => ({ default: module.Line })));
const PieChart = lazy(() => import('recharts').then(module => ({ default: module.PieChart })));
const Pie = lazy(() => import('recharts').then(module => ({ default: module.Pie })));
const Cell = lazy(() => import('recharts').then(module => ({ default: module.Cell })));
const XAxis = lazy(() => import('recharts').then(module => ({ default: module.XAxis })));
const YAxis = lazy(() => import('recharts').then(module => ({ default: module.YAxis })));
const CartesianGrid = lazy(() => import('recharts').then(module => ({ default: module.CartesianGrid })));
const Tooltip = lazy(() => import('recharts').then(module => ({ default: module.Tooltip })));
const Legend = lazy(() => import('recharts').then(module => ({ default: module.Legend })));
const ResponsiveContainer = lazy(() => import('recharts').then(module => ({ default: module.ResponsiveContainer })));
const Area = lazy(() => import('recharts').then(module => ({ default: module.Area })));
const AreaChart = lazy(() => import('recharts').then(module => ({ default: module.AreaChart })));
const RadarChart = lazy(() => import('recharts').then(module => ({ default: module.RadarChart })));
const PolarGrid = lazy(() => import('recharts').then(module => ({ default: module.PolarGrid })));
const PolarAngleAxis = lazy(() => import('recharts').then(module => ({ default: module.PolarAngleAxis })));
const PolarRadiusAxis = lazy(() => import('recharts').then(module => ({ default: module.PolarRadiusAxis })));
const Radar = lazy(() => import('recharts').then(module => ({ default: module.Radar })));

// Color palette for charts
const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

// Chart loading component
const ChartLoader = () => (
  <div className="flex items-center justify-center h-[300px]">
    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
  </div>
);

interface ComprehensiveAnalytics {
  overview: {
    totalChildren: number;
    activeLearners: number;
    totalLearningHours: number;
    averageEngagement: number;
    monthlySpend: number;
    projectedSpend: number;
  };
  aiUsage: {
    totalCost: number;
    totalTokens: number;
    totalConversations: number;
    costTrend: 'increasing' | 'stable' | 'decreasing';
    byModel: {
      deepseek: { tokens: number; cost: number; conversations: number; effectiveness: number };
      openai: { tokens: number; cost: number; conversations: number; effectiveness: number };
    };
    byChild: Array<{
      childId: string;
      childName: string;
      age: number;
      totalTokens: number;
      totalCost: number;
      conversationCount: number;
      averageTokensPerConversation: number;
      preferredModel: string | null;
      learningProgress: number;
      averageScore: number;
      engagementLevel: string;
    }>;
    topicAnalysis: Array<{
      topic: string;
      conversations: number;
      avgEffectiveness: number;
    }>;
    dailyTrends: Array<{
      date: string;
      tokens: number;
      cost: number;
      conversations: number;
    }>;
    effectiveness: {
      averageComprehension: number;
      improvementRate: number;
      engagementScore: number;
    };
  };
  educational: {
    overallProgress: number;
    subjectMastery: Array<{
      subject: string;
      mastery: number;
      averageScore: number;
      aiAssisted: number;
      improvement: number;
    }>;
    learningVelocity: Array<{
      month: string;
      velocity: number;
      withAI: number;
      withoutAI: number;
    }>;
    aiImpact: {
      withAI: { averageScore: number; completionRate: number; engagementTime: number };
      withoutAI: { averageScore: number; completionRate: number; engagementTime: number };
      improvement: number;
    };
    comparativeAnalysis: Array<{
      childName: string;
      progress: number;
      lessonsCompleted: number;
      averageScore: number;
    }>;
  };
  costManagement: {
    currentMonthSpend: number;
    projectedMonthlySpend: number;
    budget: number;
    budgetUtilization: number;
    recommendations: Array<{
      type: string;
      priority: string;
      title: string;
      description: string;
      action?: string;
      potentialSavings: number;
    }>;
    optimizationSuggestions: Array<{
      type: string;
      priority: string;
      title: string;
      description: string;
      potentialSavings: number;
      implementation?: string;
    }>;
    savingOpportunities: Array<{
      title: string;
      description: string;
      estimatedSavings: number;
      difficulty: string;
    }>;
    costBreakdown: {
      byInteractionType: Record<string, number>;
      bySubject: Record<string, number>;
      byTimeOfDay: Record<string, number>;
    };
  };
  insights: {
    keyHighlights: string[];
    recommendations: string[];
    warnings: string[];
    achievements: string[];
    actionItems: Array<{
      priority: string;
      task: string;
      deadline: string;
      status: string;
    }>;
  };
}

// Memoized Overview Cards Component
const OverviewCards = memo(({ overview }: { overview: ComprehensiveAnalytics['overview'] }) => {
  const formatCurrency = useCallback((cents: number) => `$${(cents / 100).toFixed(2)}`, []);
  
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <Users className="w-8 h-8 text-blue-500" />
            <span className="text-2xl font-bold">{overview.totalChildren}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">Total Children</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <School className="w-8 h-8 text-green-500" />
            <span className="text-2xl font-bold">{overview.activeLearners}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">Active Learners</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <Clock className="w-8 h-8 text-purple-500" />
            <span className="text-2xl font-bold">{overview.totalLearningHours}h</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">Learning Hours</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <Activity className="w-8 h-8 text-orange-500" />
            <span className="text-2xl font-bold">{overview.averageEngagement}%</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">Engagement</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <DollarSign className="w-8 h-8 text-red-500" />
            <span className="text-2xl font-bold">{formatCurrency(overview.monthlySpend)}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">Monthly Spend</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <TrendingUp className="w-8 h-8 text-emerald-500" />
            <span className="text-2xl font-bold">{formatCurrency(overview.projectedSpend)}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">Projected</p>
        </CardContent>
      </Card>
    </div>
  );
});

OverviewCards.displayName = 'OverviewCards';

// Memoized Child Usage Card Component
const ChildUsageCard = memo(({ child, formatCurrency }: { 
  child: ComprehensiveAnalytics['aiUsage']['byChild'][0];
  formatCurrency: (cents: number) => string;
}) => {
  const formatNumber = useCallback((num: number) => num.toLocaleString(), []);
  
  return (
    <div className="flex items-center justify-between p-3 border rounded-lg">
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium">{child.childName}</span>
          <Badge variant="outline">{child.age}y</Badge>
          <Badge variant={
            child.engagementLevel === 'High' ? 'default' : 
            child.engagementLevel === 'Medium' ? 'secondary' : 'outline'
          }>
            {child.engagementLevel} Engagement
          </Badge>
        </div>
        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
          <span>{formatNumber(child.totalTokens)} tokens</span>
          <span>{formatCurrency(child.totalCost)}</span>
          <span>{child.conversationCount} conversations</span>
          <span>{child.averageScore}% avg score</span>
        </div>
      </div>
      <Progress value={child.learningProgress} className="w-24" />
    </div>
  );
});

ChildUsageCard.displayName = 'ChildUsageCard';

export default function ComprehensiveAnalytics() {
  const { toast } = useToast();
  const [selectedChild, setSelectedChild] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<string>('30d');
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv');

  // Fetch comprehensive analytics
  const { data: analytics, isLoading, isError } = useQuery<ComprehensiveAnalytics>({
    queryKey: ['/api/parent-analytics/comprehensive', { childId: selectedChild === 'all' ? undefined : selectedChild, timeRange }],
  });

  // Fetch children for selector
  const { data: children = [] } = useQuery<any[]>({
    queryKey: ['/api/children'],
  });

  // Memoized formatters
  const formatCurrency = useCallback((cents: number) => `$${(cents / 100).toFixed(2)}`, []);
  const formatNumber = useCallback((num: number) => num.toLocaleString(), []);

  // Memoized export function
  const exportAnalytics = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        format: exportFormat,
        timeRange,
        ...(selectedChild !== 'all' && { childId: selectedChild })
      });
      
      const response = await apiRequest('GET', `/api/parent-analytics/export?${params}`);
      
      if (exportFormat === 'csv') {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-${timeRange}-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const json = await response.json();
        const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-${timeRange}-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
      
      toast({
        title: "Export Successful",
        description: `Analytics exported as ${exportFormat.toUpperCase()}`,
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: "Export Failed",
        description: "Failed to export analytics data",
        variant: "destructive",
      });
    }
  }, [exportFormat, timeRange, selectedChild, toast]);

  // Memoized chart data transformations
  const modelDistributionData = useMemo(() => {
    if (!analytics) return [];
    return [
      { name: 'DeepSeek', value: analytics.aiUsage.byModel.deepseek.tokens },
      { name: 'OpenAI', value: analytics.aiUsage.byModel.openai.tokens }
    ];
  }, [analytics?.aiUsage.byModel]);

  const dailyTrendsData = useMemo(() => {
    if (!analytics) return [];
    return analytics.aiUsage.dailyTrends;
  }, [analytics?.aiUsage.dailyTrends]);

  const topicAnalysisData = useMemo(() => {
    if (!analytics) return [];
    return analytics.aiUsage.topicAnalysis;
  }, [analytics?.aiUsage.topicAnalysis]);

  const subjectMasteryData = useMemo(() => {
    if (!analytics) return [];
    return analytics.educational.subjectMastery;
  }, [analytics?.educational.subjectMastery]);

  const learningVelocityData = useMemo(() => {
    if (!analytics) return [];
    return analytics.educational.learningVelocity;
  }, [analytics?.educational.learningVelocity]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (isError || !analytics) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>Failed to load analytics data. Please try again later.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Comprehensive Analytics Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            AI cost transparency and educational insights for your family
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={selectedChild} onValueChange={setSelectedChild}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select child" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Children</SelectItem>
              {children.map((child: any) => (
                <SelectItem key={child.id} value={child.id}>
                  {child.name} ({child.age}y)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          
          <Button onClick={exportAnalytics} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Overview Cards - Memoized Component */}
      <OverviewCards overview={analytics.overview} />

      {/* Main Analytics Tabs */}
      <Tabs defaultValue="ai-usage" className="space-y-4">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="ai-usage">AI Usage Analytics</TabsTrigger>
          <TabsTrigger value="educational">Educational Progress</TabsTrigger>
          <TabsTrigger value="cost">Cost Management</TabsTrigger>
          <TabsTrigger value="insights">Insights & Actions</TabsTrigger>
        </TabsList>

        {/* AI Usage Analytics Tab */}
        <TabsContent value="ai-usage" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Daily Trends Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Daily AI Usage Trends</CardTitle>
                <CardDescription>Tokens, costs, and conversations over time</CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense fallback={<ChartLoader />}>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dailyTrendsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Line yAxisId="left" type="monotone" dataKey="tokens" stroke="#8b5cf6" name="Tokens" />
                      <Line yAxisId="right" type="monotone" dataKey="conversations" stroke="#10b981" name="Conversations" />
                    </LineChart>
                  </ResponsiveContainer>
                </Suspense>
              </CardContent>
            </Card>

            {/* Model Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Model Usage Distribution</CardTitle>
                <CardDescription>DeepSeek vs OpenAI usage</CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense fallback={<ChartLoader />}>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={modelDistributionData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        <Cell fill="#8b5cf6" />
                        <Cell fill="#3b82f6" />
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Suspense>
              </CardContent>
            </Card>
          </div>

          {/* Topic Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Topic Analysis</CardTitle>
              <CardDescription>AI usage by learning topic and effectiveness</CardDescription>
            </CardHeader>
            <CardContent>
              <Suspense fallback={<ChartLoader />}>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topicAnalysisData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="topic" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="conversations" fill="#8b5cf6" name="Conversations" />
                    <Bar dataKey="avgEffectiveness" fill="#10b981" name="Effectiveness %" />
                  </BarChart>
                </ResponsiveContainer>
              </Suspense>
            </CardContent>
          </Card>

          {/* Children Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>AI Usage by Child</CardTitle>
              <CardDescription>Compare usage patterns across children</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.aiUsage.byChild.map((child) => (
                  <ChildUsageCard 
                    key={child.childId} 
                    child={child} 
                    formatCurrency={formatCurrency}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Educational Progress Tab */}
        <TabsContent value="educational" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Subject Mastery */}
            <Card>
              <CardHeader>
                <CardTitle>Subject Mastery</CardTitle>
                <CardDescription>Progress and AI assistance by subject</CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense fallback={<ChartLoader />}>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={subjectMasteryData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="subject" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} />
                      <Radar name="Mastery %" dataKey="mastery" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                      <Radar name="Average Score" dataKey="averageScore" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                      <Legend />
                    </RadarChart>
                  </ResponsiveContainer>
                </Suspense>
              </CardContent>
            </Card>

            {/* Learning Velocity */}
            <Card>
              <CardHeader>
                <CardTitle>Learning Velocity</CardTitle>
                <CardDescription>Progress with and without AI assistance</CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense fallback={<ChartLoader />}>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={learningVelocityData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="withAI" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" name="With AI" />
                      <Area type="monotone" dataKey="withoutAI" stackId="2" stroke="#ec4899" fill="#ec4899" name="Without AI" />
                    </AreaChart>
                  </ResponsiveContainer>
                </Suspense>
              </CardContent>
            </Card>
          </div>

          {/* AI Impact Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>AI Impact on Learning Outcomes</CardTitle>
              <CardDescription>Comparative analysis of learning with and without AI</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">
                    +{analytics.educational.aiImpact.improvement}%
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">Overall Improvement</p>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Average Score</span>
                      <span className="text-sm font-medium">
                        {analytics.educational.aiImpact.withAI.averageScore}% vs {analytics.educational.aiImpact.withoutAI.averageScore}%
                      </span>
                    </div>
                    <Progress 
                      value={analytics.educational.aiImpact.withAI.averageScore} 
                      className="h-2"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Completion Rate</span>
                      <span className="text-sm font-medium">
                        {analytics.educational.aiImpact.withAI.completionRate}% vs {analytics.educational.aiImpact.withoutAI.completionRate}%
                      </span>
                    </div>
                    <Progress 
                      value={analytics.educational.aiImpact.withAI.completionRate} 
                      className="h-2"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-purple-500" />
                    <span className="text-sm">
                      {analytics.educational.aiImpact.withAI.engagementTime} min avg session with AI
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-500" />
                    <span className="text-sm">
                      {analytics.educational.aiImpact.withoutAI.engagementTime} min avg session without AI
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cost Management Tab */}
        <TabsContent value="cost" className="space-y-4">
          {/* Budget Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Budget Overview</CardTitle>
              <CardDescription>Current spending vs budget</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span>Budget Utilization</span>
                    <span className="font-medium">{analytics.costManagement.budgetUtilization}%</span>
                  </div>
                  <Progress 
                    value={analytics.costManagement.budgetUtilization} 
                    className={`h-3 ${
                      analytics.costManagement.budgetUtilization > 80 ? 'bg-red-100' : 
                      analytics.costManagement.budgetUtilization > 60 ? 'bg-yellow-100' : 'bg-green-100'
                    }`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Current Month</p>
                    <p className="text-xl font-bold">{formatCurrency(analytics.costManagement.currentMonthSpend)}</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Projected</p>
                    <p className="text-xl font-bold">{formatCurrency(analytics.costManagement.projectedMonthlySpend)}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Cost Optimization Suggestions</CardTitle>
                <CardDescription>Ways to reduce your AI costs</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.costManagement.optimizationSuggestions.map((suggestion, idx) => (
                    <Alert key={idx} className={
                      suggestion.priority === 'high' ? 'border-red-200' : 
                      suggestion.priority === 'medium' ? 'border-yellow-200' : 'border-blue-200'
                    }>
                      <Lightbulb className="h-4 w-4" />
                      <AlertTitle>{suggestion.title}</AlertTitle>
                      <AlertDescription>
                        <p>{suggestion.description}</p>
                        <p className="mt-2 font-medium text-green-600">
                          Potential savings: {formatCurrency(suggestion.potentialSavings)}
                        </p>
                        {suggestion.implementation && (
                          <p className="mt-1 text-sm text-muted-foreground">{suggestion.implementation}</p>
                        )}
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Saving Opportunities</CardTitle>
                <CardDescription>Quick wins to reduce costs</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.costManagement.savingOpportunities.map((opportunity, idx) => (
                    <div key={idx} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium">{opportunity.title}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{opportunity.description}</p>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline" className="mb-1">{opportunity.difficulty}</Badge>
                          <p className="text-sm font-medium text-green-600">
                            Save {formatCurrency(opportunity.estimatedSavings)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Insights & Actions Tab */}
        <TabsContent value="insights" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Key Highlights */}
            <Card>
              <CardHeader>
                <CardTitle>Key Highlights</CardTitle>
                <CardDescription>Important findings from your data</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.insights.keyHighlights.map((highlight, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <Sparkles className="w-5 h-5 text-yellow-500 mt-0.5" />
                      <p className="text-sm">{highlight}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Achievements</CardTitle>
                <CardDescription>Celebrate your family's progress</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.insights.achievements.map((achievement, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <Award className="w-5 h-5 text-green-500 mt-0.5" />
                      <p className="text-sm">{achievement}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
              <CardDescription>Personalized suggestions to optimize learning</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analytics.insights.recommendations.map((recommendation, idx) => (
                  <div key={idx} className="p-3 bg-muted rounded-lg">
                    <div className="flex items-start gap-2">
                      <Target className="w-4 h-4 text-blue-500 mt-0.5" />
                      <p className="text-sm">{recommendation}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Warnings */}
          {analytics.insights.warnings.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Attention Required</AlertTitle>
              <AlertDescription>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  {analytics.insights.warnings.map((warning, idx) => (
                    <li key={idx} className="text-sm">{warning}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {/* Action Items */}
          <Card>
            <CardHeader>
              <CardTitle>Action Items</CardTitle>
              <CardDescription>Tasks to improve your learning experience</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics.insights.actionItems.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge variant={
                        item.priority === 'high' ? 'destructive' : 
                        item.priority === 'medium' ? 'default' : 'secondary'
                      }>
                        {item.priority}
                      </Badge>
                      <div>
                        <p className="font-medium">{item.task}</p>
                        <p className="text-sm text-muted-foreground">
                          Due: {new Date(item.deadline).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant={item.status === 'pending' ? 'outline' : 'default'}>
                      {item.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}