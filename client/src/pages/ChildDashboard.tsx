import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { useFreemium } from "@/contexts/FreemiumProvider";
import FeatureGate from "@/components/FeatureGate";
import EnhancedSubscriptionStatus from "@/components/subscription/EnhancedSubscriptionStatus";
import UsageLimitBanner from "@/components/freemium/UsageLimitBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import VoiceInteractionWidget from "@/components/voice/VoiceInteractionWidget";
import { 
  Star, 
  Trophy,
  Target,
  Sparkles,
  BookOpen,
  Play,
  Clock,
  Award,
  Globe,
  Palette,
  Calculator,
  FlaskConical,
  Heart,
  Users,
  Gamepad2,
  CheckCircle,
  Mic
} from "lucide-react";

interface Child {
  id: string;
  name: string;
  age: number;
  gradeLevel?: string;
  avatarUrl?: string;
  currentLevel: number;
  totalStars: number;
  streakDays: number;
  interests?: string[];
  learningGoals?: string;
  currentLocation?: {
    city?: string;
    country?: string;
    countryCode?: string;
    culturalContext?: string;
  } | string;
}

interface CurriculumModule {
  id: string;
  ageBand: string;
  subject: string;
  title: string;
  summary: string;
  learningObjectives: string[];
  difficulty: number;
}

interface Activity {
  id: string;
  ageBand: string;
  subject: string;
  slug: string;
  kind: 'hands_on' | 'creative' | 'reading' | 'quiz' | 'outdoor' | 'group_project' | 'virtual_experiment' | 'recipe' | 'game';
  title: string;
  durationMin: number;
  description: string;
  objectives: string[];
  content: Record<string, any>;
  difficulty: number;
}

interface ActivityProgress {
  id: string;
  activityId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  mastery: number;
  timeSpentMin: number;
}

const subjectIcons = {
  'Language Development': BookOpen,
  'English Language Arts': BookOpen,
  'Mathematical Foundations': Calculator,
  'Mathematics': Calculator,
  'Scientific Discovery': FlaskConical,
  'Science': FlaskConical,
  'Social-Emotional Development': Heart,
  'Social Studies': Users,
  'Physical Development': Target,
  'Health & Physical Education': Target,
  'Creative Arts': Palette,
  'Arts & Creativity': Palette,
  'Technology & Digital Literacy': Gamepad2,
  'World Languages': Globe,
  'nutrition': Heart
};

const kindColors = {
  'hands_on': 'bg-orange-500',
  'creative': 'bg-purple-500',
  'reading': 'bg-blue-500',
  'quiz': 'bg-green-500',
  'outdoor': 'bg-emerald-500',
  'group_project': 'bg-indigo-500',
  'virtual_experiment': 'bg-cyan-500',
  'recipe': 'bg-yellow-500',
  'game': 'bg-pink-500'
};

export default function ChildDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [activeView, setActiveView] = useState<'parent' | 'child'>('child');
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  // Fetch child profiles
  const { data: children, isLoading: childrenLoading } = useQuery({
    queryKey: ["/api/children"],
    enabled: !!user,
  });

  // Auto-select first child or user preference
  useEffect(() => {
    if (children && Array.isArray(children) && children.length > 0 && !selectedChild) {
      setSelectedChild(children[0]);
    }
  }, [children, selectedChild]);

  // Helper function to get age band from age
  const getAgeBand = (age: number): 'toddler_2_4' | 'junior_5_7' | 'tween_8_12' => {
    if (age >= 2 && age <= 4) return 'toddler_2_4';
    if (age >= 5 && age <= 7) return 'junior_5_7';
    if (age >= 8 && age <= 12) return 'tween_8_12';
    return 'toddler_2_4'; // default
  };

  // Helper function to get voice age group from age
  const getVoiceAgeGroup = (age: number): '2-4' | '5-7' | '8-12' => {
    if (age >= 2 && age <= 4) return '2-4';
    if (age >= 5 && age <= 7) return '5-7';
    if (age >= 8 && age <= 12) return '8-12';
    return '2-4'; // default
  };

  // Fetch curriculum modules for selected child
  const { data: curriculumModules, isLoading: modulesLoading } = useQuery({
    queryKey: ["/api/curriculum-modules", selectedChild ? getAgeBand(selectedChild.age) : null],
    enabled: !!selectedChild,
  });

  // Fetch activities for selected child
  const { data: activities, isLoading: activitiesLoading } = useQuery({
    queryKey: ["/api/activities", selectedChild ? getAgeBand(selectedChild.age) : null],
    enabled: !!selectedChild,
  });

  // Fetch activity progress for selected child
  const { data: activityProgress, isLoading: progressLoading } = useQuery({
    queryKey: ["/api/activity-progress", selectedChild?.id],
    enabled: !!selectedChild,
  });

  // Fetch achievements for selected child
  const { data: childAchievements, isLoading: achievementsLoading } = useQuery({
    queryKey: ["/api/children", selectedChild?.id, "achievements"],
    enabled: !!selectedChild,
  });

  // Get location-based recommendations for selected child
  const { data: locationRecommendations } = useQuery({
    queryKey: ["/api/location-recommendations", selectedChild?.id],
    enabled: !!selectedChild?.currentLocation,
  });

  // Start activity mutation
  const startActivityMutation = useMutation({
    mutationFn: async (activityId: string) => {
      return apiRequest("POST", `/api/activity-progress/${selectedChild?.id}/${activityId}`, {
        status: 'in_progress'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activity-progress"] });
    }
  });

  if (authLoading || childrenLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-coral"></div>
      </div>
    );
  }

  if (!children || !Array.isArray(children) || children.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header activeView={activeView} onViewChange={setActiveView} />
        <div className="max-w-4xl mx-auto px-4 py-16">
          <Card>
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold mb-4">No Children Found</h2>
              <p className="text-gray-600 mb-6">Create a child profile to start learning!</p>
              <Button 
                onClick={() => setLocation('/onboarding')}
                data-testid="button-add-child-profile"
              >
                Add Child Profile
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const getActivityProgress = (activityId: string) => {
    return Array.isArray(activityProgress) ? activityProgress.find((p: ActivityProgress) => p.activityId === activityId) : undefined;
  };

  const getCompletedActivitiesCount = () => {
    return Array.isArray(activityProgress) ? activityProgress.filter((p: ActivityProgress) => p.status === 'completed').length : 0;
  };

  const getTotalActivitiesCount = () => {
    return Array.isArray(activities) ? activities.length : 0;
  };

  const getProgressPercentage = () => {
    const total = getTotalActivitiesCount();
    const completed = getCompletedActivitiesCount();
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  // Calculate weekly learning time from real progress data
  const getWeeklyLearningTime = () => {
    if (!activityProgress || !Array.isArray(activityProgress)) {
      return { hours: 0, minutes: 0, display: '0m' };
    }

    // Get activities completed this week
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // Start of week
    weekStart.setHours(0, 0, 0, 0);

    const thisWeekProgress = activityProgress.filter(p => {
      const progressDate = new Date(p.completedAt || p.startedAt || Date.now());
      return progressDate >= weekStart && p.status === 'completed';
    });

    // Sum up time spent (assuming timeSpentMin field exists)
    const totalMinutes = thisWeekProgress.reduce((sum, p) => sum + (p.timeSpentMin || 5), 0); // Default 5 min per activity
    
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    if (hours > 0 && minutes > 0) {
      return { hours, minutes, display: `${hours}h ${minutes}m` };
    } else if (hours > 0) {
      return { hours, minutes, display: `${hours}h` };
    } else {
      return { hours, minutes, display: `${minutes}m` };
    }
  };

  // Get most recent achievement
  const getRecentAchievement = () => {
    if (!childAchievements || !Array.isArray(childAchievements) || childAchievements.length === 0) {
      return { name: 'Start Learning!', description: 'Complete your first activity to earn badges' };
    }
    
    // Sort by date and get most recent
    const sortedAchievements = [...childAchievements].sort((a, b) => 
      new Date(b.earnedAt || b.createdAt || 0).getTime() - new Date(a.earnedAt || a.createdAt || 0).getTime()
    );
    
    return sortedAchievements[0];
  };

  const weeklyTime = getWeeklyLearningTime();
  const recentAchievement = getRecentAchievement();

  const handleStartActivity = (activity: Activity) => {
    startActivityMutation.mutate(activity.id);
    // In a real app, navigate to activity player
    console.log(`Starting activity: ${activity.title}`);
  };

  const getSubjectIcon = (subject: string) => {
    const IconComponent = subjectIcons[subject as keyof typeof subjectIcons] || BookOpen;
    return IconComponent;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header activeView={activeView} onViewChange={setActiveView} />

      {/* Child Selection & Welcome */}
      <section className="py-8 bg-gradient-to-br from-primary-purple to-coral-pink text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-4 mb-6 md:mb-0">
              <Avatar className="w-16 h-16 border-4 border-white">
                <AvatarImage src={selectedChild?.avatarUrl} alt={selectedChild?.name} />
                <AvatarFallback className="bg-white text-primary-purple font-bold text-xl">
                  {selectedChild?.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="font-nunito font-bold text-2xl lg:text-3xl" data-testid="text-child-welcome">
                  Hi {selectedChild?.name}! 👋
                </h1>
                <div className="space-y-1">
                  <p className="text-white/90" data-testid="text-child-subtitle">
                    Ready for today's learning adventure? (Age {selectedChild?.age})
                  </p>
                  {selectedChild?.currentLocation && (
                    <div className="flex items-center gap-2" data-testid="location-display">
                      <Globe className="w-4 h-4 text-white/80" />
                      <span className="text-white/90 text-sm">
                        Worldschooling in {typeof selectedChild.currentLocation === 'object' 
                          ? `${selectedChild.currentLocation.city || ''}, ${selectedChild.currentLocation.country || ''}`.trim().replace(/^,\s*/, '')
                          : selectedChild.currentLocation || 'Unknown'
                        }
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Child Stats */}
            <div className="flex space-x-6">
              <div className="text-center">
                <div className="bg-white/20 rounded-lg p-3 mb-2">
                  <Star className="w-6 h-6 text-yellow-300 mx-auto" />
                </div>
                <p className="text-sm font-semibold">{selectedChild?.totalStars || 0}</p>
                <p className="text-xs text-white/80">Stars</p>
              </div>
              <div className="text-center">
                <div className="bg-white/20 rounded-lg p-3 mb-2">
                  <Trophy className="w-6 h-6 text-orange-300 mx-auto" />
                </div>
                <p className="text-sm font-semibold">{selectedChild?.currentLevel || 1}</p>
                <p className="text-xs text-white/80">Level</p>
              </div>
              <div className="text-center">
                <div className="bg-white/20 rounded-lg p-3 mb-2">
                  <Target className="w-6 h-6 text-green-300 mx-auto" />
                </div>
                <p className="text-sm font-semibold">{selectedChild?.streakDays || 0}</p>
                <p className="text-xs text-white/80">Day Streak</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Worldschooling Location Context */}
      {selectedChild?.currentLocation && locationRecommendations && (
        <section className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-blue-800">
                  <MapPin className="w-5 h-5" />
                  <span data-testid="text-location-context">Location-Based Learning</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {locationRecommendations.recommendations?.cultural?.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-purple-700 mb-2 flex items-center gap-1">
                        <Star className="w-4 h-4" />
                        Cultural
                      </h4>
                      <div className="space-y-1" data-testid="cultural-activities">
                        {locationRecommendations.recommendations.cultural.slice(0, 2).map((activity: string, index: number) => (
                          <div key={index} className="text-sm text-gray-700 bg-white rounded px-2 py-1">
                            {activity}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {locationRecommendations.recommendations?.outdoor?.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-green-700 mb-2 flex items-center gap-1">
                        <Target className="w-4 h-4" />
                        Outdoor
                      </h4>
                      <div className="space-y-1" data-testid="outdoor-activities">
                        {locationRecommendations.recommendations.outdoor.slice(0, 2).map((activity: string, index: number) => (
                          <div key={index} className="text-sm text-gray-700 bg-white rounded px-2 py-1">
                            {activity}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {locationRecommendations.recommendations?.language?.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-blue-700 mb-2 flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        Language
                      </h4>
                      <div className="space-y-1" data-testid="language-activities">
                        {locationRecommendations.recommendations.language.slice(0, 2).map((activity: string, index: number) => (
                          <div key={index} className="text-sm text-gray-700 bg-white rounded px-2 py-1">
                            {activity}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* Progress Overview */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-primary-purple" />
                <span>Learning Progress</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-gray-600 mb-2">Overall Progress</p>
                  <Progress value={getProgressPercentage()} className="mb-2" />
                  <p className="text-sm font-semibold">
                    {getCompletedActivitiesCount()} of {getTotalActivitiesCount()} activities completed
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-2">This Week</p>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="font-semibold" data-testid="text-weekly-time">
                      {progressLoading ? "Loading..." : weeklyTime.display}
                    </span>
                    <span className="text-sm text-gray-600">learning time</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-2">Recent Achievements</p>
                  <div className="flex items-center space-x-2">
                    <Award className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm" data-testid="text-recent-achievement">
                      {achievementsLoading ? "Loading..." : (recentAchievement.name || recentAchievement.title || "No achievements yet")}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Learning Modules */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-nunito font-bold text-3xl text-gray-900 mb-4" data-testid="text-subjects-title">
              Learning Subjects
            </h2>
            <p className="text-xl text-gray-600" data-testid="text-subjects-subtitle">
              Explore different subjects at your own pace
            </p>
          </div>

          {modulesLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-4 w-full mb-4" />
                    <Skeleton className="h-20 w-full mb-4" />
                    <Skeleton className="h-8 w-24" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.isArray(curriculumModules) && curriculumModules.map((module: CurriculumModule) => {
                const IconComponent = getSubjectIcon(module.subject);
                const moduleActivities = Array.isArray(activities) ? activities.filter((a: Activity) => a.subject === module.subject) : [];
                const completedActivities = moduleActivities.filter((a: Activity) => {
                  const progress = getActivityProgress(a.id);
                  return progress?.status === 'completed';
                });

                return (
                  <Card key={module.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="bg-primary-purple/10 p-3 rounded-lg">
                          <IconComponent className="w-6 h-6 text-primary-purple" />
                        </div>
                        <Badge variant="outline">
                          Level {module.difficulty}
                        </Badge>
                      </div>
                      
                      <h3 className="font-nunito font-bold text-lg mb-2" data-testid={`module-${module.id}-title`}>
                        {module.title}
                      </h3>
                      
                      <p className="text-sm text-gray-600 mb-4" data-testid={`module-${module.id}-summary`}>
                        {module.summary}
                      </p>

                      <div className="mb-4">
                        <div className="flex justify-between text-sm mb-2">
                          <span>Progress</span>
                          <span>{completedActivities.length}/{moduleActivities.length}</span>
                        </div>
                        <Progress 
                          value={moduleActivities.length > 0 ? (completedActivities.length / moduleActivities.length) * 100 : 0} 
                        />
                      </div>

                      <Button 
                        className="w-full" 
                        variant={completedActivities.length === moduleActivities.length ? "outline" : "default"}
                        data-testid={`module-${module.id}-button`}
                      >
                        {completedActivities.length === moduleActivities.length ? (
                          <>
                            <Trophy className="w-4 h-4 mr-2" />
                            Completed!
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 mr-2" />
                            Continue Learning
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Quick Activities */}
      <section className="py-8 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-nunito font-bold text-3xl text-gray-900 mb-4" data-testid="text-activities-title">
              Quick Activities
            </h2>
            <p className="text-xl text-gray-600" data-testid="text-activities-subtitle">
              Jump into a quick learning activity!
            </p>
          </div>

          {activitiesLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-8 w-full mb-2" />
                    <Skeleton className="h-6 w-16" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.isArray(activities) && activities.slice(0, 8).map((activity: Activity) => {
                const progress = getActivityProgress(activity.id);
                const colorClass = kindColors[activity.kind] || 'bg-gray-500';
                
                return (
                  <Card key={activity.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <Badge className={`${colorClass} text-white text-xs`}>
                          {activity.kind.replace('_', ' ')}
                        </Badge>
                        <span className="text-xs text-gray-500 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {activity.durationMin}m
                        </span>
                      </div>
                      
                      <h4 className="font-semibold text-sm mb-2" data-testid={`activity-${activity.id}-title`}>
                        {activity.title}
                      </h4>
                      
                      <Button 
                        size="sm" 
                        className="w-full"
                        onClick={() => handleStartActivity(activity)}
                        disabled={startActivityMutation.isPending}
                        data-testid={`activity-${activity.id}-button`}
                      >
                        {progress?.status === 'completed' ? (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Done
                          </>
                        ) : progress?.status === 'in_progress' ? (
                          <>
                            <Play className="w-3 h-3 mr-1" />
                            Continue
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3 mr-1" />
                            Start
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />
      
      {/* AI Voice Assistant - Floating Widget */}
      {/* 🚀 LAUNCH-READY FEATURE GATING - Voice Interactions for Global Citizen only */}
      {selectedChild && (
        <FeatureGate
          feature="voiceInteractions"
          gracefulDegradation={true}
          fallback={
            <div className="fixed bottom-6 right-6 z-50">
              <Card className="bg-blue-50 border-2 border-blue-200">
                <CardContent className="p-4">
                  <div className="text-center space-y-2">
                    <Mic className="w-6 h-6 text-blue-500 mx-auto" />
                    <p className="text-sm text-blue-900 font-medium">Voice Learning</p>
                    <p className="text-xs text-blue-700">Upgrade to Global Citizen for voice interactions</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          }
        >
          <div className="fixed bottom-6 right-6 z-50">
            <Card className="bg-white shadow-lg border-2 border-primary-purple">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-primary-purple" />
                    <span className="text-sm font-semibold text-gray-700">
                      AI Helper
                    </span>
                  </div>
                </div>
                
                <VoiceInteractionWidget
                  ageGroup={getVoiceAgeGroup(selectedChild.age)}
                  childId={selectedChild.id}
                  tier="global_citizen"
                  context="Child Dashboard - Learning Activities"
                  country="Global"
                  onTranscript={(text) => {
                    console.log('Child said:', text);
                    // Could be used for voice navigation or questions
                  }}
                  onSpeechStart={() => {
                    console.log('Child started speaking');
                  }}
                  onSpeechEnd={() => {
                    console.log('Child finished speaking');
                  }}
                />
              </CardContent>
            </Card>
          </div>
        </FeatureGate>
      )}
    </div>
  );
}