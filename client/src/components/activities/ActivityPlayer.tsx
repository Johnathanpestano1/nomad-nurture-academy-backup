import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Clock, Star, Trophy, CheckCircle } from 'lucide-react';

// Import specific activity type players
import { HandsOnActivityPlayer } from './HandsOnActivityPlayer';
import { QuizActivityPlayer } from './QuizActivityPlayer';
import { CreativeActivityPlayer } from './CreativeActivityPlayer';
import { OutdoorActivityPlayer } from './OutdoorActivityPlayer';
import { ReadingActivityPlayer } from './ReadingActivityPlayer';

export interface Activity {
  id: string;
  moduleId: string;
  slug: string;
  kind: 'hands_on' | 'quiz' | 'creative' | 'outdoor' | 'reading' | 'recipe' | 'game';
  durationMin: number;
  content: {
    title: string;
    description: string;
    learningObjectives: string[];
    [key: string]: any;
  };
  media?: {
    images?: string[];
    videos?: string[];
    audio?: string[];
  };
  learningObjectives: string[];
  nutritionFocus?: boolean;
  culturalContext?: string;
}

interface ActivityPlayerProps {
  activity: Activity;
  childId: string;
  onComplete: (result: any) => void;
  onProgress: (progress: number) => void;
  onExit: () => void;
}

export const ActivityPlayer: React.FC<ActivityPlayerProps> = ({
  activity,
  childId,
  onComplete,
  onProgress,
  onExit
}) => {
  const { toast } = useToast();
  const [currentProgress, setCurrentProgress] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [activityResult, setActivityResult] = useState<any>(null);
  const [timeSpent, setTimeSpent] = useState(0);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    // Track time spent
    const interval = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  const handleStart = () => {
    setIsStarted(true);
    setCurrentProgress(10); // Small initial progress for starting
  };

  const handleActivityProgress = (progress: number) => {
    setCurrentProgress(progress);
    onProgress(progress);
  };

  const handleActivityComplete = (result: any) => {
    setActivityResult(result);
    setCurrentProgress(100);
    
    const finalResult = {
      ...result,
      activityId: activity.id,
      childId,
      timeSpentSeconds: timeSpent,
      completedAt: new Date().toISOString()
    };
    
    onComplete(finalResult);
    
    toast({
      title: "Activity Complete! 🎉",
      description: `Great work on "${activity.content.title}"!`,
    });
  };

  const renderActivityPlayer = () => {
    const commonProps = {
      activity,
      childId,
      onProgress: handleActivityProgress,
      onComplete: handleActivityComplete
    };

    switch (activity.kind) {
      case 'hands_on':
        return <HandsOnActivityPlayer {...commonProps} />;
      case 'quiz':
        return <QuizActivityPlayer {...commonProps} />;
      case 'creative':
        return <CreativeActivityPlayer {...commonProps} />;
      case 'outdoor':
        return <OutdoorActivityPlayer {...commonProps} />;
      case 'reading':
        return <ReadingActivityPlayer {...commonProps} />;
      default:
        return (
          <div className="text-center p-8">
            <p className="text-gray-500">
              Activity type "{activity.kind}" not yet supported.
            </p>
            <Button onClick={onExit} className="mt-4">
              Back to Activities
            </Button>
          </div>
        );
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isStarted) {
    return (
      <div className="max-w-4xl mx-auto p-6" data-testid="activity-preview">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold text-blue-600">
                  {activity.content.title}
                </CardTitle>
                <p className="text-gray-600 mt-2">
                  {activity.content.description}
                </p>
              </div>
              <Button 
                variant="outline" 
                onClick={onExit}
                data-testid="button-exit-activity"
              >
                Back
              </Button>
            </div>
            
            <div className="flex items-center gap-4 mt-4">
              <Badge variant="secondary" className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {activity.durationMin} min
              </Badge>
              <Badge 
                variant={activity.kind === 'hands_on' ? 'default' : 
                        activity.kind === 'creative' ? 'secondary' :
                        activity.kind === 'quiz' ? 'destructive' : 'outline'}
              >
                {activity.kind.replace('_', ' ').toUpperCase()}
              </Badge>
              {activity.nutritionFocus && (
                <Badge variant="outline" className="bg-green-50 text-green-700">
                  🥗 Nutrition Focus
                </Badge>
              )}
              {activity.culturalContext && (
                <Badge variant="outline" className="bg-purple-50 text-purple-700">
                  🌍 {activity.culturalContext}
                </Badge>
              )}
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-6">
              {/* Learning Objectives */}
              <div>
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  What You'll Learn
                </h3>
                <ul className="space-y-2">
                  {activity.learningObjectives.map((objective, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{objective}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Media Preview */}
              {activity.media?.images && activity.media.images.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">Preview</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {activity.media.images.slice(0, 3).map((image, index) => (
                      <div key={index} className="relative">
                        <img
                          src={image}
                          alt={`Activity preview ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Start Button */}
              <div className="flex justify-center pt-4">
                <Button 
                  size="lg" 
                  onClick={handleStart}
                  className="px-8 py-4 text-lg"
                  data-testid="button-start-activity"
                >
                  <Trophy className="w-5 h-5 mr-2" />
                  Start Activity
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6" data-testid="activity-player">
      {/* Progress Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-semibold text-gray-800">
            {activity.content.title}
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">
              Time: {formatTime(timeSpent)}
            </span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onExit}
              data-testid="button-exit-playing"
            >
              Exit
            </Button>
          </div>
        </div>
        
        <Progress 
          value={currentProgress} 
          className="h-3"
          data-testid="progress-activity"
        />
        
        <div className="flex justify-between mt-2">
          <span className="text-sm text-gray-500">Progress</span>
          <span className="text-sm font-medium">
            {Math.round(currentProgress)}%
          </span>
        </div>
      </div>

      {/* Activity Content */}
      <div className="bg-white rounded-lg shadow-sm border min-h-96">
        {renderActivityPlayer()}
      </div>

      {/* Activity Complete State */}
      {activityResult && (
        <div className="mt-6">
          <Card className="border-green-200 bg-green-50">
            <CardContent className="pt-6">
              <div className="text-center">
                <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-green-700 mb-2">
                  Activity Complete!
                </h3>
                <p className="text-gray-600 mb-4">
                  You spent {formatTime(timeSpent)} on this activity.
                </p>
                <Button onClick={onExit} data-testid="button-continue">
                  Continue Learning
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};