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
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { X, Sparkles, Heart, Rocket, Star, Zap, Music, Upload, Camera } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import type { Child } from '@shared/schema';
import { SubscriptionUpgradePrompt } from './SubscriptionUpgradePrompt';

const childProfileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  age: z.number().min(2, 'Age must be at least 2').max(18, 'Age must be at most 18'),
  gradeLevel: z.string().optional(),
  learningStyle: z.string().optional(),
  interests: z.array(z.string()).optional(),
  homeCountry: z.string().optional(),
  currentLocation: z.string().optional(),
  aiPreferences: z.object({
    companion: z.object({
      name: z.string().min(1, 'Companion name is required').max(50),
      personality: z.enum(['friendly', 'wise', 'playful', 'encouraging', 'adventurous']),
      avatar: z.string().optional(),
      backstory: z.string().optional(),
    }).optional(),
  }).optional(),
});

type ChildProfileFormData = z.infer<typeof childProfileSchema>;

interface ChildProfileFormProps {
  child?: Child;
  onSuccess: () => void;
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

export function ChildProfileForm({ child, onSuccess }: ChildProfileFormProps) {
  const { toast } = useToast();
  const [selectedInterests, setSelectedInterests] = useState<string[]>(child?.interests || []);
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
      gradeLevel: child?.gradeLevel || '',
      learningStyle: child?.learningStyle || '',
      interests: child?.interests || [],
      homeCountry: child?.homeCountry || 'US',
      currentLocation: child?.currentLocation || 'US',
      aiPreferences: {
        companion: {
          name: child?.aiPreferences?.companion?.name || '',
          personality: child?.aiPreferences?.companion?.personality || 'friendly',
          avatar: child?.aiPreferences?.companion?.avatar || 'astronaut',
          backstory: child?.aiPreferences?.companion?.backstory || '',
        },
      },
    },
  });

  // Auto-detect user's location from client side when creating a new child profile
  useEffect(() => {
    // Only detect location for new profiles (not editing existing ones)
    if (!child?.id) {
      const detectLocation = async () => {
        try {
          // Try multiple IP detection services in order
          const services = [
            'https://ipapi.co/json/',
            'https://api.ipify.org?format=json',
            'https://api.country.is/'
          ];

          for (const service of services) {
            try {
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
              
              const response = await fetch(service, {
                signal: controller.signal,
                mode: 'cors',
                headers: {
                  'Accept': 'application/json',
                }
              });
              
              clearTimeout(timeoutId);
              
              if (!response.ok) continue;
              
              const data = await response.json();
              
              // Handle different response formats
              let detectedCountryCode = null;
              if (data.country_code) {
                detectedCountryCode = data.country_code;
              } else if (data.country) {
                detectedCountryCode = data.country;
              }
              
              if (detectedCountryCode) {
                // Map the country code to our supported list
                const countryCodeMap: Record<string, string> = {
                  'US': 'US', 'USA': 'US', 
                  'GB': 'GB', 'UK': 'GB',
                  'AU': 'AU', 'AUS': 'AU',
                  'CA': 'CA', 'CAN': 'CA',
                  'NZ': 'NZ', 'NZL': 'NZ',
                  'IE': 'IE', 'IRL': 'IE',
                  'DE': 'DE', 'DEU': 'DE',
                  'FR': 'FR', 'FRA': 'FR',
                  'ES': 'ES', 'ESP': 'ES',
                  'IT': 'IT', 'ITA': 'IT',
                  'NL': 'NL', 'NLD': 'NL',
                  'SE': 'SE', 'SWE': 'SE',
                  'NO': 'NO', 'NOR': 'NO',
                  'DK': 'DK', 'DNK': 'DK',
                  'FI': 'FI', 'FIN': 'FI',
                  'JP': 'JP', 'JPN': 'JP',
                  'KR': 'KR', 'KOR': 'KR',
                  'SG': 'SG', 'SGP': 'SG',
                  'HK': 'HK', 'HKG': 'HK',
                  'CN': 'CN', 'CHN': 'CN',
                  'IN': 'IN', 'IND': 'IN',
                  'TH': 'TH', 'THA': 'TH',
                  'MY': 'MY', 'MYS': 'MY',
                  'ID': 'ID', 'IDN': 'ID',
                  'PH': 'PH', 'PHL': 'PH',
                  'MX': 'MX', 'MEX': 'MX',
                  'BR': 'BR', 'BRA': 'BR',
                  'AR': 'AR', 'ARG': 'AR',
                  'CL': 'CL', 'CHL': 'CL',
                  'CO': 'CO', 'COL': 'CO',
                  'ZA': 'ZA', 'ZAF': 'ZA',
                  'EG': 'EG', 'EGY': 'EG',
                  'AE': 'AE', 'ARE': 'AE',
                  'IL': 'IL', 'ISR': 'IL',
                  'TR': 'TR', 'TUR': 'TR',
                };
                
                const mappedCountry = countryCodeMap[detectedCountryCode.toUpperCase()] || detectedCountryCode.toUpperCase();
                
                // Check if the detected country is in our supported list
                if (countryOptions.some(c => c.code === mappedCountry)) {
                  // Set the detected location as the current location
                  form.setValue('currentLocation', mappedCountry);
                  
                  // Show a notification that location was detected
                  const countryName = countryOptions.find(c => c.code === mappedCountry)?.name || mappedCountry;
                  toast({
                    title: 'Location detected',
                    description: `Current location set to ${countryName}. You can change this if needed.`,
                    duration: 4000,
                  });
                  
                  // Successfully detected, exit the loop
                  return;
                }
              }
            } catch (serviceError) {
              // Try next service
              continue;
            }
          }
          
          // If all services fail, just use default (already set in form defaults)
          console.log('Could not detect location automatically. Using default.');
        } catch (error) {
          // Silently fail - user can still select manually
          console.log('Location detection error:', error);
        }
      };
      
      detectLocation();
    }
  }, [child?.id, form, toast]);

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

  const createMutation = useMutation({
    mutationFn: async (data: ChildProfileFormData) => {
      const profileData = { ...data, avatarUrl: uploadedAvatar };
      if (child) {
        return await apiRequest('PATCH', `/api/children/${child.id}`, profileData);
      } else {
        return await apiRequest('POST', '/api/children', profileData);
      }
    },
    onSuccess: (response: any) => {
      if (!child) {
        // New child created - show subscription selection
        setNewChildId(response.id || response.childId);
        setShowSubscriptionPrompt(true);
        // Immediately refresh the list and show success
        onSuccess();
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
        onSuccess();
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

  const handleSubscriptionUpgrade = async (childId: string, tierName: 'explorer' | 'global-citizen') => {
    try {
      // Update subscription tier for the child
      await apiRequest('PATCH', `/api/children/${childId}/subscription`, {
        tierName,
        billingPeriod: tierName === 'global-citizen' ? 'monthly' : 'monthly'
      });

      toast({
        title: '✓ Success',
        description: `Profile created successfully! ${tierName === 'global-citizen' ? 'Subscription upgraded!' : 'Starting with free Explorer plan.'}`,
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
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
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
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grade Level</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-grade-level">
                          <SelectValue placeholder="Select grade" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="toddler">Toddler (Ages 2-3)</SelectItem>
                        <SelectItem value="preschool">Preschool (Ages 3-4)</SelectItem>
                        <SelectItem value="pre-k">Pre-K (Ages 4-5)</SelectItem>
                        <SelectItem value="kindergarten">Kindergarten (Age 5-6)</SelectItem>
                        {[...Array(6)].map((_, i) => (
                          <SelectItem key={i + 1} value={`${i + 1}`}>
                            Grade {i + 1} (Age {i + 6}-{i + 7})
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

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="homeCountry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Home Country</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-home-country">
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
                      Your child's home country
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
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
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
            </div>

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