import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  BookOpen, 
  Brain, 
  Target, 
  Clock, 
  Star,
  TrendingUp,
  Users,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Plus,
  Edit
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Child {
  id: string;
  name: string;
  age: number;
  grade?: string;
  aiPreferences?: any;
}

interface Lesson {
  id: string;
  title: string;
  description: string;
  subject: string;
  ageBand: string;
  difficulty: number;
  estimatedDurationMin: number;
  learningObjectives: string[];
  aiProvider: string;
  aiModel: string;
  status: string;
  progress?: LessonProgress;
  createdAt: string;
}

interface LessonProgress {
  id: string;
  status: string;
  progress: number;
  timeSpent: number;
  completionScore?: number;
  strugglingAreas: string[];
  masterededConcepts: string[];
  aiInteractions: number;
}

interface LessonGenerationRequest {
  childId: string;
  subject: string;
  topic: string;
  learningObjectives: string[];
  difficulty: number;
  duration: number;
  personalizations?: any;
}

export default function LessonSystem() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedChildId, setSelectedChildId] = useState<string>("");
  const [activeTab, setActiveTab] = useState("browse");
  const [lessonForm, setLessonForm] = useState<Partial<LessonGenerationRequest>>({});

  // Fetch children
  const { data: children = [], isLoading: childrenLoading } = useQuery<Child[]>({
    queryKey: ["/api/children"],
  });

  // Fetch lessons for selected child
  const { data: lessons = [], isLoading: lessonsLoading } = useQuery<Lesson[]>({
    queryKey: ["/api/lessons", selectedChildId],
    enabled: !!selectedChildId,
  });

  // Fetch child progress analytics
  const { data: progressAnalytics } = useQuery({
    queryKey: ["/api/lessons/analytics", selectedChildId],
    enabled: !!selectedChildId,
  });

  // Generate lesson mutation
  const generateLessonMutation = useMutation({
    mutationFn: async (data: LessonGenerationRequest) => {
      const response = await fetch("/api/lessons/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to generate lesson");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "✓ Lesson generated successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
      setActiveTab("browse");
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to generate lesson", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  // Start lesson mutation
  const startLessonMutation = useMutation({
    mutationFn: async (lessonId: string) => {
      const response = await fetch(`/api/lessons/${lessonId}/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ childId: selectedChildId }),
      });
      if (!response.ok) throw new Error("Failed to start lesson");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "✓ Lesson started!" });
      queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to start lesson", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 2) return "text-green-600";
    if (difficulty <= 3) return "text-yellow-600";
    return "text-red-600";
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty <= 2) return "Easy";
    if (difficulty <= 3) return "Medium";
    return "Hard";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "text-green-600";
      case "in_progress": return "text-blue-600";
      case "paused": return "text-yellow-600";
      default: return "text-gray-600";
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-2">
        <BookOpen className="h-8 w-8 text-blue-600" />
        <h1 className="text-3xl font-bold">AI-Powered Lesson System</h1>
      </div>

      <Alert className="border-blue-200 bg-blue-50">
        <Sparkles className="h-4 w-4 text-blue-600" />
        <AlertDescription>
          <strong>Personalized Learning</strong> - AI generates custom lessons based on each child's progress, preferences, and learning goals.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Select Child</CardTitle>
          <CardDescription>
            Choose which child to create or view lessons for
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedChildId} onValueChange={setSelectedChildId}>
            <SelectTrigger data-testid="select-child-lessons">
              <SelectValue placeholder="Select a child" />
            </SelectTrigger>
            <SelectContent>
              {children && children.length > 0 ? children.map((child) => (
                <SelectItem key={child.id} value={child.id}>
                  {child.name} (Age {child.age})
                </SelectItem>
              )) : (
                <SelectItem value="no-children" disabled>No children found</SelectItem>
              )}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedChildId && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="browse" data-testid="tab-browse-lessons">Browse Lessons</TabsTrigger>
            <TabsTrigger value="create" data-testid="tab-create-lesson">Create Lesson</TabsTrigger>
            <TabsTrigger value="progress" data-testid="tab-lesson-progress">Progress</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-lesson-analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            {lessonsLoading ? (
              <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div className="grid gap-4">
                {lessons.length === 0 ? (
                  <Card className="p-8 text-center">
                    <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No lessons yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Create your first AI-generated lesson to get started
                    </p>
                    <Button onClick={() => setActiveTab("create")}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create First Lesson
                    </Button>
                  </Card>
                ) : (
                  lessons.map((lesson) => (
                    <Card key={lesson.id} className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold">{lesson.title}</h3>
                            <Badge variant="outline">{lesson.subject}</Badge>
                            <Badge className={getDifficultyColor(lesson.difficulty)}>
                              {getDifficultyLabel(lesson.difficulty)}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground mb-3">{lesson.description}</p>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {formatDuration(lesson.estimatedDurationMin)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Brain className="h-4 w-4" />
                              {lesson.aiProvider} ({lesson.aiModel})
                            </span>
                            <span className="flex items-center gap-1">
                              <Target className="h-4 w-4" />
                              {lesson.learningObjectives.length} objectives
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          {lesson.progress ? (
                            <div className="text-right">
                              <div className={`text-sm font-medium ${getStatusColor(lesson.progress.status)}`}>
                                {lesson.progress.status.replace('_', ' ').toUpperCase()}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {lesson.progress.progress}% complete
                              </div>
                            </div>
                          ) : (
                            <Button 
                              onClick={() => startLessonMutation.mutate(lesson.id)}
                              disabled={startLessonMutation.isPending}
                              data-testid={`button-start-lesson-${lesson.id}`}
                            >
                              <Play className="h-4 w-4 mr-2" />
                              Start Lesson
                            </Button>
                          )}
                        </div>
                      </div>

                      {lesson.progress && (
                        <div className="space-y-3">
                          <Progress value={lesson.progress.progress} className="h-2" />
                          
                          <div className="grid gap-2 md:grid-cols-3 text-sm">
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4 text-blue-600" />
                              <span>Time: {formatDuration(lesson.progress.timeSpent)}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Brain className="h-4 w-4 text-purple-600" />
                              <span>AI Help: {lesson.progress.aiInteractions} times</span>
                            </div>
                            {lesson.progress.completionScore && (
                              <div className="flex items-center gap-1">
                                <Star className="h-4 w-4 text-yellow-600" />
                                <span>Score: {lesson.progress.completionScore}%</span>
                              </div>
                            )}
                          </div>

                          {lesson.progress.strugglingAreas.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              <span className="text-sm text-muted-foreground">Struggling with:</span>
                              {lesson.progress.strugglingAreas.map((area, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {area}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </Card>
                  ))
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="create" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Generate AI Lesson</CardTitle>
                <CardDescription>
                  Create a personalized lesson tailored to your child's learning needs
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="lesson-subject">Subject</Label>
                    <Select 
                      value={lessonForm.subject || ""} 
                      onValueChange={(value) => setLessonForm(prev => ({ ...prev, subject: value }))}
                    >
                      <SelectTrigger data-testid="select-lesson-subject">
                        <SelectValue placeholder="Choose subject" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Mathematics">Mathematics</SelectItem>
                        <SelectItem value="Science">Science</SelectItem>
                        <SelectItem value="Language Arts">Language Arts</SelectItem>
                        <SelectItem value="History">History</SelectItem>
                        <SelectItem value="Geography">Geography</SelectItem>
                        <SelectItem value="Art">Art</SelectItem>
                        <SelectItem value="Music">Music</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lesson-topic">Topic</Label>
                    <Input
                      id="lesson-topic"
                      placeholder="e.g., Fractions, Solar System, Creative Writing"
                      value={lessonForm.topic || ""}
                      onChange={(e) => setLessonForm(prev => ({ ...prev, topic: e.target.value }))}
                      data-testid="input-lesson-topic"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lesson-difficulty">Difficulty Level</Label>
                    <Select 
                      value={lessonForm.difficulty?.toString() || ""} 
                      onValueChange={(value) => setLessonForm(prev => ({ ...prev, difficulty: parseInt(value) }))}
                    >
                      <SelectTrigger data-testid="select-lesson-difficulty">
                        <SelectValue placeholder="Choose difficulty" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 - Very Easy</SelectItem>
                        <SelectItem value="2">2 - Easy</SelectItem>
                        <SelectItem value="3">3 - Medium</SelectItem>
                        <SelectItem value="4">4 - Hard</SelectItem>
                        <SelectItem value="5">5 - Very Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lesson-duration">Duration (minutes)</Label>
                    <Select 
                      value={lessonForm.duration?.toString() || ""} 
                      onValueChange={(value) => setLessonForm(prev => ({ ...prev, duration: parseInt(value) }))}
                    >
                      <SelectTrigger data-testid="select-lesson-duration">
                        <SelectValue placeholder="Choose duration" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="45">45 minutes</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                        <SelectItem value="90">1.5 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="learning-objectives">Learning Objectives</Label>
                  <Textarea
                    id="learning-objectives"
                    placeholder="Enter learning objectives, one per line..."
                    value={lessonForm.learningObjectives?.join("\n") || ""}
                    onChange={(e) => setLessonForm(prev => ({ 
                      ...prev, 
                      learningObjectives: e.target.value.split("\n").filter(obj => obj.trim()) 
                    }))}
                    data-testid="textarea-learning-objectives"
                  />
                </div>

                <Button 
                  onClick={() => generateLessonMutation.mutate({
                    ...lessonForm,
                    childId: selectedChildId
                  } as LessonGenerationRequest)}
                  disabled={generateLessonMutation.isPending || !lessonForm.subject || !lessonForm.topic}
                  className="w-full"
                  data-testid="button-generate-lesson"
                >
                  {generateLessonMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Generating AI Lesson...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate AI Lesson
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="progress" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="h-5 w-5 text-blue-600" />
                  <h3 className="font-medium">Lessons Completed</h3>
                </div>
                <div className="text-2xl font-bold">
                  {lessons.filter(l => l.progress?.status === "completed").length}
                </div>
                <p className="text-sm text-muted-foreground">
                  of {lessons.length} total lessons
                </p>
              </Card>

              <Card className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5 text-green-600" />
                  <h3 className="font-medium">Time Spent Learning</h3>
                </div>
                <div className="text-2xl font-bold">
                  {formatDuration(
                    lessons.reduce((total, lesson) => 
                      total + (lesson.progress?.timeSpent || 0), 0
                    )
                  )}
                </div>
                <p className="text-sm text-muted-foreground">total learning time</p>
              </Card>

              <Card className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Brain className="h-5 w-5 text-purple-600" />
                  <h3 className="font-medium">AI Interactions</h3>
                </div>
                <div className="text-2xl font-bold">
                  {lessons.reduce((total, lesson) => 
                    total + (lesson.progress?.aiInteractions || 0), 0
                  )}
                </div>
                <p className="text-sm text-muted-foreground">total AI help requests</p>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Learning Progress Overview</CardTitle>
                <CardDescription>
                  Detailed progress tracking for all lessons
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {lessons.filter(l => l.progress).map((lesson) => (
                    <div key={lesson.id} className="flex items-center gap-4 p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{lesson.title}</h4>
                          <Badge variant="outline">{lesson.subject}</Badge>
                        </div>
                        <Progress value={lesson.progress!.progress} className="h-2 mb-2" />
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{lesson.progress!.progress}% complete</span>
                          <span>{formatDuration(lesson.progress!.timeSpent)} spent</span>
                          <span>{lesson.progress!.aiInteractions} AI helps</span>
                        </div>
                      </div>
                      <div className={`text-sm font-medium ${getStatusColor(lesson.progress!.status)}`}>
                        {lesson.progress!.status.replace('_', ' ').toUpperCase()}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Learning Trends
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Average Lesson Completion</span>
                      <span className="font-medium">
                        {lessons.length > 0 
                          ? Math.round(
                              lessons.reduce((sum, l) => sum + (l.progress?.progress || 0), 0) / lessons.length
                            )
                          : 0
                        }%
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Preferred Learning Time</span>
                      <span className="font-medium">
                        {formatDuration(
                          lessons.length > 0 
                            ? Math.round(
                                lessons.reduce((sum, l) => sum + (l.estimatedDurationMin || 0), 0) / lessons.length
                              )
                            : 0
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>AI Help Frequency</span>
                      <span className="font-medium">
                        {lessons.reduce((sum, l) => sum + (l.progress?.aiInteractions || 0), 0)} total
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Subject Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(
                      lessons.reduce((acc, lesson) => {
                        acc[lesson.subject] = (acc[lesson.subject] || 0) + 1;
                        return acc;
                      }, {} as Record<string, number>)
                    ).map(([subject, count]) => (
                      <div key={subject} className="flex items-center justify-between">
                        <span>{subject}</span>
                        <div className="flex items-center gap-2">
                          <Progress 
                            value={(count / lessons.length) * 100} 
                            className="w-16 h-2"
                          />
                          <span className="text-sm font-medium">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}