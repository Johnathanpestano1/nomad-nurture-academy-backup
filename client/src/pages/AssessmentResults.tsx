import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useParams, useLocation } from 'wouter';
import {
  Trophy,
  Target,
  TrendingUp,
  Brain,
  CheckCircle,
  XCircle,
  AlertCircle,
  Award,
  BookOpen,
  Lightbulb,
  BarChart,
  ArrowRight,
  Star,
  Zap
} from 'lucide-react';

interface GradingResult {
  questionId: string;
  score: number;
  maxScore: number;
  feedback: string;
  correctAnswer: string | string[];
  partialCredit?: number;
  explanation?: string;
  improvements?: string[];
}

interface AssessmentAttempt {
  id: string;
  assessmentTitle: string;
  assessmentType?: string;
  subject?: string;
  score?: string;
  percentage?: string;
  grade?: string;
  feedback?: string;
  strengths?: string[];
  weaknesses?: string[];
  recommendations?: string[];
  learningGaps?: Array<{
    concept: string;
    mastery: number;
    suggestedActivities: string[];
  }>;
  conceptMastery?: Record<string, number>;
  aiGrading?: GradingResult[];
  completedAt?: Date;
}

export default function AssessmentResults() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const attemptId = params.id;

  // Fetch attempt details (this would be a real API call)
  const { data: attempt, isLoading } = useQuery<AssessmentAttempt>({
    queryKey: ['/api/assessments/attempt', attemptId],
    enabled: !!attemptId,
    queryFn: async () => {
      // Mock data for now - replace with actual API call
      return {
        id: attemptId!,
        assessmentTitle: 'Mathematics Assessment - Grade 3',
        assessmentType: 'adaptive',
        subject: 'Mathematics',
        score: '85',
        percentage: '85',
        grade: 'B+',
        feedback: 'Excellent work! You demonstrated strong understanding of multiplication and division. Your problem-solving skills are improving nicely. Keep practicing word problems to enhance your application skills.',
        strengths: ['Multiplication', 'Basic Geometry', 'Number Patterns'],
        weaknesses: ['Word Problems', 'Fractions'],
        recommendations: [
          'Practice more complex word problems',
          'Review fraction concepts with visual aids',
          'Try the advanced multiplication challenge',
          'Complete the fractions mastery module'
        ],
        learningGaps: [
          {
            concept: 'Fractions',
            mastery: 45,
            suggestedActivities: [
              'Interactive Fraction Pizza Game',
              'Visual Fractions Worksheet',
              'Fraction Comparison Exercise'
            ]
          },
          {
            concept: 'Word Problems',
            mastery: 55,
            suggestedActivities: [
              'Real-World Math Stories',
              'Problem-Solving Strategy Guide',
              'Daily Word Problem Challenge'
            ]
          }
        ],
        conceptMastery: {
          'Multiplication': 92,
          'Division': 88,
          'Basic Geometry': 85,
          'Number Patterns': 90,
          'Fractions': 45,
          'Word Problems': 55,
          'Measurement': 78
        },
        aiGrading: [
          {
            questionId: '1',
            score: 10,
            maxScore: 10,
            feedback: 'Perfect! You correctly identified all the factors.',
            correctAnswer: '1, 2, 3, 4, 6, 12',
            explanation: 'Factors are numbers that divide evenly into another number.'
          },
          {
            questionId: '2',
            score: 7,
            maxScore: 10,
            feedback: 'Good effort! You got the main idea but made a small calculation error.',
            correctAnswer: '24',
            partialCredit: 7,
            explanation: 'Remember to check your multiplication: 6 × 4 = 24',
            improvements: ['Double-check calculations', 'Use visual aids for multiplication']
          }
        ],
        completedAt: new Date()
      };
    },
  });

  const getGradeColor = (grade?: string) => {
    if (!grade) return '';
    if (grade.startsWith('A')) return 'bg-green-100 text-green-800';
    if (grade.startsWith('B')) return 'bg-blue-100 text-blue-800';
    if (grade.startsWith('C')) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getMasteryColor = (mastery: number) => {
    if (mastery >= 80) return 'text-green-600';
    if (mastery >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getMasteryIcon = (mastery: number) => {
    if (mastery >= 80) return <CheckCircle className="w-4 h-4 text-green-600" />;
    if (mastery >= 60) return <AlertCircle className="w-4 h-4 text-yellow-600" />;
    return <XCircle className="w-4 h-4 text-red-600" />;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="py-8 text-center">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Assessment results not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const percentage = parseFloat(attempt.percentage || '0');

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-6xl">
      {/* Header with Score */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl">{attempt.assessmentTitle}</CardTitle>
              <CardDescription className="mt-2">
                Completed on {attempt.completedAt?.toLocaleDateString()}
              </CardDescription>
            </div>
            <div className="text-right">
              <Badge className={`${getGradeColor(attempt.grade)} text-lg px-4 py-2`}>
                Grade: {attempt.grade}
              </Badge>
              <div className="mt-2 text-3xl font-bold">{percentage}%</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={percentage} className="h-3" />
          {percentage >= 90 && (
            <div className="mt-4 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="font-semibold">Outstanding Performance!</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Feedback */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            AI-Generated Feedback
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <Lightbulb className="h-4 w-4" />
            <AlertTitle>Overall Assessment</AlertTitle>
            <AlertDescription className="mt-2">
              {attempt.feedback}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Detailed Results Tabs */}
      <Tabs defaultValue="strengths" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="strengths">Strengths</TabsTrigger>
          <TabsTrigger value="improvements">Areas to Improve</TabsTrigger>
          <TabsTrigger value="concepts">Concept Mastery</TabsTrigger>
          <TabsTrigger value="questions">Question Review</TabsTrigger>
        </TabsList>

        <TabsContent value="strengths">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-green-600" />
                Your Strengths
              </CardTitle>
              <CardDescription>
                Concepts you've mastered well
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {attempt.strengths?.map((strength, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <span className="font-medium">{strength}</span>
                    {attempt.conceptMastery?.[strength] && (
                      <Badge variant="secondary" className="ml-auto">
                        {attempt.conceptMastery[strength]}% mastery
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="improvements">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-600" />
                Areas for Improvement
              </CardTitle>
              <CardDescription>
                Focus on these concepts to improve
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {attempt.learningGaps?.map((gap, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold flex items-center gap-2">
                      {getMasteryIcon(gap.mastery)}
                      {gap.concept}
                    </h3>
                    <span className={`font-medium ${getMasteryColor(gap.mastery)}`}>
                      {gap.mastery}% mastery
                    </span>
                  </div>
                  <Progress value={gap.mastery} className="h-2 mb-3" />
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600 font-medium">Suggested Activities:</p>
                    {gap.suggestedActivities.map((activity, actIndex) => (
                      <Button
                        key={actIndex}
                        variant="outline"
                        size="sm"
                        className="w-full justify-start"
                        onClick={() => setLocation('/lessons')}
                      >
                        <BookOpen className="w-4 h-4 mr-2" />
                        {activity}
                        <ArrowRight className="w-4 h-4 ml-auto" />
                      </Button>
                    ))}
                  </div>
                </div>
              ))}

              {/* Recommendations */}
              <div className="mt-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Personalized Recommendations
                </h3>
                <div className="space-y-2">
                  {attempt.recommendations?.map((rec, index) => (
                    <Alert key={index}>
                      <Star className="h-4 w-4" />
                      <AlertDescription>{rec}</AlertDescription>
                    </Alert>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="concepts">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart className="w-5 h-5" />
                Concept Mastery Overview
              </CardTitle>
              <CardDescription>
                Your understanding level for each concept
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {attempt.conceptMastery && Object.entries(attempt.conceptMastery)
                  .sort(([, a], [, b]) => b - a)
                  .map(([concept, mastery]) => (
                    <div key={concept} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{concept}</span>
                        <span className={`font-bold ${getMasteryColor(mastery)}`}>
                          {mastery}%
                        </span>
                      </div>
                      <Progress value={mastery} className="h-2" />
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="questions">
          <Card>
            <CardHeader>
              <CardTitle>Question-by-Question Review</CardTitle>
              <CardDescription>
                Detailed feedback for each question
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {attempt.aiGrading?.map((result, index) => (
                  <div key={result.questionId} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold">Question {index + 1}</h4>
                      <Badge variant={result.score === result.maxScore ? 'default' : 'secondary'}>
                        {result.score}/{result.maxScore} points
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm">{result.feedback}</p>
                      
                      {result.explanation && (
                        <Alert>
                          <Lightbulb className="h-4 w-4" />
                          <AlertDescription>{result.explanation}</AlertDescription>
                        </Alert>
                      )}
                      
                      {result.improvements && result.improvements.length > 0 && (
                        <div className="mt-2">
                          <p className="text-sm font-medium text-gray-600 mb-1">Tips for improvement:</p>
                          <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                            {result.improvements.map((imp, impIndex) => (
                              <li key={impIndex}>{imp}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button onClick={() => setLocation('/assessments')} data-testid="button-back">
          Back to Assessments
        </Button>
        <Button 
          variant="outline" 
          onClick={() => setLocation('/assessments/progress')}
          data-testid="button-progress"
        >
          <TrendingUp className="w-4 h-4 mr-2" />
          View Progress Tracking
        </Button>
        <Button 
          variant="outline" 
          onClick={() => window.print()}
          data-testid="button-print"
        >
          Print Results
        </Button>
      </div>
    </div>
  );
}