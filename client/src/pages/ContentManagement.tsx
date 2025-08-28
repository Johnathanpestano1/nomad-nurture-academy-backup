import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  FileText,
  PlusCircle,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  BookOpen,
  Brain,
  Activity,
  Globe,
  Zap,
  Edit,
  Eye,
  Play,
  Pause,
  ChevronRight,
  Sparkles,
  Download,
  Upload,
  RefreshCw
} from 'lucide-react';

// Form schemas
const generateLessonSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subject: z.string().min(1, 'Subject is required'),
  ageGroup: z.string().min(1, 'Age group is required'),
  countryCurriculum: z.string().min(1, 'Country is required'),
  learningObjectives: z.string().optional()
});

const bulkGenerateSchema = z.object({
  type: z.enum(['lessons', 'assessments', 'activities']),
  subjects: z.string().min(1, 'At least one subject is required'),
  ageGroups: z.string().min(1, 'At least one age group is required'),
  countries: z.string().min(1, 'At least one country is required'),
  count: z.number().min(1).max(100)
});

interface ContentDraft {
  id: number;
  type: string;
  title: string;
  subject: string;
  ageGroup: string;
  countryCurriculum: string;
  status: string;
  createdAt: string;
  metadata?: {
    tokensUsed?: number;
    costCents?: number;
    qualityScores?: {
      accuracy?: number;
      ageAppropriate?: number;
      curriculumAlignment?: number;
      engagement?: number;
    };
  };
}

export default function ContentManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDraft, setSelectedDraft] = useState<ContentDraft | null>(null);
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [generateType, setGenerateType] = useState<'lesson' | 'assessment' | 'activity' | 'bulk'>('lesson');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Fetch drafts
  const { data: draftsData, isLoading: loadingDrafts } = useQuery({
    queryKey: ['/api/cms/drafts', statusFilter, typeFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (typeFilter !== 'all') params.append('type', typeFilter);
      return apiRequest('GET', `/api/cms/drafts?${params}`);
    }
  });

  // Fetch jobs
  const { data: jobs, isLoading: loadingJobs } = useQuery({
    queryKey: ['/api/cms/jobs'],
    queryFn: () => apiRequest('GET', '/api/cms/jobs')
  });

  // Generate lesson form
  const generateLessonForm = useForm({
    resolver: zodResolver(generateLessonSchema),
    defaultValues: {
      title: '',
      subject: '',
      ageGroup: '',
      countryCurriculum: '',
      learningObjectives: ''
    }
  });

  // Bulk generate form
  const bulkGenerateForm = useForm({
    resolver: zodResolver(bulkGenerateSchema),
    defaultValues: {
      type: 'lessons' as const,
      subjects: '',
      ageGroups: '',
      countries: '',
      count: 5
    }
  });

  // Generate content mutation
  const generateMutation = useMutation({
    mutationFn: async (data: any) => {
      const endpoint = generateType === 'bulk' 
        ? '/api/cms/generate/bulk'
        : `/api/cms/generate/${generateType}`;
      
      // Transform bulk data
      if (generateType === 'bulk') {
        return apiRequest('POST', endpoint, {
          ...data,
          subjects: data.subjects.split(',').map((s: string) => s.trim()),
          ageGroups: data.ageGroups.split(',').map((s: string) => s.trim()),
          countries: data.countries.split(',').map((s: string) => s.trim())
        });
      }
      
      // Transform learning objectives for lessons
      if (generateType === 'lesson' && data.learningObjectives) {
        return apiRequest('POST', endpoint, {
          ...data,
          learningObjectives: data.learningObjectives.split('\n').filter((o: string) => o.trim())
        });
      }
      
      return apiRequest('POST', endpoint, data);
    },
    onSuccess: (response) => {
      toast({
        title: 'Success',
        description: response.message || 'Content generation started'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/cms/drafts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/cms/jobs'] });
      setShowGenerateDialog(false);
      generateLessonForm.reset();
      bulkGenerateForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: 'Generation Failed',
        description: error.message || 'Failed to generate content',
        variant: 'destructive'
      });
    }
  });

  // Validate content mutation
  const validateMutation = useMutation({
    mutationFn: (draftId: number) => 
      apiRequest('POST', `/api/cms/drafts/${draftId}/validate`),
    onSuccess: (data) => {
      const hasErrors = data.errors?.length > 0;
      toast({
        title: hasErrors ? 'Validation Issues Found' : 'Validation Passed',
        description: hasErrors 
          ? `Found ${data.errors.length} errors, ${data.warnings?.length || 0} warnings`
          : `Quality score: ${data.qualityScore?.toFixed(1)}/10`,
        variant: hasErrors ? 'destructive' : 'default'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/cms/drafts'] });
    }
  });

  // Update status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ draftId, status, reviewNotes }: any) =>
      apiRequest('PATCH', `/api/cms/drafts/${draftId}/status`, {
        status,
        reviewNotes
      }),
    onSuccess: () => {
      toast({
        title: 'Status Updated',
        description: 'Draft status has been updated'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/cms/drafts'] });
    }
  });

  // Publish mutation
  const publishMutation = useMutation({
    mutationFn: (draftId: number) =>
      apiRequest('POST', `/api/cms/drafts/${draftId}/publish`),
    onSuccess: (data) => {
      toast({
        title: 'Published Successfully',
        description: `Lesson published with ID: ${data.lessonId}`
      });
      queryClient.invalidateQueries({ queryKey: ['/api/cms/drafts'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Publish Failed',
        description: error.message,
        variant: 'destructive'
      });
    }
  });

  const getStatusBadge = (status: string) => {
    const badges = {
      draft: <Badge variant="outline"><Edit className="h-3 w-3 mr-1" />Draft</Badge>,
      review: <Badge variant="secondary"><Eye className="h-3 w-3 mr-1" />Review</Badge>,
      approved: <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>,
      rejected: <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>,
      published: <Badge className="bg-blue-500"><BookOpen className="h-3 w-3 mr-1" />Published</Badge>
    };
    return badges[status as keyof typeof badges] || <Badge>{status}</Badge>;
  };

  const getTypeBadge = (type: string) => {
    const badges = {
      lesson: <Badge variant="outline" className="bg-purple-50"><BookOpen className="h-3 w-3 mr-1" />Lesson</Badge>,
      assessment: <Badge variant="outline" className="bg-blue-50"><Brain className="h-3 w-3 mr-1" />Assessment</Badge>,
      activity: <Badge variant="outline" className="bg-green-50"><Activity className="h-3 w-3 mr-1" />Activity</Badge>
    };
    return badges[type as keyof typeof badges] || <Badge>{type}</Badge>;
  };

  return (
    <div className="container mx-auto p-6" data-testid="content-management-page">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Content Management System</h1>
        <p className="text-gray-600">AI-powered curriculum creation and management</p>
      </div>

      <Tabs defaultValue="drafts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="drafts">Content Drafts</TabsTrigger>
          <TabsTrigger value="jobs">Generation Jobs</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        {/* Drafts Tab */}
        <TabsContent value="drafts" className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40" data-testid="select-type-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="lesson">Lessons</SelectItem>
                  <SelectItem value="assessment">Assessments</SelectItem>
                  <SelectItem value="activity">Activities</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={() => setShowGenerateDialog(true)}
              data-testid="button-generate-content"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Content
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {loadingDrafts ? (
              <div className="col-span-full text-center py-8">Loading drafts...</div>
            ) : (
              draftsData?.drafts?.map((draft: ContentDraft) => (
                <Card key={draft.id} data-testid={`card-draft-${draft.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      {getTypeBadge(draft.type)}
                      {getStatusBadge(draft.status)}
                    </div>
                    <CardTitle className="text-lg line-clamp-2">{draft.title}</CardTitle>
                    <CardDescription>
                      {draft.subject} • {draft.ageGroup} • {draft.countryCurriculum}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {draft.metadata?.qualityScores && (
                      <div className="mb-3 space-y-1">
                        <div className="text-sm text-gray-600">Quality Scores:</div>
                        <div className="grid grid-cols-2 gap-1 text-xs">
                          <span>Accuracy: {draft.metadata.qualityScores.accuracy}/10</span>
                          <span>Age Appropriate: {draft.metadata.qualityScores.ageAppropriate}/10</span>
                          <span>Curriculum: {draft.metadata.qualityScores.curriculumAlignment}/10</span>
                          <span>Engagement: {draft.metadata.qualityScores.engagement}/10</span>
                        </div>
                      </div>
                    )}
                    {draft.metadata?.tokensUsed && (
                      <div className="text-xs text-gray-500">
                        {draft.metadata.tokensUsed} tokens • ${(draft.metadata.costCents / 100).toFixed(2)}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => validateMutation.mutate(draft.id)}
                      disabled={validateMutation.isPending}
                      data-testid={`button-validate-${draft.id}`}
                    >
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Validate
                    </Button>
                    {draft.status === 'approved' && (
                      <Button 
                        size="sm"
                        onClick={() => publishMutation.mutate(draft.id)}
                        disabled={publishMutation.isPending}
                        data-testid={`button-publish-${draft.id}`}
                      >
                        <Upload className="h-3 w-3 mr-1" />
                        Publish
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Jobs Tab */}
        <TabsContent value="jobs" className="space-y-4">
          <div className="space-y-4">
            {loadingJobs ? (
              <div className="text-center py-8">Loading jobs...</div>
            ) : (
              jobs?.map((job: any) => (
                <Card key={job.id} data-testid={`card-job-${job.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{job.type}</CardTitle>
                        <CardDescription>Batch ID: {job.batchId}</CardDescription>
                      </div>
                      <Badge variant={job.status === 'completed' ? 'default' : 
                               job.status === 'processing' ? 'secondary' : 
                               job.status === 'failed' ? 'destructive' : 'outline'}>
                        {job.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Progress:</span>
                        <div className="mt-1">
                          {job.processedItems}/{job.totalItems} items
                          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                            <div 
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${(job.processedItems / job.totalItems) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Success Rate:</span>
                        <div className="mt-1">
                          {job.successfulItems}/{job.processedItems} successful
                        </div>
                      </div>
                      {job.totalTokensUsed > 0 && (
                        <>
                          <div>
                            <span className="text-gray-500">Tokens:</span>
                            <div className="mt-1">{job.totalTokensUsed.toLocaleString()}</div>
                          </div>
                          <div>
                            <span className="text-gray-500">Cost:</span>
                            <div className="mt-1">${(job.totalCostCents / 100).toFixed(2)}</div>
                          </div>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-4">
          <div className="text-center py-12 text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>Content templates coming soon</p>
            <p className="text-sm mt-2">Create reusable templates for faster content generation</p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Generate Content Dialog */}
      <Dialog open={showGenerateDialog} onOpenChange={setShowGenerateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Generate Content with AI</DialogTitle>
            <DialogDescription>
              Use DeepSeek AI to generate educational content quickly and efficiently
            </DialogDescription>
          </DialogHeader>

          <Tabs value={generateType} onValueChange={(v: any) => setGenerateType(v)}>
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="lesson">Lesson</TabsTrigger>
              <TabsTrigger value="assessment">Assessment</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="bulk">Bulk</TabsTrigger>
            </TabsList>

            {/* Generate Lesson */}
            <TabsContent value="lesson">
              <Form {...generateLessonForm}>
                <form onSubmit={generateLessonForm.handleSubmit((data) => generateMutation.mutate(data))}>
                  <div className="space-y-4">
                    <FormField
                      control={generateLessonForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Lesson Title</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., Introduction to Photosynthesis" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={generateLessonForm.control}
                        name="subject"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Subject</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select subject" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Mathematics">Mathematics</SelectItem>
                                <SelectItem value="Science">Science</SelectItem>
                                <SelectItem value="English">English</SelectItem>
                                <SelectItem value="History">History</SelectItem>
                                <SelectItem value="Geography">Geography</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={generateLessonForm.control}
                        name="ageGroup"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Age Group</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select age" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="2-4">2-4 years</SelectItem>
                                <SelectItem value="5-7">5-7 years</SelectItem>
                                <SelectItem value="8-10">8-10 years</SelectItem>
                                <SelectItem value="10-12">10-12 years</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={generateLessonForm.control}
                      name="countryCurriculum"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country Curriculum</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select country" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="US">United States</SelectItem>
                              <SelectItem value="UK">United Kingdom</SelectItem>
                              <SelectItem value="AU">Australia</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={generateLessonForm.control}
                      name="learningObjectives"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Learning Objectives (optional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="Enter one objective per line"
                              rows={3}
                            />
                          </FormControl>
                          <FormDescription>
                            Specify what students should learn from this lesson
                          </FormDescription>
                        </FormItem>
                      )}
                    />
                  </div>

                  <DialogFooter className="mt-6">
                    <Button type="button" variant="outline" onClick={() => setShowGenerateDialog(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={generateMutation.isPending}>
                      {generateMutation.isPending ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          Generate Lesson
                        </>
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </TabsContent>

            {/* Bulk Generate */}
            <TabsContent value="bulk">
              <Form {...bulkGenerateForm}>
                <form onSubmit={bulkGenerateForm.handleSubmit((data) => generateMutation.mutate(data))}>
                  <div className="space-y-4">
                    <FormField
                      control={bulkGenerateForm.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Content Type</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="lessons">Lessons</SelectItem>
                              <SelectItem value="assessments">Assessments</SelectItem>
                              <SelectItem value="activities">Activities</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={bulkGenerateForm.control}
                      name="subjects"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subjects (comma-separated)</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Mathematics, Science, English" />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={bulkGenerateForm.control}
                      name="ageGroups"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Age Groups (comma-separated)</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="5-7, 8-10" />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={bulkGenerateForm.control}
                      name="countries"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Countries (comma-separated)</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="US, UK, AU" />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={bulkGenerateForm.control}
                      name="count"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Items per Combination</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="number" 
                              min="1" 
                              max="100"
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                            />
                          </FormControl>
                          <FormDescription>
                            Number of items to generate for each subject/age/country combination
                          </FormDescription>
                        </FormItem>
                      )}
                    />
                  </div>

                  <DialogFooter className="mt-6">
                    <Button type="button" variant="outline" onClick={() => setShowGenerateDialog(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={generateMutation.isPending}>
                      {generateMutation.isPending ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Starting Job...
                        </>
                      ) : (
                        <>
                          <Zap className="h-4 w-4 mr-2" />
                          Start Bulk Generation
                        </>
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}