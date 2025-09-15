import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { X, Sparkles, Heart, Rocket, Star, Zap, Music, Upload, Camera, GraduationCap, Crown, Lock, Globe, Clock, Users, TrendingUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import type { Child } from '@shared/schema';
import { SubscriptionUpgradePrompt } from './SubscriptionUpgradePrompt';
import { useFreemium } from '@/hooks/useFreemium';
import { 
  GRADE_LEVELS, 
  CURRICULUM_SYSTEMS, 
  getGradeLevelFromAge, 
  getCurriculumGradeLabel, 
  getGradeLevelsForAgeBand,
  getAgeBandFromAge,
  type GradeLevelType,
  type CurriculumSystemType
} from '@shared/constants';

const childProfileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  age: z.number().min(2, 'Age must be at least 2').max(18, 'Age must be at most 18'),
  gender: z.enum(['boy', 'girl', 'other', 'prefer_not_to_say']).optional(),
  gradeLevel: z.string().optional(),
  preferredCurriculum: z.enum(['AU', 'US', 'UK']).optional(),
  electives: z.array(z.string()).optional(),
  learningStyle: z.string().optional(),
  interests: z.array(z.string()).optional(),
  primaryLanguage: z.string().optional(),
  learningGoals: z.string().optional(),
  weeklyGoal: z.string().optional(),
  currentLocation: z.object({
    city: z.string().min(1, 'City is required'),
    country: z.string().min(1, 'Country is required'),
    countryCode: z.string().optional(),
    culturalContext: z.string().optional()
  }).optional(),
  avatarUrl: z.string().optional(),
  // Enhanced learning preferences
  learningPreferences: z.object({
    attentionSpan: z.enum(['short', 'medium', 'long']).optional(),
    difficultyPreference: z.enum(['easy', 'moderate', 'challenging']).optional(),
    sessionLength: z.enum(['5-10', '10-15', '15-20', '20-30', '30+']).optional(),
    timeOfDay: z.enum(['morning', 'afternoon', 'evening', 'anytime']).optional(),
    screenTimeLimit: z.enum(['30min', '1hour', '2hours', 'unlimited']).optional(),
    offlineActivities: z.boolean().optional(),
  }).optional(),
  // Special learning needs and accommodations
  learningNeeds: z.object({
    hasSpecialNeeds: z.boolean().optional(),
    specialNeeds: z.array(z.string()).optional(),
    accommodations: z.string().optional(),
    accessibilityRequirements: z.string().optional(),
  }).optional(),
  // Family and worldschooling context
  familyContext: z.object({
    siblingsCount: z.number().min(0).max(10).optional(),
    travelFrequency: z.enum(['stationary', 'occasional', 'frequent', 'nomadic']).optional(),
    parentSupervision: z.enum(['high', 'medium', 'low', 'independent']).optional(),
    languagesSpoken: z.array(z.string()).optional(),
  }).optional(),
  // Assessment and progress preferences
  assessmentPreferences: z.object({
    progressTracking: z.enum(['detailed', 'summary', 'minimal']).optional(),
    celebrationStyle: z.enum(['enthusiastic', 'moderate', 'subtle']).optional(),
    feedbackPreference: z.enum(['immediate', 'end-of-session', 'daily', 'weekly']).optional(),
  }).optional(),
  aiPreferences: z.object({
    companion: z.object({
      name: z.string().min(1, 'Companion name is required').max(50),
      personality: z.enum(['friendly', 'wise', 'playful', 'encouraging', 'adventurous']),
      avatar: z.string().optional(),
      backstory: z.string().optional(),
    }).optional(),
    voicePreference: z.string().optional(),
  }).optional(),
});

type ChildProfileFormData = z.infer<typeof childProfileSchema>;

interface ChildProfileFormProps {
  child?: Child;
  onSuccess: (child?: any) => void;
}

const avatarOptions = [
  { id: 'astronaut', name: 'Astronaut', icon: Rocket, color: 'text-blue-500' },
  { id: 'explorer', name: 'Explorer', icon: Star, color: 'text-green-500' },
  { id: 'scientist', name: 'Scientist', icon: Zap, color: 'text-purple-500' },
  { id: 'artist', name: 'Artist', icon: Heart, color: 'text-pink-500' },
  { id: 'musician', name: 'Musician', icon: Music, color: 'text-orange-500' },
  { id: 'athlete', name: 'Athlete', icon: Sparkles, color: 'text-yellow-500' },
];

const personalityOptions = [
  { value: 'friendly', label: 'Friendly & Warm', description: 'Kind and supportive companion' },
  { value: 'wise', label: 'Wise & Knowledgeable', description: 'Patient teacher with deep knowledge' },
  { value: 'playful', label: 'Playful & Fun', description: 'Makes learning an adventure' },
  { value: 'encouraging', label: 'Encouraging & Motivating', description: 'Always cheering you on' },
  { value: 'adventurous', label: 'Adventurous & Curious', description: 'Loves exploring new ideas' },
];

const interestOptions = [
  'Science', 'Math', 'Reading', 'Art', 'Music', 'Sports', 
  'Nature', 'Technology', 'History', 'Languages', 'Cooking', 'Games'
];

const curriculumOptions = [
  { value: 'AU', label: 'Australian (ACARA)', description: 'Australian Curriculum, Assessment and Reporting Authority' },
  { value: 'US', label: 'United States (CCSS)', description: 'Common Core State Standards' },
  { value: 'UK', label: 'United Kingdom', description: 'UK National Curriculum' },
];

const electiveOptions = [
  'Environmental Science',
  'Nutrition & Health',
  'Financial Literacy',
  'Cultural Studies',
  'Digital Citizenship',
  'Entrepreneurship',
  'World Languages',
  'Art & Design',
  'Music & Performance',
  'STEM Engineering',
  'Life Skills',
  'Leadership',
];

const countryOptions = [
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'AU', name: 'Australia' },
  { code: 'CA', name: 'Canada' },
  { code: 'NZ', name: 'New Zealand' },
  { code: 'IE', name: 'Ireland' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'ES', name: 'Spain' },
  { code: 'IT', name: 'Italy' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'SE', name: 'Sweden' },
  { code: 'NO', name: 'Norway' },
  { code: 'DK', name: 'Denmark' },
  { code: 'FI', name: 'Finland' },
  { code: 'JP', name: 'Japan' },
  { code: 'KR', name: 'South Korea' },
  { code: 'SG', name: 'Singapore' },
  { code: 'HK', name: 'Hong Kong' },
  { code: 'CN', name: 'China' },
  { code: 'IN', name: 'India' },
  { code: 'TH', name: 'Thailand' },
  { code: 'MY', name: 'Malaysia' },
  { code: 'ID', name: 'Indonesia' },
  { code: 'PH', name: 'Philippines' },
  { code: 'MX', name: 'Mexico' },
  { code: 'BR', name: 'Brazil' },
  { code: 'AR', name: 'Argentina' },
  { code: 'CL', name: 'Chile' },
  { code: 'CO', name: 'Colombia' },
  { code: 'ZA', name: 'South Africa' },
  { code: 'EG', name: 'Egypt' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'IL', name: 'Israel' },
  { code: 'TR', name: 'Turkey' },
];

const genderOptions = [
  { value: 'boy', label: 'Boy' },
  { value: 'girl', label: 'Girl' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const languageOptions = [
  'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Dutch', 
  'Chinese (Mandarin)', 'Japanese', 'Korean', 'Arabic', 'Hindi', 'Russian',
  'Thai', 'Vietnamese', 'Indonesian', 'Malaysian', 'Other'
];

const weeklyGoalOptions = [
  { value: '3', label: '3 days per week' },
  { value: '4', label: '4 days per week' },
  { value: '5', label: '5 days per week (Recommended)' },
  { value: '6', label: '6 days per week' },
  { value: '7', label: 'Every day' },
];

const voiceOptions = [
  { id: 'alloy', name: 'Alloy', description: 'Warm and friendly voice' },
  { id: 'echo', name: 'Echo', description: 'Clear and articulate' },
  { id: 'fable', name: 'Fable', description: 'Expressive and engaging' },
  { id: 'onyx', name: 'Onyx', description: 'Deep and reassuring' },
  { id: 'nova', name: 'Nova', description: 'Bright and energetic' },
  { id: 'shimmer', name: 'Shimmer', description: 'Gentle and soothing' },
];

export function ChildProfileForm({ child, onSuccess }: ChildProfileFormProps) {
  const { toast } = useToast();
  const { subscription, canAccessFeature, triggerUpgradePrompt } = useFreemium();
  const currentTier = subscription?.tier || 'free';
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    Array.isArray(child?.interests) ? child.interests as string[] : []
  );
  const [selectedElectives, setSelectedElectives] = useState<string[]>(
    Array.isArray(child?.electives) ? child.electives as string[] : []
  );
  const [newInterest, setNewInterest] = useState('');
  const [uploadedAvatar, setUploadedAvatar] = useState<string | null>(child?.avatarUrl || null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [showSubscriptionPrompt, setShowSubscriptionPrompt] = useState(false);
  const [newChildId, setNewChildId] = useState<string | null>(null);

  const form = useForm<ChildProfileFormData>({
    resolver: zodResolver(childProfileSchema),
    defaultValues: {
      name: child?.name || '',
      age: child?.age || 5,
      gender: (child?.gender as 'boy' | 'girl' | 'other' | 'prefer_not_to_say') || 'prefer_not_to_say',
      gradeLevel: child?.gradeLevel || (child?.age ? getGradeLevelFromAge(child.age) : ''),
      preferredCurriculum: (child?.preferredCurriculum as 'AU' | 'US' | 'UK') || 'AU',
      electives: Array.isArray(child?.electives) ? child.electives as string[] : [],
      learningStyle: child?.learningStyle || '',
      interests: Array.isArray(child?.interests) ? child.interests as string[] : [],
      primaryLanguage: (child?.languagePreferences as any)?.primaryLanguage || 'English',
      learningGoals: (child?.learningPreferences as any)?.learningGoals || '',
      weeklyGoal: (child?.learningPreferences as any)?.weeklyGoal || '5',
      // Handle both object and string formats for currentLocation
      currentLocation: typeof child?.currentLocation === 'object' && child?.currentLocation
        ? child.currentLocation as { city: string; country: string; countryCode?: string; culturalContext?: string }
        : {
            city: '',
            country: child?.homeCountry || 'United States',
            countryCode: (typeof child?.currentLocation === 'string' ? child?.currentLocation : 'US'),
            culturalContext: ''
          },
      avatarUrl: child?.avatarUrl || '',
      // Enhanced learning preferences
      learningPreferences: {
        attentionSpan: (child?.learningPreferences as any)?.attentionSpan || 'medium',
        difficultyPreference: (child?.learningPreferences as any)?.difficultyPreference || 'moderate',
        sessionLength: (child?.learningPreferences as any)?.sessionLength || '15-20',
        timeOfDay: (child?.learningPreferences as any)?.timeOfDay || 'anytime',
        screenTimeLimit: (child?.learningPreferences as any)?.screenTimeLimit || '1hour',
        offlineActivities: (child?.learningPreferences as any)?.offlineActivities || true,
      },
      // Special learning needs
      learningNeeds: {
        hasSpecialNeeds: (child?.learningNeeds as any)?.hasSpecialNeeds || false,
        specialNeeds: (child?.learningNeeds as any)?.specialNeeds || [],
        accommodations: (child?.learningNeeds as any)?.accommodations || '',
        accessibilityRequirements: (child?.learningNeeds as any)?.accessibilityRequirements || '',
      },
      // Family context
      familyContext: {
        siblingsCount: (child?.familyContext as any)?.siblingsCount || 0,
        travelFrequency: (child?.familyContext as any)?.travelFrequency || 'occasional',
        parentSupervision: (child?.familyContext as any)?.parentSupervision || 'medium',
        languagesSpoken: (child?.familyContext as any)?.languagesSpoken || ['English'],
      },
      // Assessment preferences
      assessmentPreferences: {
        progressTracking: (child?.assessmentPreferences as any)?.progressTracking || 'summary',
        celebrationStyle: (child?.assessmentPreferences as any)?.celebrationStyle || 'moderate',
        feedbackPreference: (child?.assessmentPreferences as any)?.feedbackPreference || 'end-of-session',
      },
      aiPreferences: {
        companion: {
          name: (child?.aiPreferences as any)?.companion?.name || '',
          personality: (child?.aiPreferences as any)?.companion?.personality || 'friendly',
          avatar: (child?.aiPreferences as any)?.companion?.avatar || 'astronaut',
          backstory: (child?.aiPreferences as any)?.companion?.backstory || '',
        },
        voicePreference: (child?.aiPreferences as any)?.voiceSettings?.preference || 'alloy',
      },
    },
  });


  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !child?.id) return;

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'Error',
        description: 'File size must be less than 5MB',
        variant: 'destructive',
      });
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: 'Error',
        description: 'Only image files (JPEG, PNG, GIF, WebP) are allowed',
        variant: 'destructive',
      });
      return;
    }

    setIsUploadingAvatar(true);
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const response = await fetch(`/api/children/${child.id}/avatar`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setUploadedAvatar(data.avatarUrl);
        toast({
          title: '✓ Success',
          description: 'Avatar uploaded successfully!',
        });
      } else {
        throw new Error('Failed to upload avatar');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to upload avatar. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Avatar URL mapping function
  const getAvatarUrl = (avatar?: string) => {
    const avatars = {
      astronaut: '/avatars/astronaut.png',
      explorer: '/avatars/explorer.png',
      scientist: '/avatars/scientist.png',
      artist: '/avatars/artist.png',
      musician: '/avatars/musician.png',
      athlete: '/avatars/athlete.png',
    };
    return avatar && avatars[avatar as keyof typeof avatars] ? avatars[avatar as keyof typeof avatars] : '/avatars/default.png';
  };

  const createMutation = useMutation({
    mutationFn: async (data: ChildProfileFormData) => {
      // Use uploaded avatar if available, otherwise map companion avatar to URL
      const avatarUrl = uploadedAvatar || getAvatarUrl(data.aiPreferences?.companion?.avatar);
      
      // Transform form data to match API expectations
      const profileData = {
        name: data.name,
        age: data.age,
        gender: data.gender || null,
        gradeLevel: data.gradeLevel || null,
        preferredCurriculum: data.preferredCurriculum || 'AU',
        electives: data.electives || [],
        learningStyle: data.learningStyle || null,
        interests: data.interests || [],
        currentLocation: data.currentLocation,
        avatarUrl: avatarUrl,
        // Language preferences stored in JSONB
        languagePreferences: {
          primaryLanguage: data.primaryLanguage || 'English'
        },
        // Enhanced learning preferences stored in JSONB  
        learningPreferences: {
          learningGoals: data.learningGoals || null,
          weeklyGoal: data.weeklyGoal || '5',
          primaryLanguage: data.primaryLanguage || 'English', // For legacy compatibility
          // Enhanced preferences
          attentionSpan: data.learningPreferences?.attentionSpan || 'medium',
          difficultyPreference: data.learningPreferences?.difficultyPreference || 'moderate',
          sessionLength: data.learningPreferences?.sessionLength || '15-20',
          timeOfDay: data.learningPreferences?.timeOfDay || 'anytime',
          screenTimeLimit: data.learningPreferences?.screenTimeLimit || '1hour',
          offlineActivities: data.learningPreferences?.offlineActivities ?? true,
        },
        // Special learning needs stored in JSONB
        learningNeeds: data.learningNeeds || {
          hasSpecialNeeds: false,
          specialNeeds: [],
          accommodations: '',
          accessibilityRequirements: '',
        },
        // Family context stored in JSONB
        familyContext: data.familyContext || {
          siblingsCount: 0,
          travelFrequency: 'occasional',
          parentSupervision: 'medium',
          languagesSpoken: ['English'],
        },
        // Assessment preferences stored in JSONB
        assessmentPreferences: data.assessmentPreferences || {
          progressTracking: 'summary',
          celebrationStyle: 'moderate',
          feedbackPreference: 'end-of-session',
        },
        // AI preferences with voice preference
        aiPreferences: data.aiPreferences ? {
          ...data.aiPreferences,
          voiceSettings: {
            enabled: true,
            preference: data.aiPreferences.voicePreference || 'alloy'
          }
        } : {
          voiceSettings: {
            enabled: true,
            preference: 'alloy'
          }
        },
      };
      
      if (child) {
        return await apiRequest('PATCH', `/api/children/${child.id}`, profileData);
      } else {
        return await apiRequest('POST', '/api/children', profileData);
      }
    },
    onSuccess: (response: any) => {
      if (!child) {
        // New child created - pass the child data to parent
        // Pass the created child data to parent component
        onSuccess(response);
        toast({
          title: '✓ Success',
          description: 'Profile created successfully!',
        });
      } else {
        // Existing child updated
        toast({
          title: '✓ Success',
          description: `Profile updated successfully!${response?.message ? ` (${response.message})` : ''}`,
        });
        onSuccess(response);
      }
    },
    onError: (error) => {
      // Check if it's a demo mode limitation
      const isDemoMode = child?.id?.startsWith('demo-');
      if (isDemoMode) {
        toast({
          title: '✓ Success',
          description: 'Profile updated successfully! (Demo mode - changes are temporary)',
        });
        onSuccess();
      } else {
        toast({
          title: 'Error',
          description: `Failed to ${child ? 'update' : 'create'} profile. Please try again.`,
          variant: 'destructive',
        });
      }
    },
  });

  const handleAddInterest = (interest: string) => {
    if (interest && !selectedInterests.includes(interest)) {
      const newInterests = [...selectedInterests, interest];
      setSelectedInterests(newInterests);
      form.setValue('interests', newInterests);
    }
    setNewInterest('');
  };

  const handleRemoveInterest = (interest: string) => {
    const newInterests = selectedInterests.filter(i => i !== interest);
    setSelectedInterests(newInterests);
    form.setValue('interests', newInterests);
  };

  const handleAddElective = (elective: string) => {
    if (currentTier === 'free') {
      triggerUpgradePrompt('Elective subjects are only available with paid subscriptions', 'electives');
      return;
    }
    
    if (elective && !selectedElectives.includes(elective)) {
      const newElectives = [...selectedElectives, elective];
      setSelectedElectives(newElectives);
      form.setValue('electives', newElectives);
    }
  };

  const handleRemoveElective = (elective: string) => {
    const newElectives = selectedElectives.filter(e => e !== elective);
    setSelectedElectives(newElectives);
    form.setValue('electives', newElectives);
  };

  const handleSubscriptionUpgrade = async (childId: string, tierName: 'free' | 'premium' | 'family') => {
    try {
      // SECURITY FIX: Map standardized tier names to database planId for backward compatibility
      const legacyPlanId = tierName === 'free' ? 'explorer' : 
                          tierName === 'premium' ? 'global-citizen' : 
                          'family';
      
      // Update subscription tier for the child
      await apiRequest('PATCH', `/api/children/${childId}/subscription`, {
        tierName: legacyPlanId, // Use legacy name for API compatibility
        billingPeriod: tierName === 'premium' || tierName === 'family' ? 'monthly' : 'monthly'
      });

      toast({
        title: '✓ Success',
        description: `Profile created successfully! ${tierName === 'premium' || tierName === 'family' ? 'Subscription upgraded!' : 'Starting with free plan.'}`,
      });
      
      onSuccess();
    } catch (error) {
      throw error;
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Tell us about your child</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Child's Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your child's name" {...field} data-testid="input-child-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min="2" 
                        max="18" 
                        {...field} 
                        onChange={(e) => {
                          const newAge = parseInt(e.target.value);
                          field.onChange(newAge);
                          // Auto-suggest grade level when age changes
                          if (newAge >= 2 && newAge <= 18) {
                            const suggestedGrade = getGradeLevelFromAge(newAge);
                            form.setValue('gradeLevel', suggestedGrade);
                          }
                        }}
                        data-testid="input-age"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="gradeLevel"
                render={({ field }) => {
                  const currentAge = form.watch('age') || 5;
                  const curriculum = form.watch('preferredCurriculum') || 'AU';
                  const availableGrades = getGradeLevelsForAgeBand(getAgeBandFromAge(currentAge));
                  
                  return (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-blue-500" />
                        Grade Level
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-grade-level">
                            <SelectValue placeholder="Select grade level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {availableGrades.map((gradeId) => {
                            const grade = GRADE_LEVELS[gradeId];
                            const curriculumLabel = getCurriculumGradeLabel(gradeId, curriculum as CurriculumSystemType);
                            return (
                              <SelectItem key={gradeId} value={gradeId}>
                                <div className="flex flex-col">
                                  <span className="font-medium">{curriculumLabel}</span>
                                  <span className="text-xs text-gray-500">Typical age: {grade.ageRange}</span>
                                </div>
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        💡 Grade level helps us provide age-appropriate, curriculum-aligned content
                        {field.value && ` • Current: ${getCurriculumGradeLabel(field.value as GradeLevelType, curriculum as CurriculumSystemType)}`}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
            </div>

            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender (Optional)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-gender">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {genderOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    This helps us personalize content and use appropriate pronouns
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="primaryLanguage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Language</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-primary-language">
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {languageOptions.map((language) => (
                          <SelectItem key={language} value={language}>
                            {language}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="weeklyGoal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weekly Learning Goal</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-weekly-goal">
                          <SelectValue placeholder="Select goal" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {weeklyGoalOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="learningGoals"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Learning Goals (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="e.g., Improve reading skills, learn about different cultures, develop math confidence..."
                      {...field}
                      data-testid="textarea-learning-goals"
                      rows={3}
                    />
                  </FormControl>
                  <FormDescription>
                    Describe what you'd like your child to achieve or focus on
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="learningStyle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Learning Style</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-learning-style">
                        <SelectValue placeholder="Select learning style" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="visual">Visual (Pictures & Videos)</SelectItem>
                      <SelectItem value="auditory">Auditory (Listening & Speaking)</SelectItem>
                      <SelectItem value="kinesthetic">Kinesthetic (Hands-on & Movement)</SelectItem>
                      <SelectItem value="reading-writing">Reading/Writing</SelectItem>
                      <SelectItem value="mixed">Mixed</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    How does your child learn best?
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="currentLocation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Location</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      const selectedCountry = countryOptions.find(c => c.code === value);
                      field.onChange({
                        city: '',
                        country: selectedCountry?.name || '',
                        countryCode: value,
                        culturalContext: ''
                      });
                    }} 
                    defaultValue={typeof field.value === 'object' && field.value?.countryCode ? field.value.countryCode : (typeof field.value === 'string' ? field.value : '')}>
                    <FormControl>
                      <SelectTrigger data-testid="select-current-location">
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {countryOptions.map((country) => (
                        <SelectItem key={country.code} value={country.code}>
                          {country.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Where you're currently located (for localized content)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Interests */}
            <FormField
              control={form.control}
              name="interests"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Interests</FormLabel>
                  <FormDescription>
                    Select your child's interests to personalize their learning
                  </FormDescription>
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {interestOptions.map((interest) => (
                        <Badge
                          key={interest}
                          variant={selectedInterests.includes(interest) ? 'default' : 'outline'}
                          className="cursor-pointer"
                          onClick={() => {
                            if (selectedInterests.includes(interest)) {
                              handleRemoveInterest(interest);
                            } else {
                              handleAddInterest(interest);
                            }
                          }}
                          data-testid={`interest-${interest.toLowerCase()}`}
                        >
                          {interest}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add custom interest"
                        value={newInterest}
                        onChange={(e) => setNewInterest(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddInterest(newInterest);
                          }
                        }}
                        data-testid="input-custom-interest"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleAddInterest(newInterest)}
                        data-testid="button-add-interest"
                      >
                        Add
                      </Button>
                    </div>
                    {selectedInterests.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {selectedInterests.map((interest) => (
                          <Badge key={interest} variant="secondary">
                            {interest}
                            <X
                              className="w-3 h-3 ml-2 cursor-pointer"
                              onClick={() => handleRemoveInterest(interest)}
                            />
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Curriculum Framework Selection */}
        <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-primary" />
              Educational Framework
            </CardTitle>
            <CardDescription>
              Choose the curriculum standards that align with your child's educational needs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="preferredCurriculum"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">Curriculum Framework</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger 
                        className="h-12 text-base border-2" 
                        data-testid="select-curriculum-framework"
                      >
                        <SelectValue placeholder="Select curriculum framework" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {curriculumOptions.map((curriculum) => (
                        <SelectItem key={curriculum.value} value={curriculum.value}>
                          <div className="flex flex-col">
                            <span className="font-medium">{curriculum.label}</span>
                            <span className="text-sm text-muted-foreground">{curriculum.description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription className="text-sm">
                    This determines the learning standards and assessment criteria for your child's education.
                    {form.watch('preferredCurriculum') && (
                      <div className="mt-2 p-2 bg-primary/10 rounded-md">
                        <strong>Selected: </strong>
                        {curriculumOptions.find(c => c.value === form.watch('preferredCurriculum'))?.label}
                      </div>
                    )}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Current Location - Worldschooling Context */}
        <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-600" />
              Worldschooling Location
            </CardTitle>
            <CardDescription>
              Your current city helps us provide culturally relevant learning experiences and local context for education.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="currentLocation.city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">Current City</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="e.g., Bangkok, Lisbon, Mexico City"
                        className="h-12 text-base border-2"
                        data-testid="input-current-city"
                      />
                    </FormControl>
                    <FormDescription>
                      The city where you're currently worldschooling
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="currentLocation.country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">Country</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger 
                          className="h-12 text-base border-2" 
                          data-testid="select-current-country"
                        >
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {countryOptions.map((country) => (
                          <SelectItem key={country.code} value={country.name}>
                            {country.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Your current country of residence
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="currentLocation.culturalContext"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">Cultural Interests (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g., Buddhist temples, street food, traditional crafts"
                      className="h-12 text-base"
                      data-testid="input-cultural-context"
                    />
                  </FormControl>
                  <FormDescription>
                    Local cultural elements your child is interested in exploring
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {(form.watch('currentLocation.city') || form.watch('currentLocation.country')) && (
              <div className="mt-4 p-4 bg-blue-100 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-2 text-blue-800">
                  <Globe className="w-4 h-4" />
                  <span className="font-medium">Location Context</span>
                </div>
                <p className="text-blue-700 text-sm mt-1">
                  We'll use this location to provide culturally relevant activities, local learning opportunities, and context-aware educational content.
                  {form.watch('currentLocation.city') && form.watch('currentLocation.country') && (
                    <span className="block mt-1 font-medium">
                      Current location: {form.watch('currentLocation.city')}, {form.watch('currentLocation.country')}
                    </span>
                  )}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Elective Subjects */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              Elective Subjects
              {currentTier === 'free' && (
                <Badge variant="outline" className="ml-2">
                  <Crown className="w-3 h-3 mr-1" />
                  Premium Feature
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              {currentTier === 'free' 
                ? 'Upgrade to access specialized elective subjects that enhance your child\'s learning experience'
                : 'Choose specialized subjects to complement your child\'s core curriculum'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {currentTier === 'free' ? (
              <div className="p-6 border-2 border-dashed border-muted-foreground/30 rounded-lg text-center space-y-4">
                <Lock className="w-12 h-12 text-muted-foreground mx-auto" />
                <div>
                  <h3 className="font-semibold text-lg mb-2">Unlock Elective Subjects</h3>
                  <p className="text-muted-foreground mb-4">
                    Access specialized learning modules including Environmental Science, Financial Literacy, Cultural Studies, and more.
                  </p>
                  <Button 
                    type="button"
                    onClick={() => triggerUpgradePrompt('Access elective subjects', 'electives')}
                    data-testid="button-upgrade-electives"
                  >
                    <Crown className="w-4 h-4 mr-2" />
                    Upgrade Now
                  </Button>
                </div>
              </div>
            ) : (
              <FormField
                control={form.control}
                name="electives"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Available Elective Subjects</FormLabel>
                    <FormDescription>
                      Select elective subjects to enhance your child's learning journey
                    </FormDescription>
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {electiveOptions.map((elective) => (
                          <Badge
                            key={elective}
                            variant={selectedElectives.includes(elective) ? 'default' : 'outline'}
                            className="cursor-pointer p-3 justify-center text-center h-auto"
                            onClick={() => {
                              if (selectedElectives.includes(elective)) {
                                handleRemoveElective(elective);
                              } else {
                                handleAddElective(elective);
                              }
                            }}
                            data-testid={`elective-${elective.toLowerCase().replace(/\s+/g, '-')}`}
                          >
                            {elective}
                          </Badge>
                        ))}
                      </div>
                      {selectedElectives.length > 0 && (
                        <div className="p-3 bg-secondary/20 rounded-lg">
                          <h4 className="font-medium mb-2">Selected Electives ({selectedElectives.length}):</h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedElectives.map((elective) => (
                              <Badge key={elective} variant="secondary" className="bg-primary/10">
                                {elective}
                                <X
                                  className="w-3 h-3 ml-2 cursor-pointer"
                                  onClick={() => handleRemoveElective(elective)}
                                />
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </CardContent>
        </Card>

        {/* Child Avatar Upload */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-blue-500" />
              Child Avatar
            </CardTitle>
            <CardDescription>
              Upload a photo or choose from our avatar collection
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <Avatar className="w-24 h-24 border-2 border-primary/20">
                {uploadedAvatar ? (
                  <AvatarImage src={uploadedAvatar} alt="Child avatar" />
                ) : (
                  <AvatarFallback className="bg-gradient-to-br from-purple-100 to-pink-100">
                    {(form.watch('name') || child?.name || 'C').charAt(0).toUpperCase()}
                  </AvatarFallback>
                )}
              </Avatar>
              <div className="flex flex-col gap-2">
                <label htmlFor="avatar-upload" className="cursor-pointer">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isUploadingAvatar || !child}
                    asChild
                  >
                    <span>
                      <Upload className="w-4 h-4 mr-2" />
                      {isUploadingAvatar ? 'Uploading...' : 'Upload Photo'}
                    </span>
                  </Button>
                </label>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                  disabled={isUploadingAvatar || !child}
                />
                {!child && (
                  <p className="text-xs text-muted-foreground">
                    Save the profile first to upload a photo
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Learning Preferences */}
        <Card className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-green-600" />
              Learning Preferences
            </CardTitle>
            <CardDescription>
              Help us personalize your child's learning experience with their preferences and optimal learning conditions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="learningPreferences.attentionSpan"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Typical Attention Span</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-attention-span">
                          <SelectValue placeholder="Select attention span" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="short">Short (5-10 minutes)</SelectItem>
                        <SelectItem value="medium">Medium (10-20 minutes)</SelectItem>
                        <SelectItem value="long">Long (20+ minutes)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>How long can your child typically focus on activities?</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="learningPreferences.sessionLength"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preferred Session Length</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-session-length">
                          <SelectValue placeholder="Select session length" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="5-10">5-10 minutes</SelectItem>
                        <SelectItem value="10-15">10-15 minutes</SelectItem>
                        <SelectItem value="15-20">15-20 minutes</SelectItem>
                        <SelectItem value="20-30">20-30 minutes</SelectItem>
                        <SelectItem value="30+">30+ minutes</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>Ideal learning session duration</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="learningPreferences.difficultyPreference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Challenge Level</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-difficulty">
                          <SelectValue placeholder="Select difficulty" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="easy">Easy & Confidence Building</SelectItem>
                        <SelectItem value="moderate">Moderate Challenge</SelectItem>
                        <SelectItem value="challenging">Advanced & Challenging</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>What level of challenge motivates your child?</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="learningPreferences.timeOfDay"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Best Learning Time</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-time-of-day">
                          <SelectValue placeholder="Select preferred time" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="morning">Morning (Most alert)</SelectItem>
                        <SelectItem value="afternoon">Afternoon</SelectItem>
                        <SelectItem value="evening">Evening</SelectItem>
                        <SelectItem value="anytime">Anytime</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>When is your child most focused and ready to learn?</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Family & Worldschooling Context */}
        <Card className="border-2 border-orange-200 bg-gradient-to-r from-orange-50 to-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-orange-600" />
              Family & Worldschooling Context
            </CardTitle>
            <CardDescription>
              Tell us about your family's travel style and learning environment to personalize the experience.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="familyContext.siblingsCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of Siblings</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min="0" 
                        max="10" 
                        {...field} 
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        data-testid="input-siblings-count"
                      />
                    </FormControl>
                    <FormDescription>How many brothers/sisters does your child have?</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="familyContext.travelFrequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Travel Frequency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-travel-frequency">
                          <SelectValue placeholder="Select travel style" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="stationary">Stationary (rarely travel)</SelectItem>
                        <SelectItem value="occasional">Occasional travel</SelectItem>
                        <SelectItem value="frequent">Frequent travel</SelectItem>
                        <SelectItem value="nomadic">Full-time nomadic</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>How often does your family travel?</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="familyContext.parentSupervision"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Learning Independence</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-supervision">
                          <SelectValue placeholder="Select supervision level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="high">High guidance needed</SelectItem>
                        <SelectItem value="medium">Some guidance</SelectItem>
                        <SelectItem value="low">Minimal guidance</SelectItem>
                        <SelectItem value="independent">Independent learner</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>How much adult supervision does your child typically need?</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Assessment & Progress Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Progress & Feedback Preferences
            </CardTitle>
            <CardDescription>
              How would you like to track progress and receive feedback on your child's learning?
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="assessmentPreferences.progressTracking"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Progress Detail Level</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-progress-tracking">
                          <SelectValue placeholder="Select tracking style" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="detailed">Detailed analytics & reports</SelectItem>
                        <SelectItem value="summary">Summary progress reports</SelectItem>
                        <SelectItem value="minimal">Basic progress only</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>How much detail do you want in progress reports?</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="assessmentPreferences.celebrationStyle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Celebration Style</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-celebration-style">
                          <SelectValue placeholder="Select celebration style" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="enthusiastic">Enthusiastic & animated</SelectItem>
                        <SelectItem value="moderate">Moderate encouragement</SelectItem>
                        <SelectItem value="subtle">Subtle & calm</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>How should we celebrate your child's achievements?</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* AI Companion Setup */}
        <Card>
          <CardHeader>
            <CardTitle>AI Learning Companion</CardTitle>
            <CardDescription>Create a personalized AI friend for your child</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="aiPreferences.companion.name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Companion Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Give your AI companion a friendly name" 
                      {...field} 
                      data-testid="input-companion-name"
                    />
                  </FormControl>
                  <FormDescription>
                    Your child will interact with this AI companion during learning
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="aiPreferences.companion.avatar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Choose an Avatar</FormLabel>
                  <div className="grid grid-cols-3 gap-3">
                    {avatarOptions.map((avatar) => {
                      const Icon = avatar.icon;
                      const isSelected = field.value === avatar.id;
                      return (
                        <div
                          key={avatar.id}
                          className={`flex flex-col items-center p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                            isSelected 
                              ? 'border-primary bg-primary/10' 
                              : 'border-muted hover:border-primary/50'
                          }`}
                          onClick={() => field.onChange(avatar.id)}
                          data-testid={`avatar-${avatar.id}`}
                        >
                          <Icon className={`w-8 h-8 mb-2 ${avatar.color}`} />
                          <span className="text-sm">{avatar.name}</span>
                        </div>
                      );
                    })}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="aiPreferences.companion.personality"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Personality Type</FormLabel>
                  <div className="space-y-2">
                    {personalityOptions.map((option) => (
                      <div
                        key={option.value}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                          field.value === option.value
                            ? 'border-primary bg-primary/10'
                            : 'border-muted hover:border-primary/50'
                        }`}
                        onClick={() => field.onChange(option.value)}
                        data-testid={`personality-${option.value}`}
                      >
                        <div className="font-medium">{option.label}</div>
                        <div className="text-sm text-muted-foreground">{option.description}</div>
                      </div>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="aiPreferences.companion.backstory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Backstory (Optional)</FormLabel>
                  <FormControl>
                    <textarea
                      className="w-full min-h-[100px] px-3 py-2 border rounded-md"
                      placeholder="Create a fun backstory for your AI companion..."
                      {...field}
                      data-testid="textarea-backstory"
                    />
                  </FormControl>
                  <FormDescription>
                    Give your companion a unique story that will engage your child
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="aiPreferences.voicePreference"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Voice Preference</FormLabel>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {voiceOptions.map((voice) => (
                      <div
                        key={voice.id}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                          field.value === voice.id
                            ? 'border-primary bg-primary/10'
                            : 'border-muted hover:border-primary/50'
                        }`}
                        onClick={() => field.onChange(voice.id)}
                        data-testid={`voice-${voice.id}`}
                      >
                        <div className="font-medium text-sm">{voice.name}</div>
                        <div className="text-xs text-muted-foreground">{voice.description}</div>
                      </div>
                    ))}
                  </div>
                  <FormDescription>
                    Choose the AI voice that your child will hear during lessons
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button 
            type="submit" 
            disabled={createMutation.isPending}
            size="lg"
            data-testid="button-submit-profile"
          >
            {createMutation.isPending ? 'Saving...' : (child ? 'Update Profile' : 'Create Profile')}
          </Button>
        </div>
      </form>

      {/* Subscription Selection Prompt for New Children */}
      {showSubscriptionPrompt && newChildId && (
        <SubscriptionUpgradePrompt
          childName={form.watch('name') || 'Your child'}
          childId={newChildId}
          isOpen={showSubscriptionPrompt}
          onClose={() => {
            setShowSubscriptionPrompt(false);
            setNewChildId(null);
            // Don't call onSuccess here, already called when profile was created
          }}
          onUpgrade={handleSubscriptionUpgrade}
        />
      )}
    </Form>
  );
}