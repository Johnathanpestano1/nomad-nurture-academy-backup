// client/src/components/dashboard/ParentDashboard.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  TrendingUp, Clock, Star, Trophy, BookOpen, Brain,
  Settings, User, BarChart3, Calendar, Globe, Lock, Eye
} from 'lucide-react';
import { motion } from 'framer-motion';

interface ParentDashboardData {
  children: ChildSummary[];
  subscription: SubscriptionInfo;
  familyInsights: FamilyInsights;
  recentActivity: ActivitySummary[];
}

interface ChildSummary {
  id: string;
  name: string;
  age: number;
  currentStreak: number;
  totalStars: number;
  level: number;
  weeklyProgress: {
    activitiesCompleted: number;
    timeSpentMinutes: number;
    strongSubjects: string[];
    needsSupport: string[];
  };
  engagementScore: number;
  lastActiveAt: string;
}

interface SubscriptionInfo {
  plan: {
    id: string;
    name: string;
    childrenCount: number;
  };
  status: string;
  currentPeriodEnd: string;
  features: {
    aiTutorConversations: number | 'unlimited';
    offlineContent: boolean;
    advancedAnalytics: boolean;
    prioritySupport: boolean;
  };
}

interface FamilyInsights {
  totalLearningTime: number;
  averageEngagement: number;
  completionRate: number;
  strongSubjects: string[];
  improvementAreas: string[];
  culturalLearning: {
    countriesExplored: number;
    languagesEncountered: number;
    culturalActivities: number;
  };
}

interface ActivitySummary {
  id: string;
  childName: string;
  activityTitle: string;
  subject: string;
  completedAt: string;
  timeSpent: number;
  mastery: number;
  location?: string;
}

export default function ParentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<ParentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedChild, setSelectedChild] = useState<string | 'all'>('all');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch all parent dashboard data
        const [
          childrenResponse,
          subscriptionResponse,
          insightsResponse,
          activityResponse
        ] = await Promise.all([
          fetch('/api/parent/children', {
            credentials: 'include'
          }),
          fetch('/api/subscription/info', {
            credentials: 'include'
          }),
          fetch('/api/parent/insights', {
            credentials: 'include'
          }),
          fetch('/api/parent/recent-activity', {
            credentials: 'include'
          })
        ]);

        if (!childrenResponse.ok || !subscriptionResponse.ok) {
          throw new Error('Failed to load dashboard data');
        }

        const [children, subscription, insights, recentActivity] = await Promise.all([
          childrenResponse.json(),
          subscriptionResponse.json(),
          insightsResponse.json().catch(() => generateMockInsights()),
          activityResponse.json().catch(() => [])
        ]);

        setData({
          children,
          subscription,
          familyInsights: insights,
          recentActivity
        });

        // Set first child as default selection
        if (children.length > 0) {
          setSelectedChild(children[0].id);
        }

      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
        console.error('Parent dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const generateMockInsights = (): FamilyInsights => ({
    totalLearningTime: 0,
    averageEngagement: 0,
    completionRate: 0,
    strongSubjects: [],
    improvementAreas: [],
    culturalLearning: {
      countriesExplored: 0,
      languagesEncountered: 0,
      culturalActivities: 0
    }
  });

  const handleChildSelection = (childId: string) => {
    setSelectedChild(childId);
  };

  const handleUpgradeSubscription = () => {
    window.location.href = '/pricing';
  };

  const handleChildSettings = (childId: string) => {
    window.location.href = `/parent/child/${childId}/settings`;
  };

  const handleExitParentMode = () => {
    localStorage.removeItem('parentMode');
    window.location.href = '/dashboard';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-coral"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-bold mb-4 text-red-600">Error Loading Dashboard</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button
              onClick={() => window.location.reload()}
              className="mt-4 w-full"
              data-testid="button-retry"
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-bold mb-4">No data available</h2>
          </CardContent>
        </Card>
      </div>
    );
  }

  const selectedChildData = selectedChild === 'all' ? null :
    data.children.find(child => child.id === selectedChild);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900" data-testid="text-parent-dashboard-title">
                Parent Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                <Badge variant="outline" className="mr-2" data-testid="badge-subscription-plan">
                  {data.subscription.plan.name}
                </Badge>
                Monitor your family's learning journey
              </p>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.location.href = '/parent/settings'}
                data-testid="button-parent-settings"
              >
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExitParentMode}
                data-testid="button-exit-parent-mode"
              >
                <Eye className="w-4 h-4 mr-2" />
                Back to Child View
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Family Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Learning Time</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-total-learning-time">
                    {Math.round(data.familyInsights.totalLearningTime / 60)}h
                  </p>
                </div>
                <Clock className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Engagement</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-average-engagement">
                    {Math.round(data.familyInsights.averageEngagement)}%
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completion Rate</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-completion-rate">
                    {Math.round(data.familyInsights.completionRate)}%
                  </p>
                </div>
                <Trophy className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Countries Explored</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-countries-explored">
                    {data.familyInsights.culturalLearning.countriesExplored}
                  </p>
                </div>
                <Globe className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Child Selection Tabs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Children Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={selectedChild} onValueChange={setSelectedChild}>
              <TabsList className="grid w-full grid-cols-auto">
                <TabsTrigger value="all" data-testid="tab-all-children">All Children</TabsTrigger>
                {data.children.map((child) => (
                  <TabsTrigger 
                    key={child.id} 
                    value={child.id}
                    data-testid={`tab-child-${child.id}`}
                  >
                    {child.name}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value="all" className="mt-6">
                <div className="grid gap-6">
                  {data.children.map((child) => (
                    <motion.div
                      key={child.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border rounded-lg p-6 bg-white"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold" data-testid={`child-${child.id}-name`}>
                            {child.name}
                          </h3>
                          <p className="text-gray-600">Age {child.age} • Level {child.level}</p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleChildSettings(child.id)}
                          data-testid={`button-child-${child.id}-settings`}
                        >
                          <Settings className="w-4 h-4 mr-2" />
                          Settings
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-600" data-testid={`child-${child.id}-streak`}>
                            {child.currentStreak}
                          </p>
                          <p className="text-sm text-gray-600">Day Streak</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-yellow-600" data-testid={`child-${child.id}-stars`}>
                            {child.totalStars}
                          </p>
                          <p className="text-sm text-gray-600">Total Stars</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-600" data-testid={`child-${child.id}-engagement`}>
                            {child.engagementScore}%
                          </p>
                          <p className="text-sm text-gray-600">Engagement</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-purple-600" data-testid={`child-${child.id}-activities`}>
                            {child.weeklyProgress.activitiesCompleted}
                          </p>
                          <p className="text-sm text-gray-600">This Week</p>
                        </div>
                      </div>

                      {child.weeklyProgress.strongSubjects.length > 0 && (
                        <div className="mt-4">
                          <p className="text-sm font-medium text-gray-700 mb-2">Strong Subjects:</p>
                          <div className="flex flex-wrap gap-2">
                            {child.weeklyProgress.strongSubjects.map((subject) => (
                              <Badge key={subject} variant="secondary" className="bg-green-100 text-green-800">
                                {subject}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </TabsContent>

              {data.children.map((child) => (
                <TabsContent key={child.id} value={child.id} className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Detailed Progress for {child.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        <div>
                          <h4 className="text-lg font-semibold mb-3">Weekly Progress</h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <p className="text-sm text-gray-600">Activities Completed</p>
                              <p className="text-xl font-bold">{child.weeklyProgress.activitiesCompleted}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Time Spent</p>
                              <p className="text-xl font-bold">{child.weeklyProgress.timeSpentMinutes}m</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Engagement Score</p>
                              <p className="text-xl font-bold">{child.engagementScore}%</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Last Active</p>
                              <p className="text-sm text-gray-800">
                                {new Date(child.lastActiveAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </div>

                        {child.weeklyProgress.needsSupport.length > 0 && (
                          <div>
                            <h4 className="text-lg font-semibold mb-3">Areas for Support</h4>
                            <div className="flex flex-wrap gap-2">
                              {child.weeklyProgress.needsSupport.map((area) => (
                                <Badge key={area} variant="outline" className="border-orange-300 text-orange-700">
                                  {area}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        {data.recentActivity.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Recent Family Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.recentActivity.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium" data-testid={`activity-${activity.id}-title`}>
                        {activity.childName} completed {activity.activityTitle}
                      </p>
                      <p className="text-sm text-gray-600">
                        {activity.subject} • {activity.timeSpent} minutes • {activity.mastery}% mastery
                      </p>
                      {activity.location && (
                        <p className="text-xs text-gray-500 flex items-center mt-1">
                          <Globe className="w-3 h-3 mr-1" />
                          {activity.location}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">
                        {new Date(activity.completedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Subscription Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Subscription Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-semibold">{data.subscription.plan.name}</p>
                <p className="text-gray-600">
                  {data.subscription.features.aiTutorConversations === 'unlimited' 
                    ? 'Unlimited AI conversations' 
                    : `${data.subscription.features.aiTutorConversations} AI conversations remaining`
                  }
                </p>
                <p className="text-sm text-gray-500">
                  Renews {new Date(data.subscription.currentPeriodEnd).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <Badge 
                  variant={data.subscription.status === 'active' ? 'default' : 'secondary'}
                  data-testid="badge-subscription-status"
                >
                  {data.subscription.status}
                </Badge>
                {data.subscription.plan.name !== 'Global Citizen' && (
                  <Button
                    className="mt-2 ml-4"
                    onClick={handleUpgradeSubscription}
                    data-testid="button-upgrade-subscription"
                  >
                    Upgrade Plan
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}