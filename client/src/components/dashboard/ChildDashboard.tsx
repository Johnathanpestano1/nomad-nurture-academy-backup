// client/src/components/dashboard/ChildDashboard.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Star, Trophy, Calendar, Book, Globe, Play } from 'lucide-react';
import { motion } from 'framer-motion';
// Note: BuddyPuppy and ParentAccessButton will be implemented later

interface ChildData {
  id: string;
  name: string;
  age: number;
  currentStreak: number;
  totalStars: number;
  level: number;
  todayProgress: {
    activitiesCompleted: number;
    totalActivities: number;
  };
  recentAchievements: Achievement[];
  nextActivity: Activity | null;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  iconUrl: string;
  earnedAt: string;
}

interface Activity {
  id: string;
  title: string;
  subject: string;
  estimatedMinutes: number;
  difficulty: number;
}

export default function ChildDashboard({ childId }: { childId: string }) {
  const { user } = useAuth();
  const [childData, setChildData] = useState<ChildData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChildData = async () => {
      try {
        setLoading(true);

        // Fetch child profile (using cookie-based auth)
        const childResponse = await fetch(`/api/children/${childId}`, {
          credentials: 'include',
        });

        if (!childResponse.ok) {
          throw new Error('Failed to load child profile');
        }

        const child = await childResponse.json();

        // Fetch progress data
        const progressResponse = await fetch(`/api/children/${childId}/progress`, {
          credentials: 'include',
        });

        const progress = await progressResponse.json();

        // Fetch achievements
        const achievementsResponse = await fetch(`/api/children/${childId}/achievements`, {
          credentials: 'include',
        });

        const achievements = await achievementsResponse.json();

        // Fetch daily plan
        const dailyPlanResponse = await fetch(`/api/daily-plan/${childId}`, {
          credentials: 'include',
        });

        const dailyPlan = await dailyPlanResponse.json();

        // Combine data
        setChildData({
          id: child.id,
          name: child.name,
          age: child.age,
          currentStreak: progress.currentStreak || 0,
          totalStars: progress.totalStars || 0,
          level: progress.level || 1,
          todayProgress: {
            activitiesCompleted: progress.todayCompleted || 0,
            totalActivities: dailyPlan.activities?.length || 5,
          },
          recentAchievements: achievements.slice(0, 3) || [],
          nextActivity: dailyPlan.nextActivity || null,
        });

      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (childId && user) {
      fetchChildData();
    }
  }, [childId, user]);

  const handleActivityStart = async (activityId: string) => {
    try {
      const response = await fetch(`/api/activities/${activityId}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ childId }),
      });

      if (response.ok) {
        // Navigate to activity
        window.location.href = `/learning/${activityId}`;
      }
    } catch (err) {
      console.error('Failed to start activity:', err);
    }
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

  if (!childData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-bold mb-4">No child data found</h2>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 relative">
      {/* Parent Access Button - Top Right */}
      <div className="absolute top-4 right-4 z-10">
        <Button variant="outline" className="bg-white/80">
          <Star className="w-4 h-4 mr-2" />
          Parent View
        </Button>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <div className="flex items-center justify-center space-x-4">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-2xl">
              🐕
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-felt-coffee" data-testid="text-child-welcome">
              Hi {childData.name}! 🌟
            </h1>
            <p className="text-felt-earth text-lg" data-testid="text-child-subtitle">
              Ready for today's learning adventure?
            </p>
          </div>
        </motion.div>

        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card className="bg-felt-sky/20 border-felt-sky">
            <CardContent className="p-4 text-center">
              <Star className="w-8 h-8 mx-auto mb-2 text-felt-sunset" />
              <div className="text-2xl font-bold text-felt-coffee" data-testid="stat-total-stars">
                {childData.totalStars}
              </div>
              <div className="text-sm text-felt-earth">Total Stars</div>
            </CardContent>
          </Card>

          <Card className="bg-felt-sage/20 border-felt-sage">
            <CardContent className="p-4 text-center">
              <Calendar className="w-8 h-8 mx-auto mb-2 text-felt-sage" />
              <div className="text-2xl font-bold text-felt-coffee" data-testid="stat-current-streak">
                {childData.currentStreak}
              </div>
              <div className="text-sm text-felt-earth">Day Streak</div>
            </CardContent>
          </Card>

          <Card className="bg-felt-lavender/20 border-felt-lavender">
            <CardContent className="p-4 text-center">
              <Trophy className="w-8 h-8 mx-auto mb-2 text-felt-lavender" />
              <div className="text-2xl font-bold text-felt-coffee" data-testid="stat-level">
                Level {childData.level}
              </div>
              <div className="text-sm text-felt-earth">Explorer Level</div>
            </CardContent>
          </Card>

          <Card className="bg-felt-coral/20 border-felt-coral">
            <CardContent className="p-4 text-center">
              <Book className="w-8 h-8 mx-auto mb-2 text-felt-coral" />
              <div className="text-2xl font-bold text-felt-coffee" data-testid="stat-today-progress">
                {childData.todayProgress.activitiesCompleted}/{childData.todayProgress.totalActivities}
              </div>
              <div className="text-sm text-felt-earth">Today</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Today's Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-white/80">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-felt-coffee mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Today's Progress
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-felt-earth" data-testid="text-today-activities">
                    {childData.todayProgress.activitiesCompleted} of {childData.todayProgress.totalActivities} activities completed
                  </span>
                  <span className="text-felt-coffee font-semibold" data-testid="text-today-percentage">
                    {Math.round((childData.todayProgress.activitiesCompleted / childData.todayProgress.totalActivities) * 100)}%
                  </span>
                </div>

                <Progress
                  value={(childData.todayProgress.activitiesCompleted / childData.todayProgress.totalActivities) * 100}
                  className="h-3"
                  data-testid="progress-today"
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Next Activity */}
        {childData.nextActivity && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="bg-gradient-to-r from-purple-100 to-pink-100">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-felt-coffee mb-4 flex items-center">
                  <Play className="w-5 h-5 mr-2" />
                  Up Next
                </h2>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg text-felt-coffee" data-testid="text-next-activity-title">
                      {childData.nextActivity.title}
                    </h3>
                    <p className="text-felt-earth" data-testid="text-next-activity-subject">
                      {childData.nextActivity.subject} • {childData.nextActivity.estimatedMinutes} minutes
                    </p>
                  </div>
                  <Button
                    onClick={() => handleActivityStart(childData.nextActivity!.id)}
                    className="bg-felt-coral hover:bg-felt-coral/90"
                    data-testid="button-start-activity"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Start
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Recent Achievements */}
        {childData.recentAchievements.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Card className="bg-white/80">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-felt-coffee mb-4 flex items-center">
                  <Trophy className="w-5 h-5 mr-2" />
                  Recent Achievements
                </h2>

                <div className="grid md:grid-cols-3 gap-4">
                  {childData.recentAchievements.map((achievement, index) => (
                    <Card key={achievement.id} className="bg-gradient-to-br from-yellow-50 to-orange-50">
                      <CardContent className="p-4 text-center">
                        <div className="w-12 h-12 mx-auto mb-2 bg-yellow-200 rounded-full flex items-center justify-center">
                          <Trophy className="w-6 h-6 text-yellow-600" />
                        </div>
                        <h3 className="font-semibold text-felt-coffee" data-testid={`achievement-${index}-title`}>
                          {achievement.title}
                        </h3>
                        <p className="text-xs text-felt-earth mt-1" data-testid={`achievement-${index}-description`}>
                          {achievement.description}
                        </p>
                        <Badge variant="secondary" className="mt-2 text-xs">
                          {new Date(achievement.earnedAt).toLocaleDateString()}
                        </Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="grid md:grid-cols-2 gap-4"
        >
          <Card className="bg-gradient-to-r from-blue-100 to-purple-100 hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <Globe className="w-12 h-12 mx-auto mb-4 text-blue-600" />
              <h3 className="font-bold text-lg text-felt-coffee mb-2">Explore Subjects</h3>
              <p className="text-felt-earth text-sm mb-4">
                Discover Math, Science, Languages & more!
              </p>
              <Button variant="outline" className="w-full" data-testid="button-explore-subjects">
                Start Exploring
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-100 to-teal-100 hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <Star className="w-12 h-12 mx-auto mb-4 text-green-600" />
              <h3 className="font-bold text-lg text-felt-coffee mb-2">AI Learning Buddy</h3>
              <p className="text-felt-earth text-sm mb-4">
                Chat with your personalized learning companion!
              </p>
              <Button variant="outline" className="w-full" data-testid="button-chat-buddy">
                Chat Now
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}