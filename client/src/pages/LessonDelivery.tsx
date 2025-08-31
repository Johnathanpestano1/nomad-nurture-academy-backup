import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { 
  BookOpen, 
  ChevronRight, 
  ChevronLeft, 
  HelpCircle,
  CheckCircle,
  XCircle,
  MessageCircle,
  Brain,
  Target,
  Clock,
  Trophy,
  Sparkles
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

interface LessonSection {
  id: string;
  title: string;
  content: string;
  activities?: any[];
  questions?: any[];
}

interface LessonSession {
  id: string;
  lessonId: string;
  childId: string;
  startedAt: string;
  lastActiveAt: string;
  completedAt?: string;
  sessionState: {
    currentSection: number;
    completedSections: string[];
    responses: Record<string, any>;
    hints: string[];
  };
  totalTimeSpent?: number;
  performanceMetrics?: any;
}

interface Lesson {
  id: string;
  title: string;
  subject: string;
  gradeLevel: string;
  content: {
    sections: LessonSection[];
    objectives?: string[];
    keyTerms?: Array<{ term: string; definition: string }>;
  };
}

interface AIHelpResponse {
  type: string;
  content: string;
  examples?: string[];
  tips?: string[];
  relatedConcepts?: string[];
  visualAid?: string;
}

export default function LessonDelivery() {
  const params = useParams();
  const lessonId = params.lessonId;
  const childId = params.childId;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [currentSection, setCurrentSection] = useState(0);
  const [completedSections, setCompletedSections] = useState<string[]>([]);
  const [sessionId, setSessionId] = useState<string>("");
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [showAIHelp, setShowAIHelp] = useState(false);
  const [aiHelpLoading, setAiHelpLoading] = useState(false);
  const [aiHelpContent, setAiHelpContent] = useState<AIHelpResponse | null>(null);
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [hintsUsed, setHintsUsed] = useState<string[]>([]);

  // Fetch lesson content
  const { data: lesson, isLoading: lessonLoading } = useQuery<Lesson>({
    queryKey: ['/api/lessons', lessonId, childId, 'content'],
    enabled: !!lessonId && !!childId
  });

  // Fetch or create session
  const { data: session, isLoading: sessionLoading } = useQuery({
    queryKey: ['/api/lessons', lessonId, childId, 'session'],
    queryFn: async () => {
      const response = await apiRequest('POST', `/api/lessons/${lessonId}/session`, {
        childId
      });
      const sessionData = await response.json();
      setSessionId(sessionData.id);
      setCurrentSection(sessionData.sessionState?.currentSection || 0);
      setCompletedSections(sessionData.sessionState?.completedSections || []);
      setResponses(sessionData.sessionState?.responses || {});
      setHintsUsed(sessionData.sessionState?.hints || []);
      return sessionData;
    },
    enabled: !!lessonId && !!childId
  });

  // Update progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest(
        'PUT', 
        `/api/lessons/${lessonId}/progress`,
        data
      );
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/lessons', lessonId, childId, 'session'] });
    }
  });

  // Complete session mutation
  const completeSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(
        'POST',
        `/api/lessons/${lessonId}/complete`,
        {
          sessionId,
          childId,
          totalTimeSpent: Math.floor((Date.now() - startTime) / 1000),
          completionRate: completedSections.length / (lesson?.content?.sections?.length || 1),
          correctAnswers: Object.values(responses).filter((r: any) => r.correct).length,
          incorrectAnswers: Object.values(responses).filter((r: any) => r.correct === false).length,
          hintsUsed: hintsUsed.length
        }
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Lesson Complete! 🎉",
        description: "Great job! You've earned a new achievement!",
      });
      navigate(`/child/${childId}/dashboard`);
    }
  });

  // Get AI help mutation
  const getAIHelpMutation = useMutation({
    mutationFn: async (helpType: string) => {
      setAiHelpLoading(true);
      const response = await apiRequest(
        'POST',
        `/api/lessons/${lessonId}/ai-help`,
        {
          sessionId,
          childId,
          section: currentSection,
          question: lesson?.content?.sections[currentSection]?.questions?.[0]?.question,
          previousAttempts: responses[`section-${currentSection}`]?.attempts || [],
          helpType
        }
      );
      const data = await response.json();
      setAiHelpContent(data);
      setHintsUsed([...hintsUsed, helpType]);
      setAiHelpLoading(false);
      return data;
    }
  });

  // Auto-save progress every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (sessionId) {
        updateProgressMutation.mutate({
          sessionId,
          childId,
          currentSection,
          completedSections,
          responses,
          timeSpent: Math.floor((Date.now() - startTime) / 1000)
        });
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [sessionId, currentSection, completedSections, responses]);

  const handleSectionComplete = () => {
    const sectionId = lesson?.content?.sections[currentSection]?.id;
    if (sectionId && !completedSections.includes(sectionId)) {
      const newCompleted = [...completedSections, sectionId];
      setCompletedSections(newCompleted);
      
      // Update progress
      updateProgressMutation.mutate({
        sessionId,
        childId,
        currentSection: currentSection + 1,
        completedSections: newCompleted,
        responses,
        timeSpent: Math.floor((Date.now() - startTime) / 1000),
        score: (newCompleted.length / (lesson?.content?.sections?.length || 1)) * 100
      });

      // Move to next section or complete
      if (currentSection < (lesson?.content?.sections?.length || 0) - 1) {
        setCurrentSection(currentSection + 1);
      } else {
        completeSessionMutation.mutate();
      }
    }
  };

  const handleGetHelp = (helpType: string) => {
    getAIHelpMutation.mutate(helpType);
  };

  if (lessonLoading || sessionLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-lg">Loading lesson...</p>
        </div>
      </div>
    );
  }

  const progress = (completedSections.length / (lesson?.content?.sections?.length || 1)) * 100;
  const currentSectionData = lesson?.content?.sections?.[currentSection];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header with Progress */}
        <Card className="bg-white/90 backdrop-blur">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <BookOpen className="h-6 w-6" />
                  {lesson?.title}
                </CardTitle>
                <p className="text-muted-foreground">{lesson?.subject} • {lesson?.gradeLevel}</p>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="px-3 py-1">
                  <Clock className="h-3 w-3 mr-1" />
                  {Math.floor((Date.now() - startTime) / 60000)} min
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/child/${childId}/dashboard`)}
                >
                  Exit Lesson
                </Button>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Progress</span>
                <span className="font-medium">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardHeader>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="bg-white/90 backdrop-blur">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Section {currentSection + 1}: {currentSectionData?.title}
                  </CardTitle>
                  <Badge className="bg-primary/10 text-primary">
                    {currentSection + 1} / {lesson?.content?.sections?.length || 0}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Section Content */}
                <div className="prose prose-sm max-w-none">
                  <p className="text-base leading-relaxed">{currentSectionData?.content}</p>
                </div>

                {/* Interactive Elements */}
                {currentSectionData?.activities && (
                  <div className="space-y-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      Activities
                    </h3>
                    {currentSectionData.activities.map((activity: any, index: number) => (
                      <Card key={index} className="bg-blue-50/50 border-blue-200">
                        <CardContent className="p-4">
                          <p className="text-sm">{activity.description}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Navigation */}
                <div className="flex items-center justify-between pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentSection(Math.max(0, currentSection - 1))}
                    disabled={currentSection === 0}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  <Button
                    onClick={handleSectionComplete}
                    className="bg-gradient-to-r from-blue-500 to-green-500"
                  >
                    {currentSection === (lesson?.content?.sections?.length || 0) - 1 ? (
                      <>
                        Complete Lesson
                        <Trophy className="h-4 w-4 ml-1" />
                      </>
                    ) : (
                      <>
                        Next Section
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Help Sidebar */}
          <div className="space-y-4">
            <Card className="bg-white/90 backdrop-blur sticky top-4">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Learning Assistant
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    setShowAIHelp(true);
                    handleGetHelp('help');
                  }}
                >
                  <HelpCircle className="h-4 w-4 mr-2" />
                  I need help understanding
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    setShowAIHelp(true);
                    handleGetHelp('hint');
                  }}
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  Give me a hint
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    setShowAIHelp(true);
                    handleGetHelp('explanation');
                  }}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Explain differently
                </Button>
                
                {hintsUsed.length > 0 && (
                  <div className="pt-3 border-t">
                    <p className="text-xs text-muted-foreground mb-2">Hints used: {hintsUsed.length}</p>
                    <div className="flex gap-1 flex-wrap">
                      {hintsUsed.map((hint, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {hint}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Learning Objectives */}
            {lesson?.content?.objectives && (
              <Card className="bg-white/90 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-sm">Learning Goals</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {lesson.content.objectives.map((objective: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle className={`h-4 w-4 mt-0.5 ${
                          completedSections.length > i ? 'text-green-500' : 'text-gray-300'
                        }`} />
                        <span className={completedSections.length > i ? 'line-through text-muted-foreground' : ''}>
                          {objective}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* AI Help Dialog */}
        <Dialog open={showAIHelp} onOpenChange={setShowAIHelp}>
          <DialogContent className="max-w-2xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI Learning Assistant
              </DialogTitle>
              <DialogDescription>
                I'm here to help you understand the lesson better!
              </DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[60vh] pr-4">
              {aiHelpLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                </div>
              ) : aiHelpContent ? (
                <div className="space-y-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-sm leading-relaxed">{aiHelpContent.content}</p>
                  </div>
                  
                  {aiHelpContent.examples && aiHelpContent.examples.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2 text-sm">Examples:</h4>
                      <ul className="space-y-2">
                        {aiHelpContent.examples.map((example, i) => (
                          <li key={i} className="bg-gray-50 rounded p-3 text-sm">
                            {example}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {aiHelpContent.tips && aiHelpContent.tips.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2 text-sm">Tips:</h4>
                      <ul className="space-y-1">
                        {aiHelpContent.tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <span className="text-green-500">✓</span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-center py-8 text-muted-foreground">
                  Click one of the help options to get assistance
                </p>
              )}
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}