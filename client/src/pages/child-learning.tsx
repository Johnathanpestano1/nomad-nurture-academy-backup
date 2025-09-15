import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import LearningActivities from "@/components/child/learning-activities";
import AchievementPassport from "@/components/child/achievement-passport";
import { AICompanionChat } from "@/components/chat/AICompanionChat";
import VoiceInteractionWidget from "@/components/voice/VoiceInteractionWidget";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChatMessage, AIPersonality, UsageStatus, EducationalContext, SubscriptionInfo, AIApiResponse, CulturalContext, LocationRecommendations } from "@/types/chat";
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
  Shield,
  MessageSquare,
  Bot,
  Mic,
  Crown,
  Users,
  Globe,
  MapPin,
  Compass
} from "lucide-react";

export default function ChildLearning() {
  const { user, isLoading: authLoading } = useAuth();
  const [activeView, setActiveView] = useState<'parent' | 'child'>('child');
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showParentAccess, setShowParentAccess] = useState(false);
  const [parentPassword, setParentPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedChild, setSelectedChild] = useState<any>(null);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [urlChildName, setUrlChildName] = useState<string | null>(null);
  
  // AI Tutor State
  const [showAITutor, setShowAITutor] = useState(false);
  const [aiMessages, setAiMessages] = useState<ChatMessage[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [selectedPersonality, setSelectedPersonality] = useState<AIPersonality | null>(null);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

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

  // Get user subscription info for AI tutor gating
  const { data: subscriptionInfo } = useQuery<SubscriptionInfo>({
    queryKey: ["/api/subscription-status"],
    enabled: !!user,
  });

  // Get real AI usage for current user and selected child
  const { data: aiUsageData } = useQuery({
    queryKey: ["/api/ai-usage", selectedChild?.id],
    queryFn: async () => {
      if (!selectedChild?.id) return null;
      const response = await fetch(`/api/ai-usage/${selectedChild.id}`);
      if (!response.ok) {
        // If endpoint doesn't exist yet, return default data
        return { dailyUsage: 0, totalUsage: 0 };
      }
      return response.json();
    },
    enabled: !!selectedChild?.id,
  });

  // Get location-based recommendations for selected child
  const { data: locationRecommendations } = useQuery<LocationRecommendations>({
    queryKey: ["/api/location-recommendations", selectedChild?.id],
    enabled: !!selectedChild?.currentLocation,
  });

  // Get cultural context for current location
  const { data: culturalContext } = useQuery<CulturalContext>({
    queryKey: ["/api/cultural-context", selectedChild?.currentLocation],
    enabled: !!selectedChild?.currentLocation,
  });

  // Create real usage status for AI tutor with actual tracking
  const usageStatus: UsageStatus = {
    currentUsage: aiUsageData?.dailyUsage || 0,
    limit: (subscriptionInfo?.plan === 'explorer' || !subscriptionInfo?.plan) ? 5 : null, // 5 conversations for free, unlimited for paid
    tier: (subscriptionInfo?.plan as string) || 'explorer',
    percentUsed: (subscriptionInfo?.plan === 'explorer' || !subscriptionInfo?.plan) 
      ? Math.min(100, ((aiUsageData?.dailyUsage || 0) / 5) * 100) 
      : 0,
    isApproachingLimit: (subscriptionInfo?.plan === 'explorer' || !subscriptionInfo?.plan) 
      ? (aiUsageData?.dailyUsage || 0) >= 3 
      : false,
    isAtLimit: (subscriptionInfo?.plan === 'explorer' || !subscriptionInfo?.plan) 
      ? (aiUsageData?.dailyUsage || 0) >= 5 
      : false,
    remainingConversations: (subscriptionInfo?.plan === 'explorer' || !subscriptionInfo?.plan) 
      ? Math.max(0, 5 - (aiUsageData?.dailyUsage || 0)) 
      : null
  };

  // Create educational context from child's current progress
  const educationalContext: EducationalContext = {
    currentSubject: selectedChild?.interests?.[0] || 'General Learning',
    currentLesson: 'Personalized Learning Journey',
    subject: selectedChild?.interests?.[0] || 'General Learning', // Add for AICompanionChat compatibility
    lesson: 'Personalized Learning Journey', // Add for AICompanionChat compatibility
    skillLevel: selectedChild?.age ? `Age ${selectedChild.age}` : 'Beginner',
    learningObjectives: [
      'Build confidence in learning',
      'Explore new topics together',
      'Have fun while learning'
    ],
    suggestedTopics: selectedChild?.interests || ['Math', 'Reading', 'Science']
  };

  // AI Tutor Message Handling
  const handleSendAIMessage = useCallback(async (messageText: string, model: 'deepseek' | 'openai' = 'deepseek') => {
    if (!selectedChild) return;
    
    // Check usage limits before processing message
    if (usageStatus.isAtLimit) {
      toast({
        title: "AI Tutor Limit Reached! 🔒",
        description: "You've used all 5 daily conversations. Upgrade to Global Citizen for unlimited AI tutoring!",
        variant: "destructive"
      });
      
      // Show upgrade dialog after a brief delay
      setTimeout(() => {
        setLocation('/pricing');
      }, 2000);
      return;
    }
    
    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: messageText,
      timestamp: new Date()
    };
    setAiMessages(prev => [...prev, userMessage]);
    setIsAiTyping(true);
    setIsAiLoading(true);

    try {
      // Create AI-friendly prompt with child context
      const systemPrompt = `You are a friendly, encouraging AI tutor for ${selectedChild.name}, age ${selectedChild.age}. 
      
Child's Profile:
- Name: ${selectedChild.name}
- Age: ${selectedChild.age} years old
- Interests: ${selectedChild.interests?.join(', ') || 'General learning'}
- Learning Style: ${selectedChild.learningStyle || 'Mixed'}
- Current Location: ${selectedChild.currentLocation || 'Unknown'}

Always:
- Use age-appropriate language for a ${selectedChild.age}-year-old
- Be encouraging, patient, and supportive
- Reference their interests when possible
- Keep responses short and engaging
- Use emojis and friendly language
- Guide them toward their learning activities when appropriate

Current learning context: The child is on their learning dashboard, ready to explore activities.`;

      const messages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: messageText }
      ];

      const response = await apiRequest('POST', `/api/ai-chat/${model}`, {
        messages,
        temperature: 0.7,
        maxTokens: 150,
        context: 'child_tutor'
      }) as unknown as AIApiResponse;

      // Add AI response
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: response.content,
        timestamp: new Date(),
        model,
        educationalContext
      };
      setAiMessages(prev => [...prev, aiMessage]);

      // Log AI usage for analytics
      if (selectedChild?.id) {
        await apiRequest('POST', '/api/ai-usage-log', {
          childId: selectedChild.id,
          sessionId,
          interactionType: 'tutor_chat',
          model,
          promptTokens: response.usage?.tokens || 0,
          completionTokens: response.usage?.tokens || 0,
          totalTokens: response.usage?.tokens || 0,
          cost: response.usage?.cost || 0
        });
        
        // Invalidate usage data to refresh the current usage count
        queryClient.invalidateQueries({ queryKey: ["/api/ai-usage", selectedChild.id] });
      }
      
      // Check if user is approaching limit and show warning
      if (usageStatus.isApproachingLimit && !usageStatus.isAtLimit) {
        toast({
          title: `${usageStatus.remainingConversations} AI conversations left today! ⚠️`,
          description: "Upgrade to Global Citizen for unlimited AI tutoring and premium features.",
        });
      }

    } catch (error) {
      console.error('AI Tutor error:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 2).toString(),
        type: 'system',
        content: '😊 Oops! I had a little trouble there. Try asking me something else!',
        timestamp: new Date()
      };
      setAiMessages(prev => [...prev, errorMessage]);
      
      toast({
        title: "AI Tutor Unavailable",
        description: "The AI tutor is having trouble right now. Please try again!",
        variant: "destructive"
      });
    } finally {
      setIsAiTyping(false);
      setIsAiLoading(false);
    }
  }, [selectedChild, educationalContext, sessionId, toast]);

  // Initialize AI tutor with personalized welcome message
  useEffect(() => {
    if (selectedChild && aiMessages.length === 0) {
      const welcomeMessage: ChatMessage = {
        id: 'welcome_' + Date.now(),
        type: 'ai',
        content: `Hi ${selectedChild.name}! 🌟 I'm your personal AI learning companion! I'm here to help you explore, learn, and have fun with your lessons. What would you like to discover today?`,
        timestamp: new Date(),
        model: 'deepseek',
        educationalContext
      };
      setAiMessages([welcomeMessage]);
    }
  }, [selectedChild, educationalContext]);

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

      {/* Worldschooling Location Context - NEW */}
      {selectedChild?.currentLocation && (
        <section className="py-12 bg-gradient-to-br from-blue-50 to-green-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Current Location Display */}
              <Card className="border-2 border-blue-200 bg-white shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <MapPin className="w-6 h-6 text-blue-600" />
                    <span data-testid="text-worldschooling-location">Worldschooling in</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-4">
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <Globe className="w-8 h-8 text-blue-500" />
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900" data-testid="text-current-location">
                          {typeof selectedChild.currentLocation === 'object' 
                            ? `${selectedChild.currentLocation.city || ''}, ${selectedChild.currentLocation.country || ''}`.trim().replace(/^,\s*/, '')
                            : selectedChild.currentLocation || 'Unknown Location'
                          }
                        </h3>
                        <p className="text-gray-600">Your learning adventure location!</p>
                      </div>
                    </div>
                    
                    {/* Cultural Context */}
                    {culturalContext?.culturalHighlights && (
                      <div className="bg-blue-50 rounded-lg p-4 mt-4">
                        <h4 className="font-semibold text-blue-800 mb-2">Did you know?</h4>
                        <div className="text-sm text-blue-700 space-y-1" data-testid="text-cultural-highlights">
                          {culturalContext.culturalHighlights.map((highlight: string, index: number) => (
                            <p key={index}>• {highlight}</p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
              
              {/* Location-Based Recommendations */}
              <Card className="border-2 border-green-200 bg-white shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Compass className="w-6 h-6 text-green-600" />
                    <span data-testid="text-local-learning">Local Learning Adventures</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {locationRecommendations ? (
                    <div className="space-y-4">
                      {locationRecommendations.recommendations?.cultural?.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-purple-700 mb-2 flex items-center gap-2">
                            <Star className="w-4 h-4" />
                            Cultural Exploration
                          </h4>
                          <div className="space-y-1" data-testid="list-cultural-activities">
                            {locationRecommendations.recommendations.cultural.slice(0, 3).map((activity: string, index: number) => (
                              <Badge key={index} variant="outline" className="mr-2 mb-1 text-xs">
                                {activity}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {locationRecommendations.recommendations?.outdoor?.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-green-700 mb-2 flex items-center gap-2">
                            <Target className="w-4 h-4" />
                            Outdoor Discovery
                          </h4>
                          <div className="space-y-1" data-testid="list-outdoor-activities">
                            {locationRecommendations.recommendations.outdoor.slice(0, 3).map((activity: string, index: number) => (
                              <Badge key={index} variant="outline" className="mr-2 mb-1 text-xs">
                                {activity}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {locationRecommendations.recommendations?.language?.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-blue-700 mb-2 flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            Language Learning
                          </h4>
                          <div className="space-y-1" data-testid="list-language-activities">
                            {locationRecommendations.recommendations.language.slice(0, 2).map((activity: string, index: number) => (
                              <Badge key={index} variant="outline" className="mr-2 mb-1 text-xs">
                                {activity}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <Globe className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p data-testid="text-loading-recommendations">Loading local recommendations...</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            
            {/* Learning Opportunities */}
            {culturalContext?.learningOpportunities && (
              <Card className="mt-8 bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-orange-800">
                    <BookOpen className="w-6 h-6" />
                    <span data-testid="text-learning-opportunities">Learning Opportunities Near You</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4" data-testid="list-learning-opportunities">
                    {culturalContext.learningOpportunities.map((opportunity: string, index: number) => (
                      <div key={index} className="bg-white rounded-lg p-4 border border-orange-200">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                            <Sparkles className="w-4 h-4 text-orange-600" />
                          </div>
                          <p className="text-sm text-gray-700 font-medium">{opportunity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      )}

      {/* AI Tutor/Companion Section - PROMINENT FEATURE */}
      <section className="py-16 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full shadow-lg flex items-center justify-center">
                <Bot className="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 className="font-nunito font-bold text-3xl text-gray-900 mb-4" data-testid="text-ai-tutor-title">
              {selectedChild ? `${selectedChild.name}'s AI Learning Companion` : 'Your AI Learning Companion'}
            </h2>
            <p className="text-xl text-gray-600 mb-6" data-testid="text-ai-tutor-subtitle">
              Your personal AI tutor is here to guide you through your learning journey!
            </p>
            
            {/* Show AI Tutor or Premium Upgrade */}
            {subscriptionInfo?.plan === 'explorer' ? (
              <Card className="max-w-2xl mx-auto bg-gradient-to-br from-purple-100 to-blue-100 border-2 border-purple-200">
                <CardContent className="p-8 text-center">
                  <Crown className="w-12 h-12 text-purple-500 mx-auto mb-4" />
                  <h3 className="font-nunito font-bold text-xl mb-4">
                    Unlock Your Personal AI Tutor! 🌟
                  </h3>
                  <p className="text-gray-700 mb-6">
                    {selectedChild ? `${selectedChild.name}` : 'Your child'} can have a personalized AI learning companion that:
                  </p>
                  <div className="grid md:grid-cols-2 gap-4 mb-6">
                    <div className="flex items-center space-x-2">
                      <MessageSquare className="w-5 h-5 text-purple-500" />
                      <span className="text-sm">Answers learning questions</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Target className="w-5 h-5 text-purple-500" />
                      <span className="text-sm">Provides personalized guidance</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-5 h-5 text-purple-500" />
                      <span className="text-sm">Makes learning fun & engaging</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Trophy className="w-5 h-5 text-purple-500" />
                      <span className="text-sm">Tracks progress & achievements</span>
                    </div>
                  </div>
                  <Button 
                    className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white px-8 py-3"
                    onClick={() => setLocation('/pricing')}
                    data-testid="button-upgrade-ai-tutor"
                  >
                    <Crown className="w-5 h-5 mr-2" />
                    Upgrade to Global Citizen Plan
                  </Button>
                  <p className="text-sm text-gray-600 mt-4">
                    Get unlimited AI tutoring + all premium features
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="max-w-6xl mx-auto">
                <Card className="bg-white shadow-xl border-2 border-purple-200">
                  <CardHeader className="bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-t-lg">
                    <CardTitle className="flex items-center justify-center space-x-3">
                      <Bot className="w-6 h-6" />
                      <span>{selectedChild ? `${selectedChild.name}'s AI Tutor` : 'AI Learning Companion'}</span>
                      <Badge className="bg-white/20 text-white border-white/30">
                        Premium Feature
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Tabs defaultValue="chat" className="w-full">
                      <TabsList className="w-full grid grid-cols-2 bg-gray-50 rounded-none">
                        <TabsTrigger value="chat" className="flex items-center space-x-2" data-testid="tab-ai-chat">
                          <MessageSquare className="w-4 h-4" />
                          <span>Chat with AI Tutor</span>
                        </TabsTrigger>
                        <TabsTrigger value="voice" className="flex items-center space-x-2" data-testid="tab-ai-voice">
                          <Mic className="w-4 h-4" />
                          <span>Voice Learning</span>
                        </TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="chat" className="mt-0">
                        <div className="h-96">
                          <AICompanionChat
                            childId={selectedChild?.id || 'demo'}
                            messages={aiMessages}
                            onSendMessage={handleSendAIMessage}
                            usageStatus={usageStatus}
                            educationalContext={educationalContext}
                            selectedPersonality={selectedPersonality}
                            onPersonalityChange={setSelectedPersonality}
                            isTyping={isAiTyping}
                            isLoading={isAiLoading}
                            voiceEnabled={true}
                            className="border-0 shadow-none"
                          />
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="voice" className="mt-0">
                        <div className="p-6 text-center">
                          <div className="max-w-md mx-auto">
                            <div className="mb-6">
                              <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-blue-400 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Mic className="w-10 h-10 text-white" />
                              </div>
                              <h3 className="font-nunito font-bold text-lg mb-2">
                                Talk to Your AI Tutor
                              </h3>
                              <p className="text-gray-600">
                                {selectedChild ? `${selectedChild.name} can` : 'You can'} ask questions and get help using voice!
                              </p>
                            </div>
                            
                            {selectedChild && (
                              <VoiceInteractionWidget
                                ageGroup={selectedChild.age >= 2 && selectedChild.age <= 4 ? '2-4' : 
                                         selectedChild.age >= 5 && selectedChild.age <= 7 ? '5-7' : '8-12'}
                                childId={selectedChild.id}
                                tier={(subscriptionInfo?.plan === 'explorer' ? 'free' : 'premium') as 'free' | 'premium' | 'family' | undefined}
                                context="AI Tutor Voice Learning"
                                country={selectedChild.currentLocation || 'Global'}
                                expectedWords={selectedChild.interests}
                                onTranscript={(text) => {
                                  console.log('Voice transcript:', text);
                                  if (text && text.length > 3) {
                                    handleSendAIMessage(text);
                                  }
                                }}
                                onSpeechStart={() => {
                                  console.log('Voice learning started');
                                }}
                                onSpeechEnd={() => {
                                  console.log('Voice learning ended');
                                }}
                              />
                            )}
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              </div>
            )}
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
