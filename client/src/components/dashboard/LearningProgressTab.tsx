import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Target, BookOpen, Star, Clock } from 'lucide-react';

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

interface LearningProgressTabProps {
  learningProgress?: LearningProgress;
  isLoading: boolean;
}

const LearningProgressTab = React.memo<LearningProgressTabProps>(({ learningProgress, isLoading }) => {
  const timeStats = React.useMemo(() => {
    if (!learningProgress) return { hours: 0, minutes: 0 };
    const hours = Math.floor(learningProgress.timeSpentMinutes / 60);
    const minutes = learningProgress.timeSpentMinutes % 60;
    return { hours, minutes };
  }, [learningProgress?.timeSpentMinutes]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="animate-pulse space-y-4">
              <div className="h-6 bg-gray-200 rounded w-1/3"></div>
              <div className="h-8 bg-gray-200 rounded"></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="h-12 bg-gray-200 rounded"></div>
                <div className="h-12 bg-gray-200 rounded"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!learningProgress) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">No learning progress data available</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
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
            <div className="text-2xl font-bold">
              {timeStats.hours}h {timeStats.minutes}m
            </div>
            <p className="text-xs text-muted-foreground">Learning time</p>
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
            <p className="text-xs text-muted-foreground">Excellent progress!</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
});

LearningProgressTab.displayName = 'LearningProgressTab';

export default LearningProgressTab;