import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Monitor,
  TreePine,
  Users,
  Target,
  TrendingUp,
  TrendingDown,
  Calendar,
  Clock,
  Award,
  AlertTriangle,
  CheckCircle,
  Sun,
  Mountain,
  Waves
} from 'lucide-react';

interface BalanceData {
  timeRange: string;
  screenTime: {
    totalMinutes: number;
    learningMinutes: number;
    entertainmentMinutes: number;
    averageDailyMinutes: number;
    peakUsageDays: string[];
    topActivities: { name: string; minutes: number; type: string }[];
  };
  realWorldTime: {
    totalMinutes: number;
    outdoorMinutes: number;
    handsOnMinutes: number;
    socialMinutes: number;
    averageDailyMinutes: number;
    topActivities: { name: string; minutes: number; category: string }[];
  };
  balance: {
    screenToRealWorldRatio: number; // 0.4 = 40% screen, 60% real-world
    healthScore: number; // Out of 100
    recommendation: 'excellent' | 'good' | 'needs_adjustment' | 'concerning';
    suggestedAdjustments: string[];
    weeklyTrend: 'improving' | 'stable' | 'declining';
  };
  learningOutcomes: {
    screenBased: string[];
    realWorld: string[];
    uniqueToScreen: string[];
    uniqueToRealWorld: string[];
    combinedLearning: string[];
  };
  parentNotifications: {
    type: 'celebration' | 'suggestion' | 'concern' | 'milestone';
    message: string;
    timestamp: Date;
    actionRequired?: boolean;
  }[];
}

export function BalanceReporting({ childId }: { childId: string }) {
  const [balanceData, setBalanceData] = useState<BalanceData | null>(null);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter'>('month');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadBalanceData();
  }, [childId, timeRange]);

  const loadBalanceData = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData: BalanceData = {
        timeRange: timeRange,
        screenTime: {
          totalMinutes: timeRange === 'week' ? 420 : timeRange === 'month' ? 1800 : 5400, // 7h/week, 30h/month, 90h/quarter
          learningMinutes: timeRange === 'week' ? 315 : timeRange === 'month' ? 1350 : 4050,
          entertainmentMinutes: timeRange === 'week' ? 105 : timeRange === 'month' ? 450 : 1350,
          averageDailyMinutes: timeRange === 'week' ? 60 : timeRange === 'month' ? 60 : 60,
          peakUsageDays: ['Monday', 'Wednesday', 'Friday'],
          topActivities: [
            { name: 'Math Adventures', minutes: 180, type: 'educational' },
            { name: 'Reading Comprehension', minutes: 150, type: 'educational' },
            { name: 'Creative Stories', minutes: 120, type: 'creative' },
            { name: 'Geography Explorer', minutes: 90, type: 'educational' },
            { name: 'AI Chat Learning', minutes: 75, type: 'interactive' }
          ]
        },
        realWorldTime: {
          totalMinutes: timeRange === 'week' ? 630 : timeRange === 'month' ? 2700 : 8100, // 10.5h/week, 45h/month, 135h/quarter
          outdoorMinutes: timeRange === 'week' ? 250 : timeRange === 'month' ? 1080 : 3240,
          handsOnMinutes: timeRange === 'week' ? 220 : timeRange === 'month' ? 945 : 2835,
          socialMinutes: timeRange === 'week' ? 160 : timeRange === 'month' ? 675 : 2025,
          averageDailyMinutes: timeRange === 'week' ? 90 : timeRange === 'month' ? 90 : 90,
          topActivities: [
            { name: 'Nature Exploration', minutes: 300, category: 'outdoor' },
            { name: 'Building & Construction', minutes: 200, category: 'hands-on' },
            { name: 'Local Market Visits', minutes: 180, category: 'cultural' },
            { name: 'Beach Activities', minutes: 150, category: 'outdoor' },
            { name: 'Cooking Together', minutes: 120, category: 'hands-on' }
          ]
        },
        balance: {
          screenToRealWorldRatio: 0.4, // 40% screen, 60% real-world
          healthScore: 85,
          recommendation: 'excellent',
          suggestedAdjustments: [],
          weeklyTrend: 'stable'
        },
        learningOutcomes: {
          screenBased: [
            'Enhanced digital literacy and interface navigation',
            'Improved problem-solving through interactive challenges',
            'Advanced mathematical concepts through gamification',
            'Reading comprehension through multimedia stories'
          ],
          realWorld: [
            'Physical coordination and motor skills development',
            'Cultural awareness through local community interaction',
            'Scientific observation through nature exploration',
            'Social skills and emotional intelligence'
          ],
          uniqueToScreen: [
            'Digital tool proficiency',
            'Interactive simulation understanding',
            'Pattern recognition in digital formats'
          ],
          uniqueToRealWorld: [
            'Spatial awareness and physical navigation',
            'Real-world problem solving with constraints',
            'Sensory learning through touch and smell'
          ],
          combinedLearning: [
            'Applying digital math concepts to real shopping',
            'Using geography knowledge during actual travel',
            'Combining digital art tools with physical materials'
          ]
        },
        parentNotifications: [
          {
            type: 'celebration',
            message: 'Excellent balance this week! Your child experienced both digital learning and real-world exploration.',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
          },
          {
            type: 'milestone',
            message: 'Your child has maintained a healthy screen-to-real-world ratio for 3 weeks in a row!',
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
          },
          {
            type: 'suggestion',
            message: 'Consider adding more outdoor activities on rainy days - indoor nature crafts could be great!',
            timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000)
          }
        ]
      };

      // Adjust balance score based on ratio
      if (mockData.balance.screenToRealWorldRatio > 0.6) {
        mockData.balance.healthScore = 65;
        mockData.balance.recommendation = 'needs_adjustment';
        mockData.balance.suggestedAdjustments = [
          'Increase outdoor exploration time',
          'Add more hands-on learning activities',
          'Schedule screen-free family time'
        ];
      }

      setBalanceData(mockData);
    } catch (error) {
      console.error('Failed to load balance data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getBalanceColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-blue-600 bg-blue-50';
    if (score >= 40) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getRecommendationIcon = (recommendation: string) => {
    switch (recommendation) {
      case 'excellent': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'good': return <Target className="w-5 h-5 text-blue-600" />;
      case 'needs_adjustment': return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'concerning': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      default: return <Target className="w-5 h-5 text-gray-600" />;
    }
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  const formatRatio = (ratio: number) => {
    const screenPercent = Math.round(ratio * 100);
    const realWorldPercent = 100 - screenPercent;
    return { screen: screenPercent, realWorld: realWorldPercent };
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse" data-testid="balance-reporting-loading">
        <Card>
          <CardHeader>
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!balanceData) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>No Balance Data</AlertTitle>
        <AlertDescription>
          Balance reporting will appear as your child completes activities.
        </AlertDescription>
      </Alert>
    );
  }

  const ratios = formatRatio(balanceData.balance.screenToRealWorldRatio);

  return (
    <div className="space-y-6" data-testid="balance-reporting-dashboard">
      {/* Header Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Screen vs Real-World Balance
            <Badge className={`ml-auto ${getBalanceColor(balanceData.balance.healthScore)}`}>
              Health Score: {balanceData.balance.healthScore}/100
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Time Range Selector */}
          <div className="flex gap-2 mb-6">
            <Button 
              variant={timeRange === 'week' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setTimeRange('week')}
              data-testid="button-time-week"
            >
              This Week
            </Button>
            <Button 
              variant={timeRange === 'month' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setTimeRange('month')}
              data-testid="button-time-month"
            >
              This Month
            </Button>
            <Button 
              variant={timeRange === 'quarter' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setTimeRange('quarter')}
              data-testid="button-time-quarter"
            >
              This Quarter
            </Button>
          </div>

          {/* Balance Overview */}
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Monitor className="w-5 h-5 text-blue-600" />
                <span className="font-medium">Screen Time</span>
              </div>
              <div className="text-3xl font-bold text-blue-600">{ratios.screen}%</div>
              <div className="text-sm text-gray-600">
                {formatTime(balanceData.screenTime.totalMinutes)} total
              </div>
              <div className="text-xs text-gray-500">
                Avg: {formatTime(balanceData.screenTime.averageDailyMinutes)}/day
              </div>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                {getRecommendationIcon(balanceData.balance.recommendation)}
                <span className="font-medium">Balance</span>
              </div>
              <div className={`text-3xl font-bold ${getBalanceColor(balanceData.balance.healthScore).split(' ')[0]}`}>
                {balanceData.balance.recommendation.replace('_', ' ').toUpperCase()}
              </div>
              <div className="text-sm text-gray-600">Health Score</div>
              <Progress 
                value={balanceData.balance.healthScore} 
                className="h-2 mt-2"
              />
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <TreePine className="w-5 h-5 text-green-600" />
                <span className="font-medium">Real-World</span>
              </div>
              <div className="text-3xl font-bold text-green-600">{ratios.realWorld}%</div>
              <div className="text-sm text-gray-600">
                {formatTime(balanceData.realWorldTime.totalMinutes)} total
              </div>
              <div className="text-xs text-gray-500">
                Avg: {formatTime(balanceData.realWorldTime.averageDailyMinutes)}/day
              </div>
            </div>
          </div>

          {/* Recommendations */}
          {balanceData.balance.suggestedAdjustments.length > 0 && (
            <Alert className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Balance Suggestions</AlertTitle>
              <AlertDescription>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  {balanceData.balance.suggestedAdjustments.map((suggestion, index) => (
                    <li key={index} className="text-sm">{suggestion}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="breakdown" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="breakdown">Time Breakdown</TabsTrigger>
          <TabsTrigger value="outcomes">Learning Outcomes</TabsTrigger>
          <TabsTrigger value="activities">Top Activities</TabsTrigger>
          <TabsTrigger value="notifications">Insights</TabsTrigger>
        </TabsList>

        {/* Time Breakdown Tab */}
        <TabsContent value="breakdown" className="space-y-4">
          <div className="grid grid-cols-2 gap-6">
            {/* Screen Time Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Monitor className="w-4 h-4 text-blue-600" />
                  Screen Time Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Learning Activities</span>
                    <div className="text-right">
                      <div className="font-medium">{formatTime(balanceData.screenTime.learningMinutes)}</div>
                      <div className="text-xs text-gray-500">
                        {Math.round((balanceData.screenTime.learningMinutes / balanceData.screenTime.totalMinutes) * 100)}%
                      </div>
                    </div>
                  </div>
                  <Progress 
                    value={(balanceData.screenTime.learningMinutes / balanceData.screenTime.totalMinutes) * 100}
                    className="h-2"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Entertainment</span>
                    <div className="text-right">
                      <div className="font-medium">{formatTime(balanceData.screenTime.entertainmentMinutes)}</div>
                      <div className="text-xs text-gray-500">
                        {Math.round((balanceData.screenTime.entertainmentMinutes / balanceData.screenTime.totalMinutes) * 100)}%
                      </div>
                    </div>
                  </div>
                  <Progress 
                    value={(balanceData.screenTime.entertainmentMinutes / balanceData.screenTime.totalMinutes) * 100}
                    className="h-2"
                  />
                </div>

                <div className="mt-4 p-3 bg-blue-50 rounded">
                  <div className="text-sm font-medium text-blue-900">Peak Usage Days</div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {balanceData.screenTime.peakUsageDays.map((day) => (
                      <Badge key={day} variant="secondary" className="text-xs">
                        {day}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Real-World Time Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TreePine className="w-4 h-4 text-green-600" />
                  Real-World Activities
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1">
                      <Sun className="w-3 h-3 text-yellow-600" />
                      <span className="text-sm">Outdoor Time</span>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{formatTime(balanceData.realWorldTime.outdoorMinutes)}</div>
                      <div className="text-xs text-gray-500">
                        {Math.round((balanceData.realWorldTime.outdoorMinutes / balanceData.realWorldTime.totalMinutes) * 100)}%
                      </div>
                    </div>
                  </div>
                  <Progress 
                    value={(balanceData.realWorldTime.outdoorMinutes / balanceData.realWorldTime.totalMinutes) * 100}
                    className="h-2"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1">
                      <Mountain className="w-3 h-3 text-brown-600" />
                      <span className="text-sm">Hands-On Learning</span>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{formatTime(balanceData.realWorldTime.handsOnMinutes)}</div>
                      <div className="text-xs text-gray-500">
                        {Math.round((balanceData.realWorldTime.handsOnMinutes / balanceData.realWorldTime.totalMinutes) * 100)}%
                      </div>
                    </div>
                  </div>
                  <Progress 
                    value={(balanceData.realWorldTime.handsOnMinutes / balanceData.realWorldTime.totalMinutes) * 100}
                    className="h-2"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3 text-purple-600" />
                      <span className="text-sm">Social Activities</span>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{formatTime(balanceData.realWorldTime.socialMinutes)}</div>
                      <div className="text-xs text-gray-500">
                        {Math.round((balanceData.realWorldTime.socialMinutes / balanceData.realWorldTime.totalMinutes) * 100)}%
                      </div>
                    </div>
                  </div>
                  <Progress 
                    value={(balanceData.realWorldTime.socialMinutes / balanceData.realWorldTime.totalMinutes) * 100}
                    className="h-2"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Learning Outcomes Tab */}
        <TabsContent value="outcomes" className="space-y-4">
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Monitor className="w-4 h-4 text-blue-600" />
                  Screen-Based Learning
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {balanceData.learningOutcomes.screenBased.map((outcome, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-3 h-3 mt-1 text-blue-600" />
                      <span className="text-sm">{outcome}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TreePine className="w-4 h-4 text-green-600" />
                  Real-World Learning
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {balanceData.learningOutcomes.realWorld.map((outcome, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-3 h-3 mt-1 text-green-600" />
                      <span className="text-sm">{outcome}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Combined Learning */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Award className="w-4 h-4 text-purple-600" />
                Combined Digital + Real-World Learning
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {balanceData.learningOutcomes.combinedLearning.map((outcome, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Award className="w-3 h-3 mt-1 text-purple-600" />
                    <span className="text-sm">{outcome}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Top Activities Tab */}
        <TabsContent value="activities" className="space-y-4">
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Top Screen Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {balanceData.screenTime.topActivities.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm">{activity.name}</div>
                        <Badge variant="outline" className="text-xs mt-1">
                          {activity.type}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{formatTime(activity.minutes)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Top Real-World Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {balanceData.realWorldTime.topActivities.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm">{activity.name}</div>
                        <Badge variant="outline" className="text-xs mt-1">
                          {activity.category}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{formatTime(activity.minutes)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-4">
          <div className="space-y-3">
            {balanceData.parentNotifications.map((notification, index) => (
              <Alert key={index} className={
                notification.type === 'celebration' ? 'border-green-200 bg-green-50' :
                notification.type === 'milestone' ? 'border-blue-200 bg-blue-50' :
                notification.type === 'suggestion' ? 'border-orange-200 bg-orange-50' :
                'border-red-200 bg-red-50'
              }>
                <div className="flex items-start gap-3">
                  {notification.type === 'celebration' && <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />}
                  {notification.type === 'milestone' && <Award className="h-4 w-4 text-blue-600 mt-0.5" />}
                  {notification.type === 'suggestion' && <Target className="h-4 w-4 text-orange-600 mt-0.5" />}
                  {notification.type === 'concern' && <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />}
                  
                  <div className="flex-1">
                    <AlertDescription className="text-sm">
                      {notification.message}
                    </AlertDescription>
                    <div className="text-xs text-gray-500 mt-1">
                      {formatTimeAgo(notification.timestamp)}
                    </div>
                  </div>
                </div>
              </Alert>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );

  function formatTimeAgo(timestamp: Date): string {
    const diff = Date.now() - timestamp.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return 'Just now';
  }
}

export default BalanceReporting;