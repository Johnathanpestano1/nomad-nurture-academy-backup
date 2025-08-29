import React, { useState, useEffect } from 'react';
import { FeltCard, FeltButton, FeltProgress } from '@/components/ui/felt-components';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ProgressTracker } from '@/components/gamification/ProgressTracker';
import { AchievementBadge } from '@/components/gamification/AchievementBadge';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { 
  User, 
  BookOpen, 
  TrendingUp, 
  Calendar, 
  Star, 
  Globe,
  Download,
  Settings,
  Award,
  BarChart3,
  Brain,
  Target,
  Users,
  ArrowLeft,
  GraduationCap,
  Clock,
  Activity
} from 'lucide-react';

interface Child {
  id: string;
  name: string;
  age: number;
  ageGroup: string;
  enrolledAt: string;
  avatar?: string;
}

interface ProgressData {
  overallProgress: number;
  totalStars: number;
  currentLevel: number;
  nextLevelRequiredStars: number;
  weeklyStreak: number;
  modulesCompleted: number;
  totalModules: number;
  subjectProgress: {
    subject: string;
    progress: number;
    color: string;
  }[];
  recentAchievements: {
    title: string;
    earnedAt: string;
    points: number;
  }[];
  learningStats: {
    totalTimeMinutes: number;
    activitiesCompleted: number;
    averageScore: number;
    culturalExperiences: number;
  };
}

interface StandardsMapping {
  subject: string;
  ageGroup: string;
  standards: {
    [standardType: string]: {
      code: string;
      description: string;
      progress: number;
      activities: string[];
    }[];
  };
}

export default function ParentDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [selectedChild, setSelectedChild] = useState<string>('');
  const [selectedStandards, setSelectedStandards] = useState<'AU' | 'UK' | 'US'>('AU');
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'term'>('month');

  const handleBackToLearning = () => {
    window.location.href = '/';
  };

  // Mock data for development - replace with real API calls
  const mockChildren: Child[] = [
    {
      id: '1',
      name: 'Emma',
      age: 6,
      ageGroup: '5-7',
      enrolledAt: '2024-01-15T00:00:00Z',
      avatar: 'https://api.dicebear.com/7.x/big-smile/svg?seed=Emma'
    },
    {
      id: '2',
      name: 'Liam',
      age: 5,
      ageGroup: '5-7',
      enrolledAt: '2024-01-15T00:00:00Z',
      avatar: 'https://api.dicebear.com/7.x/big-smile/svg?seed=Liam'
    }
  ];

  const mockProgressData: ProgressData = {
    overallProgress: 78,
    totalStars: 342,
    currentLevel: 5,
    nextLevelRequiredStars: 175,
    weeklyStreak: 9,
    modulesCompleted: 8,
    totalModules: 12,
    subjectProgress: [
      { subject: 'Reading & Language', progress: 85, color: 'bg-felt-sky' },
      { subject: 'Mathematics', progress: 72, color: 'bg-felt-sage' },
      { subject: 'Science Discovery', progress: 68, color: 'bg-felt-lavender' },
      { subject: 'Creative Arts', progress: 90, color: 'bg-felt-coral' },
      { subject: 'Outdoor Exploration', progress: 75, color: 'bg-felt-sage' },
      { subject: 'Cultural Awareness', progress: 82, color: 'bg-felt-sunset' }
    ],
    recentAchievements: [
      { title: 'Reading Champion', earnedAt: '2024-08-18T10:30:00Z', points: 15 },
      { title: 'Nature Explorer', earnedAt: '2024-08-17T14:15:00Z', points: 12 },
      { title: '7-Day Streak', earnedAt: '2024-08-16T09:45:00Z', points: 20 },
      { title: 'Creative Genius', earnedAt: '2024-08-15T16:20:00Z', points: 18 }
    ],
    learningStats: {
      totalTimeMinutes: 1245,
      activitiesCompleted: 47,
      averageScore: 84,
      culturalExperiences: 12
    }
  };

  useEffect(() => {
    if (mockChildren.length > 0 && !selectedChild) {
      setSelectedChild(mockChildren[0].id);
    }
  }, [selectedChild]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-felt-warm/20">
        <FeltCard className="max-w-md w-full mx-4" texture="raised">
          <CardContent className="pt-6">
            <div className="text-center">
              <Users className="w-12 h-12 text-felt-earth mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2 text-felt-earth">Parent Access Required</h2>
              <p className="text-felt-earth/70 mb-4">
                Please log in to access your children's learning dashboard.
              </p>
              <FeltButton variant="primary" onClick={() => window.location.href = '/api/auth/demo-login'}>
                Sign In
              </FeltButton>
            </div>
          </CardContent>
        </FeltCard>
      </div>
    );
  }

  const currentChild = mockChildren.find(child => child.id === selectedChild);

  return (
    <div className="min-h-screen bg-felt-warm/10" data-testid="parent-dashboard">
      {/* Header */}
      <div className="bg-white border-b border-felt-earth/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <FeltButton
                variant="earth"
                size="sm"
                onClick={handleBackToLearning}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <GraduationCap className="w-4 h-4" />
                <span className="hidden sm:inline">Back to Learning</span>
              </FeltButton>
              <div>
                <h1 className="text-3xl font-bold text-felt-earth mb-2 font-fredoka">
                  Parent Dashboard
                </h1>
                <p className="text-felt-earth/70">
                  Track your child's worldschooling journey and learning progress
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Standards Toggle */}
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-felt-earth/60" />
                <Select value={selectedStandards} onValueChange={(value: any) => setSelectedStandards(value)}>
                  <SelectTrigger className="w-28 rounded-2xl border-felt-earth/20" data-testid="select-standards">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AU">🇦🇺 AU</SelectItem>
                    <SelectItem value="UK">🇬🇧 UK</SelectItem>
                    <SelectItem value="US">🇺🇸 US</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Export Report */}
              <FeltButton variant="secondary" size="sm" className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export Report
              </FeltButton>

              {/* Settings */}
              <FeltButton variant="earth" size="icon">
                <Settings className="w-4 h-4" />
              </FeltButton>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Child Selection */}
        {mockChildren.length > 1 && (
          <FeltCard texture="soft">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="font-medium text-felt-earth">Viewing progress for:</span>
                <div className="flex gap-2">
                  {mockChildren.map((child) => (
                    <FeltButton
                      key={child.id}
                      variant={selectedChild === child.id ? 'primary' : 'warm'}
                      size="sm"
                      onClick={() => setSelectedChild(child.id)}
                      className="flex items-center gap-2"
                      data-testid={`button-child-${child.name.toLowerCase()}`}
                    >
                      {child.avatar && (
                        <img
                          src={child.avatar}
                          alt={child.name}
                          className="w-6 h-6 rounded-full"
                        />
                      )}
                      {child.name} ({child.age})
                    </FeltButton>
                  ))}
                </div>
              </div>
            </CardContent>
          </FeltCard>
        )}

        {currentChild && (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:grid-cols-none bg-felt-warm/30 rounded-3xl p-1">
              <TabsTrigger value="overview" className="rounded-2xl data-[state=active]:bg-white data-[state=active]:shadow-felt">Overview</TabsTrigger>
              <TabsTrigger value="standards" className="rounded-2xl data-[state=active]:bg-white data-[state=active]:shadow-felt">Standards</TabsTrigger>
              <TabsTrigger value="achievements" className="rounded-2xl data-[state=active]:bg-white data-[state=active]:shadow-felt">Achievements</TabsTrigger>
              <TabsTrigger value="analytics" className="rounded-2xl data-[state=active]:bg-white data-[state=active]:shadow-felt">Analytics</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Progress Overview */}
              <FeltCard texture="raised" color="sky">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                        <Star className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white font-fredoka">
                          {currentChild.name}'s Progress
                        </h3>
                        <p className="text-white/80">Level {mockProgressData.currentLevel} Explorer</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-white">{mockProgressData.totalStars}</div>
                      <div className="text-white/80 text-sm">Stars Earned</div>
                    </div>
                  </div>
                  <FeltProgress value={mockProgressData.overallProgress} color="sky" />
                  <div className="flex justify-between text-white/80 text-sm mt-2">
                    <span>Overall Progress</span>
                    <span>{mockProgressData.overallProgress}%</span>
                  </div>
                </CardContent>
              </FeltCard>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FeltCard texture="soft" color="sage">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-sm font-medium text-white">This Week</CardTitle>
                    <Calendar className="w-4 h-4 text-white/80" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">12 Activities</div>
                    <p className="text-xs text-white/80">
                      +3 from last week
                    </p>
                  </CardContent>
                </FeltCard>

                <FeltCard texture="soft" color="sunset">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-sm font-medium text-white">Learning Time</CardTitle>
                    <Clock className="w-4 h-4 text-white/80" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">8h 45m</div>
                    <p className="text-xs text-white/80">
                      This month
                    </p>
                  </CardContent>
                </FeltCard>

                <FeltCard texture="soft" color="coral">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-sm font-medium text-white">Average Score</CardTitle>
                    <Target className="w-4 h-4 text-white/80" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">84%</div>
                    <p className="text-xs text-white/80">
                      Excellent progress
                    </p>
                  </CardContent>
                </FeltCard>
              </div>

              {/* Subject Progress */}
              <FeltCard>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-felt-earth font-fredoka">
                    <BookOpen className="w-5 h-5 text-felt-sky" />
                    Subject Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockProgressData.subjectProgress.map((subject, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-felt-earth">{subject.subject}</span>
                          <Badge className={`${subject.color} text-white`}>
                            {subject.progress}%
                          </Badge>
                        </div>
                        <FeltProgress value={subject.progress} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </FeltCard>
            </TabsContent>

            {/* Standards Tab */}
            <TabsContent value="standards" className="space-y-6">
              <FeltCard>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-felt-earth font-fredoka">
                    <Globe className="w-5 h-5 text-felt-sky" />
                    {selectedStandards === 'AU' ? 'Australian' : selectedStandards === 'UK' ? 'UK' : 'US'} Educational Standards
                    <Badge className="ml-2 bg-felt-warm text-felt-earth">Ages {currentChild.ageGroup}</Badge>
                  </CardTitle>
                  <p className="text-felt-earth/70">
                    Track progress against {selectedStandards === 'AU' ? 'Australian Curriculum' : selectedStandards === 'UK' ? 'UK National Curriculum' : 'Common Core State Standards'}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-felt-earth/60">
                    Standards mapping will be displayed here based on your child's curriculum progress.
                  </div>
                </CardContent>
              </FeltCard>
            </TabsContent>

            {/* Achievements Tab */}
            <TabsContent value="achievements" className="space-y-6">
              <FeltCard>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-felt-earth font-fredoka">
                    <Award className="w-5 h-5 text-felt-sunset" />
                    {currentChild.name}'s Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {mockProgressData.recentAchievements.map((achievement, index) => (
                      <div key={index} className="text-center">
                        <FeltCard texture="soft" color="warm" className="p-4">
                          <div className="w-12 h-12 bg-felt-sunset rounded-full flex items-center justify-center mx-auto mb-2">
                            <Award className="w-6 h-6 text-white" />
                          </div>
                          <h4 className="font-medium text-sm text-felt-earth">{achievement.title}</h4>
                          <p className="text-xs text-felt-earth/60">{achievement.points} points</p>
                        </FeltCard>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </FeltCard>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <FeltCard>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-felt-earth font-fredoka">
                      <BarChart3 className="w-5 h-5 text-felt-sage" />
                      Learning Patterns
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-felt-earth/70">Most Active Time</span>
                        <Badge className="bg-felt-sage text-white">Morning (9-11 AM)</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-felt-earth/70">Favorite Subject</span>
                        <Badge className="bg-felt-coral text-white">Creative Arts</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-felt-earth/70">Average Session</span>
                        <Badge className="bg-felt-sky text-white">18 minutes</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-felt-earth/70">Learning Style</span>
                        <Badge className="bg-felt-lavender text-white">Visual & Kinesthetic</Badge>
                      </div>
                    </div>
                  </CardContent>
                </FeltCard>

                <FeltCard>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-felt-earth font-fredoka">
                      <Brain className="w-5 h-5 text-felt-lavender" />
                      Skill Development
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-felt-earth">Problem Solving</span>
                          <span className="text-sm text-felt-earth/70">Advanced</span>
                        </div>
                        <FeltProgress value={88} color="sage" />
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-felt-earth">Creativity</span>
                          <span className="text-sm text-felt-earth/70">Excellent</span>
                        </div>
                        <FeltProgress value={92} color="coral" />
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-felt-earth">Communication</span>
                          <span className="text-sm text-felt-earth/70">Developing</span>
                        </div>
                        <FeltProgress value={72} color="sky" />
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-felt-earth">Cultural Awareness</span>
                          <span className="text-sm text-felt-earth/70">Good</span>
                        </div>
                        <FeltProgress value={81} color="sunset" />
                      </div>
                    </div>
                  </CardContent>
                </FeltCard>
              </div>

              {/* Recommendations */}
              <FeltCard>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-felt-earth font-fredoka">
                    <Target className="w-5 h-5 text-felt-sky" />
                    Personalized Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-felt-sky/10 rounded-2xl border-l-4 border-felt-sky">
                      <h4 className="font-semibold text-felt-sky mb-2">📚 Reading Development</h4>
                      <p className="text-felt-earth text-sm">
                        {currentChild.name} shows strong comprehension skills. Try introducing longer stories with more complex vocabulary to continue challenging their reading ability.
                      </p>
                    </div>
                    <div className="p-4 bg-felt-sage/10 rounded-2xl border-l-4 border-felt-sage">
                      <h4 className="font-semibold text-felt-sage mb-2">🎨 Creative Expression</h4>
                      <p className="text-felt-earth text-sm">
                        Their creative achievements are outstanding! Consider introducing storytelling activities or collaborative art projects to further develop their creative confidence.
                      </p>
                    </div>
                    <div className="p-4 bg-felt-sunset/10 rounded-2xl border-l-4 border-felt-sunset">
                      <h4 className="font-semibold text-felt-sunset mb-2">🌍 Cultural Exploration</h4>
                      <p className="text-felt-earth text-sm">
                        Great progress in cultural awareness! As you travel, encourage {currentChild.name} to compare local customs with other places you've visited to deepen their global perspective.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </FeltCard>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}