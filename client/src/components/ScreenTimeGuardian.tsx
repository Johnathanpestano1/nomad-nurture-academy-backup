import React, { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import {
  Clock,
  AlertCircle,
  Wifi,
  WifiOff,
  TreePine,
  Book,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  Timer,
  Sunset,
  Moon,
  Sun,
  Activity
} from 'lucide-react';

interface ScreenTimeSession {
  id: string;
  childId: string;
  startTime: Date;
  endTime?: Date;
  totalMinutes: number;
  deviceType: 'desktop' | 'tablet' | 'mobile';
  activityType: 'learning' | 'entertainment' | 'mixed';
  isActive: boolean;
}

interface ScreenTimeData {
  todayMinutes: number;
  weekMinutes: number;
  monthMinutes: number;
  dailyLimit: number;
  weeklyLimit: number;
  currentStreak: number;
  longestStreak: number;
  averageDaily: number;
  healthyDaysThisWeek: number;
  activeSessions: ScreenTimeSession[];
  upcomingBreaks: {
    type: 'warning' | 'transition' | 'limit';
    minutesUntil: number;
    message: string;
  }[];
}

interface OfflineActivity {
  id: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'outdoor' | 'creative' | 'physical' | 'social' | 'quiet';
  materials: string[];
  ageAppropriate: boolean;
  weatherIndependent: boolean;
}

interface ScreenTimeGuardianProps {
  childId: string;
  enabled?: boolean;
  onTransitionToOffline?: () => void;
  onSessionEnd?: () => void;
}

export function ScreenTimeGuardian({ 
  childId, 
  enabled = true, 
  onTransitionToOffline, 
  onSessionEnd 
}: ScreenTimeGuardianProps) {
  const { toast } = useToast();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [activeSession, setActiveSession] = useState<ScreenTimeSession | null>(null);
  const [transitionMode, setTransitionMode] = useState<'none' | 'warning' | 'graceful' | 'offline'>('none');
  const [offlineActivitiesShown, setOfflineActivitiesShown] = useState(false);
  const [sessionStartTime] = useState(new Date());

  // Fetch current screen time data
  const { data: screenTimeData, isLoading } = useQuery<ScreenTimeData>({
    queryKey: [`/api/children/${childId}/screen-time`],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/children/${childId}/screen-time`);
      return res.json();
    },
    refetchInterval: enabled ? 30000 : false, // Refresh every 30 seconds when enabled
    enabled: enabled && !!childId,
  });

  // Fetch offline activity suggestions
  const { data: offlineActivities = [] } = useQuery<OfflineActivity[]>({
    queryKey: [`/api/children/${childId}/offline-activities`],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/children/${childId}/offline-activities`);
      return res.json();
    },
    enabled: enabled && transitionMode !== 'none',
  });

  // Start screen time session mutation
  const startSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', `/api/children/${childId}/screen-time/start`, {
        deviceType: getDeviceType(),
        activityType: 'learning',
      });
      return response.json();
    },
    onSuccess: (session) => {
      setActiveSession(session);
      queryClient.invalidateQueries({ queryKey: [`/api/children/${childId}/screen-time`] });
    },
  });

  // End screen time session mutation
  const endSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      const response = await apiRequest('PUT', `/api/children/${childId}/screen-time/${sessionId}/end`);
      return response.json();
    },
    onSuccess: () => {
      setActiveSession(null);
      setTransitionMode('none');
      queryClient.invalidateQueries({ queryKey: [`/api/children/${childId}/screen-time`] });
      onSessionEnd?.();
    },
  });

  // Request extended time mutation
  const requestExtensionMutation = useMutation({
    mutationFn: async (minutes: number) => {
      const response = await apiRequest('POST', `/api/children/${childId}/screen-time/extend`, {
        sessionId: activeSession?.id,
        additionalMinutes: minutes,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Time Extended",
        description: "Additional screen time has been granted.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/children/${childId}/screen-time`] });
    },
  });

  // Calculate current session progress
  const getCurrentSessionMinutes = useCallback(() => {
    if (!activeSession) return 0;
    const now = new Date();
    const start = new Date(activeSession.startTime);
    return Math.floor((now.getTime() - start.getTime()) / (1000 * 60));
  }, [activeSession]);

  const getDeviceType = (): 'desktop' | 'tablet' | 'mobile' => {
    const width = window.innerWidth;
    if (width >= 1024) return 'desktop';
    if (width >= 768) return 'tablet';
    return 'mobile';
  };

  // Calculate time remaining and transition state
  const getTimeState = useCallback(() => {
    if (!screenTimeData || !enabled) return { remaining: 0, percentage: 0, state: 'normal' as const };

    const totalUsed = screenTimeData.todayMinutes + getCurrentSessionMinutes();
    const remaining = Math.max(0, screenTimeData.dailyLimit - totalUsed);
    const percentage = (totalUsed / screenTimeData.dailyLimit) * 100;

    let state: 'normal' | 'warning' | 'transition' | 'exceeded' = 'normal';
    if (percentage >= 100) state = 'exceeded';
    else if (percentage >= 90) state = 'transition';
    else if (percentage >= 75) state = 'warning';

    return { remaining, percentage, state, totalUsed };
  }, [screenTimeData, getCurrentSessionMinutes, enabled]);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Monitor time state and trigger transitions
  useEffect(() => {
    if (!enabled || !screenTimeData) return;

    const { state, remaining } = getTimeState();
    
    // Trigger graceful transitions based on time remaining
    const mapStateToTransitionMode = (state: string) => {
      switch (state) {
        case 'normal': return 'none';
        case 'warning': return 'warning';
        case 'transition': return 'graceful';
        case 'exceeded': return 'offline';
        default: return 'none';
      }
    };
    
    const mappedState = mapStateToTransitionMode(state);
    if (mappedState !== transitionMode) {
      setTransitionMode(mappedState);
      
      if (state === 'warning' && remaining <= 15) {
        toast({
          title: "Screen Time Warning",
          description: `${remaining} minutes remaining. Consider wrapping up your current activity.`,
          duration: 5000,
        });
      }
      
      if (state === 'transition' && remaining <= 5) {
        setOfflineActivitiesShown(true);
        toast({
          title: "Time for a Break!",
          description: "Let's explore some fun offline activities!",
          duration: 10000,
        });
        onTransitionToOffline?.();
      }
      
      if (state === 'exceeded') {
        toast({
          title: "Daily Screen Time Reached",
          description: "Great learning today! Time for offline adventures.",
          variant: "destructive",
          duration: -1, // Persistent toast
        });
      }
    }
  }, [screenTimeData, enabled, transitionMode, getTimeState, onTransitionToOffline, toast]);

  // Auto-start session when component mounts
  useEffect(() => {
    if (enabled && !activeSession && screenTimeData && getTimeState().state !== 'exceeded') {
      startSessionMutation.mutate();
    }
  }, [enabled, childId, screenTimeData]);

  const handleEndSession = () => {
    if (activeSession) {
      endSessionMutation.mutate(activeSession.id);
    }
  };

  const handleRequestExtension = (minutes: number) => {
    if (activeSession) {
      requestExtensionMutation.mutate(minutes);
    }
  };

  const getTimeStateColor = (state: string) => {
    switch (state) {
      case 'normal': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'transition': return 'bg-orange-500';
      case 'exceeded': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getTimeStateIcon = (state: string) => {
    switch (state) {
      case 'normal': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'warning': return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case 'transition': return <Timer className="w-4 h-4 text-orange-500" />;
      case 'exceeded': return <Pause className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  if (!enabled) {
    return null;
  }

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center h-24">
          <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
        </CardContent>
      </Card>
    );
  }

  const { remaining, percentage, state, totalUsed } = getTimeState();

  const getBorderColor = (state: string) => {
    switch (state) {
      case 'exceeded': return 'border-l-red-500';
      case 'transition': return 'border-l-orange-500';
      case 'warning': return 'border-l-yellow-500';
      default: return 'border-l-green-500';
    }
  };

  return (
    <div className="space-y-4" data-testid="screen-time-guardian">
      {/* Main Screen Time Status */}
      <Card className={`border-l-4 ${getBorderColor(state)}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              {getTimeStateIcon(state)}
              Screen Time Guardian
              <Badge variant={isOnline ? "default" : "secondary"} className="ml-2">
                {isOnline ? <Wifi className="w-3 h-3 mr-1" /> : <WifiOff className="w-3 h-3 mr-1" />}
                {isOnline ? 'Online' : 'Offline'}
              </Badge>
            </CardTitle>
            <div className="flex gap-2">
              {activeSession && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleEndSession}
                  disabled={endSessionMutation.isPending}
                  data-testid="button-end-session"
                >
                  <Pause className="w-4 h-4 mr-1" />
                  End Session
                </Button>
              )}
            </div>
          </div>
          <CardDescription>
            {activeSession ? (
              `Active session: ${getCurrentSessionMinutes()} minutes`
            ) : (
              'Session monitoring and offline transition management'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Time Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Today's Usage</span>
              <span className="font-medium">
                {totalUsed} / {screenTimeData?.dailyLimit || 0} minutes
              </span>
            </div>
            <Progress 
              value={Math.min(percentage, 100)} 
              className={`h-3 ${getTimeStateColor(state)}`}
              data-testid="progress-screen-time"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{remaining} minutes remaining</span>
              <span>{Math.round(percentage)}% used</span>
            </div>
          </div>

          {/* Time State Alerts */}
          {state === 'warning' && (
            <Alert className="border-yellow-200 bg-yellow-50">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <AlertTitle className="text-yellow-800">Screen Time Warning</AlertTitle>
              <AlertDescription className="text-yellow-700">
                You have {remaining} minutes left today. Consider starting to wrap up your current activity.
              </AlertDescription>
            </Alert>
          )}

          {state === 'transition' && (
            <Alert className="border-orange-200 bg-orange-50">
              <Timer className="h-4 w-4 text-orange-600" />
              <AlertTitle className="text-orange-800">Graceful Transition</AlertTitle>
              <AlertDescription className="text-orange-700">
                Time for offline activities! Check out the suggestions below.
              </AlertDescription>
            </Alert>
          )}

          {state === 'exceeded' && (
            <Alert className="border-red-200 bg-red-50">
              <Pause className="h-4 w-4 text-red-600" />
              <AlertTitle className="text-red-800">Daily Limit Reached</AlertTitle>
              <AlertDescription className="text-red-700">
                You've completed your screen time for today. Great job learning! 
                {!isOnline && " Your progress has been saved offline."}
              </AlertDescription>
            </Alert>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">This Week</div>
              <div className="font-semibold">{screenTimeData?.weekMinutes || 0}m</div>
            </div>
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">Daily Avg</div>
              <div className="font-semibold">{screenTimeData?.averageDaily || 0}m</div>
            </div>
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">Healthy Days</div>
              <div className="font-semibold">{screenTimeData?.healthyDaysThisWeek || 0}/7</div>
            </div>
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">Best Streak</div>
              <div className="font-semibold">{screenTimeData?.longestStreak || 0} days</div>
            </div>
          </div>

          {/* Extension Request (only in transition state) */}
          {state === 'transition' && activeSession && (
            <div className="flex gap-2 justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRequestExtension(10)}
                disabled={requestExtensionMutation.isPending}
                data-testid="button-extend-10"
              >
                +10 min
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRequestExtension(15)}
                disabled={requestExtensionMutation.isPending}
                data-testid="button-extend-15"
              >
                +15 min
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Offline Activities Suggestions */}
      {(state === 'transition' || state === 'exceeded' || offlineActivitiesShown) && offlineActivities.length > 0 && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <TreePine className="w-5 h-5" />
              Offline Activity Suggestions
            </CardTitle>
            <CardDescription className="text-green-700">
              Perfect alternatives for continued learning and fun!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {offlineActivities.slice(0, 3).map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-3 bg-white rounded-lg border border-green-200"
                  data-testid={`offline-activity-${activity.id}`}
                >
                  <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    {activity.category === 'outdoor' && <TreePine className="w-4 h-4 text-green-600" />}
                    {activity.category === 'creative' && <Activity className="w-4 h-4 text-green-600" />}
                    {activity.category === 'quiet' && <Book className="w-4 h-4 text-green-600" />}
                    {activity.category === 'physical' && <Play className="w-4 h-4 text-green-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-sm">{activity.title}</h4>
                      <Badge variant="secondary" className="text-xs">
                        {activity.estimatedMinutes}m
                      </Badge>
                      <Badge variant={activity.difficulty === 'easy' ? 'default' : (activity.difficulty === 'medium' ? 'secondary' : 'outline')} className="text-xs">
                        {activity.difficulty}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{activity.description}</p>
                    {activity.materials.length > 0 && (
                      <p className="text-xs text-green-600 mt-1">
                        Materials: {activity.materials.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-center mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setOfflineActivitiesShown(false)}
                data-testid="button-hide-activities"
              >
                Hide Suggestions
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default ScreenTimeGuardian;