import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useParams, useLocation } from 'wouter';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertCircle,
  Lightbulb,
  Check,
  X,
  BookOpen,
  Brain,
  Target
} from 'lucide-react';

interface Question {
  id: string;
  type: 'mcq' | 'shortAnswer' | 'creative' | 'trueFalse' | 'fillInTheBlanks';
  question: string;
  options?: string[];
  correctAnswer?: string | string[];
  hint?: string;
  explanation?: string;
  difficulty: number;
  concepts: string[];
  timeEstimate?: number;
}

interface Assessment {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
  maxScore?: number;
  timeLimit?: number;
  passingScore?: number;
  difficulty?: string;
  curriculum?: string;
}

interface Response {
  questionId: string;
  answer: string | string[];
  timeSpent: number;
  hintsUsed: number;
  attempts: number;
}

export default function AssessmentTake() {
  const { toast } = useToast();
  const params = useParams();
  const [, setLocation] = useLocation();
  const assessmentId = params.id;

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<Response[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<string | string[]>('');
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [attempts, setAttempts] = useState(1);
  const [startTime, setStartTime] = useState<Date>(new Date());
  const [questionStartTime, setQuestionStartTime] = useState<Date>(new Date());
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [selectedChild, setSelectedChild] = useState<string>('');

  // Fetch children
  const { data: children } = useQuery({
    queryKey: ['/api/child-profiles'],
  });

  // Fetch assessment
  const { data: assessment, isLoading: assessmentLoading } = useQuery<Assessment>({
    queryKey: ['/api/assessments/assessment', assessmentId],
    enabled: !!assessmentId,
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/assessments/assessment/${assessmentId}`);
      return response.json();
    },
  });

  // Submit assessment mutation
  const submitAssessmentMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/assessments/submit', data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Assessment Completed!',
        description: `Your grade: ${data.grade} (${data.percentage}%)`,
      });
      setLocation(`/assessments/results/${data.attemptId}`)
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to submit assessment',
        variant: 'destructive',
      });
    },
  });

  // Set default child
  useEffect(() => {
    if (children?.length > 0 && !selectedChild) {
      setSelectedChild(children[0].id);
    }
  }, [children, selectedChild]);

  // Timer effect
  useEffect(() => {
    if (!assessment?.timeLimit) return;

    const timer = setInterval(() => {
      const elapsed = Math.floor((new Date().getTime() - startTime.getTime()) / 1000);
      const remaining = (assessment.timeLimit * 60) - elapsed;
      
      if (remaining <= 0) {
        handleSubmit();
        clearInterval(timer);
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [assessment, startTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (value: string | string[]) => {
    setCurrentAnswer(value);
    setAttempts(attempts + 1);
  };

  const saveCurrentResponse = () => {
    if (!assessment) return;
    
    const question = assessment.questions[currentQuestion];
    const timeSpent = Math.floor((new Date().getTime() - questionStartTime.getTime()) / 1000);
    
    const response: Response = {
      questionId: question.id,
      answer: currentAnswer,
      timeSpent,
      hintsUsed,
      attempts,
    };

    const existingIndex = responses.findIndex(r => r.questionId === question.id);
    if (existingIndex >= 0) {
      const newResponses = [...responses];
      newResponses[existingIndex] = response;
      setResponses(newResponses);
    } else {
      setResponses([...responses, response]);
    }
  };

  const handleNext = () => {
    saveCurrentResponse();
    
    if (currentQuestion < assessment!.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setCurrentAnswer('');
      setShowHint(false);
      setHintsUsed(0);
      setAttempts(1);
      setQuestionStartTime(new Date());
    }
  };

  const handlePrevious = () => {
    saveCurrentResponse();
    
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      const prevResponse = responses.find(r => 
        r.questionId === assessment!.questions[currentQuestion - 1].id
      );
      setCurrentAnswer(prevResponse?.answer || '');
      setShowHint(false);
      setHintsUsed(prevResponse?.hintsUsed || 0);
      setAttempts(prevResponse?.attempts || 1);
      setQuestionStartTime(new Date());
    }
  };

  const handleSubmit = async () => {
    saveCurrentResponse();
    
    const totalTimeSpent = Math.floor((new Date().getTime() - startTime.getTime()) / 1000);
    
    await submitAssessmentMutation.mutate({
      assessmentId,
      childId: selectedChild,
      responses: responses,
      timeSpent: totalTimeSpent,
    });
  };

  const handleShowHint = () => {
    setShowHint(true);
    setHintsUsed(hintsUsed + 1);
  };

  const renderQuestion = (question: Question) => {
    switch (question.type) {
      case 'mcq':
        return (
          <RadioGroup value={currentAnswer as string} onValueChange={handleAnswerChange}>
            <div className="space-y-3">
              {question.options?.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem value={option} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="cursor-pointer flex-1">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        );

      case 'trueFalse':
        return (
          <RadioGroup value={currentAnswer as string} onValueChange={handleAnswerChange}>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="true" id="true" />
                <Label htmlFor="true" className="cursor-pointer">True</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="false" id="false" />
                <Label htmlFor="false" className="cursor-pointer">False</Label>
              </div>
            </div>
          </RadioGroup>
        );

      case 'shortAnswer':
        return (
          <Textarea
            value={currentAnswer as string}
            onChange={(e) => handleAnswerChange(e.target.value)}
            placeholder="Type your answer here..."
            className="min-h-[100px]"
            data-testid="input-short-answer"
          />
        );

      case 'creative':
        return (
          <Textarea
            value={currentAnswer as string}
            onChange={(e) => handleAnswerChange(e.target.value)}
            placeholder="Be creative with your answer! Express your thoughts freely..."
            className="min-h-[150px]"
            data-testid="input-creative-answer"
          />
        );

      case 'fillInTheBlanks':
        return (
          <Input
            value={currentAnswer as string}
            onChange={(e) => handleAnswerChange(e.target.value)}
            placeholder="Enter your answer..."
            data-testid="input-fill-blanks"
          />
        );

      default:
        return null;
    }
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 3) return 'bg-green-100 text-green-800';
    if (difficulty <= 6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  if (assessmentLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="py-8 text-center">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Assessment not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const question = assessment.questions[currentQuestion];
  const progressPercentage = ((currentQuestion + 1) / assessment.questions.length) * 100;

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      {/* Header */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>{assessment.title}</CardTitle>
              <CardDescription>{assessment.description}</CardDescription>
            </div>
            <div className="flex gap-4 text-sm">
              {assessment.difficulty && (
                <Badge variant="secondary">
                  <Target className="w-3 h-3 mr-1" />
                  {assessment.difficulty}
                </Badge>
              )}
              {timeLeft !== null && (
                <Badge variant={timeLeft < 300 ? 'destructive' : 'outline'}>
                  <Clock className="w-3 h-3 mr-1" />
                  {formatTime(timeLeft)}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Question {currentQuestion + 1} of {assessment.questions.length}</span>
              <span>{progressPercentage.toFixed(0)}% Complete</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={getDifficultyColor(question.difficulty)}>
                  Difficulty: {question.difficulty}/10
                </Badge>
                {question.concepts?.map((concept) => (
                  <Badge key={concept} variant="outline">
                    {concept}
                  </Badge>
                ))}
              </div>
              <h3 className="text-lg font-semibold">{question.question}</h3>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Answer Input */}
          {renderQuestion(question)}

          {/* Hint Section */}
          {question.hint && !showHint && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleShowHint}
              className="mt-4"
              data-testid="button-show-hint"
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              Need a hint?
            </Button>
          )}

          {showHint && question.hint && (
            <Alert>
              <Lightbulb className="h-4 w-4" />
              <AlertDescription>{question.hint}</AlertDescription>
            </Alert>
          )}

          {/* Navigation */}
          <div className="flex justify-between items-center pt-6">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              data-testid="button-previous"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            <div className="flex gap-2">
              {/* Child Selector for submission */}
              {currentQuestion === assessment.questions.length - 1 && (
                <Select value={selectedChild} onValueChange={setSelectedChild}>
                  <SelectTrigger className="w-40" data-testid="select-child">
                    <SelectValue placeholder="Select child" />
                  </SelectTrigger>
                  <SelectContent>
                    {children?.map((child: any) => (
                      <SelectItem key={child.id} value={child.id}>
                        {child.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {currentQuestion < assessment.questions.length - 1 ? (
                <Button
                  onClick={handleNext}
                  disabled={!currentAnswer}
                  data-testid="button-next"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!currentAnswer || !selectedChild || submitAssessmentMutation.isPending}
                  data-testid="button-submit"
                >
                  {submitAssessmentMutation.isPending ? (
                    <>Submitting...</>
                  ) : (
                    <>
                      Submit Assessment
                      <Send className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Add missing import at the top
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';