import { useState, useEffect } from 'react';
import { useParams } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  TrendingUp, 
  TrendingDown, 
  Target,
  Brain,
  Award,
  AlertCircle,
  BarChart3,
  Activity,
  Calendar,
  Book,
  Lightbulb,
  ChevronRight
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar
} from 'recharts';

export default function AssessmentAnalytics() {
  const { childId } = useParams();
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState(30); // days

  // Fetch assessment analytics
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['/api/assessments/analytics', childId, selectedSubject, timeRange],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedSubject) params.append('subject', selectedSubject);
      params.append('daysBack', timeRange.toString());
      
      const response = await apiRequest(
        'GET',
        `/api/assessments/analytics/${childId}?${params}`
      );
      return response.json();
    }
  });

  // Fetch learning gaps
  const { data: gaps } = useQuery({
    queryKey: ['/api/assessments/learning-gaps', childId],
    queryFn: async () => {
      const response = await apiRequest(
        'GET',
        `/api/assessments/learning-gaps/${childId}`
      );
      return response.json();
    }
  });

  // Fetch child info
  const { data: child } = useQuery({
    queryKey: ['/api/children', childId]
  }) as { data: any };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="h-5 w-5 text-green-500" />;
      case 'declining':
        return <TrendingDown className="h-5 w-5 text-red-500" />;
      default:
        return <Activity className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getPerformanceColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600 dark:text-green-400';
    if (percentage >= 80) return 'text-blue-600 dark:text-blue-400';
    if (percentage >= 70) return 'text-yellow-600 dark:text-yellow-400';
    if (percentage >= 60) return 'text-orange-600 dark:text-orange-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <div className="container mx-auto px-4 py-8" data-testid="assessment-analytics">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          Assessment Analytics {child?.name ? `for ${child.name}` : ''}
        </h1>
        <p className="text-muted-foreground">
          Track learning progress, identify strengths and areas for improvement
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Average Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className={`text-2xl font-bold ${getPerformanceColor(analytics?.progress?.averageScore || 0)}`}>
                {analytics?.progress?.averageScore?.toFixed(1) || '--'}%
              </span>
              {analytics?.progress?.trend && getTrendIcon(analytics.progress.trend)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Recent Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className={`text-2xl font-bold ${getPerformanceColor(parseInt(analytics?.recentPerformance?.percentage || '0'))}`}>
                {analytics?.recentPerformance?.grade || '--'}
              </span>
              <Badge variant="outline">
                {analytics?.recentPerformance?.percentage || '0'}%
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Assessments Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics?.history?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">Last {timeRange} days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Learning Gaps</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {gaps?.learningGaps?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">Areas to focus on</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="progress" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="strengths">Strengths</TabsTrigger>
          <TabsTrigger value="gaps">Learning Gaps</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        {/* Progress Tab */}
        <TabsContent value="progress" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Over Time</CardTitle>
              <CardDescription>
                Track assessment scores and progress trends
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analytics?.progress?.dates?.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={analytics.progress.dates.map((date: string, i: number) => ({
                      date,
                      score: analytics.progress.scores[i]
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="#8884d8" 
                      name="Score (%)"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No assessment data available for the selected time range
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Assessments</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px]">
                {analytics?.history?.map((attempt: any) => (
                  <div key={attempt.id} className="mb-4 p-4 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold">{attempt.assessmentTitle}</h4>
                        <p className="text-sm text-muted-foreground">
                          {attempt.subject} • {new Date(attempt.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge className={attempt.percentage >= 70 ? 'bg-green-500' : 'bg-orange-500'}>
                          {attempt.grade}
                        </Badge>
                        <p className="text-sm mt-1">{attempt.percentage}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Strengths Tab */}
        <TabsContent value="strengths" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Areas of Excellence
              </CardTitle>
              <CardDescription>
                Concepts your child has mastered
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analytics?.recentPerformance?.strengths?.length > 0 ? (
                <div className="space-y-3">
                  {analytics.recentPerformance.strengths.map((strength: string, i: number) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                      <Award className="h-5 w-5 text-green-600" />
                      <span className="font-medium">{strength}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No strengths data available yet</p>
              )}
            </CardContent>
          </Card>

          {/* Concept Mastery Radar Chart */}
          {analytics?.recentPerformance?.conceptMastery && (
            <Card>
              <CardHeader>
                <CardTitle>Concept Mastery Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={Object.entries(analytics.recentPerformance.conceptMastery).map(([concept, mastery]) => ({
                    concept,
                    mastery
                  }))}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="concept" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} />
                    <Radar name="Mastery" dataKey="mastery" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Learning Gaps Tab */}
        <TabsContent value="gaps" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Learning Gaps Analysis
              </CardTitle>
              <CardDescription>
                Areas that need additional focus and practice
              </CardDescription>
            </CardHeader>
            <CardContent>
              {gaps?.learningGaps?.length > 0 ? (
                <div className="space-y-4">
                  {gaps.learningGaps.map((gap: any, i: number) => (
                    <div key={i} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-semibold">{gap.concept}</h4>
                        <Badge variant="outline" className="bg-orange-50">
                          {gap.mastery}% mastery
                        </Badge>
                      </div>
                      <Progress value={gap.mastery} className="mb-3" />
                      
                      {gap.suggestedActivities?.length > 0 && (
                        <div className="mt-3">
                          <p className="text-sm font-medium mb-2">Suggested Activities:</p>
                          <ul className="space-y-1">
                            {gap.suggestedActivities.slice(0, 3).map((activity: string, j: number) => (
                              <li key={j} className="text-sm text-muted-foreground flex items-center gap-2">
                                <ChevronRight className="h-3 w-3" />
                                {activity}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>No Learning Gaps Detected</AlertTitle>
                  <AlertDescription>
                    Great job! Continue with regular practice to maintain excellence.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Personalized Recommendations
              </CardTitle>
              <CardDescription>
                AI-powered suggestions for optimal learning
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analytics?.recentPerformance?.recommendations?.length > 0 ? (
                <div className="space-y-3">
                  {analytics.recentPerformance.recommendations.map((rec: string, i: number) => (
                    <div key={i} className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <Lightbulb className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="font-medium">{rec}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">
                  Complete more assessments to receive personalized recommendations
                </p>
              )}
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle>Suggested Next Steps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start" variant="outline">
                <Book className="h-4 w-4 mr-2" />
                Review lesson materials for weak concepts
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <Target className="h-4 w-4 mr-2" />
                Take an adaptive assessment
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <Brain className="h-4 w-4 mr-2" />
                Practice with AI tutor
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}