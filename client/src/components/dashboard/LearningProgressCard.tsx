import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { BookOpen } from 'lucide-react';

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

interface LearningProgressCardProps {
  learningProgress?: LearningProgress;
  isLoading: boolean;
}

const LearningProgressCard = React.memo<LearningProgressCardProps>(({ learningProgress, isLoading }) => {
  const timeInHours = React.useMemo(() => {
    return learningProgress ? Math.round(learningProgress.timeSpentMinutes / 60) : 0;
  }, [learningProgress?.timeSpentMinutes]);

  if (isLoading) {
    return (
      <Card className="h-auto max-h-[160px]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            Learning Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!learningProgress) {
    return (
      <Card className="h-auto max-h-[160px]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            Learning Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 text-gray-500">
            No learning data available
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600" />
          Learning Progress
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm text-gray-600">{learningProgress.overallProgress}%</span>
            </div>
            <Progress value={learningProgress.overallProgress} className="h-3" />
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-green-600">
                {learningProgress.lessonsCompleted}
              </div>
              <div className="text-xs text-gray-500">Lessons Completed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {timeInHours}h
              </div>
              <div className="text-xs text-gray-500">Time Spent</div>
            </div>
          </div>

          <div>
            <div className="text-sm font-medium mb-2">Average Score</div>
            <div className="flex items-center gap-2">
              <Progress value={learningProgress.averageScore} className="flex-1 h-2" />
              <span className="text-sm font-medium">{learningProgress.averageScore}%</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

LearningProgressCard.displayName = 'LearningProgressCard';

export default LearningProgressCard;