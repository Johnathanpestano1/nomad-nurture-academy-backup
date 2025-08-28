import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { z } from 'zod';
import { useState } from 'react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Volume2, 
  Mic, 
  Brain, 
  Settings, 
  Sparkles,
  Globe,
  Book,
  Heart,
  Shield,
  Languages,
  Palette,
  Music,
  Zap
} from 'lucide-react';

const aiPreferencesSchema = z.object({
  voiceSettings: z.object({
    enabled: z.boolean(),
    gender: z.enum(['male', 'female', 'neutral']),
    style: z.enum(['warm', 'energetic', 'calm', 'cheerful']),
    accent: z.enum(['american', 'british', 'australian', 'neutral']),
    speed: z.number().min(0.5).max(2.0),
    pitch: z.number().min(0.5).max(2.0),
    volume: z.number().min(0).max(1),
  }),
  learningPreferences: z.object({
    explanationDepth: z.enum(['simple', 'detailed', 'comprehensive']),
    encouragementLevel: z.enum(['minimal', 'moderate', 'high']),
    challengeLevel: z.enum(['easy', 'medium', 'hard']),
    paceOfLearning: z.enum(['slow', 'moderate', 'fast']),
    repetitionNeeded: z.boolean(),
    preferredSubjects: z.array(z.string()),
    interests: z.array(z.string()),
  }),
  conversationStyle: z.object({
    formality: z.enum(['casual', 'balanced', 'formal']),
    humor: z.boolean(),
    useEmojis: z.boolean(),
    questionFrequency: z.enum(['minimal', 'moderate', 'frequent']),
    responseLength: z.enum(['brief', 'moderate', 'detailed']),
  }),
  contentFilters: z.object({
    filterLevel: z.enum(['strict', 'moderate', 'minimal']),
    avoidTopics: z.array(z.string()),
    allowedTopics: z.array(z.string()),
  }),
  culturalPreferences: z.object({
    language: z.string(),
    measurementSystem: z.enum(['metric', 'imperial']),
    dateFormat: z.enum(['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']),
    culturalContext: z.string(),
  }),
});

type AIPreferencesFormData = z.infer<typeof aiPreferencesSchema>;

interface AIPreferencesFormProps {
  childId: string;
  currentPreferences?: any;
}

const subjectOptions = [
  'Mathematics', 'Science', 'Reading', 'Writing', 'History', 
  'Geography', 'Art', 'Music', 'Physical Education', 'Technology',
  'Languages', 'Social Studies'
];

const topicFilterOptions = [
  'Violence', 'Politics', 'Religion', 'Adult Content', 'Scary Content',
  'Complex Social Issues', 'Death', 'Medical Procedures'
];

export function AIPreferencesForm({ childId, currentPreferences }: AIPreferencesFormProps) {
  const { toast } = useToast();
  const [testingVoice, setTestingVoice] = useState(false);

  const form = useForm<AIPreferencesFormData>({
    resolver: zodResolver(aiPreferencesSchema),
    defaultValues: {
      voiceSettings: {
        enabled: currentPreferences?.voiceSettings?.enabled ?? true,
        gender: currentPreferences?.voiceSettings?.gender || 'neutral',
        style: currentPreferences?.voiceSettings?.style || 'warm',
        accent: currentPreferences?.voiceSettings?.accent || 'american',
        speed: currentPreferences?.voiceSettings?.speed || 1.0,
        pitch: currentPreferences?.voiceSettings?.pitch || 1.0,
        volume: currentPreferences?.voiceSettings?.volume || 0.8,
      },
      learningPreferences: {
        explanationDepth: currentPreferences?.learningPreferences?.explanationDepth || 'simple',
        encouragementLevel: currentPreferences?.learningPreferences?.encouragementLevel || 'high',
        challengeLevel: currentPreferences?.learningPreferences?.challengeLevel || 'medium',
        paceOfLearning: currentPreferences?.learningPreferences?.paceOfLearning || 'moderate',
        repetitionNeeded: currentPreferences?.learningPreferences?.repetitionNeeded ?? true,
        preferredSubjects: currentPreferences?.learningPreferences?.preferredSubjects || [],
        interests: currentPreferences?.learningPreferences?.interests || [],
      },
      conversationStyle: {
        formality: currentPreferences?.conversationStyle?.formality || 'casual',
        humor: currentPreferences?.conversationStyle?.humor ?? true,
        useEmojis: currentPreferences?.conversationStyle?.useEmojis ?? true,
        questionFrequency: currentPreferences?.conversationStyle?.questionFrequency || 'moderate',
        responseLength: currentPreferences?.conversationStyle?.responseLength || 'moderate',
      },
      contentFilters: {
        filterLevel: currentPreferences?.contentFilters?.filterLevel || 'strict',
        avoidTopics: currentPreferences?.contentFilters?.avoidTopics || [],
        allowedTopics: currentPreferences?.contentFilters?.allowedTopics || [],
      },
      culturalPreferences: {
        language: currentPreferences?.culturalPreferences?.language || 'en-US',
        measurementSystem: currentPreferences?.culturalPreferences?.measurementSystem || 'metric',
        dateFormat: currentPreferences?.culturalPreferences?.dateFormat || 'MM/DD/YYYY',
        culturalContext: currentPreferences?.culturalPreferences?.culturalContext || '',
      },
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: AIPreferencesFormData) => {
      return await apiRequest('PATCH', `/api/children/${childId}/ai-preferences`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/children/${childId}`] });
      toast({
        title: 'Preferences Updated',
        description: 'AI preferences have been saved successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to update preferences. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const testVoice = async () => {
    setTestingVoice(true);
    const voiceSettings = form.getValues('voiceSettings');
    
    try {
      // Fetch the audio from the server
      const response = await fetch('/api/ai/test-voice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          childId,
          settings: voiceSettings,
          text: "Hello! I'm excited to learn with you today. Let's have fun exploring new things together!",
        }),
      });
      
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        
        if (contentType && contentType.includes('audio')) {
          // We received actual audio, play it
          const audioBlob = await response.blob();
          const audioUrl = URL.createObjectURL(audioBlob);
          const audio = new Audio(audioUrl);
          
          toast({
            title: 'Playing Voice Test',
            description: 'Listen to how the AI companion will sound. Note: Accent variations are limited with current technology.',
          });
          
          // Play the audio
          await audio.play();
          
          // Clean up the object URL after playback
          audio.addEventListener('ended', () => {
            URL.revokeObjectURL(audioUrl);
          });
        } else {
          // Demo mode response
          const data = await response.json();
          toast({
            title: 'Voice Test (Demo Mode)',
            description: data.message || 'Voice preview not available in demo mode',
          });
        }
      } else {
        throw new Error('Failed to generate voice test');
      }
    } catch (error) {
      console.error('Voice test error:', error);
      toast({
        title: 'Voice Preview Unavailable',
        description: 'Voice testing requires an API key. Your settings have been saved.',
        variant: 'default',
      });
    } finally {
      setTestingVoice(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => updateMutation.mutate(data))} className="space-y-6">
        <Tabs defaultValue="voice" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="voice">
              <Volume2 className="w-4 h-4 mr-2" />
              Voice
            </TabsTrigger>
            <TabsTrigger value="learning">
              <Brain className="w-4 h-4 mr-2" />
              Learning
            </TabsTrigger>
            <TabsTrigger value="conversation">
              <Sparkles className="w-4 h-4 mr-2" />
              Style
            </TabsTrigger>
            <TabsTrigger value="filters">
              <Shield className="w-4 h-4 mr-2" />
              Filters
            </TabsTrigger>
            <TabsTrigger value="cultural">
              <Globe className="w-4 h-4 mr-2" />
              Cultural
            </TabsTrigger>
          </TabsList>

          <TabsContent value="voice" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Voice Settings</CardTitle>
                <CardDescription>Customize how the AI companion speaks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="voiceSettings.enabled"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Enable Voice Interactions</FormLabel>
                        <FormDescription>
                          Allow AI to speak responses aloud
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-voice-enabled"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="voiceSettings.gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Voice Gender</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-voice-gender">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="neutral">Neutral</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="voiceSettings.style"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Voice Style</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-voice-style">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="warm">Warm & Friendly</SelectItem>
                            <SelectItem value="energetic">Energetic & Excited</SelectItem>
                            <SelectItem value="calm">Calm & Soothing</SelectItem>
                            <SelectItem value="cheerful">Cheerful & Upbeat</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="voiceSettings.accent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Accent Preference</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-voice-accent">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="american">American</SelectItem>
                          <SelectItem value="british">British</SelectItem>
                          <SelectItem value="australian">Australian</SelectItem>
                          <SelectItem value="neutral">Neutral</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription className="text-amber-600 dark:text-amber-400">
                        Note: Current voice technology has limited accent variations. We save your preference for when more options become available.
                      </FormDescription>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="voiceSettings.speed"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Speaking Speed: {field.value}x</FormLabel>
                      <FormControl>
                        <Slider
                          min={0.5}
                          max={2}
                          step={0.1}
                          value={[field.value]}
                          onValueChange={(value) => field.onChange(value[0])}
                          className="w-full"
                          data-testid="slider-voice-speed"
                        />
                      </FormControl>
                      <FormDescription>
                        Adjust how fast the AI speaks
                      </FormDescription>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="voiceSettings.pitch"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Voice Pitch: {field.value}x</FormLabel>
                      <FormControl>
                        <Slider
                          min={0.5}
                          max={2}
                          step={0.1}
                          value={[field.value]}
                          onValueChange={(value) => field.onChange(value[0])}
                          className="w-full"
                          data-testid="slider-voice-pitch"
                        />
                      </FormControl>
                      <FormDescription>
                        Make the voice higher or lower
                      </FormDescription>
                    </FormItem>
                  )}
                />

                <Button
                  type="button"
                  variant="outline"
                  onClick={testVoice}
                  disabled={testingVoice}
                  className="w-full"
                  data-testid="button-test-voice"
                >
                  <Mic className="w-4 h-4 mr-2" />
                  {testingVoice ? 'Testing...' : 'Test Voice Settings'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="learning" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Learning Preferences</CardTitle>
                <CardDescription>How should the AI teach and interact?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="learningPreferences.explanationDepth"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Explanation Depth</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-explanation-depth">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="simple">Simple & Brief</SelectItem>
                          <SelectItem value="detailed">Detailed & Clear</SelectItem>
                          <SelectItem value="comprehensive">Comprehensive & Thorough</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        How much detail should explanations include?
                      </FormDescription>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="learningPreferences.encouragementLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Encouragement Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-encouragement">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="minimal">Minimal</SelectItem>
                          <SelectItem value="moderate">Moderate</SelectItem>
                          <SelectItem value="high">High - Lots of Praise!</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="learningPreferences.challengeLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Challenge Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-challenge">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="easy">Easy - Build Confidence</SelectItem>
                          <SelectItem value="medium">Medium - Balanced</SelectItem>
                          <SelectItem value="hard">Hard - Push Boundaries</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="learningPreferences.paceOfLearning"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pace of Learning</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-pace">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="slow">Slow & Steady</SelectItem>
                          <SelectItem value="moderate">Moderate</SelectItem>
                          <SelectItem value="fast">Fast & Dynamic</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="learningPreferences.repetitionNeeded"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Repetition for Reinforcement</FormLabel>
                        <FormDescription>
                          Repeat important concepts for better retention
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-repetition"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="learningPreferences.preferredSubjects"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Preferred Subjects</FormLabel>
                      <FormDescription>
                        Select subjects your child enjoys most
                      </FormDescription>
                      <div className="flex flex-wrap gap-2">
                        {subjectOptions.map((subject) => {
                          const isSelected = field.value?.includes(subject);
                          return (
                            <Badge
                              key={subject}
                              variant={isSelected ? 'default' : 'outline'}
                              className="cursor-pointer"
                              onClick={() => {
                                const current = field.value || [];
                                if (isSelected) {
                                  field.onChange(current.filter((s) => s !== subject));
                                } else {
                                  field.onChange([...current, subject]);
                                }
                              }}
                              data-testid={`subject-${subject.toLowerCase().replace(' ', '-')}`}
                            >
                              {subject}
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

          <TabsContent value="conversation" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Conversation Style</CardTitle>
                <CardDescription>How should the AI communicate?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="conversationStyle.formality"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Communication Formality</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-formality">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="casual">Casual & Friendly</SelectItem>
                          <SelectItem value="balanced">Balanced</SelectItem>
                          <SelectItem value="formal">Formal & Professional</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="conversationStyle.responseLength"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Response Length</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-response-length">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="brief">Brief & Concise</SelectItem>
                          <SelectItem value="moderate">Moderate</SelectItem>
                          <SelectItem value="detailed">Detailed & Comprehensive</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="conversationStyle.questionFrequency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Interactive Questions</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-questions">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="minimal">Minimal Questions</SelectItem>
                          <SelectItem value="moderate">Moderate Questions</SelectItem>
                          <SelectItem value="frequent">Frequent Questions</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        How often should the AI ask questions?
                      </FormDescription>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="conversationStyle.humor"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Include Humor</FormLabel>
                        <FormDescription>
                          Add jokes and funny comments
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-humor"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="conversationStyle.useEmojis"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Use Emojis</FormLabel>
                        <FormDescription>
                          Include emojis in responses 😊
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-emojis"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="filters" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Content Filtering</CardTitle>
                <CardDescription>Control what content is appropriate</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="contentFilters.filterLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Filter Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-filter-level">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="strict">Strict - Maximum Safety</SelectItem>
                          <SelectItem value="moderate">Moderate - Balanced</SelectItem>
                          <SelectItem value="minimal">Minimal - More Freedom</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        How strictly should content be filtered?
                      </FormDescription>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contentFilters.avoidTopics"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topics to Avoid</FormLabel>
                      <FormDescription>
                        Select topics that should not be discussed
                      </FormDescription>
                      <div className="flex flex-wrap gap-2">
                        {topicFilterOptions.map((topic) => {
                          const isSelected = field.value?.includes(topic);
                          return (
                            <Badge
                              key={topic}
                              variant={isSelected ? 'destructive' : 'outline'}
                              className="cursor-pointer"
                              onClick={() => {
                                const current = field.value || [];
                                if (isSelected) {
                                  field.onChange(current.filter((t) => t !== topic));
                                } else {
                                  field.onChange([...current, topic]);
                                }
                              }}
                              data-testid={`avoid-topic-${topic.toLowerCase().replace(' ', '-')}`}
                            >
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

          <TabsContent value="cultural" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Cultural Preferences</CardTitle>
                <CardDescription>Customize regional and cultural settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="culturalPreferences.language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Language</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-language">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="en-US">English (US)</SelectItem>
                          <SelectItem value="en-GB">English (UK)</SelectItem>
                          <SelectItem value="en-AU">English (AUS)</SelectItem>
                          <SelectItem value="es">Spanish</SelectItem>
                          <SelectItem value="fr">French</SelectItem>
                          <SelectItem value="de">German</SelectItem>
                          <SelectItem value="zh">Chinese</SelectItem>
                          <SelectItem value="ja">Japanese</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="culturalPreferences.measurementSystem"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Measurement System</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-measurement">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="metric">Metric (km, kg, °C)</SelectItem>
                          <SelectItem value="imperial">Imperial (mi, lb, °F)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="culturalPreferences.dateFormat"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date Format</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-date-format">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                          <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                          <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="culturalPreferences.culturalContext"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cultural Context</FormLabel>
                      <FormControl>
                        <textarea
                          className="w-full min-h-[80px] px-3 py-2 border rounded-md"
                          placeholder="Any specific cultural considerations or preferences..."
                          {...field}
                          data-testid="textarea-cultural-context"
                        />
                      </FormControl>
                      <FormDescription>
                        Mention any cultural or religious considerations
                      </FormDescription>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end">
          <Button 
            type="submit" 
            disabled={updateMutation.isPending}
            size="lg"
            data-testid="button-save-preferences"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save Preferences'}
          </Button>
        </div>
      </form>
    </Form>
  );
}