import React, { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { 
  Sparkles, 
  Star, 
  Heart, 
  Trophy,
  ArrowRight,
  Rocket,
  BookOpen,
  Palette,
  Music,
  Globe
} from 'lucide-react';

interface ChildProfile {
  id: string;
  name: string;
  age: number;
  interests: string[];
  voicePreference?: string;
}

export default function FirstLesson() {
  const [, params] = useRoute('/lesson/:childId/:lessonId');
  const [, setLocation] = useLocation();
  const childId = params?.childId;
  const lessonId = params?.lessonId;
  const [currentActivity, setCurrentActivity] = useState(0);
  const [earnedStars, setEarnedStars] = useState(0);

  // Fetch child profile
  const { data: childProfile, isLoading } = useQuery<ChildProfile>({
    queryKey: [`/api/children/${childId}`],
    enabled: !!childId
  });

  const welcomeActivities = [
    {
      id: 'welcome',
      type: 'introduction',
      title: `Welcome to Your Learning Adventure!`,
      icon: Sparkles,
      color: 'bg-gradient-to-br from-purple-400 to-pink-400',
      content: (
        <div className="text-center space-y-4">
          <div className="mx-auto w-24 h-24 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
            <Sparkles className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold">
            Hi {childProfile?.name || 'Explorer'}! 🌟
          </h2>
          <p className="text-lg text-gray-600">
            I'm your learning friend! Today we're going to have so much fun learning together.
          </p>
          <p className="text-base text-gray-500">
            Every time you complete an activity, you'll earn stars!
          </p>
        </div>
      )
    },
    {
      id: 'explore-interests',
      type: 'interactive',
      title: 'What Do You Love?',
      icon: Heart,
      color: 'bg-gradient-to-br from-red-400 to-pink-400',
      content: (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-center">
            Let's explore what you love most!
          </h3>
          <p className="text-center text-gray-600">
            Click on the things that make you excited:
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: BookOpen, label: 'Stories', color: 'bg-blue-100 hover:bg-blue-200' },
              { icon: Palette, label: 'Art', color: 'bg-purple-100 hover:bg-purple-200' },
              { icon: Music, label: 'Music', color: 'bg-pink-100 hover:bg-pink-200' },
              { icon: Globe, label: 'Exploring', color: 'bg-green-100 hover:bg-green-200' }
            ].map((item) => (
              <Button
                key={item.label}
                variant="ghost"
                className={`h-24 flex flex-col gap-2 ${item.color} transition-all`}
                onClick={() => {
                  setEarnedStars(prev => prev + 1);
                }}
                data-testid={`button-interest-${item.label.toLowerCase()}`}
              >
                <item.icon className="w-8 h-8" />
                <span className="text-sm font-medium">{item.label}</span>
              </Button>
            ))}
          </div>
        </div>
      )
    },
    {
      id: 'first-challenge',
      type: 'activity',
      title: 'Your First Challenge!',
      icon: Trophy,
      color: 'bg-gradient-to-br from-yellow-400 to-orange-400',
      content: (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-center">
            Can you count the stars? ⭐
          </h3>
          <div className="flex justify-center gap-2 text-4xl">
            {'⭐⭐⭐⭐⭐'.split('').map((star, i) => (
              <span key={i} className="animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}>
                {star}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[3, 5, 7].map((num) => (
              <Button
                key={num}
                variant="outline"
                size="lg"
                onClick={() => {
                  if (num === 5) {
                    setEarnedStars(prev => prev + 3);
                  }
                }}
                className="text-xl font-bold"
                data-testid={`button-answer-${num}`}
              >
                {num}
              </Button>
            ))}
          </div>
        </div>
      )
    },
    {
      id: 'celebration',
      type: 'reward',
      title: 'Amazing Job!',
      icon: Rocket,
      color: 'bg-gradient-to-br from-green-400 to-blue-400',
      content: (
        <div className="text-center space-y-4">
          <div className="mx-auto w-24 h-24 bg-gradient-to-br from-green-400 to-blue-400 rounded-full flex items-center justify-center animate-pulse">
            <Trophy className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold">
            You're a Superstar, {childProfile?.name}! 🎉
          </h2>
          <div className="flex justify-center gap-1">
            {Array.from({ length: earnedStars }).map((_, i) => (
              <Star key={i} className="w-8 h-8 text-yellow-400 fill-yellow-400 animate-pulse" />
            ))}
          </div>
          <p className="text-lg text-gray-600">
            You earned {earnedStars} stars today!
          </p>
          <p className="text-base text-gray-500">
            Come back tomorrow for more adventures!
          </p>
        </div>
      )
    }
  ];

  const currentActivityData = welcomeActivities[currentActivity];
  const progress = ((currentActivity + 1) / welcomeActivities.length) * 100;

  const handleNext = () => {
    if (currentActivity < welcomeActivities.length - 1) {
      setCurrentActivity(currentActivity + 1);
    } else {
      // Lesson complete, go to child dashboard
      setLocation('/child-learning');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Getting your lesson ready...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Progress Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <Badge className="bg-purple-100 text-purple-700">
              First Day Adventure
            </Badge>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
              <span className="font-bold text-lg">{earnedStars}</span>
            </div>
          </div>
          <Progress value={progress} className="h-3" />
        </div>

        {/* Activity Card */}
        <Card className="shadow-xl">
          <CardHeader className={`${currentActivityData.color} text-white`}>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <currentActivityData.icon className="w-6 h-6" />
                <span>{currentActivityData.title}</span>
              </div>
              <Badge className="bg-white/20 text-white">
                {currentActivity + 1} of {welcomeActivities.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            {currentActivityData.content}
            
            <div className="mt-8 flex justify-center">
              <Button 
                size="lg"
                onClick={handleNext}
                className="min-w-[200px] bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                data-testid="button-continue-lesson"
              >
                {currentActivity === welcomeActivities.length - 1 ? (
                  <>
                    Go to My Dashboard
                    <Rocket className="ml-2 w-4 h-4" />
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Encouragement Messages */}
        {currentActivity > 0 && (
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600 italic">
              {currentActivity === 1 && "Great choices! I can see you love learning!"}
              {currentActivity === 2 && "Excellent counting! You're so smart!"}
              {currentActivity === 3 && "You did it! You're ready for amazing adventures!"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}