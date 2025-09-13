import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  Lock,
  Play,
  Calendar,
  Activity
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation, useRoute } from "wouter";

interface Child {
  id: string;
  name: string;
  age: number;
}

interface CurriculumWeek {
  id: string;
  week_number: number;
  theme: string;
  learning_objectives: string[];
  is_offline_ready: boolean;
  pack_priority: number;
}

interface CurriculumProgress {
  totalWeeks: number;
  completedWeeks: number;
  totalActivities: number;
  completedActivities: number;
  progressPercentage: number;
}

const moduleData = {
  ElectiveClimate: {
    title: "Climate Change & Environment",
    icon: Globe,
    color: "bg-green-500",
    description: "Explore climate science, environmental protection, and sustainable living through hands-on activities and global perspectives.",
    skills: ["Environmental awareness", "Climate science", "Sustainability practices", "Conservation methods"],
    themes: ["Weather & Climate", "Ecosystems", "Renewable Energy", "Conservation Action"]
  },
  ElectiveNutrition: {
    title: "Nutrition & Food Science", 
    icon: Utensils,
    color: "bg-orange-500",
    description: "Discover the science of nutrition, food systems, and healthy eating through cultural exploration and practical cooking.",
    skills: ["Nutrition knowledge", "Food safety", "Cultural awareness", "Cooking skills"],
    themes: ["Food Groups", "Cultural Cuisines", "Food Science", "Healthy Habits"]
  },
  ElectiveFinance: {
    title: "Financial Literacy & Economics",
    icon: DollarSign,
    color: "bg-blue-500", 
    description: "Build financial literacy skills including money management, economics basics, and entrepreneurship concepts.",
    skills: ["Money management", "Economic thinking", "Decision making", "Goal setting"],
    themes: ["Money Basics", "Saving & Spending", "Economics", "Entrepreneurship"]
  }
};

export default function ElectiveModule() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/electives/:module");
  
  const moduleKey = params?.module as keyof typeof moduleData;
  const urlParams = new URLSearchParams(window.location.search);
  const childId = urlParams.get('childId');
  
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);

  const module = moduleData[moduleKey];
  const IconComponent = module?.icon;

  // Fetch children
  const { data: children = [], isLoading: childrenLoading } = useQuery<Child[]>({
    queryKey: ["/api/children"],
  });

  // Fetch curriculum weeks for this module
  const { data: weeks = [], isLoading: weeksLoading } = useQuery<CurriculumWeek[]>({
    queryKey: ["/api/curriculum/weeks", selectedChild?.age, moduleKey],
    enabled: !!selectedChild && !!moduleKey,
  });

  // Fetch progress for this module  
  const { data: progress, isLoading: progressLoading } = useQuery<CurriculumProgress>({
    queryKey: ["/api/curriculum/progress", childId, selectedChild?.age, moduleKey],
    enabled: !!childId && !!selectedChild && !!moduleKey,
  });

  useEffect(() => {
    if (childId && children.length > 0) {
      const child = children.find(c => c.id === childId);
      if (child) {
        setSelectedChild(child);
      }
    }
  }, [childId, children]);

  const handleWeekSelect = (weekId: string, weekNumber: number) => {
    if (childId) {
      setLocation(`/electives/${moduleKey}/week/${weekId}?childId=${childId}&weekNumber=${weekNumber}`);
    }
  };

  const getWeekStatus = (weekNumber: number) => {
    if (!progress) return 'locked';
    
    // Week 1 is always unlocked
    if (weekNumber === 1) return 'available';
    
    // Calculate if previous week is completed (simplified logic)
    const previousWeekCompleted = progress.completedWeeks >= (weekNumber - 1);
    if (previousWeekCompleted) return 'available';
    
    return 'locked';
  };

  const getWeekProgress = (weekNumber: number) => {
    // Simplified progress calculation
    if (!progress) return 0;
    if (weekNumber <= progress.completedWeeks) return 100;
    if (weekNumber === progress.completedWeeks + 1) {
      // Current week - show partial progress
      return Math.min(80, (progress.completedActivities % 5) * 20);
    }
    return 0;
  };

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

  // Show loading while children are being fetched
  if (childrenLoading || (childId && !selectedChild)) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-6">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="p-8 text-center">
              <h1 className="text-2xl font-bold text-foreground mb-4">Loading...</h1>
              <p className="text-muted-foreground mb-6">Please wait while we load your child's information.</p>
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
              <p className="text-muted-foreground mb-6">Please select a child to access this elective module.</p>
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
            onClick={() => setLocation('/electives')}
            data-testid="button-back-to-electives"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Electives
          </Button>
        </div>

        {/* Module Header */}
        <Card className="overflow-hidden">
          <CardHeader className={`${module.color} text-white`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 rounded-lg">
                  {IconComponent && <IconComponent className="w-8 h-8" />}
                </div>
                <div>
                  <CardTitle className="text-2xl" data-testid={`text-module-${moduleKey.toLowerCase()}`}>
                    {module.title}
                  </CardTitle>
                  <CardDescription className="text-white/80 mt-2">
                    For {selectedChild.name} (Age {selectedChild.age})
                  </CardDescription>
                </div>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">About This Module</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {module.description}
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Key Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {module.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Learning Themes</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {module.themes.map((theme, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                        <Target className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium">{theme}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Progress Overview */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Learning Progress</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {progressLoading ? (
                      <div className="animate-pulse space-y-3">
                        <div className="h-4 bg-muted rounded w-3/4"></div>
                        <div className="h-2 bg-muted rounded"></div>
                        <div className="h-4 bg-muted rounded w-1/2"></div>
                      </div>
                    ) : progress ? (
                      <>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Overall Progress</span>
                            <span className="font-medium">{progress.progressPercentage}%</span>
                          </div>
                          <Progress value={progress.progressPercentage} className="h-2" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <div className="font-medium">{progress.completedWeeks} / {progress.totalWeeks}</div>
                              <div className="text-muted-foreground">Weeks</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Activity className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <div className="font-medium">{progress.completedActivities} / {progress.totalActivities}</div>
                              <div className="text-muted-foreground">Activities</div>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <Alert>
                        <AlertDescription>
                          Start your first week to begin tracking progress!
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Curriculum */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">52-Week Learning Journey</CardTitle>
            <CardDescription>
              Complete activities at your own pace. Each week contains 5 hands-on learning activities.
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            {weeksLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Card key={index} className="animate-pulse">
                    <CardHeader className="space-y-2">
                      <div className="h-5 bg-muted rounded w-3/4"></div>
                      <div className="h-4 bg-muted rounded w-full"></div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : weeks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {weeks.slice(0, 12).map((week) => {
                  const status = getWeekStatus(week.week_number);
                  const weekProgress = getWeekProgress(week.week_number);
                  const isLocked = status === 'locked';
                  
                  return (
                    <Card 
                      key={week.id}
                      className={`cursor-pointer hover:shadow-md transition-all ${
                        isLocked ? 'opacity-60' : 'hover:scale-[1.02]'
                      }`}
                      onClick={() => !isLocked && handleWeekSelect(week.id, week.week_number)}
                      data-testid={`card-week-${week.week_number}`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                Week {week.week_number}
                              </Badge>
                              {weekProgress === 100 && (
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              )}
                              {isLocked && (
                                <Lock className="w-4 h-4 text-muted-foreground" />
                              )}
                            </div>
                            <CardTitle className="text-base leading-tight">
                              {week.theme}
                            </CardTitle>
                          </div>
                          {!isLocked && (
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>
                        
                        {weekProgress > 0 && (
                          <div className="space-y-1">
                            <Progress value={weekProgress} className="h-1" />
                            <div className="text-xs text-muted-foreground">
                              {weekProgress === 100 ? 'Completed' : `${Math.round(weekProgress)}% complete`}
                            </div>
                          </div>
                        )}
                      </CardHeader>
                      
                      <CardContent className="pt-0">
                        <div className="space-y-2">
                          <div className="text-sm text-muted-foreground">
                            {week.learning_objectives.slice(0, 2).map((objective, index) => (
                              <div key={index} className="flex items-start gap-2">
                                <div className="w-1 h-1 bg-muted-foreground rounded-full mt-2 flex-shrink-0"></div>
                                <span className="leading-tight">{objective}</span>
                              </div>
                            ))}
                          </div>
                          
                          <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>5 activities</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <BookOpen className="w-3 h-3" />
                              <span>{week.is_offline_ready ? 'Offline ready' : 'Online'}</span>
                            </div>
                          </div>
                        </div>
                        
                        {!isLocked && (
                          <Button 
                            size="sm" 
                            className={`w-full mt-3 ${module.color} text-white`}
                            data-testid={`button-start-week-${week.week_number}`}
                          >
                            {weekProgress > 0 ? (
                              <>
                                <Play className="w-3 h-3 mr-1" />
                                Continue
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3 mr-1" />
                                Start Week
                              </>
                            )}
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
                
                {weeks.length > 12 && (
                  <Card className="flex items-center justify-center border-2 border-dashed border-muted-foreground/30">
                    <CardContent className="text-center p-6">
                      <div className="text-muted-foreground">
                        <Calendar className="w-8 h-8 mx-auto mb-2" />
                        <div className="font-medium">+{weeks.length - 12} more weeks</div>
                        <div className="text-sm">Complete current weeks to unlock</div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <Alert>
                <AlertDescription>
                  Curriculum content is being generated for this module. Please check back soon!
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}