import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import LearningActivities from "@/components/child/learning-activities";
import AchievementPassport from "@/components/child/achievement-passport";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Star, 
  Trophy,
  Target,
  Sparkles,
  BookOpen,
  Play,
  Settings,
  Eye,
  EyeOff,
  Shield
} from "lucide-react";

export default function ChildLearning() {
  const { user, isLoading: authLoading } = useAuth();
  const [activeView, setActiveView] = useState<'parent' | 'child'>('child');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showParentAccess, setShowParentAccess] = useState(false);
  const [parentPassword, setParentPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedChild, setSelectedChild] = useState<any>(null);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [urlChildName, setUrlChildName] = useState<string | null>(null);

  const { data: childProfiles, isLoading: profilesLoading } = useQuery<any[]>({
    queryKey: ["/api/child-profiles"],
    enabled: !!user,
  });

  // Get activity progress for selected child
  const { data: activityProgress, isLoading: progressLoading } = useQuery<any[]>({
    queryKey: ["/api/activity-progress", selectedChild?.id],
    enabled: !!selectedChild,
  });

  // Get achievements for selected child
  const { data: achievements, isLoading: achievementsLoading } = useQuery<any[]>({
    queryKey: ["/api/children", selectedChild?.id, "achievements"],
    enabled: !!selectedChild,
  });

  // Auto-select first child and handle first-time user parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const childIdParam = urlParams.get('childId');
    const childNameParam = urlParams.get('childName');
    const firstTimeParam = urlParams.get('first');
    
    console.log('URL params:', { childIdParam, childNameParam, firstTimeParam });
    
    // Store child name from URL for immediate display
    if (childNameParam && !urlChildName) {
      setUrlChildName(decodeURIComponent(childNameParam));
    }
    
    if (firstTimeParam === 'true') {
      setIsFirstTime(true);
    }
    
    if (childProfiles && Array.isArray(childProfiles) && childProfiles.length > 0 && !selectedChild) {
      // Select child based on URL param or first child
      let child = null;
      
      if (childIdParam && childIdParam !== 'undefined') {
        child = childProfiles.find(c => c.id === childIdParam);
        console.log('Found child by ID:', child);
      }
      
      // Fallback to first child if not found by ID
      if (!child) {
        child = childProfiles[0];
        console.log('Using first child as fallback:', child);
      }
      
      if (child) {
        setSelectedChild(child);
        
        if (firstTimeParam === 'true') {
          // Show welcome message and suggest first lesson
          const displayName = child.name || urlChildName || 'Explorer';
          setTimeout(() => {
            toast({
              title: `Welcome to your learning adventure, ${displayName}! 🌟`,
              description: "Your personalized lessons are ready. Look for the 'Start First Lesson' button to begin!",
            });
          }, 1000);
          
          // Remove the parameter from URL after a delay
          setTimeout(() => {
            const newUrl = window.location.pathname;
            window.history.replaceState({}, '', newUrl);
          }, 2000);
        }
      }
    }
  }, [childProfiles, selectedChild, toast, urlChildName]);

  // Parent access verification
  const verifyParentPasswordMutation = useMutation({
    mutationFn: async ({ password }: { password: string }) => {
      return await apiRequest('POST', '/api/parent-dashboard/verify-password', {
        password
      });
    },
    onSuccess: () => {
      setShowParentAccess(false);
      setParentPassword('');
      toast({
        title: "Access Granted! 🔓",
        description: "Redirecting to parent dashboard...",
      });
      setTimeout(() => {
        setLocation('/parent-dashboard');
      }, 1000);
    },
    onError: () => {
      toast({
        title: "Access Denied",
        description: "Incorrect password. Please try again.",
        variant: "destructive"
      });
      setParentPassword('');
    }
  });

  const handleParentAccess = () => {
    setShowParentAccess(true);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parentPassword.length >= 6) {
      verifyParentPasswordMutation.mutate({ password: parentPassword });
    } else {
      toast({
        title: "Invalid Password",
        description: "Password must be at least 6 characters.",
        variant: "destructive"
      });
    }
  };

  // Calculate daily goals progress
  const calculateDailyProgress = () => {
    if (!activityProgress || !Array.isArray(activityProgress)) {
      return {
        math: { completed: false, status: 'Not Started' },
        reading: { completed: false, status: 'Not Started' },
        science: { completed: false, status: 'Not Started' },
        total: 0,
        completed: 0
      };
    }

    // Count activities completed today by subject
    const today = new Date().toDateString();
    const todayProgress = activityProgress.filter(p => {
      const progressDate = new Date(p.completedAt || p.startedAt || Date.now()).toDateString();
      return progressDate === today && p.status === 'completed';
    });

    const mathCompleted = todayProgress.some(p => p.subject === 'Mathematics' || p.subject === 'Math');
    const readingCompleted = todayProgress.some(p => p.subject === 'Language Development' || p.subject === 'Reading');
    const scienceCompleted = todayProgress.some(p => p.subject === 'Science' || p.subject === 'Scientific Discovery');

    const completedCount = [mathCompleted, readingCompleted, scienceCompleted].filter(Boolean).length;

    return {
      math: { completed: mathCompleted, status: mathCompleted ? 'Complete!' : 'Ready to Start' },
      reading: { completed: readingCompleted, status: readingCompleted ? 'Complete!' : 'Ready to Start' },
      science: { completed: scienceCompleted, status: scienceCompleted ? 'Complete!' : 'Ready to Start' },
      total: 3,
      completed: completedCount
    };
  };

  const dailyProgress = calculateDailyProgress();

  if (authLoading || profilesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-coral"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      
      {/* Parent Access Button - Fixed position */}
      <div className="fixed bottom-6 right-6 z-40">
        <Button
          onClick={handleParentAccess}
          className="bg-gray-600 hover:bg-gray-700 text-white rounded-full p-3 shadow-lg"
          data-testid="button-parent-access"
          title="Parent Dashboard Access"
        >
          <Settings className="w-5 h-5" />
        </Button>
      </div>

      {/* Hero Welcome */}
      <section className="py-16 bg-gradient-to-br from-primary-purple to-coral-pink text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-white rounded-full shadow-lg flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-coral" />
              </div>
            </div>
            <h1 className="font-nunito font-bold text-3xl lg:text-5xl mb-4" data-testid="text-child-welcome">
              {selectedChild ? `Hi ${selectedChild.name}! Ready to Learn?` : urlChildName ? `Hi ${urlChildName}! Ready to Learn?` : 'Hi Explorer! Ready to Learn?'}
            </h1>
            <p className="text-xl mb-8 text-white drop-shadow-lg" data-testid="text-child-subtitle">
              {isFirstTime ? `Welcome ${selectedChild?.name || urlChildName || 'to your learning journey'}! Let's start with your very first lesson!` : "Choose your adventure and discover amazing things!"}
            </p>
            
            {/* First Time User - Start First Lesson Button */}
            {isFirstTime && (
              <div className="mb-8">
                <Button 
                  size="lg" 
                  className="bg-white text-primary-purple hover:bg-white/90 font-bold px-8 py-3 text-lg shadow-lg"
                  onClick={() => setLocation(`/activities/animal-safari-count`)}
                  data-testid="button-start-first-lesson"
                >
                  <Play className="w-6 h-6 mr-3" />
                  Start Your First Lesson!
                </Button>
              </div>
            )}
            
            {/* Daily Goals - Real Progress Data */}
            <Card className="max-w-2xl mx-auto bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-nunito font-bold text-lg text-white drop-shadow-sm" data-testid="text-daily-goals">
                    Today's Goals
                  </h3>
                  <Badge className="bg-white/90 text-primary-purple font-semibold" data-testid="badge-goals-progress">
                    {dailyProgress.completed} of {dailyProgress.total} complete!
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className={`w-12 h-12 ${dailyProgress.math.completed ? 'bg-white/90' : 'bg-white/30'} rounded-full flex items-center justify-center mx-auto mb-2`}>
                      <Star className={`w-6 h-6 ${dailyProgress.math.completed ? 'text-primary-purple' : 'text-white'}`} />
                    </div>
                    <p className="text-xs font-semibold text-white drop-shadow-sm" data-testid="text-goal-math">Math Fun</p>
                    <p className="text-xs text-white/90 font-medium" data-testid="text-goal-math-status">{dailyProgress.math.status}</p>
                  </div>
                  <div className="text-center">
                    <div className={`w-12 h-12 ${dailyProgress.reading.completed ? 'bg-white/90' : 'bg-white/30'} rounded-full flex items-center justify-center mx-auto mb-2`}>
                      <BookOpen className={`w-6 h-6 ${dailyProgress.reading.completed ? 'text-primary-purple' : 'text-white'}`} />
                    </div>
                    <p className="text-xs font-semibold text-white drop-shadow-sm" data-testid="text-goal-reading">Reading</p>
                    <p className="text-xs text-white/90 font-medium" data-testid="text-goal-reading-status">{dailyProgress.reading.status}</p>
                  </div>
                  <div className="text-center">
                    <div className={`w-12 h-12 ${dailyProgress.science.completed ? 'bg-white/90' : 'bg-white/30'} rounded-full flex items-center justify-center mx-auto mb-2`}>
                      <Target className={`w-6 h-6 ${dailyProgress.science.completed ? 'text-primary-purple' : 'text-white'}`} />
                    </div>
                    <p className="text-xs font-semibold text-white drop-shadow-sm" data-testid="text-goal-science">Science</p>
                    <p className="text-xs text-white/90 font-medium" data-testid="text-goal-science-status">{dailyProgress.science.status}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Learning Activities */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-nunito font-bold text-3xl text-gray-900 mb-4" data-testid="text-activities-title">
              Your Learning Adventures
            </h2>
            <p className="text-xl text-gray-600" data-testid="text-activities-subtitle">
              Pick an activity and start exploring!
            </p>
          </div>
          <LearningActivities child={selectedChild} />
        </div>
      </section>

      {/* Quick Play Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-nunito font-bold text-3xl text-gray-900 mb-4" data-testid="text-quick-play-title">
              Quick Play
            </h2>
            <p className="text-xl text-gray-600" data-testid="text-quick-play-subtitle">
              Short games for when you have just a few minutes!
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { 
                title: "Climate Research", 
                icon: "📚", 
                time: "5 min", 
                subject: "Science", 
                color: "bg-green-500",
                route: "/activities/climate-change-researcher"
              },
              { 
                title: "Math Safari", 
                icon: "🔢", 
                time: "5 min", 
                subject: "Math", 
                color: "bg-blue-500",
                route: "/activities/animal-safari-count"
              },
              { 
                title: "African Patterns", 
                icon: "🌍", 
                time: "8 min", 
                subject: "Culture & Art", 
                color: "bg-orange-500",
                route: "/activities/african-pattern-explorer"
              },
              { 
                title: "Animal Safari Count", 
                icon: "🔬", 
                time: "6 min", 
                subject: "Math & Animals", 
                color: "bg-purple-500",
                route: "/activities/animal-safari-count"
              }
            ].map((game, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className="text-4xl mb-4" data-testid={`quick-game-${index}-icon`}>{game.icon}</div>
                  <h3 className="font-nunito font-bold text-lg mb-2" data-testid={`quick-game-${index}-title`}>
                    {game.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3" data-testid={`quick-game-${index}-subject`}>
                    {game.subject}
                  </p>
                  <Badge className="mb-4" data-testid={`quick-game-${index}-time`}>
                    {game.time}
                  </Badge>
                  <br />
                  <Button 
                    className={`${game.color} hover:opacity-90 text-white w-full`}
                    onClick={() => setLocation(game.route)}
                    data-testid={`quick-game-${index}-button`}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Play Now!
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Achievement Passport */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AchievementPassport />
        </div>
      </section>
      
      {/* Parent Access Dialog */}
      <Dialog open={showParentAccess} onOpenChange={setShowParentAccess}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              Parent Dashboard Access
            </DialogTitle>
            <DialogDescription>
              Enter your parent dashboard password to access progress reports and settings.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="parentPassword">Password</Label>
              <div className="relative">
                <Input
                  id="parentPassword"
                  type={showPassword ? "text" : "password"}
                  value={parentPassword}
                  onChange={(e) => setParentPassword(e.target.value)}
                  placeholder="Enter parent password"
                  className="pr-10"
                  data-testid="input-parent-access-password"
                  autoFocus
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowParentAccess(false);
                  setParentPassword('');
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={parentPassword.length < 6 || verifyParentPasswordMutation.isPending}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                data-testid="button-verify-parent-password"
              >
                {verifyParentPasswordMutation.isPending ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Verifying...
                  </>
                ) : (
                  'Access Dashboard'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
