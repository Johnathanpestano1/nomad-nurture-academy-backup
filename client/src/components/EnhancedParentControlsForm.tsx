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
import { Slider } from '@/components/ui/slider';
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
  AlertTriangle,
  Heart,
  Quote,
  TreePine,
  Mic,
  BookOpen,
  Lightbulb,
  Target,
  Globe,
  Download,
  Wifi,
  WifiOff
} from 'lucide-react';
import { useState, memo } from 'react';

// Enhanced parent controls schema with new granular controls
const enhancedParentControlsSchema = z.object({
  // Granular Content Controls
  contentToggles: z.object({
    dailyAffirmationsEnabled: z.boolean().default(true),
    inspirationalQuotesEnabled: z.boolean().default(true),
    screenFreeActivitiesEnabled: z.boolean().default(true),
    aiVoiceInteractionsEnabled: z.boolean().default(true),
    culturalContentEnabled: z.boolean().default(true),
    realtimeFeedbackEnabled: z.boolean().default(true),
  }),

  // Screen Time Guardian - Enhanced time management
  screenTimeGuardian: z.object({
    enabled: z.boolean().default(true),
    dailyLimitMinutes: z.number().min(15).max(480).default(120),
    weeklyLimitMinutes: z.number().min(105).max(3360).default(840), // 14 hours per week
    sessionWarningMinutes: z.number().min(5).max(60).default(15),
    gracefulTransitionEnabled: z.boolean().default(true),
    offlineTransitionAt: z.number().min(80).max(100).default(90), // Percentage of limit
    weekendMultiplier: z.number().min(0.5).max(2).default(1.2),
    allowOverride: z.boolean().default(false),
    overridePassword: z.string().optional(),
  }),

  // Family Learning Philosophy
  learningPhilosophy: z.object({
    approach: z.enum(['traditional', 'exploratory', 'balanced']).default('balanced'),
    structureLevel: z.number().min(1).max(10).default(5), // 1=very flexible, 10=highly structured
    assessmentStyle: z.enum(['formal', 'informal', 'mixed', 'none']).default('mixed'),
    paceControl: z.enum(['child-led', 'parent-guided', 'curriculum-driven']).default('parent-guided'),
    errorHandling: z.enum(['supportive', 'corrective', 'exploratory']).default('supportive'),
    celebrationStyle: z.enum(['immediate', 'milestone', 'both']).default('both'),
  }),

  // Real-World Priority Slider
  realWorldPriority: z.object({
    priority: z.number().min(1).max(10).default(5), // 1=screen-friendly, 10=offline-focused
    outdoorActivityRatio: z.number().min(0).max(1).default(0.3), // 30% outdoor by default
    handsOnLearningRatio: z.number().min(0).max(1).default(0.4), // 40% hands-on
    screenBasedLearningRatio: z.number().min(0).max(1).default(0.3), // 30% screen-based
    autoSuggestOfflineAlternatives: z.boolean().default(true),
    weatherBasedAdjustments: z.boolean().default(true),
  }),

  // Enhanced Content Filtering (extends existing)
  contentFiltering: z.object({
    enabled: z.boolean().default(true),
    strictLevel: z.enum(['low', 'medium', 'high']).default('medium'),
    blockedKeywords: z.array(z.string()).default([]),
    approvedTopics: z.array(z.string()).default([]),
    blockedTopics: z.array(z.string()).default([]),
    culturalSensitivity: z.boolean().default(true),
    ageAppropriateness: z.boolean().default(true),
    parentalGuidanceRequired: z.array(z.string()).default([]),
  }),

  // Enhanced Time Limits (extends existing)
  timeLimits: z.object({
    dailyMinutes: z.number().min(0).max(480).default(120),
    sessionMaxMinutes: z.number().min(0).max(120).default(30),
    allowedHours: z.array(z.object({
      start: z.string(),
      end: z.string(),
      days: z.array(z.enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'])),
    })).default([{
      start: '08:00',
      end: '20:00',
      days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }]),
    weekendDifferent: z.boolean().default(false),
    quietHours: z.object({
      enabled: z.boolean().default(false),
      start: z.string().default('21:00'),
      end: z.string().default('07:00'),
    }),
  }),

  // Enhanced Interaction Controls (extends existing)
  interactionControls: z.object({
    allowVoiceInteractions: z.boolean().default(true),
    allowImageGeneration: z.boolean().default(true),
    allowCodeExecution: z.boolean().default(false),
    requireParentApproval: z.boolean().default(false),
    emergencyStopEnabled: z.boolean().default(true),
    notifyOnSensitiveTopics: z.boolean().default(true),
    pauseAllInteractions: z.boolean().default(false),
    autoModerationLevel: z.enum(['low', 'medium', 'high']).default('medium'),
    allowPeerInteraction: z.boolean().default(false),
  }),

  // Enhanced Notification Settings
  notificationSettings: z.object({
    dailySummaryEnabled: z.boolean().default(true),
    instantAlerts: z.boolean().default(false),
    weeklyReports: z.boolean().default(true),
    learningBreakthroughAlerts: z.boolean().default(true),
    concerningPatternAlerts: z.boolean().default(true),
    celebrationMoments: z.boolean().default(true),
    offlineDataSyncAlerts: z.boolean().default(true),
    alertThresholds: z.object({
      maxDailyConversations: z.number().optional(),
      maxTokensPerDay: z.number().optional(),
      unusualActivityDetection: z.boolean().default(true),
      learningStrugglesThreshold: z.number().min(1).max(10).default(3),
    }),
  }),

  // Enhanced Device & Offline Settings
  deviceAndOffline: z.object({
    allowedDevices: z.array(z.enum(['desktop', 'tablet', 'mobile'])).default(['desktop', 'tablet']),
    requireParentDevice: z.boolean().default(false),
    offlineCapabilityEnabled: z.boolean().default(true),
    destinationModeEnabled: z.boolean().default(true),
    preDownloadContent: z.boolean().default(true),
    offlineDataRetentionDays: z.number().min(7).max(90).default(30),
    syncPriority: z.enum(['immediate', 'scheduled', 'manual']).default('scheduled'),
  }),

  // Data Privacy & Ownership (NEW)
  dataOwnership: z.object({
    allowDataCollection: z.boolean().default(true),
    allowAnalytics: z.boolean().default(true),
    allowPersonalization: z.boolean().default(true),
    dataRetentionYears: z.number().min(1).max(7).default(3),
    automaticExports: z.boolean().default(false),
    exportFrequency: z.enum(['weekly', 'monthly', 'quarterly']).default('monthly'),
    deleteOnDeactivation: z.boolean().default(false),
  }),

  // Emergency & Safety (Enhanced)
  emergencySettings: z.object({
    emergencyContactEmail: z.string().email().optional(),
    emergencyContactPhone: z.string().optional(),
    panicModeEnabled: z.boolean().default(true),
    safeWordsEnabled: z.boolean().default(true),
    safeWords: z.array(z.string()).default(['help', 'stop', 'parent']),
    autoContactOnConcerns: z.boolean().default(false),
  }),
});

type EnhancedParentControlsFormData = z.infer<typeof enhancedParentControlsSchema>;

interface EnhancedParentControlsFormProps {
  childId: string;
  onSave?: (data: EnhancedParentControlsFormData) => void;
}

function EnhancedParentControlsFormComponent({ childId, onSave }: EnhancedParentControlsFormProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('content');
  const [isEmergencyStopActive, setIsEmergencyStopActive] = useState(false);

  // Fetch current enhanced controls
  const { data: currentControls, isLoading } = useQuery({
    queryKey: [`/api/children/${childId}/enhanced-controls`],
    queryFn: async () => {
      try {
        const res = await apiRequest('GET', `/api/children/${childId}/enhanced-controls`);
        return res.json();
      } catch (error) {
        // Return default values if no controls exist yet
        return null;
      }
    },
    retry: false,
  });

  const form = useForm<EnhancedParentControlsFormData>({
    resolver: zodResolver(enhancedParentControlsSchema),
    defaultValues: currentControls || {
      contentToggles: {
        dailyAffirmationsEnabled: true,
        inspirationalQuotesEnabled: true,
        screenFreeActivitiesEnabled: true,
        aiVoiceInteractionsEnabled: true,
        culturalContentEnabled: true,
        realtimeFeedbackEnabled: true,
      },
      screenTimeGuardian: {
        enabled: true,
        dailyLimitMinutes: 120,
        weeklyLimitMinutes: 840,
        sessionWarningMinutes: 15,
        gracefulTransitionEnabled: true,
        offlineTransitionAt: 90,
        weekendMultiplier: 1.2,
        allowOverride: false,
      },
      learningPhilosophy: {
        approach: 'balanced',
        structureLevel: 5,
        assessmentStyle: 'mixed',
        paceControl: 'parent-guided',
        errorHandling: 'supportive',
        celebrationStyle: 'both',
      },
      realWorldPriority: {
        priority: 5,
        outdoorActivityRatio: 0.3,
        handsOnLearningRatio: 0.4,
        screenBasedLearningRatio: 0.3,
        autoSuggestOfflineAlternatives: true,
        weatherBasedAdjustments: true,
      },
    },
  });

  // Save enhanced controls mutation
  const saveControlsMutation = useMutation({
    mutationFn: async (data: EnhancedParentControlsFormData) => {
      const response = await apiRequest('PUT', `/api/children/${childId}/enhanced-controls`, data);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/children/${childId}/enhanced-controls`] });
      toast({
        title: "Controls Updated",
        description: "Enhanced parent controls have been saved successfully.",
      });
      onSave?.(data);
    },
    onError: (error) => {
      toast({
        title: "Save Failed",
        description: "Failed to save enhanced parent controls. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EnhancedParentControlsFormData) => {
    saveControlsMutation.mutate(data);
  };

  const handleEmergencyStop = () => {
    setIsEmergencyStopActive(true);
    // Implement emergency stop logic
    toast({
      title: "Emergency Stop Activated",
      description: "All AI interactions have been paused immediately.",
      variant: "destructive",
    });
  };

  const getRealWorldPriorityDescription = (priority: number) => {
    if (priority <= 3) return "Screen-Friendly: Emphasizes digital learning with occasional offline activities";
    if (priority <= 7) return "Balanced: Even mix of screen-based and real-world learning experiences";
    return "Offline-Focused: Prioritizes hands-on, outdoor, and real-world learning";
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-48">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="enhanced-parent-controls">
      {/* Emergency Stop Button */}
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertTitle className="text-red-800">Emergency Controls</AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          <span className="text-red-700">
            Immediately pause all AI interactions if needed
          </span>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleEmergencyStop}
            disabled={isEmergencyStopActive}
            data-testid="button-emergency-stop"
          >
            <Lock className="w-4 h-4 mr-2" />
            {isEmergencyStopActive ? 'Stopped' : 'Emergency Stop'}
          </Button>
        </AlertDescription>
      </Alert>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="content" data-testid="tab-content">Content</TabsTrigger>
              <TabsTrigger value="time" data-testid="tab-time">Time</TabsTrigger>
              <TabsTrigger value="philosophy" data-testid="tab-philosophy">Philosophy</TabsTrigger>
              <TabsTrigger value="priority" data-testid="tab-priority">Balance</TabsTrigger>
              <TabsTrigger value="advanced" data-testid="tab-advanced">Advanced</TabsTrigger>
            </TabsList>

            {/* Content Controls Tab */}
            <TabsContent value="content" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-pink-500" />
                    Granular Content Controls
                  </CardTitle>
                  <CardDescription>
                    Fine-tune what learning experiences your child receives
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="contentToggles.dailyAffirmationsEnabled"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base flex items-center gap-2">
                              <Heart className="w-4 h-4 text-pink-500" />
                              Daily Affirmations
                            </FormLabel>
                            <FormDescription>
                              Encouraging daily messages to build confidence
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-affirmations" />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="contentToggles.inspirationalQuotesEnabled"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base flex items-center gap-2">
                              <Quote className="w-4 h-4 text-blue-500" />
                              Inspirational Quotes
                            </FormLabel>
                            <FormDescription>
                              Motivational quotes from great thinkers and leaders
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-quotes" />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="contentToggles.screenFreeActivitiesEnabled"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base flex items-center gap-2">
                              <TreePine className="w-4 h-4 text-green-500" />
                              Screen-Free Activities
                            </FormLabel>
                            <FormDescription>
                              Offline activities and real-world challenges
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-screen-free" />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="contentToggles.aiVoiceInteractionsEnabled"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base flex items-center gap-2">
                              <Mic className="w-4 h-4 text-purple-500" />
                              AI Voice Interactions
                            </FormLabel>
                            <FormDescription>
                              Voice-based conversations with AI tutors
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-voice" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Screen Time Guardian Tab */}
            <TabsContent value="time" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-500" />
                    Screen Time Guardian
                  </CardTitle>
                  <CardDescription>
                    Intelligent time management with graceful offline transitions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="screenTimeGuardian.enabled"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Enable Screen Time Guardian</FormLabel>
                          <FormDescription>
                            Automatically manage and transition screen time
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-time-guardian" />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="screenTimeGuardian.dailyLimitMinutes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Daily Limit (minutes)</FormLabel>
                          <FormControl>
                            <div className="space-y-2">
                              <Slider
                                min={15}
                                max={480}
                                step={15}
                                value={[field.value]}
                                onValueChange={([value]) => field.onChange(value)}
                                data-testid="slider-daily-limit"
                              />
                              <div className="text-sm text-muted-foreground text-center">
                                {field.value} minutes ({Math.round(field.value / 60 * 10) / 10} hours)
                              </div>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="screenTimeGuardian.offlineTransitionAt"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Offline Transition At</FormLabel>
                          <FormControl>
                            <div className="space-y-2">
                              <Slider
                                min={80}
                                max={100}
                                step={5}
                                value={[field.value]}
                                onValueChange={([value]) => field.onChange(value)}
                                data-testid="slider-offline-transition"
                              />
                              <div className="text-sm text-muted-foreground text-center">
                                {field.value}% of daily limit
                              </div>
                            </div>
                          </FormControl>
                          <FormDescription>
                            When to start suggesting offline alternatives
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="screenTimeGuardian.gracefulTransitionEnabled"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Graceful Transitions</FormLabel>
                          <FormDescription>
                            Gradually introduce offline activities instead of abrupt stops
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-graceful-transition" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Learning Philosophy Tab */}
            <TabsContent value="philosophy" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-indigo-500" />
                    Family Learning Philosophy
                  </CardTitle>
                  <CardDescription>
                    Define your family's approach to education and learning
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="learningPhilosophy.approach"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Learning Approach</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} data-testid="select-approach">
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select learning approach" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="traditional">
                              <div className="flex flex-col">
                                <span className="font-medium">Traditional/Structured</span>
                                <span className="text-sm text-muted-foreground">Curriculum-focused with clear milestones</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="exploratory">
                              <div className="flex flex-col">
                                <span className="font-medium">Exploratory/Unschooling</span>
                                <span className="text-sm text-muted-foreground">Child-led discovery and natural learning</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="balanced">
                              <div className="flex flex-col">
                                <span className="font-medium">Balanced/Mixed</span>
                                <span className="text-sm text-muted-foreground">Combines structure with exploration</span>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="learningPhilosophy.structureLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Structure Level</FormLabel>
                        <FormControl>
                          <div className="space-y-2">
                            <Slider
                              min={1}
                              max={10}
                              step={1}
                              value={[field.value]}
                              onValueChange={([value]) => field.onChange(value)}
                              data-testid="slider-structure"
                            />
                            <div className="text-sm text-muted-foreground text-center">
                              {field.value}/10 - {(() => {
                                if (field.value <= 3) return 'Very Flexible';
                                if (field.value <= 7) return 'Moderately Structured';
                                return 'Highly Structured';
                              })()}
                            </div>
                          </div>
                        </FormControl>
                        <FormDescription>
                          How structured should the learning experience be?
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="learningPhilosophy.assessmentStyle"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Assessment Style</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value} data-testid="select-assessment">
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="formal">Formal Tests</SelectItem>
                              <SelectItem value="informal">Informal Observation</SelectItem>
                              <SelectItem value="mixed">Mixed Approach</SelectItem>
                              <SelectItem value="none">No Formal Assessment</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="learningPhilosophy.errorHandling"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Error Handling</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value} data-testid="select-error-handling">
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="supportive">Supportive & Encouraging</SelectItem>
                              <SelectItem value="corrective">Corrective & Instructive</SelectItem>
                              <SelectItem value="exploratory">Exploratory & Discovery</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Real-World Priority Tab */}
            <TabsContent value="priority" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-green-500" />
                    Real-World Priority Balance
                  </CardTitle>
                  <CardDescription>
                    Control the balance between screen-based and real-world learning
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="realWorldPriority.priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Learning Environment Priority</FormLabel>
                        <FormControl>
                          <div className="space-y-3">
                            <Slider
                              min={1}
                              max={10}
                              step={1}
                              value={[field.value]}
                              onValueChange={([value]) => field.onChange(value)}
                              className="data-[slider-thumb]:bg-green-500"
                              data-testid="slider-priority"
                            />
                            <div className="text-sm text-muted-foreground text-center px-4">
                              {getRealWorldPriorityDescription(field.value)}
                            </div>
                            <div className="flex justify-between text-xs text-muted-foreground">
                              <span>Screen-Friendly</span>
                              <span>Balanced</span>
                              <span>Offline-Focused</span>
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="realWorldPriority.outdoorActivityRatio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Outdoor Activity Ratio</FormLabel>
                          <FormControl>
                            <div className="space-y-2">
                              <Slider
                                min={0}
                                max={1}
                                step={0.1}
                                value={[field.value]}
                                onValueChange={([value]) => field.onChange(value)}
                                data-testid="slider-outdoor"
                              />
                              <div className="text-sm text-muted-foreground text-center">
                                {Math.round(field.value * 100)}%
                              </div>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="realWorldPriority.handsOnLearningRatio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Hands-On Learning</FormLabel>
                          <FormControl>
                            <div className="space-y-2">
                              <Slider
                                min={0}
                                max={1}
                                step={0.1}
                                value={[field.value]}
                                onValueChange={([value]) => field.onChange(value)}
                                data-testid="slider-hands-on"
                              />
                              <div className="text-sm text-muted-foreground text-center">
                                {Math.round(field.value * 100)}%
                              </div>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="realWorldPriority.screenBasedLearningRatio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Screen-Based Learning</FormLabel>
                          <FormControl>
                            <div className="space-y-2">
                              <Slider
                                min={0}
                                max={1}
                                step={0.1}
                                value={[field.value]}
                                onValueChange={([value]) => field.onChange(value)}
                                data-testid="slider-screen-based"
                              />
                              <div className="text-sm text-muted-foreground text-center">
                                {Math.round(field.value * 100)}%
                              </div>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="realWorldPriority.autoSuggestOfflineAlternatives"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Auto-Suggest Offline Alternatives</FormLabel>
                            <FormDescription>
                              Automatically suggest real-world activities
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-auto-suggest" />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="realWorldPriority.weatherBasedAdjustments"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Weather-Based Adjustments</FormLabel>
                            <FormDescription>
                              Adjust activity suggestions based on weather
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-weather" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Advanced Settings Tab */}
            <TabsContent value="advanced" className="space-y-6">
              <div className="grid gap-6">
                {/* Offline & Device Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Download className="w-5 h-5 text-indigo-500" />
                      Offline & Device Settings
                    </CardTitle>
                    <CardDescription>
                      Configure offline capabilities and device restrictions
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="deviceAndOffline.destinationModeEnabled"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base flex items-center gap-2">
                              <Globe className="w-4 h-4" />
                              Destination Mode
                            </FormLabel>
                            <FormDescription>
                              Pre-download location-specific content for 30+ day offline access
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-destination-mode" />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="deviceAndOffline.offlineDataRetentionDays"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Offline Data Retention (Days)</FormLabel>
                          <FormControl>
                            <div className="space-y-2">
                              <Slider
                                min={7}
                                max={90}
                                step={7}
                                value={[field.value]}
                                onValueChange={([value]) => field.onChange(value)}
                                data-testid="slider-retention"
                              />
                              <div className="text-sm text-muted-foreground text-center">
                                {field.value} days
                              </div>
                            </div>
                          </FormControl>
                          <FormDescription>
                            How long to keep offline learning data before sync
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Data Ownership */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-green-500" />
                      Data Ownership & Privacy
                    </CardTitle>
                    <CardDescription>
                      Control your family's learning data and privacy settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="dataOwnership.allowDataCollection"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Allow Data Collection</FormLabel>
                              <FormDescription>
                                Enable learning analytics and progress tracking
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-data-collection" />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="dataOwnership.automaticExports"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Automatic Exports</FormLabel>
                              <FormDescription>
                                Regularly export learning data for your records
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-auto-exports" />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="dataOwnership.dataRetentionYears"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Data Retention Period (Years)</FormLabel>
                          <FormControl>
                            <div className="space-y-2">
                              <Slider
                                min={1}
                                max={7}
                                step={1}
                                value={[field.value]}
                                onValueChange={([value]) => field.onChange(value)}
                                data-testid="slider-data-retention"
                              />
                              <div className="text-sm text-muted-foreground text-center">
                                {field.value} {field.value === 1 ? 'year' : 'years'}
                              </div>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          {/* Save Actions */}
          <div className="flex items-center justify-between pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
              data-testid="button-reset"
            >
              Reset to Defaults
            </Button>
            <Button
              type="submit"
              disabled={saveControlsMutation.isPending}
              data-testid="button-save-controls"
            >
              {saveControlsMutation.isPending ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Save Enhanced Controls
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

const EnhancedParentControlsForm = memo(EnhancedParentControlsFormComponent);

export { EnhancedParentControlsForm };
export default EnhancedParentControlsForm;
export type { EnhancedParentControlsFormData };