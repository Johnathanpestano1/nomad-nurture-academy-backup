import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import { 
  Brain, 
  MessageCircle, 
  TrendingUp, 
  Clock, 
  Zap,
  AlertCircle,
  Calendar,
  Activity,
  BarChart3,
  PieChartIcon,
  Hash,
  Volume2,
  Eye,
  Shield,
  Star
} from 'lucide-react';
import { format } from 'date-fns';
import { useState, memo } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface AIUsageDashboardProps {
  childId: string;
}

const CHART_COLORS = ['#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#EC4899'];

function AIUsageDashboardComponent({ childId }: AIUsageDashboardProps) {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | '3months'>('month');
  const currentMonth = format(new Date(), 'yyyy-MM');

  // Fetch AI usage statistics
  const { data: usageData, isLoading } = useQuery({
    queryKey: [`/api/children/${childId}/ai-usage`, { month: currentMonth }],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/children/${childId}/ai-usage?month=${currentMonth}`);
      return response.json();
    },
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const stats = usageData?.stats || {
    totalConversations: 0,
    totalTokens: 0,
    modelBreakdown: [],
    favoriteTopics: [],
    voiceUsagePercent: 0,
  };

  const recentConversations = usageData?.recentConversations || [];

  // Mock data for charts (in real app, this would come from the API)
  const weeklyUsageData = [
    { day: 'Mon', conversations: 3, tokens: 1500 },
    { day: 'Tue', conversations: 5, tokens: 2200 },
    { day: 'Wed', conversations: 2, tokens: 900 },
    { day: 'Thu', conversations: 4, tokens: 1800 },
    { day: 'Fri', conversations: 6, tokens: 2500 },
    { day: 'Sat', conversations: 3, tokens: 1400 },
    { day: 'Sun', conversations: 4, tokens: 1700 },
  ];

  const topicDistribution = stats.favoriteTopics.length > 0 
    ? stats.favoriteTopics.map((topic: any, index: number) => ({
        name: topic.topic,
        value: topic.count,
        color: CHART_COLORS[index % CHART_COLORS.length],
      }))
    : [
        { name: 'Math', value: 30, color: CHART_COLORS[0] },
        { name: 'Science', value: 25, color: CHART_COLORS[1] },
        { name: 'Reading', value: 20, color: CHART_COLORS[2] },
        { name: 'History', value: 15, color: CHART_COLORS[3] },
        { name: 'Art', value: 10, color: CHART_COLORS[4] },
      ];

  const timeOfDayActivity = [
    { hour: '6-9am', count: 2 },
    { hour: '9-12pm', count: 5 },
    { hour: '12-3pm', count: 3 },
    { hour: '3-6pm', count: 7 },
    { hour: '6-9pm', count: 4 },
  ];

  const getConversationMood = (conversation: any) => {
    // Mock sentiment analysis - in real app, this would be calculated
    const moods = ['positive', 'curious', 'neutral', 'confused'];
    return moods[Math.floor(Math.random() * moods.length)];
  };

  const getMoodColor = (mood: string) => {
    switch (mood) {
      case 'positive': return 'text-green-500';
      case 'curious': return 'text-blue-500';
      case 'neutral': return 'text-gray-500';
      case 'confused': return 'text-orange-500';
      default: return 'text-gray-500';
    }
  };

  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case 'positive': return '😊';
      case 'curious': return '🤔';
      case 'neutral': return '😐';
      case 'confused': return '😕';
      default: return '💭';
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Conversations</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalConversations}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tokens Used</CardTitle>
            <Hash className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalTokens.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Avg: {Math.round(stats.totalTokens / (stats.totalConversations || 1))} per chat
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Voice Usage</CardTitle>
            <Volume2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.voiceUsagePercent}%</div>
            <Progress value={stats.voiceUsagePercent} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Learning Streak</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7 days</div>
            <p className="text-xs text-muted-foreground">Keep it up!</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Analytics */}
      <Tabs defaultValue="activity" className="space-y-4">
        <div className="flex justify-between items-center">
          <TabsList>
            <TabsTrigger value="activity">
              <Activity className="w-4 h-4 mr-2" />
              Activity
            </TabsTrigger>
            <TabsTrigger value="topics">
              <PieChartIcon className="w-4 h-4 mr-2" />
              Topics
            </TabsTrigger>
            <TabsTrigger value="conversations">
              <MessageCircle className="w-4 h-4 mr-2" />
              Conversations
            </TabsTrigger>
            <TabsTrigger value="insights">
              <Brain className="w-4 h-4 mr-2" />
              Insights
            </TabsTrigger>
          </TabsList>

          <Select value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
            <SelectTrigger className="w-32" data-testid="select-time-range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Past Week</SelectItem>
              <SelectItem value="month">Past Month</SelectItem>
              <SelectItem value="3months">Past 3 Months</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Activity</CardTitle>
              <CardDescription>Conversations and token usage over the past week</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyUsageData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Bar yAxisId="left" dataKey="conversations" fill="#8B5CF6" name="Conversations" />
                  <Bar yAxisId="right" dataKey="tokens" fill="#10B981" name="Tokens" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Time of Day Activity</CardTitle>
              <CardDescription>When your child is most active with AI</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={timeOfDayActivity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="count" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="topics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Topic Distribution</CardTitle>
              <CardDescription>What your child is learning about</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={topicDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {topicDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Learning Progress</CardTitle>
              <CardDescription>Topics mastered and in progress</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {['Math Basics', 'Reading Comprehension', 'Science Concepts', 'Creative Writing'].map((topic, index) => (
                  <div key={topic} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{topic}</span>
                      <span className="text-muted-foreground">{20 + index * 20}%</span>
                    </div>
                    <Progress value={20 + index * 20} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conversations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Conversations</CardTitle>
              <CardDescription>Latest AI interactions and their details</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-4">
                  {recentConversations.length > 0 ? (
                    recentConversations.map((conversation: any, index: number) => {
                      const mood = getConversationMood(conversation);
                      return (
                        <div key={index} className="border rounded-lg p-4 space-y-2">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">{conversation.topic || 'General Chat'}</Badge>
                                <span className={`text-sm ${getMoodColor(mood)}`}>
                                  {getMoodIcon(mood)}
                                </span>
                              </div>
                              <p className="text-sm font-medium">
                                {conversation.title || `Conversation ${index + 1}`}
                              </p>
                            </div>
                            <div className="text-right text-sm text-muted-foreground">
                              <p>{format(new Date(conversation.createdAt || Date.now()), 'MMM d, h:mm a')}</p>
                              <p className="text-xs">{conversation.messageCount || 0} messages</p>
                            </div>
                          </div>
                          {conversation.learningOutcomes && conversation.learningOutcomes.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {conversation.learningOutcomes.map((outcome: string, i: number) => (
                                <Badge key={i} variant="secondary" className="text-xs">
                                  {outcome}
                                </Badge>
                              ))}
                            </div>
                          )}
                          {conversation.flagged && (
                            <Alert variant="destructive" className="mt-2">
                              <AlertCircle className="h-4 w-4" />
                              <AlertDescription>
                                This conversation was flagged for review
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No conversations yet</p>
                      <p className="text-sm mt-1">Start chatting with the AI companion!</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Learning Insights</CardTitle>
              <CardDescription>AI-powered analysis of your child's progress</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Brain className="h-4 w-4" />
                <AlertTitle>Strong Interest in Science!</AlertTitle>
                <AlertDescription>
                  Your child has shown exceptional curiosity about space and astronomy topics. Consider exploring more advanced materials in this area.
                </AlertDescription>
              </Alert>

              <Alert>
                <TrendingUp className="h-4 w-4" />
                <AlertTitle>Math Skills Improving</AlertTitle>
                <AlertDescription>
                  30% improvement in problem-solving speed over the past two weeks. Keep up the great work!
                </AlertDescription>
              </Alert>

              <Alert>
                <Clock className="h-4 w-4" />
                <AlertTitle>Optimal Learning Time</AlertTitle>
                <AlertDescription>
                  Your child is most engaged between 3-5 PM. Consider scheduling important learning activities during this time.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
              <CardDescription>Personalized suggestions based on usage patterns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Zap className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Try Voice Interactions</p>
                    <p className="text-sm text-muted-foreground">
                      Enable voice to make learning more engaging and improve pronunciation
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Increase Challenge Level</p>
                    <p className="text-sm text-muted-foreground">
                      Your child is ready for more complex topics in mathematics
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Review Content Settings</p>
                    <p className="text-sm text-muted-foreground">
                      Adjust filters to allow age-appropriate science topics
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export const AIUsageDashboard = memo(AIUsageDashboardComponent);