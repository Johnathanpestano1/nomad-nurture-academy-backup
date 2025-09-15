import React, { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Download, Settings, Brain, Crown, Lock, HelpCircle, Send } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiRequest } from '@/lib/queryClient';
import { useFreemium } from '@/hooks/useFreemium';
import { UpgradePromptModal } from '@/components/freemium/UpgradePromptModal';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Support ticket form schema
const supportTicketSchema = z.object({
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  category: z.string().min(1, 'Please select a category'),
  priority: z.string().min(1, 'Please select a priority'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  childId: z.string().optional(),
  contactPreference: z.string().default('email')
});

type SupportTicketForm = z.infer<typeof supportTicketSchema>;

// Optimized Components (Lazy loaded)
const SubscriptionStatus = React.lazy(() => import('@/components/dashboard/SubscriptionStatus'));
const ChildSelector = React.lazy(() => import('@/components/dashboard/ChildSelector'));
const OptimizedTabs = React.lazy(() => import('@/components/dashboard/OptimizedTabs'));

interface Child {
  id: string;
  name: string;
  age: number;
  ageGroup: string;
  enrolledAt: string;
  avatar?: string;
}

interface AIUsageData {
  childId: string;
  thisMonth: {
    totalConversations: number;
    totalTokens: number;
    totalCostCents: number;
    deepseekUsage: { conversations: number; tokens: number; costCents: number; };
    openaiUsage: { conversations: number; tokens: number; costCents: number; };
    dailyUsage: Array<{
      date: string;
      conversations: number;
      tokens: number;
      costCents: number;
      deepseekTokens: number;
      openaiTokens: number;
    }>;
  };
  limits: {
    dailyTokenLimit: number | null;
    dailyRequestLimit: number | null;
    monthlyBudgetCents: number | null;
  };
  recentInteractions: Array<{
    id: string;
    type: string;
    subject: string;
    duration: number;
    timestamp: string;
    model: string;
    tokens: number;
    costCents: number;
  }>;
}

interface LearningProgress {
  childId: string;
  overallProgress: number;
  lessonsCompleted: number;
  totalLessons: number;
  timeSpentMinutes: number;
  averageScore: number;
  subjectProgress: Array<{
    subject: string;
    progress: number;
    lessonsCompleted: number;
    totalLessons: number;
  }>;
}

interface SubscriptionInfo {
  plan: 'explorer' | 'global-citizen';
  status: string;
  billingPeriod?: string;
  childrenCount?: number;
  features: {
    dailyTokenLimit: number | null;
    dailyRequestLimit: number | null;
    modelAccess: string[];
    voiceEnabled: boolean;
  };
}

// Memoized query options
const createChildrenQueryOptions = (isAuthenticated: boolean) => ({
  queryKey: ['/api/children'] as const,
  enabled: isAuthenticated,
  staleTime: 5 * 60 * 1000, // 5 minutes
});

const createSubscriptionQueryOptions = (isAuthenticated: boolean) => ({
  queryKey: ['/api/subscription/info'] as const,
  enabled: isAuthenticated,
  staleTime: 10 * 60 * 1000, // 10 minutes
});

const createAIUsageQueryOptions = (isAuthenticated: boolean, selectedChild: string, timeRange: string) => ({
  queryKey: ['/api/ai-usage/analytics', selectedChild, timeRange] as const,
  enabled: isAuthenticated && !!selectedChild,
  staleTime: 2 * 60 * 1000, // 2 minutes
});

const createLearningProgressQueryOptions = (isAuthenticated: boolean, selectedChild: string) => ({
  queryKey: ['/api/learning/progress', selectedChild] as const,
  enabled: isAuthenticated && !!selectedChild,
  staleTime: 5 * 60 * 1000, // 5 minutes
});

export default function OptimizedEnhancedParentDashboard() {
  const { user, isAuthenticated } = useAuth();
  const { 
    canAccessFeature, 
    triggerUpgradePrompt, 
    limits, 
    subscription,
    currentTier 
  } = useFreemium();
  const [selectedChild, setSelectedChild] = useState<string>('');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [upgradePrompt, setUpgradePrompt] = useState({ isOpen: false, reason: '', feature: '' });
  const [supportDialogOpen, setSupportDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Support ticket form
  const supportForm = useForm<SupportTicketForm>({
    resolver: zodResolver(supportTicketSchema),
    defaultValues: {
      subject: '',
      category: '',
      priority: 'medium',
      description: '',
      childId: '',
      contactPreference: 'email'
    }
  });

  // Support ticket submission mutation
  const supportTicketMutation = useMutation({
    mutationFn: async (data: SupportTicketForm) => {
      return apiRequest('POST', '/api/support/tickets', data);
    },
    onSuccess: (response: any) => {
      toast({
        title: "Support Ticket Submitted",
        description: `Your ticket #${response.ticketNumber || 'TK-' + Date.now()} has been submitted. We'll get back to you soon!`,
      });
      supportForm.reset();
      setSupportDialogOpen(false);
      // Optionally refresh support tickets if we add a list view
      queryClient.invalidateQueries({ queryKey: ['/api/support/tickets'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit support ticket. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSupportSubmit = useCallback((data: SupportTicketForm) => {
    supportTicketMutation.mutate(data);
  }, [supportTicketMutation]);

  // Optimized query options using useMemo
  const childrenQueryOptions = useMemo(() => createChildrenQueryOptions(isAuthenticated), [isAuthenticated]);
  const subscriptionQueryOptions = useMemo(() => createSubscriptionQueryOptions(isAuthenticated), [isAuthenticated]);
  const aiUsageQueryOptions = useMemo(() => createAIUsageQueryOptions(isAuthenticated, selectedChild, timeRange), [isAuthenticated, selectedChild, timeRange]);
  const learningProgressQueryOptions = useMemo(() => createLearningProgressQueryOptions(isAuthenticated, selectedChild), [isAuthenticated, selectedChild]);

  // Parallel data fetching with React Query
  const { data: children = [], isLoading: childrenLoading } = useQuery<Child[]>(childrenQueryOptions);
  const { data: subscriptionInfo, isLoading: subscriptionLoading } = useQuery<SubscriptionInfo>(subscriptionQueryOptions);
  const { data: aiUsageData, isLoading: aiUsageLoading } = useQuery<AIUsageData>(aiUsageQueryOptions);
  const { data: learningProgress, isLoading: learningLoading } = useQuery<LearningProgress>(learningProgressQueryOptions);

  // Optimized event handlers with useCallback
  const handleChildSelect = useCallback((childId: string) => {
    setSelectedChild(childId);
  }, []);

  const handleTimeRangeChange = useCallback((range: '7d' | '30d' | '90d') => {
    setTimeRange(range);
  }, []);

  const exportUsageReport = useCallback(async () => {
    if (!selectedChild) return;
    
    // Check if user can export reports (premium feature)
    if (!canAccessFeature('advancedAnalytics')) {
      setUpgradePrompt({
        isOpen: true,
        reason: 'Export detailed usage reports',
        feature: 'Advanced Analytics'
      });
      return;
    }
    
    try {
      const response = await apiRequest('GET', `/api/ai-usage/export?childId=${selectedChild}&timeRange=${timeRange}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-usage-report-${selectedChild}-${timeRange}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Export failed:', error);
    }
  }, [selectedChild, timeRange, canAccessFeature]);

  // Set default child when data loads (optimized)
  const defaultChild = useMemo(() => children.length > 0 ? children[0].id : '', [children]);
  
  React.useEffect(() => {
    if (defaultChild && !selectedChild) {
      setSelectedChild(defaultChild);
    }
  }, [defaultChild, selectedChild]);

  // Memoized current child
  const currentChild = useMemo(() => 
    children.find((child: Child) => child.id === selectedChild), 
    [children, selectedChild]
  );

  // Loading check optimization
  const isInitialLoading = useMemo(() => 
    childrenLoading || subscriptionLoading, 
    [childrenLoading, subscriptionLoading]
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="text-center">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Parent Access Required</h2>
              <p className="text-gray-600 mb-4">
                Please log in to access your family's learning dashboard.
              </p>
              <Button onClick={() => window.location.href = '/api/auth/demo-login'}>
                Sign In
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isInitialLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6" data-testid="enhanced-parent-dashboard">
      {/* Optimized Header */}
      <div className="max-w-7xl mx-auto mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Enhanced Parent Dashboard
              </h1>
              {currentTier === 'free' && (
                <Badge variant="outline" className="flex items-center gap-1" data-testid="badge-free-tier">
                  <Crown className="w-3 h-3" />
                  Free Tier
                </Badge>
              )}
              {currentTier !== 'free' && (
                <Badge variant="default" className="flex items-center gap-1" data-testid="badge-premium-tier">
                  <Crown className="w-3 h-3 text-yellow-300" />
                  {currentTier === 'premium' ? 'Premium' : 'Family'}
                </Badge>
              )}
            </div>
            <p className="text-gray-600">
              Monitor learning progress and AI usage analytics for your family
              {currentTier === 'free' && (
                <span className="block text-sm text-blue-600 mt-1">
                  📈 Upgrade for advanced analytics and unlimited access
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full sm:w-auto">
            {/* Time Range Selector */}
            <Select value={timeRange} onValueChange={handleTimeRangeChange}>
              <SelectTrigger className="w-full sm:w-32" data-testid="select-time-range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>

            {/* AI Usage Analytics */}
            <Button 
              variant="outline"
              className="flex items-center gap-2 w-full sm:w-auto"
              onClick={() => {
                if (!canAccessFeature('advancedAnalytics')) {
                  setUpgradePrompt({
                    isOpen: true,
                    reason: 'Access detailed AI usage analytics and insights',
                    feature: 'Advanced Analytics'
                  });
                } else {
                  window.location.href = '/ai-usage';
                }
              }}
              data-testid="button-ai-usage"
            >
              <Brain className="w-4 h-4" />
              {!canAccessFeature('advancedAnalytics') && <Lock className="w-3 h-3" />}
              <span className="hidden sm:inline">AI Usage Analytics</span>
              <span className="sm:hidden">AI Analytics</span>
              {!canAccessFeature('advancedAnalytics') && (
                <Badge variant="secondary" className="ml-1 text-xs">Pro</Badge>
              )}
            </Button>

            {/* Export Report */}
            <Button 
              variant="outline" 
              className="flex items-center gap-2 w-full sm:w-auto"
              onClick={exportUsageReport}
              disabled={!selectedChild}
              data-testid="button-export-report"
            >
              <Download className="w-4 h-4" />
              {!canAccessFeature('advancedAnalytics') && <Lock className="w-3 h-3" />}
              <span className="hidden sm:inline">Export Report</span>
              <span className="sm:hidden">Export</span>
              {!canAccessFeature('advancedAnalytics') && (
                <Badge variant="secondary" className="ml-1 text-xs">Pro</Badge>
              )}
            </Button>

            {/* Get Help */}
            <Dialog open={supportDialogOpen} onOpenChange={setSupportDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline" 
                  className="flex items-center gap-2 w-full sm:w-auto"
                  data-testid="button-get-help"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span className="hidden sm:inline">Get Help</span>
                  <span className="sm:hidden">Help</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Get Help & Support</DialogTitle>
                  <DialogDescription>
                    Submit a support ticket and our customer service team will assist you promptly.
                  </DialogDescription>
                </DialogHeader>
                
                <Form {...supportForm}>
                  <form onSubmit={supportForm.handleSubmit(handleSupportSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Category */}
                      <FormField
                        control={supportForm.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Issue Category</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-category">
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Technical">🔧 Technical Issue</SelectItem>
                                <SelectItem value="Billing">💳 Billing & Payments</SelectItem>
                                <SelectItem value="Content">📚 Content & Curriculum</SelectItem>
                                <SelectItem value="Feature Request">💡 Feature Request</SelectItem>
                                <SelectItem value="Other">❓ Other</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      {/* Priority */}
                      <FormField
                        control={supportForm.control}
                        name="priority"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Priority Level</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-priority">
                                  <SelectValue placeholder="Select priority" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="low">📋 Low</SelectItem>
                                <SelectItem value="medium">⚡ Medium</SelectItem>
                                <SelectItem value="high">🚨 High</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Child Selection (Optional) */}
                    {children.length > 0 && (
                      <FormField
                        control={supportForm.control}
                        name="childId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Related to Child (Optional)</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-child">
                                  <SelectValue placeholder="Select child if issue is child-specific" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="">Not specific to a child</SelectItem>
                                {children.map((child) => (
                                  <SelectItem key={child.id} value={child.id}>
                                    {child.name} ({child.age} years old)
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    {/* Subject */}
                    <FormField
                      control={supportForm.control}
                      name="subject"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subject</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Brief summary of your issue"
                              {...field}
                              data-testid="input-subject"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Description */}
                    <FormField
                      control={supportForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Detailed Description</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Please provide as much detail as possible about your issue. Include any error messages, steps you've taken, and what you expected to happen."
                              className="min-h-[120px]"
                              {...field}
                              data-testid="textarea-description"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Contact Preference */}
                    <FormField
                      control={supportForm.control}
                      name="contactPreference"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>How should we contact you?</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-contact">
                                <SelectValue placeholder="Select contact method" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="email">📧 Email</SelectItem>
                              <SelectItem value="platform_message">💬 Platform Message</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <DialogFooter className="flex flex-col sm:flex-row gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setSupportDialogOpen(false)}
                        data-testid="button-cancel"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={supportTicketMutation.isPending}
                        className="flex items-center gap-2"
                        data-testid="button-submit-ticket"
                      >
                        {supportTicketMutation.isPending ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        {supportTicketMutation.isPending ? 'Submitting...' : 'Submit Ticket'}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>

            {/* Settings */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-full sm:w-auto"
              data-testid="button-settings"
            >
              <Settings className="w-4 h-4" />
              <span className="sr-only">Settings</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Lazy-loaded Components with Suspense */}
        <React.Suspense fallback={<div className="h-16 bg-gray-200 animate-pulse rounded"></div>}>
          {subscriptionInfo && <SubscriptionStatus subscriptionInfo={subscriptionInfo} />}
        </React.Suspense>

        <React.Suspense fallback={<div className="h-20 bg-gray-200 animate-pulse rounded"></div>}>
          <ChildSelector 
            children={children}
            selectedChild={selectedChild}
            onChildSelect={handleChildSelect}
          />
        </React.Suspense>

        {currentChild && (
          <React.Suspense fallback={<div className="h-96 bg-gray-200 animate-pulse rounded"></div>}>
            <OptimizedTabs
              currentChild={currentChild}
              aiUsageData={aiUsageData}
              learningProgress={learningProgress}
              subscriptionInfo={subscriptionInfo}
              aiUsageLoading={aiUsageLoading}
              learningLoading={learningLoading}
            />
          </React.Suspense>
        )}
        
        {/* Upgrade Prompt Modal */}
        <UpgradePromptModal
          isOpen={upgradePrompt.isOpen}
          onClose={() => setUpgradePrompt({ isOpen: false, reason: '', feature: '' })}
          reason={upgradePrompt.reason}
          blockedFeature={upgradePrompt.feature}
          currentTier={currentTier}
        />
      </div>
    </div>
  );
}