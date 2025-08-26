import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { 
  GraduationCap, 
  Brain, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp, 
  Target,
  BookOpen,
  Clock,
  Star,
  Zap
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AssessmentResponse {
  questionId: string;
  question: string;
  answer: string;
  expectedAnswer?: string;
}

interface GradingResult {
  score: number;
  feedback: string;
  areas_for_improvement: string[];
  strengths: string[];
  detailed_breakdown: {
    accuracy: number;
    creativity?: number;
    reasoning: number;
    communication?: number;
  };
  next_steps: string[];
  confidence_level: number;
}

export default function AssessmentGrading() {
  const { toast } = useToast();
  const [assessmentData, setAssessmentData] = useState({
    assessmentId: '',
    subject: 'mathematics',
    ageBand: '6-8',
    responses: [] as AssessmentResponse[]
  });
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(null);

  // Grade assessment mutation
  const gradeAssessmentMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`/api/assessment-engine/child123/grade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to grade assessment");
      return response.json();
    },
    onSuccess: (result) => {
      setGradingResult(result.data.grading);
      toast({ 
        title: "✓ Assessment graded successfully!",
        description: `Score: ${result.data.grading.score}%`
      });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Grading failed", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const addResponse = () => {
    setAssessmentData(prev => ({
      ...prev,
      responses: [...prev.responses, {
        questionId: `q${prev.responses.length + 1}`,
        question: '',
        answer: '',
        expectedAnswer: ''
      }]
    }));
  };

  const updateResponse = (index: number, field: keyof AssessmentResponse, value: string) => {
    setAssessmentData(prev => ({
      ...prev,
      responses: prev.responses.map((response, i) => 
        i === index ? { ...response, [field]: value } : response
      )
    }));
  };

  const removeResponse = (index: number) => {
    setAssessmentData(prev => ({
      ...prev,
      responses: prev.responses.filter((_, i) => i !== index)
    }));
  };

  const handleGradeAssessment = () => {
    if (assessmentData.responses.length === 0) {
      toast({ 
        title: "No responses to grade",
        description: "Please add at least one question and answer.",
        variant: "destructive"
      });
      return;
    }

    gradeAssessmentMutation.mutate({
      assessmentId: assessmentData.assessmentId || `demo_${Date.now()}`,
      subject: assessmentData.subject,
      ageBand: assessmentData.ageBand,
      responses: assessmentData.responses
    });
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-2">
        <GraduationCap className="h-8 w-8 text-blue-600" />
        <h1 className="text-3xl font-bold">AI Assessment Grading</h1>
      </div>

      <Alert className="border-blue-200 bg-blue-50">
        <Brain className="h-4 w-4 text-blue-600" />
        <AlertDescription>
          <strong>AI-Powered Grading</strong> - Using DeepSeek V3.1 for cost-effective, detailed assessment grading with educational accuracy validation.
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Assessment Input */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Assessment Details
            </CardTitle>
            <CardDescription>
              Enter student responses to get AI-powered grading with detailed feedback
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <select
                  id="subject"
                  className="w-full p-2 border rounded-md"
                  value={assessmentData.subject}
                  onChange={(e) => setAssessmentData(prev => ({ ...prev, subject: e.target.value }))}
                >
                  <option value="mathematics">Mathematics</option>
                  <option value="science">Science</option>
                  <option value="language_arts">Language Arts</option>
                  <option value="social_studies">Social Studies</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ageBand">Age Band</Label>
                <select
                  id="ageBand"
                  className="w-full p-2 border rounded-md"
                  value={assessmentData.ageBand}
                  onChange={(e) => setAssessmentData(prev => ({ ...prev, ageBand: e.target.value }))}
                >
                  <option value="2-4">Ages 2-4</option>
                  <option value="4-6">Ages 4-6</option>
                  <option value="6-8">Ages 6-8</option>
                  <option value="8-10">Ages 8-10</option>
                  <option value="10-12">Ages 10-12</option>
                </select>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Questions & Responses</h3>
                <Button onClick={addResponse} variant="outline" size="sm">
                  Add Question
                </Button>
              </div>

              {assessmentData.responses.map((response, index) => (
                <Card key={index} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">Question {index + 1}</h4>
                      <Button 
                        onClick={() => removeResponse(index)} 
                        variant="ghost" 
                        size="sm"
                        className="text-red-600"
                      >
                        Remove
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <Label>Question</Label>
                      <Textarea
                        placeholder="Enter the question..."
                        value={response.question}
                        onChange={(e) => updateResponse(index, 'question', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Student Answer</Label>
                      <Textarea
                        placeholder="Enter the student's answer..."
                        value={response.answer}
                        onChange={(e) => updateResponse(index, 'answer', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Expected Answer (Optional)</Label>
                      <Input
                        placeholder="Expected or sample answer..."
                        value={response.expectedAnswer}
                        onChange={(e) => updateResponse(index, 'expectedAnswer', e.target.value)}
                      />
                    </div>
                  </div>
                </Card>
              ))}

              {assessmentData.responses.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No questions added yet. Click "Add Question" to get started.</p>
                </div>
              )}
            </div>

            <Button 
              onClick={handleGradeAssessment}
              disabled={gradeAssessmentMutation.isPending || assessmentData.responses.length === 0}
              className="w-full"
              data-testid="button-grade-assessment"
            >
              {gradeAssessmentMutation.isPending ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Grading with AI...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Grade Assessment
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Grading Results */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Grading Results
            </CardTitle>
            <CardDescription>
              AI-generated feedback and detailed analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            {gradingResult ? (
              <div className="space-y-6">
                {/* Overall Score */}
                <div className="text-center">
                  <div className="text-4xl font-bold text-green-600 mb-2">
                    {gradingResult.score}%
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    <span className="text-lg font-medium">
                      {gradingResult.score >= 90 ? 'Excellent' : 
                       gradingResult.score >= 80 ? 'Good' :
                       gradingResult.score >= 70 ? 'Satisfactory' : 'Needs Improvement'}
                    </span>
                  </div>
                  <Badge variant="outline" className="mt-2">
                    {gradingResult.confidence_level}% Confidence
                  </Badge>
                </div>

                <Separator />

                {/* Detailed Breakdown */}
                <div className="space-y-3">
                  <h4 className="font-medium">Detailed Breakdown</h4>
                  <div className="grid gap-3">
                    <div className="flex items-center justify-between">
                      <span>Accuracy</span>
                      <div className="flex items-center gap-2">
                        <Progress value={gradingResult.detailed_breakdown.accuracy} className="w-20" />
                        <span className="text-sm font-medium">{gradingResult.detailed_breakdown.accuracy}%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Reasoning</span>
                      <div className="flex items-center gap-2">
                        <Progress value={gradingResult.detailed_breakdown.reasoning} className="w-20" />
                        <span className="text-sm font-medium">{gradingResult.detailed_breakdown.reasoning}%</span>
                      </div>
                    </div>
                    {gradingResult.detailed_breakdown.creativity && (
                      <div className="flex items-center justify-between">
                        <span>Creativity</span>
                        <div className="flex items-center gap-2">
                          <Progress value={gradingResult.detailed_breakdown.creativity} className="w-20" />
                          <span className="text-sm font-medium">{gradingResult.detailed_breakdown.creativity}%</span>
                        </div>
                      </div>
                    )}
                    {gradingResult.detailed_breakdown.communication && (
                      <div className="flex items-center justify-between">
                        <span>Communication</span>
                        <div className="flex items-center gap-2">
                          <Progress value={gradingResult.detailed_breakdown.communication} className="w-20" />
                          <span className="text-sm font-medium">{gradingResult.detailed_breakdown.communication}%</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Feedback */}
                <div className="space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Feedback
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {gradingResult.feedback}
                  </p>
                </div>

                {/* Strengths */}
                {gradingResult.strengths.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-green-600" />
                      Strengths
                    </h4>
                    <ul className="space-y-1">
                      {gradingResult.strengths.map((strength, index) => (
                        <li key={index} className="text-sm flex items-start gap-2">
                          <span className="text-green-600">•</span>
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Areas for Improvement */}
                {gradingResult.areas_for_improvement.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-orange-600" />
                      Areas for Improvement
                    </h4>
                    <ul className="space-y-1">
                      {gradingResult.areas_for_improvement.map((area, index) => (
                        <li key={index} className="text-sm flex items-start gap-2">
                          <span className="text-orange-600">•</span>
                          {area}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Next Steps */}
                {gradingResult.next_steps.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <Target className="h-4 w-4 text-blue-600" />
                      Next Steps
                    </h4>
                    <ol className="space-y-1">
                      {gradingResult.next_steps.map((step, index) => (
                        <li key={index} className="text-sm flex items-start gap-2">
                          <span className="text-blue-600 font-medium">{index + 1}.</span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Submit an assessment to see AI grading results</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}