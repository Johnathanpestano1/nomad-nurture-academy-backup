import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import {
  Brain,
  Clock,
  Target,
  Trophy,
  BookOpen,
  Zap,
  ChevronRight,
  Plus,
  BarChart,
  TrendingUp,
  Award
} from 'lucide-react';

interface Assessment {
  id: string;
  title: string;
  description?: string;
  type: string;
  subject: string;
  curriculum?: string;
  difficulty?: string;
  questions?: any[];
  maxScore?: number;
  timeLimit?: number;
  passingScore?: number;
}

interface AssessmentHistory {
  id: string;
  assessmentTitle: string;
  subject?: string;
  score?: string;
  percentage?: string;
  grade?: string;
  completedAt?: Date;
  feedback?: string;
  strengths?: string[];
}

interface AssessmentAnalytics {
  totalAttempts: number;
  completedAttempts: number;
  averageScore: number;
  topStrengths: string[];
  topWeaknesses: string[];
}

export default function AssessmentList() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedChild, setSelectedChild] = useState<string>('');

  // Fetch children
  const { data: children } = useQuery({
    queryKey: ['/api/child-profiles'],
  });

  // Fetch assessment history
  const { data: history = [], isLoading: historyLoading } = useQuery({
    queryKey: ['/api/assessments/history', selectedChild, selectedSubject],
    enabled: !!selectedChild,
    queryFn: async () => {
      const subject = selectedSubject !== 'all' ? `&subject=${selectedSubject}` : '';
      const response = await apiRequest('GET', `/api/assessments/history/${selectedChild}?limit=10${subject}`);
      return response.json();
    },
  });

  // Fetch assessment analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/assessments/analytics', selectedChild],
    enabled: !!selectedChild,
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/assessments/analytics/${selectedChild}`);
      return response.json();
    },
  });

  // Generate adaptive assessment mutation
  const generateAdaptiveMutation = useMutation({
    mutationFn: async ({ childId, subject }: { childId: string; subject: string }) => {
      const response = await apiRequest('POST', '/api/assessments/adaptive', {
        childId,
        subject,
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Assessment Created',
        description: 'Adaptive assessment generated based on learning progress',
      });
      setLocation(`/assessments/take/${data.assessmentId}`);
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to generate assessment',
        variant: 'destructive',
      });
    },
  });

  // Generate new assessment mutation
  const generateAssessmentMutation = useMutation({
    mutationFn: async (params: any) => {
      const response = await apiRequest('POST', '/api/assessments/generate', params);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Assessment Generated',
        description: `Created ${data.questions.length} questions`,
      });
      setLocation(`/assessments/take/${data.assessmentId}`);
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to generate assessment',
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

  const subjects = ['Mathematics', 'Science', 'Reading', 'Writing', 'Social Studies', 'Art', 'Music'];
  const difficulties = ['easy', 'medium', 'hard', 'adaptive'];

  const handleGenerateAssessment = (subject: string, difficulty: string) => {
    const child = children?.find((c: any) => c.id === selectedChild);
    
    if (!child) {
      toast({
        title: 'Error',
        description: 'Please select a child first',
        variant: 'destructive',
      });
      return;
    }

    if (difficulty === 'adaptive') {
      generateAdaptiveMutation.mutate({ childId: selectedChild, subject });
    } else {
      generateAssessmentMutation.mutate({
        childId: selectedChild,
        subject,
        ageBand: child.ageGroup,
        curriculum: child.preferredCurriculum || 'US',
        difficulty,
        questionCount: 10,
      });
    }
  };

  const getGradeColor = (grade?: string) => {
    if (!grade) return 'bg-gray-100';
    if (grade.startsWith('A')) return 'bg-green-100 text-green-800';
    if (grade.startsWith('B')) return 'bg-blue-100 text-blue-800';
    if (grade.startsWith('C')) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return <BookOpen className="w-4 h-4" />;
      case 'medium': return <Target className="w-4 h-4" />;
      case 'hard': return <Trophy className="w-4 h-4" />;
      case 'adaptive': return <Zap className="w-4 h-4" />;
      default: return <Brain className="w-4 h-4" />;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Intelligent Assessments</h1>
          <p className="text-gray-600 mt-1">AI-powered assessments with detailed feedback</p>
        </div>
        
        {/* Child Selector */}
        <div className="flex items-center gap-4">
          <Select value={selectedChild} onValueChange={setSelectedChild}>
            <SelectTrigger className="w-48" data-testid="select-child">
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

          <Select value={selectedSubject} onValueChange={setSelectedSubject}>
            <SelectTrigger className="w-40" data-testid="select-subject">
              <SelectValue placeholder="All subjects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              {subjects.map(subject => (
                <SelectItem key={subject} value={subject}>
                  {subject}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Analytics Overview */}
      {analytics && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Assessments</CardTitle>
              <BarChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.totalAttempts}</div>
              <p className="text-xs text-muted-foreground">
                {analytics.completedAttempts} completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.averageScore}%</div>
              <Progress value={analytics.averageScore} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Strengths</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1">
                {analytics.topStrengths?.slice(0, 3).map((strength: string) => (
                  <Badge key={strength} variant="secondary" className="text-xs">
                    {strength}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Focus Areas</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1">
                {analytics.topWeaknesses?.slice(0, 3).map((weakness: string) => (
                  <Badge key={weakness} variant="outline" className="text-xs">
                    {weakness}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Generate Assessment Cards */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Create New Assessment</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {subjects.map(subject => (
            <Card key={subject} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{subject}</CardTitle>
                <CardDescription>Generate assessment with AI</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {difficulties.map(difficulty => (
                    <Button
                      key={difficulty}
                      variant={difficulty === 'adaptive' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleGenerateAssessment(subject, difficulty)}
                      disabled={!selectedChild || generateAssessmentMutation.isPending}
                      data-testid={`button-generate-${subject}-${difficulty}`}
                    >
                      {getDifficultyIcon(difficulty)}
                      <span className="ml-1 capitalize">{difficulty}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Assessment History */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Recent Assessments</h2>
        {historyLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : history.length > 0 ? (
          <div className="grid gap-4">
            {history.map((item: AssessmentHistory) => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold">{item.assessmentTitle}</h3>
                        {item.subject && (
                          <Badge variant="secondary">{item.subject}</Badge>
                        )}
                        {item.grade && (
                          <Badge className={getGradeColor(item.grade)}>
                            Grade: {item.grade}
                          </Badge>
                        )}
                      </div>
                      {item.percentage && (
                        <div className="mt-2">
                          <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                            <span>Score: {item.percentage}%</span>
                            <span>{new Date(item.completedAt!).toLocaleDateString()}</span>
                          </div>
                          <Progress value={parseFloat(item.percentage)} className="h-2" />
                        </div>
                      )}
                      {item.strengths && item.strengths.length > 0 && (
                        <div className="mt-2 flex gap-2">
                          <span className="text-sm text-gray-600">Strengths:</span>
                          {item.strengths.slice(0, 3).map((strength: string) => (
                            <Badge key={strength} variant="outline" className="text-xs">
                              {strength}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setLocation(`/assessments/results/${item.id}`)}
                      data-testid={`button-view-${item.id}`}
                    >
                      View Details
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center">
              <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No assessments completed yet</p>
              <p className="text-sm text-gray-500 mt-1">Create your first assessment above</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}