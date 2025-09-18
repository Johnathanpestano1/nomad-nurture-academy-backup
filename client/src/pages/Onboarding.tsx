import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { 
  User, 
  Globe, 
  BookOpen, 
  Star, 
  MapPin, 
  Calendar,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Heart,
  Zap,
  Target,
  Clock,
  Lightbulb,
  Award,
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

interface OnboardingData {
  // Step 1: Parent info
  parentName: string;
  familyType: 'single_parent' | 'two_parent' | 'extended_family' | 'other';
  location: string;
  travelStyle: 'full_time' | 'part_time' | 'seasonal' | 'planning' | 'homeschooling';
  
  // Step 2: Child profile
  childName: string;
  childAge: number;
  childGender: 'boy' | 'girl' | 'other' | 'prefer_not_to_say';
  currentEducation: string;
  learningStyle: string[];
  interests: string[];
  
  // Step 3: Educational preferences
  primaryLanguage: string;
  additionalLanguages: string[];
  educationalStandards: CurriculumSystemType;
  gradeLevel: GradeLevelType | '';
  focusAreas: string[];
  learningGoals: string;
  
  // Step 4: Travel context
  currentLocation: string;
  plannedDestinations: string[];
  culturalInterests: string[];
  timeZone: string;
}

const ONBOARDING_STEPS = [
  { id: 'welcome', title: 'Welcome', description: 'Getting started with Nomad Nurture Academy' },
  { id: 'family', title: 'Family Profile', description: 'Tell us about your family' },
  { id: 'child', title: 'Child Profile', description: "Your child's learning profile" },
  { id: 'education', title: 'Educational Preferences', description: 'Learning standards and goals' },
  { id: 'travel', title: 'Travel Context', description: 'Your worldschooling journey' },
  { id: 'assessment', title: 'Initial Assessment', description: 'Personalized learning path' },
  { id: 'complete', title: 'Ready to Learn!', description: 'Welcome to your learning adventure' }
];

export default function Onboarding() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [autoLoginAttempted, setAutoLoginAttempted] = useState(false);

  // Auto-authentication for development to fix the circular dependency
  useEffect(() => {
    if (!user && !isLoading && !autoLoginAttempted) {
      setAutoLoginAttempted(true);
      console.log('🎭 Auto-authenticating user for development...');
      
      // Call the demo login endpoint
      fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      })
      .then(response => response.json())
      .then(result => {
        if (result.success) {
          console.log('✅ Auto-authentication successful');
          // Invalidate auth query to refetch user data
          queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
        } else {
          console.warn('⚠️ Auto-authentication failed:', result);
        }
      })
      .catch(error => {
        console.error('❌ Auto-authentication error:', error);
      });
    }
  }, [user, isLoading, autoLoginAttempted]);

  const [data, setData] = useState<OnboardingData>({
    parentName: (user as any)?.firstName || '',
    familyType: 'two_parent',
    location: '',
    travelStyle: 'planning',
    childName: '',
    childAge: 6,
    childGender: 'prefer_not_to_say',
    currentEducation: '',
    learningStyle: [],
    interests: [],
    primaryLanguage: 'English',
    additionalLanguages: [],
    educationalStandards: 'AU',
    gradeLevel: getGradeLevelFromAge(6), // Auto-populate based on default age
    focusAreas: [],
    learningGoals: '',
    currentLocation: '',
    plannedDestinations: [],
    culturalInterests: [],
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
  });

  const saveOnboardingMutation = useMutation({
    mutationFn: async (onboardingData: OnboardingData) => {
      await apiRequest('POST', '/api/onboarding/complete', onboardingData);
    },
    onSuccess: () => {
      toast({
        title: "Welcome aboard! 🎉",
        description: "Your learning journey is ready to begin!",
        duration: 4000,
      });
      // Navigate to personalized home page with first-time flag
      window.location.href = '/child-learning?first=true';
    },
    onError: (error) => {
      console.error('Onboarding error:', error);
      toast({
        title: "Something went wrong",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
    },
  });

  const updateData = (updates: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const nextStep = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeOnboarding = () => {
    saveOnboardingMutation.mutate(data);
  };

  const progress = ((currentStep + 1) / ONBOARDING_STEPS.length) * 100;

  const renderStepContent = () => {
    switch (ONBOARDING_STEPS[currentStep].id) {
      case 'welcome':
        return <WelcomeStep onNext={nextStep} />;
      
      case 'family':
        return (
          <FamilyProfileStep
            data={data}
            updateData={updateData}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      
      case 'child':
        return (
          <ChildProfileStep
            data={data}
            updateData={updateData}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      
      case 'education':
        return (
          <EducationStep
            data={data}
            updateData={updateData}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      
      case 'travel':
        return (
          <TravelStep
            data={data}
            updateData={updateData}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      
      case 'assessment':
        return (
          <AssessmentStep
            data={data}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      
      case 'complete':
        return (
          <CompleteStep
            data={data}
            onComplete={completeOnboarding}
            isLoading={saveOnboardingMutation.isPending}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6" data-testid="onboarding-flow">
      <div className="max-w-4xl mx-auto">
        {/* Progress Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome to Nomad Nurture Academy
            </h1>
            <Badge className="bg-blue-100 text-blue-700">
              Step {currentStep + 1} of {ONBOARDING_STEPS.length}
            </Badge>
          </div>
          
          <Progress value={progress} className="h-3 mb-2" data-testid="progress-onboarding" />
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              {ONBOARDING_STEPS[currentStep].title}: {ONBOARDING_STEPS[currentStep].description}
            </span>
            <span className="text-gray-500">
              {Math.round(progress)}% complete
            </span>
          </div>
        </div>

        {/* Step Content */}
        <div className="mb-8">
          {renderStepContent()}
        </div>
      </div>
    </div>
  );
}

// Welcome Step Component
const WelcomeStep: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  return (
    <Card className="text-center">
      <CardHeader className="space-y-6">
        <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
          <Globe className="w-10 h-10 text-white" />
        </div>
        
        <div>
          <CardTitle className="text-3xl font-bold text-gray-900 mb-4">
            Welcome to Your Worldschooling Journey! 🌍
          </CardTitle>
          <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
            We're excited to help your family create amazing learning experiences while exploring the world. 
            Let's set up your personalized learning adventure in just a few quick steps.
          </p>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-8">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center space-y-3">
            <Star className="w-12 h-12 text-yellow-500 mx-auto" />
            <h3 className="font-semibold">Personalized Learning</h3>
            <p className="text-sm text-gray-600">
              Activities tailored to your child's interests and learning style
            </p>
          </div>
          
          <div className="text-center space-y-3">
            <BookOpen className="w-12 h-12 text-green-500 mx-auto" />
            <h3 className="font-semibold">Global Standards</h3>
            <p className="text-sm text-gray-600">
              Aligned with Australian, UK, or US educational curricula
            </p>
          </div>
          
          <div className="text-center space-y-3">
            <MapPin className="w-12 h-12 text-blue-500 mx-auto" />
            <h3 className="font-semibold">Travel-Friendly</h3>
            <p className="text-sm text-gray-600">
              Learn anywhere with offline access and local cultural experiences
            </p>
          </div>
        </div>

        <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
          <div className="flex items-center gap-3 mb-3">
            <Clock className="w-5 h-5 text-blue-600" />
            <span className="font-medium text-blue-800">Quick Setup</span>
          </div>
          <p className="text-blue-700 text-sm">
            This setup takes about 5-10 minutes. You can always update your preferences later!
          </p>
        </div>

        <Button 
          onClick={onNext}
          size="lg"
          className="w-full sm:w-auto mx-auto flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
          data-testid="button-start-onboarding"
        >
          Let's Get Started!
          <ArrowRight className="w-5 h-5" />
        </Button>
      </CardContent>
    </Card>
  );
};

// Family Profile Step Component
const FamilyProfileStep: React.FC<{
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
  onNext: () => void;
  onBack: () => void;
}> = ({ data, updateData, onNext, onBack }) => {
  const canProceed = data.parentName.trim().length > 0 && data.familyType && data.travelStyle;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <User className="w-6 h-6 text-blue-600" />
          Tell Us About Your Family
        </CardTitle>
        <p className="text-gray-600">
          Help us understand your family structure and travel plans
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="parent-name">Parent/Guardian Name</Label>
            <Input
              id="parent-name"
              value={data.parentName}
              onChange={(e) => updateData({ parentName: e.target.value })}
              placeholder="Your name"
              data-testid="input-parent-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="family-type">Family Structure</Label>
            <Select value={data.familyType} onValueChange={(value: any) => updateData({ familyType: value })}>
              <SelectTrigger data-testid="select-family-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single_parent">Single Parent</SelectItem>
                <SelectItem value="two_parent">Two Parents</SelectItem>
                <SelectItem value="extended_family">Extended Family</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Travel Style</Label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { value: 'full_time', label: 'Full-time Nomads', emoji: '🌍' },
              { value: 'part_time', label: 'Part-time Travel', emoji: '✈️' },
              { value: 'seasonal', label: 'Seasonal Travel', emoji: '🏖️' },
              { value: 'planning', label: 'Planning to Start', emoji: '📅' },
              { value: 'homeschooling', label: 'Homeschooling', emoji: '📚' }
            ].map((option) => (
              <Button
                key={option.value}
                variant={data.travelStyle === option.value ? 'default' : 'outline'}
                onClick={() => updateData({ travelStyle: option.value as any })}
                className="h-auto p-3 flex flex-col gap-1"
                data-testid={`button-travel-style-${option.value}`}
              >
                <span className="text-lg">{option.emoji}</span>
                <span className="text-xs text-center">{option.label}</span>
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Current Location (Optional)</Label>
          <Input
            id="location"
            value={data.location}
            onChange={(e) => updateData({ location: e.target.value })}
            placeholder="e.g., Barcelona, Spain"
            data-testid="input-current-location"
          />
        </div>

        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <Button 
            onClick={onNext} 
            disabled={!canProceed}
            data-testid="button-next-family"
          >
            Continue
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Child Profile Step Component
const ChildProfileStep: React.FC<{
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
  onNext: () => void;
  onBack: () => void;
}> = ({ data, updateData, onNext, onBack }) => {
  const canProceed = data.childName.trim().length > 0 && data.childAge >= 2 && data.childAge <= 12;

  const learningStyleOptions = [
    'Visual Learner', 'Auditory Learner', 'Kinesthetic Learner', 'Reading/Writing',
    'Social Learning', 'Independent Learning', 'Hands-on Activities', 'Creative Expression'
  ];

  const interestOptions = [
    'Animals & Nature', 'Art & Creativity', 'Music & Dance', 'Sports & Movement',
    'Science & Discovery', 'Reading & Stories', 'Building & Engineering', 'Cooking & Food',
    'Languages', 'History & Culture', 'Math & Numbers', 'Technology'
  ];

  const toggleArrayItem = (array: string[], item: string, setter: (items: string[]) => void) => {
    if (array.includes(item)) {
      setter(array.filter(i => i !== item));
    } else {
      setter([...array, item]);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Heart className="w-6 h-6 text-pink-600" />
          About Your Child
        </CardTitle>
        <p className="text-gray-600">
          Tell us about your little learner so we can personalize their experience
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="child-name">Child's Name</Label>
            <Input
              id="child-name"
              value={data.childName}
              onChange={(e) => updateData({ childName: e.target.value })}
              placeholder="Enter your child's name"
              data-testid="input-child-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="child-age">Age</Label>
            <Select 
              value={data.childAge.toString()} 
              onValueChange={(value) => {
                const newAge = parseInt(value);
                const suggestedGrade = getGradeLevelFromAge(newAge);
                updateData({ 
                  childAge: newAge,
                  gradeLevel: suggestedGrade // Auto-suggest grade level when age changes
                });
              }}
            >
              <SelectTrigger data-testid="select-child-age">
                <SelectValue />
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

        <div className="space-y-3">
          <Label>Learning Style (Select all that apply)</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {learningStyleOptions.map((style) => (
              <Button
                key={style}
                variant={data.learningStyle.includes(style) ? 'default' : 'outline'}
                size="sm"
                onClick={() => 
                  toggleArrayItem(data.learningStyle, style, (items) => 
                    updateData({ learningStyle: items })
                  )
                }
                className="h-auto p-2 text-xs"
                data-testid={`button-learning-style-${style.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              >
                {style}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label>Interests & Hobbies (Select favorites)</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {interestOptions.map((interest) => (
              <Button
                key={interest}
                variant={data.interests.includes(interest) ? 'default' : 'outline'}
                size="sm"
                onClick={() => 
                  toggleArrayItem(data.interests, interest, (items) => 
                    updateData({ interests: items })
                  )
                }
                className="h-auto p-2 text-xs"
                data-testid={`button-interest-${interest.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              >
                {interest}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="current-education">Current Education Status (Optional)</Label>
          <Input
            id="current-education"
            value={data.currentEducation}
            onChange={(e) => updateData({ currentEducation: e.target.value })}
            placeholder="e.g., Homeschooled, Traditional school, etc."
            data-testid="input-current-education"
          />
        </div>

        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <Button 
            onClick={onNext} 
            disabled={!canProceed}
            data-testid="button-next-child"
          >
            Continue
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Education Step Component
const EducationStep: React.FC<{
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
  onNext: () => void;
  onBack: () => void;
}> = ({ data, updateData, onNext, onBack }) => {
  const canProceed = data.primaryLanguage && data.educationalStandards && data.gradeLevel;

  const focusAreaOptions = [
    'Reading & Language Arts', 'Mathematics', 'Science Discovery', 'Creative Arts',
    'Cultural Studies', 'Physical Education', 'Problem Solving', 'Critical Thinking'
  ];

  const toggleArrayItem = (array: string[], item: string, setter: (items: string[]) => void) => {
    if (array.includes(item)) {
      setter(array.filter(i => i !== item));
    } else {
      setter([...array, item]);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-green-600" />
          Educational Preferences
        </CardTitle>
        <p className="text-gray-600">
          Help us align with your educational goals and standards
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="primary-language">Primary Language</Label>
            <Input
              id="primary-language"
              value={data.primaryLanguage}
              onChange={(e) => updateData({ primaryLanguage: e.target.value })}
              placeholder="English"
              data-testid="input-primary-language"
            />
          </div>

          <div className="space-y-2">
            <Label>Educational Standards</Label>
            <div className="flex gap-2">
              {[
                { value: 'AU', label: '🇦🇺 Australian', description: 'Australian Curriculum' },
                { value: 'UK', label: '🇬🇧 UK', description: 'National Curriculum' },
                { value: 'US', label: '🇺🇸 US', description: 'Common Core' }
              ].map((option) => (
                <Button
                  key={option.value}
                  variant={data.educationalStandards === option.value ? 'default' : 'outline'}
                  onClick={() => updateData({ educationalStandards: option.value as CurriculumSystemType })}
                  className="flex-1 h-auto p-3 flex flex-col gap-1"
                  data-testid={`button-standards-${option.value.toLowerCase()}`}
                >
                  <span className="font-medium">{option.label}</span>
                  <span className="text-xs text-gray-500">{option.description}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Grade Level Selection */}
        {data.childAge && (
          <div className="space-y-2">
            <Label htmlFor="gradeLevel" className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-green-500" />
              Grade Level *
            </Label>
            <Select 
              value={data.gradeLevel} 
              onValueChange={(value: GradeLevelType) => updateData({ gradeLevel: value })}
            >
              <SelectTrigger data-testid="select-grade-level">
                <SelectValue placeholder="Select grade level" />
              </SelectTrigger>
              <SelectContent>
                {getGradeLevelsForAgeBand(getAgeBandFromAge(data.childAge)).map((gradeId) => {
                  const grade = GRADE_LEVELS[gradeId];
                  const curriculumLabel = getCurriculumGradeLabel(gradeId, data.educationalStandards);
                  return (
                    <SelectItem key={gradeId} value={gradeId}>
                      <div className="flex flex-col">
                        <span className="font-medium">{curriculumLabel}</span>
                        <span className="text-xs text-gray-500">Age range: {grade.ageRange}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              💡 Grade level helps us provide curriculum-aligned content. 
              {data.gradeLevel && ` Current: ${getCurriculumGradeLabel(data.gradeLevel, data.educationalStandards)}`}
            </p>
          </div>
        )}

        <div className="space-y-3">
          <Label>Focus Areas (Select priorities)</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {focusAreaOptions.map((area) => (
              <Button
                key={area}
                variant={data.focusAreas.includes(area) ? 'default' : 'outline'}
                size="sm"
                onClick={() => 
                  toggleArrayItem(data.focusAreas, area, (items) => 
                    updateData({ focusAreas: items })
                  )
                }
                className="h-auto p-2 text-xs"
                data-testid={`button-focus-${area.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              >
                {area}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="learning-goals">Learning Goals (Optional)</Label>
          <Textarea
            id="learning-goals"
            value={data.learningGoals}
            onChange={(e) => updateData({ learningGoals: e.target.value })}
            placeholder="What would you like your child to achieve? Any specific goals or areas you'd like to focus on?"
            rows={3}
            data-testid="textarea-learning-goals"
          />
        </div>

        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <Button 
            onClick={onNext} 
            disabled={!canProceed}
            data-testid="button-next-education"
          >
            Continue
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Travel Step Component
const TravelStep: React.FC<{
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
  onNext: () => void;
  onBack: () => void;
}> = ({ data, updateData, onNext, onBack }) => {
  const culturalInterestOptions = [
    'Local History', 'Traditional Foods', 'Arts & Crafts', 'Music & Dance',
    'Languages', 'Festivals & Celebrations', 'Architecture', 'Nature & Geography'
  ];

  const toggleArrayItem = (array: string[], item: string, setter: (items: string[]) => void) => {
    if (array.includes(item)) {
      setter(array.filter(i => i !== item));
    } else {
      setter([...array, item]);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <MapPin className="w-6 h-6 text-blue-600" />
          Travel & Cultural Context
        </CardTitle>
        <p className="text-gray-600">
          Help us incorporate your travel experiences into learning
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="current-location">Current Location</Label>
          <Input
            id="current-location"
            value={data.currentLocation}
            onChange={(e) => updateData({ currentLocation: e.target.value })}
            placeholder="e.g., Paris, France"
            data-testid="input-travel-current-location"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="planned-destinations">Planned Destinations (Optional)</Label>
          <Input
            id="planned-destinations"
            value={data.plannedDestinations.join(', ')}
            onChange={(e) => updateData({ plannedDestinations: e.target.value.split(',').map(s => s.trim()).filter(s => s) })}
            placeholder="e.g., Italy, Japan, New Zealand"
            data-testid="input-planned-destinations"
          />
        </div>

        <div className="space-y-3">
          <Label>Cultural Learning Interests</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {culturalInterestOptions.map((interest) => (
              <Button
                key={interest}
                variant={data.culturalInterests.includes(interest) ? 'default' : 'outline'}
                size="sm"
                onClick={() => 
                  toggleArrayItem(data.culturalInterests, interest, (items) => 
                    updateData({ culturalInterests: items })
                  )
                }
                className="h-auto p-2 text-xs"
                data-testid={`button-cultural-${interest.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              >
                {interest}
              </Button>
            ))}
          </div>
        </div>

        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
          <div className="flex items-center gap-3 mb-2">
            <Lightbulb className="w-5 h-5 text-purple-600" />
            <span className="font-medium text-purple-800">Worldschooling Tip</span>
          </div>
          <p className="text-purple-700 text-sm">
            We'll use your travel information to suggest location-specific activities and cultural experiences that connect to your learning goals!
          </p>
        </div>

        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <Button 
            onClick={onNext}
            data-testid="button-next-travel"
          >
            Continue
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Assessment Step Component
const AssessmentStep: React.FC<{
  data: OnboardingData;
  onNext: () => void;
  onBack: () => void;
}> = ({ data, onNext, onBack }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Target className="w-6 h-6 text-purple-600" />
          Initial Assessment
        </CardTitle>
        <p className="text-gray-600">
          We're creating a personalized learning path for {data.childName}!
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto">
            <Zap className="w-8 h-8 text-white" />
          </div>
          
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Preparing Your Personalized Experience
            </h3>
            <p className="text-gray-600">
              Based on your responses, we're setting up:
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-blue-600" />
              <span className="text-blue-800">Age-appropriate activities ({data.childAge} years)</span>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-green-800">{data.educationalStandards} curriculum standards</span>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-purple-600" />
              <span className="text-purple-800">Learning style: {data.learningStyle.slice(0, 2).join(', ')}</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-yellow-600" />
              <span className="text-yellow-800">Focus areas: {data.focusAreas.slice(0, 2).join(', ')}</span>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-pink-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-pink-600" />
              <span className="text-pink-800">Interests: {data.interests.slice(0, 2).join(', ')}</span>
            </div>
            
            {data.currentLocation && (
              <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
                <span className="text-emerald-800">Location-based activities</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border">
          <div className="text-center space-y-3">
            <Award className="w-12 h-12 text-purple-600 mx-auto" />
            <div>
              <h4 className="font-semibold text-gray-900">Ready for Launch! 🚀</h4>
              <p className="text-sm text-gray-600">
                Your personalized learning adventure is ready. {data.childName} will start with activities perfectly matched to their interests and abilities.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <Button 
            onClick={onNext}
            data-testid="button-next-assessment"
          >
            Complete Setup
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Complete Step Component
const CompleteStep: React.FC<{
  data: OnboardingData;
  onComplete: () => void;
  isLoading: boolean;
}> = ({ data, onComplete, isLoading }) => {
  return (
    <Card className="text-center">
      <CardHeader className="space-y-6">
        <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-white" />
        </div>
        
        <div>
          <CardTitle className="text-3xl font-bold text-gray-900 mb-4">
            Welcome to the Adventure, {data.childName}! 🌟
          </CardTitle>
          <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
            Everything is set up for your worldschooling journey. Your personalized learning experience is ready to begin!
          </p>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-8">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold">Personalized Activities</h3>
            <p className="text-sm text-gray-600">
              Activities tailored to {data.childName}'s age, interests, and learning style
            </p>
          </div>
          
          <div className="text-center space-y-3">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <Globe className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold">Cultural Learning</h3>
            <p className="text-sm text-gray-600">
              Explore the world through location-based educational experiences
            </p>
          </div>
          
          <div className="text-center space-y-3">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
              <Star className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold">Progress Tracking</h3>
            <p className="text-sm text-gray-600">
              Watch {data.childName} grow with detailed progress reports and achievements
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6 border border-yellow-200">
          <div className="flex items-center gap-3 mb-3">
            <Award className="w-6 h-6 text-yellow-600" />
            <span className="font-semibold text-yellow-800">First Steps</span>
          </div>
          <p className="text-yellow-700 text-sm mb-4">
            Start with some fun introductory activities to get {data.childName} familiar with the platform. They'll earn their first achievement badges!
          </p>
        </div>

        <Button 
          onClick={onComplete}
          disabled={isLoading}
          size="lg"
          className="w-full sm:w-auto mx-auto flex items-center gap-2 bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700"
          data-testid="button-complete-onboarding"
        >
          {isLoading ? (
            <>
              <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
              Setting up your account...
            </>
          ) : (
            <>
              Start Learning Journey!
              <Star className="w-5 h-5" />
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};