import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft,
  Globe, 
  Utensils, 
  DollarSign,
  BookOpen,
  Clock,
  Trophy,
  ChevronRight,
  Target,
  Users,
  CheckCircle,
  Play,
  Calendar,
  Activity,
  Star,
  FileText,
  Lightbulb,
  Palette,
  MapPin
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation, useRoute } from "wouter";

interface Child {
  id: string;
  name: string;
  age: number;
}

interface DailyActivity {
  id: string;
  day_number: number;
  activity_title: string;
  activity_description: string;
  materials_needed: string[];
  step_by_step_instructions: string[];
  learning_objectives: string[];
  estimated_time_minutes: number;
  difficulty_level: number;
  requires_adult_supervision: boolean;
  completion_points: number;
}

interface WeekData {
  id: string;
  week_number: number;
  theme: string;
  learning_objectives: string[];
  subject: string;
  age_group: string;
}

const moduleData = {
  ElectiveClimate: {
    title: "Climate Change & Environment",
    icon: Globe,
    color: "bg-green-500",
    shortName: "Climate"
  },
  ElectiveNutrition: {
    title: "Nutrition & Food Science", 
    icon: Utensils,
    color: "bg-orange-500",
    shortName: "Nutrition"
  },
  ElectiveFinance: {
    title: "Financial Literacy & Economics",
    icon: DollarSign,
    color: "bg-blue-500",
    shortName: "Finance"
  }
};

const activityTypes = {
  1: { name: 'Explore', icon: Target, description: 'Discovery and exploration activity' },
  2: { name: 'Practice', icon: Activity, description: 'Hands-on practice activity' },
  3: { name: 'Create', icon: Palette, description: 'Creative expression activity' },
  4: { name: 'Connect', icon: MapPin, description: 'Real-world application activity' },
  5: { name: 'Reflect', icon: Star, description: 'Review and assessment activity' }
};

export default function ElectiveWeek() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/electives/:module/week/:weekId");
  
  const moduleKey = params?.module as keyof typeof moduleData;
  const weekId = params?.weekId;
  const urlParams = new URLSearchParams(window.location.search);
  const childId = urlParams.get('childId');
  const weekNumber = urlParams.get('weekNumber');
  
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  const module = moduleData[moduleKey];
  const IconComponent = module?.icon;

  // Fetch children
  const { data: children = [] } = useQuery<Child[]>({
    queryKey: ["/api/children"],
  });

  // Fetch week data
  const { data: weekData, isLoading: weekLoading } = useQuery<WeekData>({
    queryKey: ["/api/curriculum/week", weekId],
    enabled: !!weekId,
  });

  // Fetch daily activities for this week
  const { data: activities = [], isLoading: activitiesLoading } = useQuery<DailyActivity[]>({
    queryKey: ["/api/curriculum/daily", weekId],
    enabled: !!weekId,
  });

  // Activity completion mutation
  const completeActivityMutation = useMutation({
    mutationFn: async (activityId: string) => {
      return apiRequest("POST", `/api/activity-progress/${childId}/${activityId}`, {
        status: 'completed'
      });
    },
    onSuccess: () => {
      // Invalidate all related progress queries
      queryClient.invalidateQueries({ queryKey: ["/api/activity-progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/curriculum/progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/curriculum/weeks"] });
    }
  });

  // Fetch progress for activities (simplified)
  const { data: activityProgress = {}, isLoading: progressLoading } = useQuery<Record<string, any>>({
    queryKey: ["/api/curriculum/activity-progress", childId, weekId],
    enabled: !!childId && !!weekId,
  });

  useEffect(() => {
    if (childId && children.length > 0) {
      const child = children.find(c => c.id === childId);
      if (child) {
        setSelectedChild(child);
      }
    }
  }, [childId, children]);

  const handleActivityStart = (activityId: string, dayNumber: number) => {
    if (childId) {
      // Navigate to activity player (reuse existing activity system)
      setLocation(`/activity/${activityId}?childId=${childId}&weekId=${weekId}&dayNumber=${dayNumber}`);
    }
  };

  const getActivityStatus = (activityId: string) => {
    return activityProgress[activityId]?.completion_status || 'not_started';
  };

  const getActivityProgress = (activityId: string) => {
    const status = getActivityStatus(activityId);
    if (status === 'completed') return 100;
    if (status === 'in_progress') return 50;
    return 0;
  };

  const completedActivities = activities.filter(activity => 
    getActivityStatus(activity.id) === 'completed'
  ).length;
  
  const weekProgress = activities.length > 0 ? Math.round((completedActivities / activities.length) * 100) : 0;

  if (!module) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-6">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="p-8 text-center">
              <h1 className="text-2xl font-bold text-foreground mb-4">Module Not Found</h1>
              <p className="text-muted-foreground mb-6">The requested elective module could not be found.</p>
              <Link href="/electives">
                <Button>Back to Electives</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!selectedChild) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-6">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="p-8 text-center">
              <h1 className="text-2xl font-bold text-foreground mb-4">Child Required</h1>
              <p className="text-muted-foreground mb-6">Please select a child to access this week.</p>
              <Link href="/electives">
                <Button>Back to Electives</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation(`/electives/${moduleKey}?childId=${childId}`)}
            data-testid="button-back-to-module"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to {module.shortName}
          </Button>
        </div>

        {/* Week Header */}
        <Card className="overflow-hidden">
          <CardHeader className={`${module.color} text-white`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 rounded-lg">
                  {IconComponent && <IconComponent className="w-8 h-8" />}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                      Week {weekNumber || weekData?.week_number}
                    </Badge>
                    {weekProgress === 100 && (
                      <CheckCircle className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <CardTitle className="text-2xl" data-testid={`text-week-${weekNumber}`}>
                    {weekData?.theme || 'Loading...'}
                  </CardTitle>
                  <CardDescription className="text-white/80 mt-2">
                    {module.title} • {selectedChild.name} (Age {selectedChild.age})
                  </CardDescription>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-white/80 text-sm">Week Progress</div>
                <div className="text-2xl font-bold text-white">{weekProgress}%</div>
                <div className="text-white/80 text-xs">{completedActivities} / {activities.length} activities</div>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-6">
            <Progress value={weekProgress} className="mb-6" />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Learning Objectives</h3>
                  <div className="space-y-2">
                    {weekData?.learning_objectives.map((objective, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <Target className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{objective}</span>
                      </div>
                    )) || (
                      <div className="space-y-2">
                        {Array.from({ length: 3 }).map((_, index) => (
                          <div key={index} className="animate-pulse">
                            <div className="h-4 bg-muted rounded w-full"></div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">This Week</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>5 Daily Activities</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span>~{activities.reduce((total, activity) => total + activity.estimated_time_minutes, 0)} minutes total</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Trophy className="w-4 h-4 text-muted-foreground" />
                      <span>{activities.reduce((total, activity) => total + activity.completion_points, 0)} points available</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Daily Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Daily Learning Activities</CardTitle>
            <CardDescription>
              Complete activities in order. Each day builds on the previous day's learning.
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid grid-cols-2 w-full max-w-md">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="activities">Activities</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {activitiesLoading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <Card key={index} className="animate-pulse">
                        <CardHeader className="space-y-2">
                          <div className="h-5 bg-muted rounded w-3/4"></div>
                          <div className="h-4 bg-muted rounded w-full"></div>
                        </CardHeader>
                      </Card>
                    ))
                  ) : (
                    activities.map((activity) => {
                      const activityType = activityTypes[activity.day_number as keyof typeof activityTypes];
                      const TypeIcon = activityType.icon;
                      const progress = getActivityProgress(activity.id);
                      const status = getActivityStatus(activity.id);
                      
                      return (
                        <Card 
                          key={activity.id}
                          className={`cursor-pointer hover:shadow-md transition-all hover:scale-[1.02] ${
                            status === 'completed' ? 'ring-2 ring-green-200 dark:ring-green-800' : ''
                          }`}
                          onClick={() => handleActivityStart(activity.id, activity.day_number)}
                          data-testid={`card-activity-day-${activity.day_number}`}
                        >
                          <CardHeader className="pb-3">
                            <div className="flex items-center gap-2 mb-2">
                              <div className={`p-2 rounded-lg ${module.color} text-white`}>
                                <TypeIcon className="w-4 h-4" />
                              </div>
                              <Badge variant="outline" className="text-xs">
                                Day {activity.day_number}
                              </Badge>
                            </div>
                            
                            <CardTitle className="text-sm leading-tight">
                              {activity.activity_title}
                            </CardTitle>
                            
                            <div className="space-y-2">
                              <div className="text-xs text-muted-foreground">
                                {activityType.name}
                              </div>
                              
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Clock className="w-3 h-3" />
                                <span>{activity.estimated_time_minutes} min</span>
                              </div>
                              
                              {progress > 0 && (
                                <div className="space-y-1">
                                  <Progress value={progress} className="h-1" />
                                  <div className="text-xs text-muted-foreground">
                                    {progress === 100 ? 'Complete' : 'In Progress'}
                                  </div>
                                </div>
                              )}
                            </div>
                          </CardHeader>
                          
                          <CardContent className="pt-0">
                            <Button 
                              size="sm" 
                              className={`w-full ${module.color} text-white`}
                              data-testid={`button-start-day-${activity.day_number}`}
                            >
                              {progress > 0 ? (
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
                    })
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="activities" className="space-y-6">
                <div className="space-y-6">
                  {activities.map((activity) => {
                    const activityType = activityTypes[activity.day_number as keyof typeof activityTypes];
                    const TypeIcon = activityType.icon;
                    const progress = getActivityProgress(activity.id);
                    const status = getActivityStatus(activity.id);
                    
                    return (
                      <Card key={activity.id} className="overflow-hidden">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${module.color} text-white`}>
                                <TypeIcon className="w-5 h-5" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <Badge variant="outline">Day {activity.day_number}</Badge>
                                  {status === 'completed' && (
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                  )}
                                </div>
                                <CardTitle className="text-lg">{activity.activity_title}</CardTitle>
                                <CardDescription className="mt-1">
                                  {activity.activity_description}
                                </CardDescription>
                              </div>
                            </div>
                            
                            <Button
                              className={module.color + ' text-white'}
                              onClick={() => handleActivityStart(activity.id, activity.day_number)}
                              data-testid={`button-detailed-start-day-${activity.day_number}`}
                            >
                              {progress > 0 ? 'Continue' : 'Start Activity'}
                            </Button>
                          </div>
                          
                          {progress > 0 && (
                            <div className="mt-4">
                              <div className="flex justify-between text-sm mb-1">
                                <span>Progress</span>
                                <span>{progress}%</span>
                              </div>
                              <Progress value={progress} />
                            </div>
                          )}
                        </CardHeader>
                        
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                              <h4 className="text-sm font-medium">Learning Objectives</h4>
                              <ul className="text-sm text-muted-foreground space-y-1">
                                {activity.learning_objectives.map((objective, index) => (
                                  <li key={index} className="flex items-start gap-2">
                                    <Lightbulb className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                    <span>{objective}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            
                            <div className="space-y-3">
                              <h4 className="text-sm font-medium">Materials Needed</h4>
                              <ul className="text-sm text-muted-foreground space-y-1">
                                {activity.materials_needed.slice(0, 5).map((material, index) => (
                                  <li key={index} className="flex items-start gap-2">
                                    <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                                    <span>{material}</span>
                                  </li>
                                ))}
                                {activity.materials_needed.length > 5 && (
                                  <li className="text-xs italic">+{activity.materials_needed.length - 5} more items...</li>
                                )}
                              </ul>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-6 text-sm text-muted-foreground pt-2 border-t">
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{activity.estimated_time_minutes} minutes</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Trophy className="w-4 h-4" />
                              <span>{activity.completion_points} points</span>
                            </div>
                            {activity.requires_adult_supervision && (
                              <div className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                <span>Adult supervision</span>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}