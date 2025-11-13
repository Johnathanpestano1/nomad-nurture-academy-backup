
import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { 
  User, 
  Heart, 
  BookOpen, 
  Shield, 
  Rocket,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Calendar,
  Globe,
  Sparkles,
  Star,
  Play,
  Settings,
  Eye,
  Lock,
  MapPin,
  Plane,
  GraduationCap
} from 'lucide-react';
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

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  { id: 'welcome', title: 'Welcome!', description: 'Let\'s get started', icon: Star },
  { id: 'child-profile', title: 'Child Profile', description: 'Tell us about your learner', icon: Heart },
  { id: 'worldschooling-context', title: 'Worldschooling Journey', description: 'Cultural immersion settings', icon: Globe },
  { id: 'learning-preferences', title: 'Learning Preferences', description: 'Customize the experience', icon: BookOpen },
  { id: 'parent-security', title: 'Parent Dashboard', description: 'Secure parent controls', icon: Shield },
  { id: 'app-tour', title: 'App Tour', description: 'How to use the app', icon: Eye },
  { id: 'first-lesson', title: 'First Lesson!', description: 'Start learning journey', icon: Rocket }
];

export default function PostSubscriptionOnboarding() {
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  
  // Check subscription status
  const { data: subscriptionInfo, isLoading: subscriptionLoading } = useQuery({
    queryKey: ['/api/subscription/info'],
    enabled: !!user
  });

  // Set total children count from subscription info
  useEffect(() => {
    if (subscriptionInfo) {
      const subscription = (subscriptionInfo as any).subscription || (subscriptionInfo as any).plan;
      if (subscription) {
        const childrenCount = subscription.childrenCount || 1;
        setTotalChildren(childrenCount);
        console.log('Setting total children from subscription:', childrenCount);
      }
    }
  }, [subscriptionInfo]);
  
  // Protection: Redirect if not authenticated or no valid subscription
  useEffect(() => {
    // Note: Free subscription creation is now handled in App.tsx AuthenticatedHome component

    if (!authLoading && !subscriptionLoading) {
      if (!user) {
        // Only redirect to demo auth if not already coming from there
        const isFromDemoAuth = window.location.search.includes('from=demo') || 
                              sessionStorage.getItem('demo_auth_attempted') === 'true';
        
        if (!isFromDemoAuth) {
          console.log('🔒 No user found - redirecting to demo authentication');
          sessionStorage.setItem('demo_auth_attempted', 'true');
          // Redirect to demo authentication for development
          window.location.href = '/api/auth/demo-login';
          return;
        } else {
          console.log('⏳ Waiting for authentication to be recognized...');
          // Give the auth state time to update after demo login
          setTimeout(() => {
            window.location.reload();
          }, 1000);
          return;
        }
      } else {
        // Clear the demo auth attempt flag if user is authenticated
        sessionStorage.removeItem('demo_auth_attempted');
      }
      
      // Free subscription creation is now handled in App.tsx AuthenticatedHome component
      
      // More lenient access control - allow access for:
      // 1. Users with existing subscriptions or plans
      // 2. Users with valid onboarding context (Explorer plan flow)
      // 3. Demo users
      const hasSubscription = subscriptionInfo && ((subscriptionInfo as any)?.subscription || (subscriptionInfo as any)?.plan);
      const hasValidOnboardingContext = sessionStorage.getItem('selectedPlan') === 'explorer' || 
                                       sessionStorage.getItem('completedActivity') || 
                                       sessionStorage.getItem('onboarding_email');
      const isDemoUser = (user as any)?.claims?.sub === 'demo-user-123';
      
      if (!hasSubscription && !hasValidOnboardingContext && !isDemoUser) {
        toast({
          title: 'Subscription Required',
          description: 'Please complete your subscription to access onboarding.',
          variant: 'destructive'
        });
        setLocation('/pricing');
        return;
      }
    }
  }, [user, subscriptionInfo, authLoading, subscriptionLoading, setLocation, toast]);
  
  // All component state hooks - must be called before any conditional returns
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentChildIndex, setCurrentChildIndex] = useState(0);
  const [totalChildren, setTotalChildren] = useState(1);
  const [createdChildren, setCreatedChildren] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    // Child Profile
    childName: '',
    childAge: '',
    gradeLevel: '' as GradeLevelType | '',
    childGender: 'prefer_not_to_say',
    learningGoals: '',
    interests: [] as string[],
    learningStyle: [] as string[],
    
    // Worldschooling Context
    homeCountry: '',
    currentLocation: '',
    plannedDestinations: [] as string[],
    culturalInterests: [] as string[],
    
    // Learning Preferences
    primaryLanguage: 'English',
    educationalStandard: 'US' as CurriculumSystemType,
    preferredSchedule: 'flexible',
    weeklyGoal: '5',
    voicePreference: 'alloy',
    focusAreas: [] as string[],
    
    // Parent Security
    dashboardPassword: '',
    confirmPassword: '',
    securityQuestion: '',
    securityAnswer: '',
  });

  // Show loading while checking authentication and subscription
  if (authLoading || subscriptionLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying your subscription...</p>
        </div>
      </div>
    );
  }

  const progress = ((currentStep + 1) / ONBOARDING_STEPS.length) * 100;

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    try {
      // Create current child profile with complete onboarding data
      console.log('Creating child profile for:', formData.childName);
      console.log('Complete form data being sent:', formData);
      
      const childResponseRaw = await apiRequest('POST', '/api/onboarding/complete', {
        // Basic child information (backend expects childName/childAge format)
        childName: formData.childName,
        childAge: parseInt(formData.childAge),
        gradeLevel: formData.gradeLevel ? getCurriculumGradeLabel(formData.gradeLevel, formData.educationalStandard) : `Grade ${Math.floor(parseInt(formData.childAge) - 3)}`,
        learningStyle: formData.learningStyle.join(', ') || 'visual',
        interests: formData.interests,
        
        // Worldschooling context fields
        homeCountry: formData.homeCountry || 'US',
        currentLocation: formData.currentLocation || formData.homeCountry || 'US',
        culturalInterests: formData.culturalInterests,
        
        // Learning preferences from onboarding (matches database schema)
        preferredCurriculum: formData.educationalStandard || 'US', // Map educationalStandard to preferredCurriculum
        languagePreferences: {
          primaryLanguage: formData.primaryLanguage || 'English',
          secondaryLanguages: [] // Could be expanded in future
        },
        electives: formData.focusAreas, // Map focusAreas to electives
        
        // Additional fields stored in learningPreferences JSONB
        learningPreferences: {
          learningGoals: formData.learningGoals,
          preferredSchedule: formData.preferredSchedule,
          weeklyGoal: formData.weeklyGoal,
          learningStyle: formData.learningStyle,
          primaryLanguage: formData.primaryLanguage || 'English'
        },
        
        aiPreferences: {
          companion: {
            name: 'Lyla',
            personality: 'encouraging' as const,
            avatar: 'default'
          },
          voiceSettings: {
            enabled: true,
            style: 'warm' as const,
            speed: 1.0,
            pitch: 1.0,
            preference: formData.voicePreference || 'alloy' // Include voice preference
          },
          learningPreferences: {
            explanationDepth: 'detailed' as const,
            encouragementLevel: 'moderate' as const,
            challengeLevel: 'medium' as const,
            preferredSubjects: formData.focusAreas,
            interests: formData.interests,
            primaryLanguage: formData.primaryLanguage || 'English',
            weeklyGoal: formData.weeklyGoal,
            preferredSchedule: formData.preferredSchedule
          },
          contentFilters: {
            culturalConsiderations: formData.culturalInterests,
            approvedTopics: [...formData.interests, ...formData.culturalInterests]
          }
        }
      });
      
      const childResponse = await childResponseRaw.json();
      console.log('Child creation response:', childResponse);
      console.log('Child ID:', childResponse?.childId);
      
      if (!childResponse || !childResponse.childId) {
        throw new Error('Failed to create child profile - no ID returned');
      }

      // Add to created children list
      const newChild = {
        id: childResponse.childId,
        name: formData.childName,
        age: parseInt(formData.childAge),
        ...childResponse
      };
      setCreatedChildren(prev => [...prev, newChild]);

      // Check if this is the last child
      if (currentChildIndex + 1 < totalChildren) {
        // Not the last child - prepare for next child
        setCurrentChildIndex(prev => prev + 1);
        
        // Reset form data for next child but keep common data
        setFormData(prev => ({
          ...prev,
          childName: '',
          childAge: '',
          childGender: 'prefer_not_to_say',
          learningGoals: '',
          interests: [],
          learningStyle: [],
          focusAreas: [],
          // Keep parent security, worldschooling context, and preferences
        }));
        
        // Go back to child profile step
        setCurrentStep(1); // child-profile step
        
        toast({
          title: `Child ${currentChildIndex + 1} of ${totalChildren} Created! ✅`,
          description: `${formData.childName}'s profile is ready. Let's set up child ${currentChildIndex + 2}.`,
        });
        
        setIsSubmitting(false);
        return;
      }

      // This is the last child - complete the onboarding
      // Set parent dashboard password (only once, after all children)
      if (formData.dashboardPassword) {
        await apiRequest('POST', '/api/parent/setup-security', {
          password: formData.dashboardPassword,
          securityQuestion: formData.securityQuestion,
          securityAnswer: formData.securityAnswer
        });
      }

      // Mark onboarding complete with all children
      const completeResponseRaw = await apiRequest('POST', '/api/onboarding/complete-subscription', {
        childId: childResponse.childId,
        allChildrenIds: [...createdChildren.map(c => c.id), childResponse.childId],
        completedAt: new Date().toISOString()
      });
      await completeResponseRaw.json();

      toast({
        title: "Welcome to Nomad Nurture Academy! 🎉",
        description: `All ${totalChildren} children profiles are ready! Let's start learning.`,
      });

      // Redirect to parent dashboard or first child's dashboard
      setTimeout(() => {
        if (totalChildren > 1) {
          setLocation('/parent-dashboard'); // Show dashboard to select child
        } else {
          setLocation(`/child-learning?childId=${childResponse.childId}&childName=${encodeURIComponent(formData.childName)}&first=true`);
        }
      }, 1500);

    } catch (error) {
      console.error('Onboarding error:', error);
      toast({
        title: "Setup Error",
        description: "There was an issue completing setup. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    const step = ONBOARDING_STEPS[currentStep];
    
    switch (step.id) {
      case 'welcome':
        return (
          <Card className="text-center">
            <CardHeader className="space-y-6">
              <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <Star className="w-10 h-10 text-white" />
              </div>
              
              <div>
                <CardTitle className="text-3xl font-bold text-gray-900 mb-4">
                  Welcome to Your Learning Adventure! 🌍
                </CardTitle>
                <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                  Congratulations on joining {(subscriptionInfo as any)?.plan?.id === 'explorer' ? 'Explorer' : 'Global Citizen'}! 
                  Let's create a personalized learning experience for your child in just a few steps.
                </p>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-8">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center space-y-3">
                  <Heart className="w-12 h-12 text-pink-500 mx-auto" />
                  <h3 className="font-semibold">Child Profile</h3>
                  <p className="text-sm text-gray-600">
                    Tell us about your child's interests and learning style
                  </p>
                </div>
                
                <div className="text-center space-y-3">
                  <Shield className="w-12 h-12 text-blue-500 mx-auto" />
                  <h3 className="font-semibold">Secure Controls</h3>
                  <p className="text-sm text-gray-600">
                    Set up parent dashboard with secure access
                  </p>
                </div>
                
                <div className="text-center space-y-3">
                  <Rocket className="w-12 h-12 text-green-500 mx-auto" />
                  <h3 className="font-semibold">Start Learning</h3>
                  <p className="text-sm text-gray-600">
                    Begin with personalized lessons and activities
                  </p>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <div className="flex items-center gap-3 mb-3">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-800">Quick Setup</span>
                </div>
                <p className="text-blue-700 text-sm">
                  This setup takes about 5-7 minutes. You can always update preferences later!
                </p>
              </div>

              <Button 
                onClick={handleNext}
                size="lg"
                className="w-full sm:w-auto mx-auto flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                data-testid="button-start-onboarding"
              >
                Let's Create Your Child's Profile!
                <ArrowRight className="w-5 h-5" />
              </Button>
            </CardContent>
          </Card>
        );

      case 'child-profile':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-pink-500" />
                Create Your Child's Profile
              </CardTitle>
              <CardDescription>
                Let's personalize the learning experience for your child
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="childName">Child's Name *</Label>
                  <Input
                    id="childName"
                    value={formData.childName}
                    onChange={(e) => setFormData({ ...formData, childName: e.target.value })}
                    placeholder="Enter your child's name"
                    data-testid="input-child-name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="childAge">Age *</Label>
                  <Select 
                    value={formData.childAge} 
                    onValueChange={(value) => {
                      const suggestedGrade = getGradeLevelFromAge(parseInt(value));
                      setFormData({ 
                        ...formData, 
                        childAge: value,
                        gradeLevel: suggestedGrade // Auto-suggest grade level based on age
                      });
                    }}
                  >
                    <SelectTrigger data-testid="select-child-age">
                      <SelectValue placeholder="Select age" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 11 }, (_, i) => i + 2).map(age => (
                        <SelectItem key={age} value={age.toString()}>
                          {age} years old
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Grade Level Selection */}
              {formData.childAge && (
                <div className="space-y-2">
                  <Label htmlFor="gradeLevel" className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-blue-500" />
                    Grade Level *
                  </Label>
                  <Select 
                    value={formData.gradeLevel} 
                    onValueChange={(value: GradeLevelType) => setFormData({ ...formData, gradeLevel: value })}
                  >
                    <SelectTrigger data-testid="select-grade-level">
                      <SelectValue placeholder="Select grade level" />
                    </SelectTrigger>
                    <SelectContent>
                      {getGradeLevelsForAgeBand(getAgeBandFromAge(parseInt(formData.childAge))).map((gradeId) => {
                        const grade = GRADE_LEVELS[gradeId];
                        const curriculumLabel = getCurriculumGradeLabel(gradeId, formData.educationalStandard);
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
                  <p className="text-xs text-gray-500">
                    💡 Grade level helps us provide content that matches your curriculum standards. 
                    {formData.gradeLevel && ` Selected: ${getCurriculumGradeLabel(formData.gradeLevel, formData.educationalStandard)}`}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label>What are your child's interests? (Select all that apply)</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {['Animals & Nature', 'Art & Creativity', 'Music & Dance', 'Science & Discovery', 'Sports & Movement', 'Reading & Stories', 'Building & Engineering', 'Cooking & Food', 'Languages', 'History & Culture', 'Math & Numbers', 'Technology'].map((interest) => (
                    <Button
                      key={interest}
                      variant={formData.interests.includes(interest) ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => {
                        const newInterests = formData.interests.includes(interest)
                          ? formData.interests.filter(i => i !== interest)
                          : [...formData.interests, interest];
                        setFormData({ ...formData, interests: newInterests });
                      }}
                      className="h-auto p-2 text-xs"
                      data-testid={`button-interest-${interest.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    >
                      {interest}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>How does your child learn best? (Select learning styles)</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {['Visual Learner', 'Auditory Learner', 'Hands-on Learning', 'Reading & Writing', 'Social Learning', 'Independent Learning', 'Creative Expression', 'Logical Thinking'].map((style) => (
                    <Button
                      key={style}
                      variant={formData.learningStyle.includes(style) ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => {
                        const newStyles = formData.learningStyle.includes(style)
                          ? formData.learningStyle.filter(s => s !== style)
                          : [...formData.learningStyle, style];
                        setFormData({ ...formData, learningStyle: newStyles });
                      }}
                      className="h-auto p-2 text-xs"
                      data-testid={`button-learning-style-${style.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    >
                      {style}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="learningGoals">Learning Goals (Optional)</Label>
                <Textarea
                  id="learningGoals"
                  value={formData.learningGoals}
                  onChange={(e) => setFormData({ ...formData, learningGoals: e.target.value })}
                  placeholder="e.g., Improve reading skills, learn about different cultures, develop math confidence..."
                  rows={3}
                  data-testid="textarea-learning-goals"
                />
              </div>
            </CardContent>
          </Card>
        );

      case 'worldschooling-context':
        return (
          <Card>
            <CardHeader className="space-y-4">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center">
                <Globe className="w-8 h-8 text-white" />
              </div>
              
              <div className="text-center">
                <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
                  Worldschooling Journey 🌍
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Help us create culturally immersive learning experiences tailored to your travels
                </CardDescription>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Home Country */}
              <div className="space-y-2">
                <Label htmlFor="home-country">Home Country</Label>
                <Select 
                  value={formData.homeCountry} 
                  onValueChange={(value) => setFormData({...formData, homeCountry: value})}
                >
                  <SelectTrigger data-testid="select-home-country">
                    <SelectValue placeholder="Select home country" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="US">🇺🇸 United States</SelectItem>
                    <SelectItem value="CA">🇨🇦 Canada</SelectItem>
                    <SelectItem value="AU">🇦🇺 Australia</SelectItem>
                    <SelectItem value="UK">🇬🇧 United Kingdom</SelectItem>
                    <SelectItem value="DE">🇩🇪 Germany</SelectItem>
                    <SelectItem value="FR">🇫🇷 France</SelectItem>
                    <SelectItem value="ES">🇪🇸 Spain</SelectItem>
                    <SelectItem value="IT">🇮🇹 Italy</SelectItem>
                    <SelectItem value="NZ">🇳🇿 New Zealand</SelectItem>
                    <SelectItem value="JP">🇯🇵 Japan</SelectItem>
                    <SelectItem value="NL">🇳🇱 Netherlands</SelectItem>
                    <SelectItem value="PT">🇵🇹 Portugal</SelectItem>
                    <SelectItem value="MX">🇲🇽 Mexico</SelectItem>
                    <SelectItem value="TH">🇹🇭 Thailand</SelectItem>
                    <SelectItem value="BR">🇧🇷 Brazil</SelectItem>
                    <SelectItem value="other">🌍 Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Current Location - Country */}
              <div className="space-y-2">
                <Label htmlFor="current-location-country">
                  <MapPin className="inline w-4 h-4 mr-1" />
                  Current Location
                </Label>
                <Select 
                  value={formData.currentLocation} 
                  onValueChange={(value) => setFormData({...formData, currentLocation: value})}
                >
                  <SelectTrigger data-testid="select-current-location">
                    <SelectValue placeholder="Select current country" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="US">🇺🇸 United States</SelectItem>
                    <SelectItem value="CA">🇨🇦 Canada</SelectItem>
                    <SelectItem value="AU">🇦🇺 Australia</SelectItem>
                    <SelectItem value="UK">🇬🇧 United Kingdom</SelectItem>
                    <SelectItem value="DE">🇩🇪 Germany</SelectItem>
                    <SelectItem value="FR">🇫🇷 France</SelectItem>
                    <SelectItem value="ES">🇪🇸 Spain</SelectItem>
                    <SelectItem value="IT">🇮🇹 Italy</SelectItem>
                    <SelectItem value="NZ">🇳🇿 New Zealand</SelectItem>
                    <SelectItem value="JP">🇯🇵 Japan</SelectItem>
                    <SelectItem value="NL">🇳🇱 Netherlands</SelectItem>
                    <SelectItem value="PT">🇵🇹 Portugal</SelectItem>
                    <SelectItem value="MX">🇲🇽 Mexico</SelectItem>
                    <SelectItem value="TH">🇹🇭 Thailand</SelectItem>
                    <SelectItem value="BR">🇧🇷 Brazil</SelectItem>
                    <SelectItem value="other">🌍 Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Planned Destinations */}
              <div className="space-y-2">
                <Label htmlFor="planned-destinations">
                  <Plane className="inline w-4 h-4 mr-1" />
                  Planned Destinations <span className="text-gray-500">(Optional)</span>
                </Label>
                <Input
                  id="planned-destinations"
                  value={formData.plannedDestinations.join(', ')}
                  onChange={(e) => setFormData({
                    ...formData, 
                    plannedDestinations: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                  })}
                  placeholder="e.g., Italy, Japan, Peru"
                  data-testid="input-planned-destinations"
                />
                <p className="text-xs text-gray-500">
                  We'll prepare culturally relevant learning activities for these destinations
                </p>
              </div>

              {/* Cultural Learning Interests */}
              <div className="space-y-3">
                <Label>Cultural Learning Interests</Label>
                <div className="grid grid-cols-2 gap-2">
                  {['Local History', 'Traditional Foods', 'Arts & Crafts', 'Music & Dance', 
                    'Languages', 'Festivals', 'Architecture', 'Nature & Geography'].map((interest) => (
                    <Button
                      key={interest}
                      variant={formData.culturalInterests.includes(interest) ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => {
                        const updated = formData.culturalInterests.includes(interest)
                          ? formData.culturalInterests.filter(i => i !== interest)
                          : [...formData.culturalInterests, interest];
                        setFormData({...formData, culturalInterests: updated});
                      }}
                      className="h-auto p-2 text-xs"
                      data-testid={`button-cultural-${interest.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    >
                      {interest}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-gray-500">
                  Select areas that interest your family for culturally immersive learning experiences
                </p>
              </div>
            </CardContent>
          </Card>
        );

      case 'learning-preferences':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-green-500" />
                Learning Preferences
              </CardTitle>
              <CardDescription>
                Customize how your child learns best
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Educational Standard</Label>
                  <Select 
                    value={formData.educationalStandard} 
                    onValueChange={(value) => setFormData({ ...formData, educationalStandard: value })}
                  >
                    <SelectTrigger data-testid="select-educational-standard">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="US">🇺🇸 US Common Core</SelectItem>
                      <SelectItem value="UK">🇬🇧 UK National Curriculum</SelectItem>
                      <SelectItem value="AU">🇦🇺 Australian Curriculum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Weekly Learning Goal</Label>
                  <Select 
                    value={formData.weeklyGoal} 
                    onValueChange={(value) => setFormData({ ...formData, weeklyGoal: value })}
                  >
                    <SelectTrigger data-testid="select-weekly-goal">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 days per week (Relaxed pace)</SelectItem>
                      <SelectItem value="5">5 days per week (Recommended)</SelectItem>
                      <SelectItem value="7">Every day (Intensive)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Learning Focus Areas (Select priorities)</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {['Reading & Language', 'Mathematics', 'Science Discovery', 'Creative Arts', 'Cultural Studies', 'Physical Education', 'Problem Solving', 'Critical Thinking'].map((area) => (
                    <Button
                      key={area}
                      variant={formData.focusAreas.includes(area) ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => {
                        const newAreas = formData.focusAreas.includes(area)
                          ? formData.focusAreas.filter(a => a !== area)
                          : [...formData.focusAreas, area];
                        setFormData({ ...formData, focusAreas: newAreas });
                      }}
                      className="h-auto p-2 text-xs"
                      data-testid={`button-focus-${area.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    >
                      {area}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>AI Voice Preference</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'alloy', name: 'Alex (Friendly & Clear)', description: 'Great for instructions' },
                    { id: 'nova', name: 'Nova (Energetic & Fun)', description: 'Perfect for younger kids' },
                    { id: 'shimmer', name: 'Shimmer (Warm & Gentle)', description: 'Calming and supportive' },
                    { id: 'echo', name: 'Echo (Calm & Patient)', description: 'Ideal for focus time' }
                  ].map((voice) => (
                    <Button
                      key={voice.id}
                      variant={formData.voicePreference === voice.id ? 'default' : 'outline'}
                      className="h-auto p-3 flex flex-col items-start text-left"
                      onClick={() => setFormData({ ...formData, voicePreference: voice.id })}
                      data-testid={`button-voice-${voice.id}`}
                    >
                      <span className="font-medium">{voice.name}</span>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{voice.description}</span>
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Preferred Learning Schedule</Label>
                <Select 
                  value={formData.preferredSchedule} 
                  onValueChange={(value) => setFormData({ ...formData, preferredSchedule: value })}
                >
                  <SelectTrigger data-testid="select-preferred-schedule">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="morning">Morning (8am - 12pm)</SelectItem>
                    <SelectItem value="afternoon">Afternoon (12pm - 5pm)</SelectItem>
                    <SelectItem value="evening">Evening (5pm - 8pm)</SelectItem>
                    <SelectItem value="flexible">Flexible (Anytime)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        );

      case 'parent-security':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-500" />
                Secure Your Parent Dashboard
              </CardTitle>
              <CardDescription>
                Set up a password to protect your parent dashboard and settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-sm text-blue-700 font-medium mb-1">Why is this important?</p>
                    <p className="text-sm text-blue-700">
                      This password protects parent-only features like usage analytics, spending controls, 
                      and settings from being accessed by your child. It's separate from your account login.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dashboardPassword">Dashboard Password *</Label>
                  <Input
                    id="dashboardPassword"
                    type="password"
                    value={formData.dashboardPassword}
                    onChange={(e) => setFormData({ ...formData, dashboardPassword: e.target.value })}
                    placeholder="Enter a secure password"
                    data-testid="input-dashboard-password"
                  />
                  <p className="text-xs text-gray-500">Minimum 6 characters</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password *</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="Re-enter password"
                    data-testid="input-confirm-password"
                  />
                  {formData.confirmPassword && formData.dashboardPassword !== formData.confirmPassword && (
                    <p className="text-xs text-red-500">Passwords don't match</p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="securityQuestion">Security Question *</Label>
                  <Select 
                    value={formData.securityQuestion} 
                    onValueChange={(value) => setFormData({ ...formData, securityQuestion: value })}
                  >
                    <SelectTrigger data-testid="select-security-question">
                      <SelectValue placeholder="Choose a security question" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pet">What was your first pet's name?</SelectItem>
                      <SelectItem value="school">What elementary school did you attend?</SelectItem>
                      <SelectItem value="city">In what city were you born?</SelectItem>
                      <SelectItem value="friend">What is your oldest friend's name?</SelectItem>
                      <SelectItem value="book">What is your favorite book?</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="securityAnswer">Security Answer *</Label>
                  <Input
                    id="securityAnswer"
                    value={formData.securityAnswer}
                    onChange={(e) => setFormData({ ...formData, securityAnswer: e.target.value })}
                    placeholder="Your answer"
                    data-testid="input-security-answer"
                  />
                </div>
              </div>

              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="text-sm text-green-700 font-medium mb-1">Parent Dashboard Features</p>
                    <ul className="text-sm text-green-700 space-y-1">
                      <li>• Monitor learning progress and time spent</li>
                      <li>• Set daily/weekly usage limits</li>
                      <li>• View AI interaction summaries</li>
                      <li>• Manage subscription and billing</li>
                      <li>• Control content and age-appropriateness</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'app-tour':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-purple-500" />
                How to Use the App
              </CardTitle>
              <CardDescription>
                Quick tour of key features for you and {formData.childName}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg text-gray-900">For Your Child</h3>
                  
                  <div className="space-y-4">
                    <div className="flex gap-3 p-3 bg-pink-50 rounded-lg">
                      <Heart className="w-6 h-6 text-pink-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-pink-800">Child Dashboard</p>
                        <p className="text-sm text-pink-700">Personalized activities, progress tracking, and achievements</p>
                      </div>
                    </div>

                    <div className="flex gap-3 p-3 bg-blue-50 rounded-lg">
                      <Sparkles className="w-6 h-6 text-blue-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-blue-800">AI Learning Companion</p>
                        <p className="text-sm text-blue-700">Voice and text chat for help, questions, and learning support</p>
                      </div>
                    </div>

                    <div className="flex gap-3 p-3 bg-green-50 rounded-lg">
                      <BookOpen className="w-6 h-6 text-green-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-green-800">Interactive Lessons</p>
                        <p className="text-sm text-green-700">Age-appropriate activities with immediate feedback</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-lg text-gray-900">For You (Parent)</h3>
                  
                  <div className="space-y-4">
                    <div className="flex gap-3 p-3 bg-indigo-50 rounded-lg">
                      <Settings className="w-6 h-6 text-indigo-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-indigo-800">Parent Dashboard</p>
                        <p className="text-sm text-indigo-700">Monitor progress, set limits, and manage preferences</p>
                      </div>
                    </div>

                    <div className="flex gap-3 p-3 bg-orange-50 rounded-lg">
                      <Calendar className="w-6 h-6 text-orange-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-orange-800">Usage Analytics</p>
                        <p className="text-sm text-orange-700">Detailed reports on learning time and progress</p>
                      </div>
                    </div>

                    <div className="flex gap-3 p-3 bg-purple-50 rounded-lg">
                      <Shield className="w-6 h-6 text-purple-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-purple-800">Safety Controls</p>
                        <p className="text-sm text-purple-700">Content filtering and interaction monitoring</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6 border border-yellow-200">
                <div className="text-center space-y-3">
                  <Rocket className="w-12 h-12 text-yellow-600 mx-auto" />
                  <div>
                    <h4 className="font-semibold text-yellow-800">Quick Start Tips</h4>
                    <div className="text-sm text-yellow-700 space-y-2 mt-3">
                      <p>• Start with 15-20 minute sessions to build habits</p>
                      <p>• Let {formData.childName} explore the AI companion - it's safe and monitored</p>
                      <p>• Check the parent dashboard weekly to track progress</p>
                      <p>• Adjust difficulty and focus areas based on {formData.childName}'s interests</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'first-lesson':
        return (
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center mb-4">
                <Rocket className="w-10 h-10 text-white" />
              </div>
              <CardTitle className="text-2xl">All Set! 🎉</CardTitle>
              <CardDescription className="text-lg">
                {formData.childName}'s personalized learning journey is ready to begin!
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                <h3 className="font-semibold text-green-800 mb-4">What happens next:</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-green-800">{formData.childName} will start with a welcome activity</p>
                      <p className="text-sm text-green-700">A fun introduction to their AI learning companion</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-green-800">Personalized lessons begin immediately</p>
                      <p className="text-sm text-green-700">Based on age, interests, and learning preferences</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-green-800">Parent dashboard is ready</p>
                      <p className="text-sm text-green-700">Monitor progress and adjust settings anytime</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <Calendar className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                  <p className="text-sm font-medium">Weekly Goal</p>
                  <p className="text-lg font-bold text-blue-700">{formData.weeklyGoal} days</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <Heart className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                  <p className="text-sm font-medium">Interests</p>
                  <p className="text-lg font-bold text-purple-700">{formData.interests.length}</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <BookOpen className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <p className="text-sm font-medium">Focus Areas</p>
                  <p className="text-lg font-bold text-green-700">{formData.focusAreas.length}</p>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg">
                  <Globe className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                  <p className="text-sm font-medium">Standard</p>
                  <p className="text-lg font-bold text-orange-700">{formData.educationalStandard}</p>
                </div>
              </div>

              <Button 
                className="w-full" 
                size="lg"
                onClick={handleComplete}
                disabled={isSubmitting}
                data-testid="button-start-learning"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Setting up {formData.childName}'s profile...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 w-5 h-5" />
                    Start {formData.childName}'s First Lesson!
                  </>
                )}
              </Button>

              <p className="text-center text-sm text-gray-500">
                You can access the parent dashboard anytime by entering your dashboard password
              </p>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  // Validation for current step
  const canProceed = () => {
    switch (ONBOARDING_STEPS[currentStep].id) {
      case 'welcome':
        return true;
      case 'child-profile':
        return formData.childName && formData.childAge && formData.interests.length > 0;
      case 'worldschooling-context':
        return formData.homeCountry && formData.currentLocation;
      case 'learning-preferences':
        return formData.focusAreas.length > 0;
      case 'parent-security':
        return formData.dashboardPassword === formData.confirmPassword && 
               formData.dashboardPassword.length >= 6 &&
               formData.securityQuestion && 
               formData.securityAnswer;
      case 'app-tour':
        return true;
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Progress Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">Welcome to {(subscriptionInfo as any)?.plan?.id === 'explorer' ? 'Explorer' : 'Global Citizen'}!</h1>
            <div className="flex items-center gap-3">
              <Badge className="bg-blue-100 text-blue-700">
                Step {currentStep + 1} of {ONBOARDING_STEPS.length}
              </Badge>
              {totalChildren > 1 && (
                <Badge className="bg-purple-100 text-purple-700">
                  Child {currentChildIndex + 1} of {totalChildren}
                </Badge>
              )}
            </div>
          </div>
          
          <Progress value={progress} className="h-3 mb-2" />
          
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>
              {totalChildren > 1 && `Child ${currentChildIndex + 1}: `}
              {ONBOARDING_STEPS[currentStep].title}: {ONBOARDING_STEPS[currentStep].description}
            </span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          
          {totalChildren > 1 && createdChildren.length > 0 && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-800">
                  Completed Profiles ({createdChildren.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {createdChildren.map((child, index) => (
                  <Badge key={child.id} variant="outline" className="text-xs bg-green-100 text-green-700 border-green-300">
                    {child.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Step Content */}
        <div className="mb-6">
          {renderStepContent()}
        </div>

        {/* Navigation */}
        {currentStep < ONBOARDING_STEPS.length - 1 && (
          <div className="flex justify-between">
            <Button 
              variant="outline" 
              onClick={handleBack}
              disabled={currentStep === 0}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            
            <Button 
              onClick={handleNext}
              disabled={!canProceed()}
              data-testid="button-continue"
            >
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
