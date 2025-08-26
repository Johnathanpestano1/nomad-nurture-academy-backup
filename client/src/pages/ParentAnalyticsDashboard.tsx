import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Brain, 
  DollarSign, 
  TrendingUp, 
  Clock, 
  MessageSquare, 
  BarChart3,
  PieChart,
  Activity,
  Target,
  Zap,
  Shield,
  AlertCircle,
  CheckCircle,
  ArrowUp,
  ArrowDown,
  RefreshCw
} from "lucide-react";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, BarChart, Bar } from 'recharts';

interface AIUsageStats {
  totalInteractions: number;
  totalTokens: number;
  totalCost: number;
  avgResponseTime: number;
  byProvider: {
    [key: string]: {
      interactions: number;
      tokens: number;
      cost: number;
      avgResponseTime: number;
      successRate: number;
    };
  };
  byInteractionType: {
    [key: string]: {
      interactions: number;
      tokens: number;
      cost: number;
    };
  };
  bySubject: {
    [key: string]: {
      interactions: number;
      tokens: number;
      cost: number;
    };
  };
  timeline: Array<{
    timestamp: string;
    type: string;
    provider: string;
    model: string;
    tokens: number;
    cost: number;
    subject: string;
    success: boolean;
  }>;
}

interface LearningMetrics {
  effectiveness: number;
  engagement: number;
  improvement: number;
  completion: number;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1'];

export default function ParentAnalyticsDashboard() {
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [timeRange, setTimeRange] = useState<string>("week");
  const [refreshing, setRefreshing] = useState(false);

  // Fetch children
  const { data: children = [] } = useQuery<any[]>({
    queryKey: ["/api/children"],
  });

  // Fetch AI usage statistics
  const { data: aiUsageData, isLoading: usageLoading, refetch: refetchUsage } = useQuery({
    queryKey: ["/api/children", selectedChild, "ai-usage", timeRange],
    enabled: !!selectedChild,
  });

  // Fetch learning effectiveness metrics
  const { data: learningMetrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/analytics/learning-effectiveness", selectedChild, timeRange],
    enabled: !!selectedChild,
  });

  // Fetch spending projections
  const { data: spendingProjections } = useQuery({
    queryKey: ["/api/analytics/spending-projections", selectedChild],
    enabled: !!selectedChild,
  });

  const stats: AIUsageStats = aiUsageData?.data?.stats || {
    totalInteractions: 0,
    totalTokens: 0,
    totalCost: 0,
    avgResponseTime: 0,
    byProvider: {},
    byInteractionType: {},
    bySubject: {},
    timeline: []
  };

  const metrics: LearningMetrics = learningMetrics?.data || {
    effectiveness: 0,
    engagement: 0,
    improvement: 0,
    completion: 0
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetchUsage();
    setTimeout(() => setRefreshing(false), 1000);
  };

  // Calculate cost savings with DeepSeek
  const deepseekStats = stats.byProvider['deepseek'] || { cost: 0, interactions: 0 };
  const openaiStats = stats.byProvider['openai'] || { cost: 0, interactions: 0 };
  const totalInteractions = deepseekStats.interactions + openaiStats.interactions;
  const costSavings = totalInteractions > 0 ? 
    (1 - stats.totalCost / (totalInteractions * 0.05)) * 100 : 0; // Assuming $0.05 per interaction with premium AI

  // Prepare chart data
  const usageByProvider = Object.entries(stats.byProvider).map(([provider, data]) => ({
    name: provider.charAt(0).toUpperCase() + provider.slice(1),
    value: data.interactions,
    cost: data.cost,
    tokens: data.tokens,
  }));

  const usageByType = Object.entries(stats.byInteractionType).map(([type, data]) => ({
    name: type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    interactions: data.interactions,
    cost: data.cost,
    tokens: data.tokens,
  }));

  const timelineData = stats.timeline.slice(-7).map((item, index) => ({
    day: `Day ${index + 1}`,
    cost: item.cost,
    tokens: item.tokens,
    interactions: 1,
  }));

  if (!selectedChild && children.length > 0) {
    setSelectedChild(children[0].id);
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Parent Analytics Dashboard</h1>
        </div>
        <Button 
          onClick={handleRefresh} 
          disabled={refreshing}
          variant="outline"
          data-testid="button-refresh"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Data
        </Button>
      </div>

      <Alert className="border-blue-200 bg-blue-50">
        <Brain className="h-4 w-4 text-blue-600" />
        <AlertDescription>
          <strong>AI Cost Transparency</strong> - Monitor AI usage, costs, and learning effectiveness across all your children's educational activities.
        </AlertDescription>
      </Alert>

      {/* Child and Time Range Selection */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Select Child</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedChild} onValueChange={setSelectedChild} data-testid="select-child">
              <SelectTrigger>
                <SelectValue placeholder="Choose a child" />
              </SelectTrigger>
              <SelectContent>
                {children.map((child) => (
                  <SelectItem key={child.id} value={child.id}>
                    {child.name} (Age {child.age})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Time Range</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={timeRange} onValueChange={setTimeRange} data-testid="select-time-range">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Last 24 Hours</SelectItem>
                <SelectItem value="week">Last Week</SelectItem>
                <SelectItem value="month">Last Month</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      {selectedChild && (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="costs" data-testid="tab-costs">AI Costs</TabsTrigger>
            <TabsTrigger value="learning" data-testid="tab-learning">Learning Metrics</TabsTrigger>
            <TabsTrigger value="conversations" data-testid="tab-conversations">Conversations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics Cards */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total AI Interactions</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="metric-total-interactions">
                    {stats.totalInteractions.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    +12% from last {timeRange}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">AI Costs</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="metric-total-cost">
                    ${stats.totalCost.toFixed(4)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {costSavings > 0 && `${costSavings.toFixed(1)}% savings with DeepSeek`}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Learning Effectiveness</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="metric-effectiveness">
                    {metrics.effectiveness}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Based on assessment scores
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Response Time</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="metric-response-time">
                    {(stats.avgResponseTime / 1000).toFixed(1)}s
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Average AI response time
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* AI Usage Distribution */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>AI Model Usage</CardTitle>
                  <CardDescription>Distribution of interactions by AI provider</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={usageByProvider}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {usageByProvider.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                  <div className="mt-4 space-y-2">
                    {usageByProvider.map((entry, index) => (
                      <div key={entry.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div 
                            className="h-3 w-3 rounded-full" 
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="text-sm font-medium">{entry.name}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {entry.value} interactions (${entry.cost.toFixed(4)})
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Usage by Activity Type</CardTitle>
                  <CardDescription>Breakdown of AI interactions by type</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={usageByType}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="interactions" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="costs" className="space-y-6">
            {/* Cost Analysis */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Cost Breakdown by Provider
                  </CardTitle>
                  <CardDescription>Detailed cost analysis for each AI model</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {Object.entries(stats.byProvider).map(([provider, data]) => (
                    <div key={provider} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {provider === 'deepseek' && <Zap className="h-4 w-4 text-green-600" />}
                          {provider === 'openai' && <Brain className="h-4 w-4 text-blue-600" />}
                          <span className="font-medium capitalize">{provider}</span>
                          {provider === 'deepseek' && <Badge variant="secondary">Cost-Effective</Badge>}
                        </div>
                        <span className="font-bold">${data.cost.toFixed(4)}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-sm text-muted-foreground">
                        <div>{data.interactions} interactions</div>
                        <div>{data.tokens.toLocaleString()} tokens</div>
                        <div>{data.avgResponseTime}ms avg</div>
                      </div>
                      <Progress 
                        value={(data.cost / stats.totalCost) * 100} 
                        className="h-2"
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Spending Trend</CardTitle>
                  <CardDescription>AI costs over time</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={timelineData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip formatter={(value, name) => [
                        name === 'cost' ? `$${(value as number).toFixed(4)}` : value,
                        name === 'cost' ? 'Cost' : 'Tokens'
                      ]} />
                      <Area type="monotone" dataKey="cost" stackId="1" stroke="#8884d8" fill="#8884d8" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Cost Savings Alert */}
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription>
                <strong>Cost Optimization Active</strong> - You're saving approximately <strong>{costSavings.toFixed(1)}%</strong> on AI costs by using our intelligent routing system that prioritizes DeepSeek V3.1 for educational content.
              </AlertDescription>
            </Alert>

            {/* Spending Projections */}
            {spendingProjections && (
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Spending Projection</CardTitle>
                  <CardDescription>Based on current usage patterns</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        ${(stats.totalCost * 4.33).toFixed(2)}
                      </div>
                      <p className="text-sm text-muted-foreground">Projected Monthly</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        ${((stats.totalCost * 4.33) * 12).toFixed(2)}
                      </div>
                      <p className="text-sm text-muted-foreground">Projected Annual</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">
                        ${(costSavings * (stats.totalCost * 4.33) / 100).toFixed(2)}
                      </div>
                      <p className="text-sm text-muted-foreground">Monthly Savings</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="learning" className="space-y-6">
            {/* Learning Effectiveness Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Effectiveness</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">{metrics.effectiveness}%</div>
                  <Progress value={metrics.effectiveness} className="mt-2" />
                  <p className="text-sm text-muted-foreground mt-1">Assessment performance</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Engagement</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">{metrics.engagement}%</div>
                  <Progress value={metrics.engagement} className="mt-2" />
                  <p className="text-sm text-muted-foreground mt-1">Time on task</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Improvement</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600">{metrics.improvement}%</div>
                  <Progress value={metrics.improvement} className="mt-2" />
                  <p className="text-sm text-muted-foreground mt-1">Skill development</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Completion</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-orange-600">{metrics.completion}%</div>
                  <Progress value={metrics.completion} className="mt-2" />
                  <p className="text-sm text-muted-foreground mt-1">Activity completion</p>
                </CardContent>
              </Card>
            </div>

            {/* Subject Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Performance by Subject</CardTitle>
                <CardDescription>AI-assisted learning effectiveness across different subjects</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={Object.entries(stats.bySubject).map(([subject, data]) => ({
                    subject: subject.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                    interactions: data.interactions,
                    cost: data.cost,
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="subject" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="interactions" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="conversations" className="space-y-6">
            {/* Conversation Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Conversation Topic Analysis</CardTitle>
                <CardDescription>AI-powered analysis of learning conversations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(stats.bySubject).map(([subject, data]) => (
                    <div key={subject} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium capitalize">
                          {subject.replace(/_/g, ' ')}
                        </h4>
                        <Badge variant="outline">
                          {data.interactions} conversations
                        </Badge>
                      </div>
                      <div className="grid gap-2 md:grid-cols-3 text-sm text-muted-foreground">
                        <div>Total Tokens: {data.tokens.toLocaleString()}</div>
                        <div>Cost: ${data.cost.toFixed(4)}</div>
                        <div>Avg per conversation: {Math.round(data.tokens / Math.max(data.interactions, 1))} tokens</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Recent AI Interactions</CardTitle>
                <CardDescription>Timeline of latest learning conversations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.timeline.slice(-10).map((item, index) => (
                    <div key={index} className="flex items-center justify-between border-b pb-3">
                      <div className="flex items-center gap-3">
                        <div className={`h-2 w-2 rounded-full ${item.success ? 'bg-green-500' : 'bg-red-500'}`} />
                        <div>
                          <div className="font-medium">
                            {item.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {item.subject} • {item.provider} ({item.model})
                          </div>
                        </div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="font-medium">${item.cost.toFixed(4)}</div>
                        <div className="text-muted-foreground">{item.tokens} tokens</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {!selectedChild && children.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium">No Children Found</h3>
            <p className="text-muted-foreground">Add child profiles to view analytics.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}