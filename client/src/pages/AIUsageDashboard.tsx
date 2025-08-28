import { useState, useEffect } from 'react';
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
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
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
  Mic,
  GraduationCap,
  Users
} from 'lucide-react';
import { format, startOfMonth, endOfMonth } from 'date-fns';

// Color palette for charts
const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

interface UsageData {
  totalTokens: number;
  totalCostCents: number;
  totalInteractions: number;
  modelBreakdown: {
    deepseek: { tokenCount: number; costCents: number; interactionCount: number };
    openai: { tokenCount: number; costCents: number; interactionCount: number };
  };
  interactionTypeBreakdown: {
    tutoring: number;
    assessment: number;
    voice: number;
    chat: number;
    lesson: number;
  };
  formattedCost: string;
}

interface CostProjection {
  currentMonthlyCost: string;
  projectedMonthlyCost: string;
  trend: 'increasing' | 'stable' | 'decreasing';
  trendPercentage: string;
  modelBreakdown: any;
}

interface UsagePattern {
  dailyPatterns: Array<{
    date: string;
    totalInteractions: number;
    totalCost: number;
    totalTokens: number;
  }>;
  peakHours: number[];
  averageSessionLength: number;
  preferredModels: Record<string, number>;
}

export default function AIUsageDashboard() {
  const { toast } = useToast();
  const [selectedChild, setSelectedChild] = useState<string>('all');
  const [timeframe, setTimeframe] = useState<'today' | 'week' | 'month'>('today');
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [budgetThreshold, setBudgetThreshold] = useState<number>(50);

  // Fetch dashboard summary
  const { data: dashboardSummary, isLoading: summaryLoading } = useQuery({
    queryKey: ['/api/ai-analytics/dashboard-summary'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch cost projections
  const { data: costProjections } = useQuery({
    queryKey: ['/api/ai-analytics/cost-projections'],
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch reports
  const { data: reports } = useQuery({
    queryKey: ['/api/ai-analytics/reports'],
  });

  // Fetch children
  const { data: children } = useQuery({
    queryKey: ['/api/child-profiles'],
  });

  // Fetch real-time usage for selected child
  const { data: realtimeUsage, refetch: refetchUsage } = useQuery({
    queryKey: ['/api/ai-analytics/real-time', selectedChild, timeframe],
    enabled: selectedChild !== 'all' && !!selectedChild,
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/ai-analytics/real-time/${selectedChild}?timeframe=${timeframe}`);
      return response.json();
    },
  });

  // Fetch usage patterns
  const { data: usagePatterns } = useQuery({
    queryKey: ['/api/ai-analytics/patterns', selectedChild],
    enabled: selectedChild !== 'all' && !!selectedChild,
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/ai-analytics/patterns/${selectedChild}?days=30`);
      return response.json();
    },
  });

  // Generate report
  const generateReport = async () => {
    try {
      const response = await apiRequest('POST', '/api/ai-analytics/generate-report', {
        period: reportPeriod,
      });
      const data = await response.json();
      
      toast({
        title: 'Report Generated',
        description: data.message || 'Report generated successfully',
      });
      
      // Refresh reports list
      queryClient.invalidateQueries({ queryKey: ['/api/ai-analytics/reports'] });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate report',
        variant: 'destructive',
      });
    }
  };

  // Export report
  const exportReport = async (reportId: string, format: 'json' | 'csv') => {
    try {
      const response = await apiRequest('GET', `/api/ai-analytics/reports/${reportId}/export?format=${format}`);
      
      if (format === 'csv') {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-usage-report-${reportId}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } else {
        const data = await response.json();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-usage-report-${reportId}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
      
      toast({
        title: 'Report Exported',
        description: `Report exported as ${format.toUpperCase()}`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to export report',
        variant: 'destructive',
      });
    }
  };

  // Set budget alert
  const setBudgetAlert = async () => {
    try {
      await apiRequest('POST', '/api/ai-analytics/budget-alert', {
        thresholdDollars: budgetThreshold,
      });
      
      toast({
        title: 'Budget Alert Set',
        description: `You'll be notified when spending exceeds $${budgetThreshold}`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to set budget alert',
        variant: 'destructive',
      });
    }
  };

  // Prepare chart data
  const modelUsageData = realtimeUsage ? [
    { name: 'DeepSeek V3', value: (realtimeUsage as any).modelBreakdown?.deepseek?.costCents / 100, tokens: (realtimeUsage as any).modelBreakdown?.deepseek?.tokenCount },
    { name: 'GPT-4o', value: (realtimeUsage as any).modelBreakdown?.openai?.costCents / 100, tokens: (realtimeUsage as any).modelBreakdown?.openai?.tokenCount },
  ].filter(item => item.value > 0) : [];

  const interactionTypeData = realtimeUsage ? [
    { name: 'Tutoring', value: (realtimeUsage as any).interactionTypeBreakdown?.tutoring },
    { name: 'Assessment', value: (realtimeUsage as any).interactionTypeBreakdown?.assessment },
    { name: 'Voice', value: (realtimeUsage as any).interactionTypeBreakdown?.voice },
    { name: 'Chat', value: (realtimeUsage as any).interactionTypeBreakdown?.chat },
    { name: 'Lesson', value: (realtimeUsage as any).interactionTypeBreakdown?.lesson },
  ].filter(item => item.value > 0) : [];

  return (
    <div className="container mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6 max-w-7xl">
      {/* Header - Mobile Optimized */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold">AI Usage Analytics</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Monitor AI usage, costs, and educational effectiveness</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <Select value={timeframe} onValueChange={(value: any) => setTimeframe(value)}>
            <SelectTrigger className="w-full sm:w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedChild} onValueChange={setSelectedChild}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="All Children" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Children</SelectItem>
              {(children as any[])?.map((child: any) => (
                <SelectItem key={child.id} value={child.id}>
                  {child.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Cards - Mobile Optimized Grid */}
      {dashboardSummary && (
        <div className="grid gap-4 grid-cols-1 xs:grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Usage</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{(dashboardSummary as any)?.todayUsage?.cost}</div>
              <p className="text-xs text-muted-foreground">
                {(dashboardSummary as any)?.todayUsage?.interactions} interactions
              </p>
              <Progress value={30} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Month to Date</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{(dashboardSummary as any)?.monthUsage?.cost}</div>
              <p className="text-xs text-muted-foreground">
                {(dashboardSummary as any)?.monthUsage?.tokens?.toLocaleString()} tokens
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Preferred Model</CardTitle>
              <Brain className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{(dashboardSummary as any)?.topModel}</div>
              <p className="text-xs text-muted-foreground">Most used this month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Children</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{(dashboardSummary as any)?.totalChildren}</div>
              <p className="text-xs text-muted-foreground">Using AI features</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Cost Projections Alert */}
      {costProjections && (costProjections as any).trend === 'increasing' && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Cost Trend Alert</AlertTitle>
          <AlertDescription>
            Your AI usage costs are trending {(costProjections as any).trendPercentage}% higher. 
            Projected monthly cost: {(costProjections as any).projectedMonthlyCost}
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content Tabs - Mobile Scrollable */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="patterns">Usage Patterns</TabsTrigger>
          <TabsTrigger value="effectiveness">Educational Impact</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
            {/* Model Usage Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Model Usage Distribution</CardTitle>
                <CardDescription>Cost breakdown by AI model</CardDescription>
              </CardHeader>
              <CardContent>
                {modelUsageData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={modelUsageData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: $${value.toFixed(2)}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {modelUsageData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[200px] text-gray-500 text-sm">
                    No usage data available
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Interaction Types Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Interaction Types</CardTitle>
                <CardDescription>Breakdown by interaction type</CardDescription>
              </CardHeader>
              <CardContent>
                {interactionTypeData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={interactionTypeData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8b5cf6" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[200px] text-gray-500 text-sm">
                    Select a child to view interaction data
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Cost Projections */}
          <Card>
            <CardHeader>
              <CardTitle>Cost Projections & Budget</CardTitle>
              <CardDescription>Monitor spending and set budget alerts</CardDescription>
            </CardHeader>
            <CardContent>
              {costProjections && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Current Daily</p>
                      <p className="text-xl font-semibold">{(costProjections as any)?.currentDailyCost}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Current Monthly</p>
                      <p className="text-xl font-semibold">{(costProjections as any)?.currentMonthlyCost}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Projected Monthly</p>
                      <p className="text-xl font-semibold flex items-center gap-2">
                        {(costProjections as any)?.projectedMonthlyCost}
                        {(costProjections as any)?.trend === 'increasing' && (
                          <TrendingUp className="h-4 w-4 text-red-500" />
                        )}
                        {(costProjections as any)?.trend === 'decreasing' && (
                          <TrendingDown className="h-4 w-4 text-green-500" />
                        )}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="flex-1 w-full">
                      <label className="text-sm text-gray-600">Budget Alert Threshold</label>
                      <div className="flex flex-col sm:flex-row gap-2 mt-1">
                        <input
                          type="number"
                          value={budgetThreshold}
                          onChange={(e) => setBudgetThreshold(Number(e.target.value))}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          placeholder="50"
                        />
                        <Button onClick={setBudgetAlert} className="w-full sm:w-auto">Set Alert</Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Usage Patterns Tab */}
        <TabsContent value="patterns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>30-Day Usage Trend</CardTitle>
              <CardDescription>Daily interactions and costs over time</CardDescription>
            </CardHeader>
            <CardContent>
              {(usagePatterns as any)?.dailyPatterns && (
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={(usagePatterns as any).dailyPatterns}>
                    <defs>
                      <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorInteractions" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <CartesianGrid strokeDasharray="3 3" />
                    <Tooltip />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="totalCost"
                      stroke="#8b5cf6"
                      fillOpacity={1}
                      fill="url(#colorCost)"
                      name="Cost ($)"
                    />
                    <Area
                      yAxisId="right"
                      type="monotone"
                      dataKey="totalInteractions"
                      stroke="#3b82f6"
                      fillOpacity={1}
                      fill="url(#colorInteractions)"
                      name="Interactions"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Peak Usage Hours</CardTitle>
                <CardDescription>Most active learning times</CardDescription>
              </CardHeader>
              <CardContent>
                {(usagePatterns as any)?.peakHours && (
                  <div className="space-y-2">
                    {(usagePatterns as any).peakHours.map((hour: number) => (
                      <div key={hour} className="flex items-center justify-between">
                        <span className="text-sm">{hour}:00 - {hour + 1}:00</span>
                        <Badge variant="secondary">High Activity</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Model Preferences</CardTitle>
                <CardDescription>AI model usage distribution</CardDescription>
              </CardHeader>
              <CardContent>
                {(usagePatterns as any)?.preferredModels && (
                  <div className="space-y-3">
                    {Object.entries((usagePatterns as any).preferredModels).map(([model, percentage]) => (
                      <div key={model}>
                        <div className="flex justify-between text-sm mb-1">
                          <span>{model === 'deepseek' ? 'DeepSeek V3' : 'GPT-4o'}</span>
                          <span>{percentage}%</span>
                        </div>
                        <Progress value={Number(percentage)} />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Educational Impact Tab */}
        <TabsContent value="effectiveness" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Learning Effectiveness Metrics</CardTitle>
              <CardDescription>AI impact on educational outcomes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-purple-500" />
                    <span className="text-sm font-medium">Concepts Mastered</span>
                  </div>
                  <p className="text-2xl font-bold">24</p>
                  <p className="text-xs text-gray-500">This month</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-blue-500" />
                    <span className="text-sm font-medium">Objectives Met</span>
                  </div>
                  <p className="text-2xl font-bold">87%</p>
                  <p className="text-xs text-gray-500">Success rate</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">Engagement Score</span>
                  </div>
                  <p className="text-2xl font-bold">8.5/10</p>
                  <p className="text-xs text-gray-500">Average</p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <h4 className="text-sm font-medium">Recent Learning Highlights</h4>
                <div className="space-y-2">
                  <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                    <div className="h-2 w-2 bg-purple-500 rounded-full mt-1.5" />
                    <div className="flex-1">
                      <p className="text-sm">Mastered multiplication tables through interactive AI tutoring</p>
                      <p className="text-xs text-gray-500 mt-1">Math • 2 days ago</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <div className="h-2 w-2 bg-blue-500 rounded-full mt-1.5" />
                    <div className="flex-1">
                      <p className="text-sm">Improved reading comprehension by 35% with AI assistance</p>
                      <p className="text-xs text-gray-500 mt-1">Language Arts • 5 days ago</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <CardTitle>Usage Reports</CardTitle>
                <CardDescription>Generate and export detailed reports</CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <Select value={reportPeriod} onValueChange={(value: any) => setReportPeriod(value)}>
                  <SelectTrigger className="w-full sm:w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={generateReport} className="w-full sm:w-auto">
                  <Download className="h-4 w-4 mr-2" />
                  <span>Generate Report</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(reports as any[])?.map((report: any) => (
                  <div key={report.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">
                        {report.period.charAt(0).toUpperCase() + report.period.slice(1)} Report
                      </p>
                      <p className="text-sm text-gray-500">
                        {report.startDate} - {report.endDate}
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
                      <div className="text-left sm:text-right">
                        <p className="text-sm font-medium">{report.totalCost}</p>
                        <p className="text-xs text-gray-500">{report.totalInteractions} interactions</p>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => exportReport(report.id, 'json')}
                          className="flex-1 sm:flex-none"
                        >
                          JSON
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => exportReport(report.id, 'csv')}
                          className="flex-1 sm:flex-none"
                        >
                          CSV
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                {(!reports || (reports as any[])?.length === 0) && (
                  <div className="text-center py-8 text-gray-500">
                    No reports generated yet. Generate your first report to see usage insights.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}