import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Star, 
  TrendingUp, 
  Target, 
  Calendar, 
  Award,
  Zap,
  BookOpen,
  Brain,
  Globe
} from 'lucide-react';

interface ProgressData {
  overallProgress: number;
  totalStars: number;
  currentLevel: number;
  nextLevelRequiredStars: number;
  weeklyStreak: number;
  modulesCompleted: number;
  totalModules: number;
  subjectProgress: {
    subject: string;
    progress: number;
    color: string;
  }[];
  recentAchievements: {
    title: string;
    earnedAt: string;
    points: number;
  }[];
  learningStats: {
    totalTimeMinutes: number;
    activitiesCompleted: number;
    averageScore: number;
    culturalExperiences: number;
  };
}

interface ProgressTrackerProps {
  childName: string;
  progressData: ProgressData;
  showDetailed?: boolean;
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  childName,
  progressData,
  showDetailed = true
}) => {
  const {
    overallProgress,
    totalStars,
    currentLevel,
    nextLevelRequiredStars,
    weeklyStreak,
    modulesCompleted,
    totalModules,
    subjectProgress,
    recentAchievements,
    learningStats
  } = progressData;

  const progressToNextLevel = ((totalStars % nextLevelRequiredStars) / nextLevelRequiredStars) * 100;

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getLevelBadgeColor = (level: number) => {
    if (level >= 10) return 'bg-purple-100 text-purple-700';
    if (level >= 5) return 'bg-blue-100 text-blue-700';
    return 'bg-green-100 text-green-700';
  };

  const getStreakEmoji = (streak: number) => {
    if (streak >= 7) return '🔥';
    if (streak >= 3) return '⭐';
    if (streak >= 1) return '📚';
    return '💤';
  };

  return (
    <div className="space-y-6" data-testid="progress-tracker">
      {/* Header Card with Overall Progress */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-full shadow-sm">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <span className="text-2xl font-bold text-gray-800">
                {childName}'s Learning Journey
              </span>
              <p className="text-gray-600 text-sm font-normal">
                Keep up the great work! 🌟
              </p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {/* Level & Stars */}
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Award className="w-6 h-6 text-yellow-500" />
                <Badge className={`text-lg px-3 py-1 ${getLevelBadgeColor(currentLevel)}`}>
                  Level {currentLevel}
                </Badge>
              </div>
              <div className="flex items-center justify-center gap-1">
                <Star className="w-4 h-4 text-yellow-500" />
                <span className="font-bold text-lg">{totalStars}</span>
                <span className="text-gray-500 text-sm">stars</span>
              </div>
              <Progress 
                value={progressToNextLevel} 
                className="mt-2 h-2"
                data-testid="progress-level"
              />
              <p className="text-xs text-gray-500 mt-1">
                {nextLevelRequiredStars - (totalStars % nextLevelRequiredStars)} stars to Level {currentLevel + 1}
              </p>
            </div>

            {/* Weekly Streak */}
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Zap className="w-6 h-6 text-orange-500" />
                <span className="text-2xl">{getStreakEmoji(weeklyStreak)}</span>
              </div>
              <div className="font-bold text-lg">{weeklyStreak} Days</div>
              <p className="text-gray-500 text-sm">Learning Streak</p>
            </div>

            {/* Modules Progress */}
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <BookOpen className="w-6 h-6 text-green-500" />
                <span className="text-lg font-bold">
                  {modulesCompleted}/{totalModules}
                </span>
              </div>
              <div className="text-gray-500 text-sm">Modules Complete</div>
              <Progress 
                value={(modulesCompleted / totalModules) * 100} 
                className="mt-2 h-2"
                data-testid="progress-modules"
              />
            </div>

            {/* Overall Progress */}
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Target className="w-6 h-6 text-purple-500" />
                <span className="text-lg font-bold">{Math.round(overallProgress)}%</span>
              </div>
              <div className="text-gray-500 text-sm">Overall Progress</div>
              <Progress 
                value={overallProgress} 
                className="mt-2 h-2"
                data-testid="progress-overall"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {showDetailed && (
        <>
          {/* Subject Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-600" />
                Subject Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {subjectProgress.map((subject, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-700">
                        {subject.subject}
                      </span>
                      <Badge className={`${subject.color} text-xs`}>
                        {Math.round(subject.progress)}%
                      </Badge>
                    </div>
                    <Progress 
                      value={subject.progress} 
                      className="h-2"
                      data-testid={`progress-subject-${index}`}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Learning Stats */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="w-5 h-5 text-green-600" />
                  Learning Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total Learning Time</span>
                    <span className="font-semibold">
                      {formatTime(learningStats.totalTimeMinutes)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Activities Completed</span>
                    <span className="font-semibold">
                      {learningStats.activitiesCompleted}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Average Score</span>
                    <span className="font-semibold">
                      {Math.round(learningStats.averageScore)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 flex items-center gap-1">
                      <Globe className="w-4 h-4" />
                      Cultural Experiences
                    </span>
                    <span className="font-semibold">
                      {learningStats.culturalExperiences}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Achievements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Award className="w-5 h-5 text-yellow-600" />
                  Recent Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentAchievements.length > 0 ? (
                    recentAchievements.slice(0, 4).map((achievement, index) => (
                      <div 
                        key={index} 
                        className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-2">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <div>
                            <p className="font-medium text-sm text-gray-800">
                              {achievement.title}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(achievement.earnedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          +{achievement.points}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4">
                      <Award className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">
                        Complete activities to earn achievements!
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Motivational Message */}
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <CardContent className="pt-6">
              <div className="text-center">
                {weeklyStreak >= 7 && (
                  <div>
                    <p className="text-lg font-semibold text-green-700 mb-2">
                      🔥 Amazing! You're on fire with a {weeklyStreak}-day streak!
                    </p>
                    <p className="text-sm text-gray-600">
                      Consistent learning is the key to success. Keep it up!
                    </p>
                  </div>
                )}
                
                {weeklyStreak >= 3 && weeklyStreak < 7 && (
                  <div>
                    <p className="text-lg font-semibold text-blue-700 mb-2">
                      ⭐ Great job! You're building a strong learning habit!
                    </p>
                    <p className="text-sm text-gray-600">
                      Can you reach a 7-day streak? You're almost there!
                    </p>
                  </div>
                )}
                
                {weeklyStreak < 3 && overallProgress > 50 && (
                  <div>
                    <p className="text-lg font-semibold text-purple-700 mb-2">
                      🌟 You're making excellent progress!
                    </p>
                    <p className="text-sm text-gray-600">
                      Try to learn a little bit each day to build your streak!
                    </p>
                  </div>
                )}

                {overallProgress <= 50 && (
                  <div>
                    <p className="text-lg font-semibold text-blue-700 mb-2">
                      🚀 Your learning adventure is just beginning!
                    </p>
                    <p className="text-sm text-gray-600">
                      Every expert was once a beginner. Keep exploring and learning!
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};