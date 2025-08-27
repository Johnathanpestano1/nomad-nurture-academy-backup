import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Shield, 
  Clock, 
  AlertCircle,
  Settings,
  Eye,
  Ban,
  CheckCircle,
  X,
  Plus,
  Lock,
  Unlock,
  Monitor,
  Smartphone,
  AlertTriangle
} from 'lucide-react';
import { useState, memo } from 'react';

const parentControlsSchema = z.object({
  contentFiltering: z.object({
    enabled: z.boolean(),
    strictLevel: z.enum(['low', 'medium', 'high']),
    blockedKeywords: z.array(z.string()),
    approvedTopics: z.array(z.string()),
    blockedTopics: z.array(z.string()),
  }),
  timeLimits: z.object({
    dailyMinutes: z.number().min(0).max(480).optional(),
    sessionMaxMinutes: z.number().min(0).max(120).optional(),
    allowedHours: z.array(z.object({
      start: z.string(),
      end: z.string(),
      days: z.array(z.enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'])),
    })),
    weekendDifferent: z.boolean(),
  }),
  interactionControls: z.object({
    allowVoiceInteractions: z.boolean(),
    allowImageGeneration: z.boolean(),
    allowCodeExecution: z.boolean(),
    requireParentApproval: z.boolean(),
    emergencyStopEnabled: z.boolean(),
    notifyOnSensitiveTopics: z.boolean(),
    pauseAllInteractions: z.boolean(),
  }),
  notificationSettings: z.object({
    dailySummaryEnabled: z.boolean(),
    instantAlerts: z.boolean(),
    weeklyReports: z.boolean(),
    alertThresholds: z.object({
      maxDailyConversations: z.number().optional(),
      maxTokensPerDay: z.number().optional(),
      unusualActivityDetection: z.boolean(),
    }),
  }),
  approvedSubjects: z.array(z.string()),
  deviceRestrictions: z.object({
    allowedDevices: z.array(z.enum(['desktop', 'tablet', 'mobile'])),
    requireParentDevice: z.boolean(),
  }),
});

type ParentControlsFormData = z.infer<typeof parentControlsSchema>;

interface ParentControlsFormProps {
  childId: string;
}

const defaultApprovedTopics = [
  'Education', 'Science', 'Math', 'Reading', 'Art', 'Music', 
  'Nature', 'Animals', 'Space', 'History', 'Geography'
];

const defaultBlockedTopics = [
  'Violence', 'Adult Content', 'Politics', 'Weapons', 
  'Drugs', 'Gambling', 'Horror', 'Death'
];

function ParentControlsFormComponent({ childId }: ParentControlsFormProps) {
  const { toast } = useToast();
  const [newKeyword, setNewKeyword] = useState('');
  const [emergencyStopActive, setEmergencyStopActive] = useState(false);

  // Fetch current controls
  const { data: currentControls, isLoading } = useQuery({
    queryKey: [`/api/children/${childId}/controls`],
    retry: false,
  });

  const form = useForm<ParentControlsFormData>({
    resolver: zodResolver(parentControlsSchema),
    defaultValues: {
      contentFiltering: {
        enabled: currentControls?.contentFiltering?.enabled ?? true,
        strictLevel: currentControls?.contentFiltering?.strictLevel || 'high',
        blockedKeywords: currentControls?.contentFiltering?.blockedKeywords || [],
        approvedTopics: currentControls?.contentFiltering?.approvedTopics || defaultApprovedTopics,
        blockedTopics: currentControls?.contentFiltering?.blockedTopics || defaultBlockedTopics,
      },
      timeLimits: {
        dailyMinutes: currentControls?.timeLimits?.dailyMinutes || 60,
        sessionMaxMinutes: currentControls?.timeLimits?.sessionMaxMinutes || 30,
        allowedHours: currentControls?.timeLimits?.allowedHours || [
          {
            start: '07:00',
            end: '20:00',
            days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
          },
        ],
        weekendDifferent: currentControls?.timeLimits?.weekendDifferent || false,
      },
      interactionControls: {
        allowVoiceInteractions: currentControls?.interactionControls?.allowVoiceInteractions ?? true,
        allowImageGeneration: currentControls?.interactionControls?.allowImageGeneration ?? false,
        allowCodeExecution: currentControls?.interactionControls?.allowCodeExecution ?? false,
        requireParentApproval: currentControls?.interactionControls?.requireParentApproval ?? false,
        emergencyStopEnabled: currentControls?.interactionControls?.emergencyStopEnabled ?? false,
        notifyOnSensitiveTopics: currentControls?.interactionControls?.notifyOnSensitiveTopics ?? true,
        pauseAllInteractions: currentControls?.interactionControls?.pauseAllInteractions ?? false,
      },
      notificationSettings: {
        dailySummaryEnabled: currentControls?.notificationSettings?.dailySummaryEnabled ?? true,
        instantAlerts: currentControls?.notificationSettings?.instantAlerts ?? true,
        weeklyReports: currentControls?.notificationSettings?.weeklyReports ?? false,
        alertThresholds: {
          maxDailyConversations: currentControls?.notificationSettings?.alertThresholds?.maxDailyConversations || 10,
          maxTokensPerDay: currentControls?.notificationSettings?.alertThresholds?.maxTokensPerDay || 10000,
          unusualActivityDetection: currentControls?.notificationSettings?.alertThresholds?.unusualActivityDetection ?? true,
        },
      },
      approvedSubjects: currentControls?.approvedSubjects || [],
      deviceRestrictions: {
        allowedDevices: currentControls?.deviceRestrictions?.allowedDevices || ['desktop', 'tablet', 'mobile'],
        requireParentDevice: currentControls?.deviceRestrictions?.requireParentDevice ?? false,
      },
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: ParentControlsFormData) => {
      return await apiRequest('PATCH', `/api/children/${childId}/controls`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/children/${childId}/controls`] });
      toast({
        title: 'Controls Updated',
        description: 'Parent controls have been saved successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to update controls. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const emergencyStopMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', `/api/children/${childId}/emergency-stop`);
    },
    onSuccess: () => {
      setEmergencyStopActive(true);
      queryClient.invalidateQueries({ queryKey: [`/api/children/${childId}/controls`] });
      toast({
        title: 'Emergency Stop Activated',
        description: 'All AI interactions have been immediately disabled.',
        variant: 'destructive',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to activate emergency stop.',
        variant: 'destructive',
      });
    },
  });

  const handleAddKeyword = () => {
    if (newKeyword.trim()) {
      const current = form.getValues('contentFiltering.blockedKeywords');
      form.setValue('contentFiltering.blockedKeywords', [...current, newKeyword.trim()]);
      setNewKeyword('');
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    const current = form.getValues('contentFiltering.blockedKeywords');
    form.setValue('contentFiltering.blockedKeywords', current.filter(k => k !== keyword));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Emergency Stop Alert */}
      {emergencyStopActive || currentControls?.interactionControls?.emergencyStopEnabled ? (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Emergency Stop Active</AlertTitle>
          <AlertDescription>
            All AI interactions are currently disabled. Update the controls below to re-enable.
          </AlertDescription>
        </Alert>
      ) : (
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Emergency Controls
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              variant="destructive"
              size="lg"
              className="w-full"
              onClick={() => emergencyStopMutation.mutate()}
              disabled={emergencyStopMutation.isPending}
              data-testid="button-emergency-stop"
            >
              <Ban className="w-5 h-5 mr-2" />
              {emergencyStopMutation.isPending ? 'Activating...' : 'Emergency Stop - Disable All AI Interactions'}
            </Button>
            <p className="text-sm text-muted-foreground mt-2">
              Immediately stops all AI interactions. Use if you notice concerning behavior.
            </p>
          </CardContent>
        </Card>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit((data) => updateMutation.mutate(data))} className="space-y-6">
          <Tabs defaultValue="content" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="content">
                <Shield className="w-4 h-4 mr-2" />
                Content
              </TabsTrigger>
              <TabsTrigger value="time">
                <Clock className="w-4 h-4 mr-2" />
                Time Limits
              </TabsTrigger>
              <TabsTrigger value="interactions">
                <Settings className="w-4 h-4 mr-2" />
                Interactions
              </TabsTrigger>
              <TabsTrigger value="notifications">
                <AlertCircle className="w-4 h-4 mr-2" />
                Alerts
              </TabsTrigger>
            </TabsList>

            <TabsContent value="content" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Content Filtering</CardTitle>
                  <CardDescription>Control what content your child can access</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="contentFiltering.enabled"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Enable Content Filtering</FormLabel>
                          <FormDescription>
                            Filter inappropriate content automatically
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-content-filtering"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contentFiltering.strictLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Filtering Strictness</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-strictness">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low - Basic Protection</SelectItem>
                            <SelectItem value="medium">Medium - Balanced</SelectItem>
                            <SelectItem value="high">High - Maximum Safety</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Higher levels provide more protection but may limit educational content
                        </FormDescription>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contentFiltering.blockedKeywords"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Blocked Keywords</FormLabel>
                        <FormDescription>
                          Add specific words or phrases to block
                        </FormDescription>
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <Input
                              placeholder="Add keyword to block"
                              value={newKeyword}
                              onChange={(e) => setNewKeyword(e.target.value)}
                              onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddKeyword();
                                }
                              }}
                              data-testid="input-blocked-keyword"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={handleAddKeyword}
                              data-testid="button-add-keyword"
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                          {field.value.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {field.value.map((keyword) => (
                                <Badge key={keyword} variant="destructive">
                                  {keyword}
                                  <X
                                    className="w-3 h-3 ml-2 cursor-pointer"
                                    onClick={() => handleRemoveKeyword(keyword)}
                                  />
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contentFiltering.blockedTopics"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Blocked Topics</FormLabel>
                        <FormDescription>
                          Topics that should not be discussed
                        </FormDescription>
                        <div className="flex flex-wrap gap-2">
                          {defaultBlockedTopics.map((topic) => {
                            const isBlocked = field.value?.includes(topic);
                            return (
                              <Badge
                                key={topic}
                                variant={isBlocked ? 'destructive' : 'outline'}
                                className="cursor-pointer"
                                onClick={() => {
                                  const current = field.value || [];
                                  if (isBlocked) {
                                    field.onChange(current.filter(t => t !== topic));
                                  } else {
                                    field.onChange([...current, topic]);
                                  }
                                }}
                                data-testid={`blocked-topic-${topic.toLowerCase()}`}
                              >
                                {isBlocked ? <Ban className="w-3 h-3 mr-1" /> : null}
                                {topic}
                              </Badge>
                            );
                          })}
                        </div>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="time" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Time Limits & Schedule</CardTitle>
                  <CardDescription>Set when and how long your child can use AI</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="timeLimits.dailyMinutes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Daily Time Limit (minutes)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max="480"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-daily-limit"
                          />
                        </FormControl>
                        <FormDescription>
                          Maximum minutes per day (0 = unlimited)
                        </FormDescription>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="timeLimits.sessionMaxMinutes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Session Time Limit (minutes)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max="120"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-session-limit"
                          />
                        </FormControl>
                        <FormDescription>
                          Maximum minutes per session (0 = unlimited)
                        </FormDescription>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="timeLimits.weekendDifferent"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Different Weekend Limits</FormLabel>
                          <FormDescription>
                            Apply different time limits on weekends
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-weekend-different"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="interactions" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Interaction Controls</CardTitle>
                  <CardDescription>Manage how your child can interact with AI</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="interactionControls.allowVoiceInteractions"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Voice Interactions</FormLabel>
                          <FormDescription>
                            Allow AI to speak and listen to your child
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-voice"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="interactionControls.allowImageGeneration"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Image Generation</FormLabel>
                          <FormDescription>
                            Allow AI to create images for learning
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-images"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="interactionControls.requireParentApproval"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Require Parent Approval</FormLabel>
                          <FormDescription>
                            New topics need your approval first
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-approval"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="interactionControls.notifyOnSensitiveTopics"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Sensitive Topic Alerts</FormLabel>
                          <FormDescription>
                            Get notified if sensitive topics come up
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-sensitive-alerts"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="interactionControls.pauseAllInteractions"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3 border-warning">
                        <div className="space-y-0.5">
                          <FormLabel className="text-warning">Pause All Interactions</FormLabel>
                          <FormDescription>
                            Temporarily disable all AI features
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-pause-all"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Settings</CardTitle>
                  <CardDescription>Stay informed about your child's AI usage</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="notificationSettings.dailySummaryEnabled"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Daily Summary</FormLabel>
                          <FormDescription>
                            Receive a daily summary of activity
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-daily-summary"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notificationSettings.instantAlerts"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Instant Alerts</FormLabel>
                          <FormDescription>
                            Get immediate alerts for important events
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-instant-alerts"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notificationSettings.alertThresholds.maxDailyConversations"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Max Daily Conversations Alert</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            max="100"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-max-conversations"
                          />
                        </FormControl>
                        <FormDescription>
                          Alert when this many conversations occur in a day
                        </FormDescription>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notificationSettings.alertThresholds.unusualActivityDetection"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Unusual Activity Detection</FormLabel>
                          <FormDescription>
                            AI will detect and alert unusual patterns
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-unusual-detection"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-3">
            <Button 
              type="submit" 
              disabled={updateMutation.isPending}
              size="lg"
              data-testid="button-save-controls"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save Controls'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

export const ParentControlsForm = memo(ParentControlsFormComponent);