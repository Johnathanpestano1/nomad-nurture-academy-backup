import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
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
  Sparkles
} from 'lucide-react';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  { id: 'child-profile', title: 'Child Profile', description: 'Tell us about your learner', icon: Heart },
  { id: 'parent-security', title: 'Parent Security', description: 'Set up your dashboard password', icon: Shield },
  { id: 'learning-preferences', title: 'Learning Preferences', description: 'Customize the experience', icon: BookOpen },
  { id: 'ready', title: 'Ready to Learn!', description: 'Start your first lesson', icon: Rocket }
];

export default function PostSubscriptionOnboarding() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Check subscription status
  const { data: subscriptionInfo } = useQuery({
    queryKey: ['/api/subscription/info'],
    enabled: !!user
  });
  
  const [formData, setFormData] = useState({
    // Child Profile
    childName: '',
    childAge: '',
    childGender: 'prefer_not_to_say',
    learningGoals: '',
    interests: [] as string[],
    
    // Parent Security
    dashboardPassword: '',
    confirmPassword: '',
    securityQuestion: '',
    securityAnswer: '',
    
    // Learning Preferences
    primaryLanguage: 'English',
    educationalStandard: 'US',
    preferredSchedule: 'flexible',
    weeklyGoal: '5',
    voicePreference: 'alloy'
  });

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
      // Create child profile
      const childResponse = await apiRequest('POST', '/api/children', {
        name: formData.childName,
        age: parseInt(formData.childAge),
        gender: formData.childGender,
        learningGoals: formData.learningGoals,
        interests: formData.interests,
        primaryLanguage: formData.primaryLanguage,
        educationalStandard: formData.educationalStandard,
        preferredSchedule: formData.preferredSchedule,
        weeklyGoal: parseInt(formData.weeklyGoal),
        voicePreference: formData.voicePreference
      }) as any;

      // Set parent dashboard password
      if (formData.dashboardPassword) {
        await apiRequest('POST', '/api/parent/setup-security', {
          password: formData.dashboardPassword,
          securityQuestion: formData.securityQuestion,
          securityAnswer: formData.securityAnswer
        });
      }

      // Mark onboarding complete
      await apiRequest('POST', '/api/onboarding/complete-subscription', {
        childId: childResponse.id,
        completedAt: new Date().toISOString()
      });

      toast({
        title: "Welcome to Nomad Nurture Academy! 🎉",
        description: "Your child's learning journey begins now!",
      });

      // Redirect to child's first lesson
      setTimeout(() => {
        setLocation(`/lesson/${childResponse.id}/first`);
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
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="childName">Child's Name</Label>
                  <Input
                    id="childName"
                    value={formData.childName}
                    onChange={(e) => setFormData({ ...formData, childName: e.target.value })}
                    placeholder="Enter name"
                    data-testid="input-child-name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="childAge">Age</Label>
                  <Select 
                    value={formData.childAge} 
                    onValueChange={(value) => setFormData({ ...formData, childAge: value })}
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

              <div className="space-y-2">
                <Label>What are your child's interests? (Select all that apply)</Label>
                <div className="grid grid-cols-3 gap-2">
                  {['Animals', 'Art', 'Music', 'Science', 'Sports', 'Reading', 'Building', 'Nature', 'Technology'].map((interest) => (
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
                      data-testid={`button-interest-${interest.toLowerCase()}`}
                    >
                      {interest}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="learningGoals">Learning Goals (Optional)</Label>
                <Input
                  id="learningGoals"
                  value={formData.learningGoals}
                  onChange={(e) => setFormData({ ...formData, learningGoals: e.target.value })}
                  placeholder="e.g., Improve reading skills, explore new cultures"
                  data-testid="input-learning-goals"
                />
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
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700">
                  This password is separate from your account login and provides an extra layer of security for parent-only features.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dashboardPassword">Dashboard Password</Label>
                <Input
                  id="dashboardPassword"
                  type="password"
                  value={formData.dashboardPassword}
                  onChange={(e) => setFormData({ ...formData, dashboardPassword: e.target.value })}
                  placeholder="Enter a secure password"
                  data-testid="input-dashboard-password"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Re-enter password"
                  data-testid="input-confirm-password"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="securityQuestion">Security Question</Label>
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
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="securityAnswer">Security Answer</Label>
                <Input
                  id="securityAnswer"
                  value={formData.securityAnswer}
                  onChange={(e) => setFormData({ ...formData, securityAnswer: e.target.value })}
                  placeholder="Your answer"
                  data-testid="input-security-answer"
                />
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
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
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
                      <SelectItem value="UK">🇬🇧 UK National</SelectItem>
                      <SelectItem value="AU">🇦🇺 Australian</SelectItem>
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
                      <SelectItem value="3">3 days per week</SelectItem>
                      <SelectItem value="5">5 days per week</SelectItem>
                      <SelectItem value="7">Every day</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>AI Voice Preference</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'alloy', name: 'Alex (Friendly)' },
                    { id: 'nova', name: 'Nova (Energetic)' },
                    { id: 'shimmer', name: 'Shimmer (Warm)' },
                    { id: 'echo', name: 'Echo (Calm)' }
                  ].map((voice) => (
                    <Button
                      key={voice.id}
                      variant={formData.voicePreference === voice.id ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFormData({ ...formData, voicePreference: voice.id })}
                      data-testid={`button-voice-${voice.id}`}
                    >
                      {voice.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Preferred Schedule</Label>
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
                    <SelectItem value="flexible">Flexible</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        );

      case 'ready':
        return (
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center mb-4">
                <Rocket className="w-10 h-10 text-white" />
              </div>
              <CardTitle className="text-2xl">All Set! 🎉</CardTitle>
              <CardDescription className="text-lg">
                {formData.childName}'s personalized learning journey is ready
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-green-50 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-2">What happens next:</h3>
                <ul className="space-y-2 text-sm text-green-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5" />
                    <span>{formData.childName} will start with a fun welcome activity</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5" />
                    <span>AI tutor will adapt to their learning style</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5" />
                    <span>You can track progress in your parent dashboard</span>
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <Calendar className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                  <p className="text-sm font-medium">Weekly Goal</p>
                  <p className="text-lg font-bold text-blue-700">{formData.weeklyGoal} days</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <Sparkles className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                  <p className="text-sm font-medium">Interests</p>
                  <p className="text-lg font-bold text-purple-700">{formData.interests.length} selected</p>
                </div>
              </div>

              <Button 
                className="w-full" 
                size="lg"
                onClick={handleComplete}
                disabled={isSubmitting}
                data-testid="button-start-learning"
              >
                {isSubmitting ? 'Setting up...' : `Start ${formData.childName}'s First Lesson`}
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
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
      case 'child-profile':
        return formData.childName && formData.childAge && formData.interests.length > 0;
      case 'parent-security':
        return formData.dashboardPassword === formData.confirmPassword && 
               formData.dashboardPassword.length >= 6 &&
               formData.securityQuestion && 
               formData.securityAnswer;
      case 'learning-preferences':
        return true; // All fields have defaults
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-3xl mx-auto">
        {/* Progress Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">Welcome to {(subscriptionInfo as any)?.plan === 'explorer' ? 'Explorer' : 'Global Citizen'}!</h1>
            <Badge className="bg-blue-100 text-blue-700">
              Step {currentStep + 1} of {ONBOARDING_STEPS.length}
            </Badge>
          </div>
          
          <Progress value={progress} className="h-3 mb-2" />
          
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>{ONBOARDING_STEPS[currentStep].title}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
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