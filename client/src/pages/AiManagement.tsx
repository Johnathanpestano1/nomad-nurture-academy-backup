import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Bot, Brain, AlertCircle, CheckCircle, Clock, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AiProvider {
  status: "healthy" | "unhealthy";
  lastCheck: string;
}

interface HealthStatus {
  providers: Record<string, AiProvider>;
  timestamp: string;
}

interface UsageStats {
  totalTokens: number;
  totalCost: number;
  requestCount: number;
}

interface LessonGenerationData {
  childId: string;
  subject: string;
  ageBand: string;
  learningObjectives: string[];
  additionalContext?: string;
}

interface FeedbackData {
  childId: string;
  childResponse: string;
  lessonContext: string;
  correctAnswer?: string;
}

export default function AiManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedChildId, setSelectedChildId] = useState<string>("");
  const [lessonForm, setLessonForm] = useState<Partial<LessonGenerationData>>({});
  const [feedbackForm, setFeedbackForm] = useState<Partial<FeedbackData>>({});

  // Health status query
  const { data: healthStatus, isLoading: healthLoading } = useQuery({
    queryKey: ["/api/ai/health"],
    refetchInterval: 30000, // Check every 30 seconds
  });

  // Usage stats query
  const { data: usageStats, isLoading: usageLoading } = useQuery({
    queryKey: ["/api/ai/usage", selectedChildId],
    enabled: !!selectedChildId,
  });

  // Generate lesson mutation
  const generateLessonMutation = useMutation({
    mutationFn: async (data: LessonGenerationData) => {
      const response = await fetch("/api/ai/generate-lesson", {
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
      queryClient.invalidateQueries({ queryKey: ["/api/ai/lessons"] });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to generate lesson", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  // Provide feedback mutation
  const provideFeedbackMutation = useMutation({
    mutationFn: async (data: FeedbackData) => {
      const response = await fetch("/api/ai/provide-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to provide feedback");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "✓ Feedback generated successfully!" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to generate feedback", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "healthy":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "unhealthy":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      healthy: "default",
      unhealthy: "destructive",
      unknown: "secondary",
    };
    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
        {status}
      </Badge>
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Brain className="h-8 w-8 text-blue-600" />
        <h1 className="text-3xl font-bold">AI Management</h1>
      </div>

      <Tabs defaultValue="health" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="health" data-testid="tab-health">Health Status</TabsTrigger>
          <TabsTrigger value="lessons" data-testid="tab-lessons">Generate Lessons</TabsTrigger>
          <TabsTrigger value="feedback" data-testid="tab-feedback">AI Feedback</TabsTrigger>
          <TabsTrigger value="usage" data-testid="tab-usage">Usage Analytics</TabsTrigger>
        </TabsList>

        {/* Health Status Tab */}
        <TabsContent value="health" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5" />
                AI Provider Health
              </CardTitle>
              <CardDescription>
                Monitor the status of DeepSeek V3.1 and GPT-4o providers
              </CardDescription>
            </CardHeader>
            <CardContent>
              {healthLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {healthStatus?.providers && Object.entries(healthStatus.providers).map(([provider, info]) => (
                    <Card key={provider} className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(info.status)}
                          <h3 className="font-medium capitalize">{provider}</h3>
                        </div>
                        {getStatusBadge(info.status)}
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">
                        Last checked: {new Date(info.lastCheck).toLocaleString()}
                      </p>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Generate Lessons Tab */}
        <TabsContent value="lessons" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Generate AI Lesson</CardTitle>
              <CardDescription>
                Create personalized educational content using DeepSeek V3.1 or GPT-4o
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="lesson-child">Child</Label>
                  <Select 
                    value={lessonForm.childId || ""} 
                    onValueChange={(value) => setLessonForm(prev => ({ ...prev, childId: value }))}
                  >
                    <SelectTrigger data-testid="select-child-lesson">
                      <SelectValue placeholder="Select a child" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="demo-child-1">Emma (Age 8)</SelectItem>
                      <SelectItem value="demo-child-2">Alex (Age 10)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lesson-subject">Subject</Label>
                  <Input
                    id="lesson-subject"
                    placeholder="e.g., Mathematics, Science, History"
                    value={lessonForm.subject || ""}
                    onChange={(e) => setLessonForm(prev => ({ ...prev, subject: e.target.value }))}
                    data-testid="input-lesson-subject"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lesson-age-band">Age Band</Label>
                  <Select 
                    value={lessonForm.ageBand || ""} 
                    onValueChange={(value) => setLessonForm(prev => ({ ...prev, ageBand: value }))}
                  >
                    <SelectTrigger data-testid="select-age-band">
                      <SelectValue placeholder="Select age range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2-4">Ages 2-4</SelectItem>
                      <SelectItem value="5-7">Ages 5-7</SelectItem>
                      <SelectItem value="8-10">Ages 8-10</SelectItem>
                      <SelectItem value="11-12">Ages 11-12</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="learning-objectives">Learning Objectives</Label>
                  <Textarea
                    id="learning-objectives"
                    placeholder="Enter learning objectives, one per line"
                    value={lessonForm.learningObjectives?.join("\n") || ""}
                    onChange={(e) => setLessonForm(prev => ({ 
                      ...prev, 
                      learningObjectives: e.target.value.split("\n").filter(obj => obj.trim()) 
                    }))}
                    data-testid="textarea-learning-objectives"
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="additional-context">Additional Context (Optional)</Label>
                  <Textarea
                    id="additional-context"
                    placeholder="Any specific requirements or context for the lesson"
                    value={lessonForm.additionalContext || ""}
                    onChange={(e) => setLessonForm(prev => ({ ...prev, additionalContext: e.target.value }))}
                    data-testid="textarea-additional-context"
                  />
                </div>
              </div>

              <Button 
                onClick={() => generateLessonMutation.mutate(lessonForm as LessonGenerationData)}
                disabled={generateLessonMutation.isPending || !lessonForm.childId || !lessonForm.subject}
                className="w-full"
                data-testid="button-generate-lesson"
              >
                {generateLessonMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Generating Lesson...
                  </>
                ) : (
                  "Generate Lesson"
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Feedback Tab */}
        <TabsContent value="feedback" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>AI Feedback Generator</CardTitle>
              <CardDescription>
                Get intelligent feedback on children's work and responses
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="feedback-child">Child</Label>
                  <Select 
                    value={feedbackForm.childId || ""} 
                    onValueChange={(value) => setFeedbackForm(prev => ({ ...prev, childId: value }))}
                  >
                    <SelectTrigger data-testid="select-child-feedback">
                      <SelectValue placeholder="Select a child" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="demo-child-1">Emma (Age 8)</SelectItem>
                      <SelectItem value="demo-child-2">Alex (Age 10)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lesson-context">Lesson Context</Label>
                  <Input
                    id="lesson-context"
                    placeholder="What was the lesson about?"
                    value={feedbackForm.lessonContext || ""}
                    onChange={(e) => setFeedbackForm(prev => ({ ...prev, lessonContext: e.target.value }))}
                    data-testid="input-lesson-context"
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="child-response">Child's Response</Label>
                  <Textarea
                    id="child-response"
                    placeholder="Enter the child's answer or work"
                    value={feedbackForm.childResponse || ""}
                    onChange={(e) => setFeedbackForm(prev => ({ ...prev, childResponse: e.target.value }))}
                    data-testid="textarea-child-response"
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="correct-answer">Correct Answer (Optional)</Label>
                  <Textarea
                    id="correct-answer"
                    placeholder="If applicable, enter the correct answer for comparison"
                    value={feedbackForm.correctAnswer || ""}
                    onChange={(e) => setFeedbackForm(prev => ({ ...prev, correctAnswer: e.target.value }))}
                    data-testid="textarea-correct-answer"
                  />
                </div>
              </div>

              <Button 
                onClick={() => provideFeedbackMutation.mutate(feedbackForm as FeedbackData)}
                disabled={provideFeedbackMutation.isPending || !feedbackForm.childId || !feedbackForm.childResponse}
                className="w-full"
                data-testid="button-provide-feedback"
              >
                {provideFeedbackMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Generating Feedback...
                  </>
                ) : (
                  "Generate Feedback"
                )}
              </Button>

              {provideFeedbackMutation.data?.feedback && (
                <Alert>
                  <Bot className="h-4 w-4" />
                  <AlertDescription>
                    <strong>AI Feedback:</strong>
                    <p className="mt-2 whitespace-pre-wrap">{provideFeedbackMutation.data.feedback}</p>
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Usage Analytics Tab */}
        <TabsContent value="usage" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                AI Usage Analytics
              </CardTitle>
              <CardDescription>
                Track token usage, costs, and request patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="usage-child">Child</Label>
                  <Select value={selectedChildId} onValueChange={setSelectedChildId}>
                    <SelectTrigger data-testid="select-child-usage">
                      <SelectValue placeholder="Select a child to view usage" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="demo-child-1">Emma (Age 8)</SelectItem>
                      <SelectItem value="demo-child-2">Alex (Age 10)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {selectedChildId && (
                  <>
                    {usageLoading ? (
                      <div className="flex items-center justify-center p-8">
                        <Loader2 className="h-8 w-8 animate-spin" />
                      </div>
                    ) : (
                      <div className="grid gap-4 md:grid-cols-3">
                        <Card className="p-4">
                          <div className="text-2xl font-bold" data-testid="stat-total-tokens">
                            {usageStats?.stats?.totalTokens?.toLocaleString() || "0"}
                          </div>
                          <p className="text-sm text-muted-foreground">Total Tokens Used</p>
                        </Card>

                        <Card className="p-4">
                          <div className="text-2xl font-bold" data-testid="stat-total-cost">
                            ${usageStats?.stats?.totalCost?.toFixed(4) || "0.0000"}
                          </div>
                          <p className="text-sm text-muted-foreground">Total Cost</p>
                        </Card>

                        <Card className="p-4">
                          <div className="text-2xl font-bold" data-testid="stat-request-count">
                            {usageStats?.stats?.requestCount?.toLocaleString() || "0"}
                          </div>
                          <p className="text-sm text-muted-foreground">AI Requests</p>
                        </Card>
                      </div>
                    )}
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}