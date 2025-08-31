import React, { useState, useEffect } from 'react';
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
  Users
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
  
  // Helper functions to avoid complex ternary operators
  const getStandardsName = (standards: 'AU' | 'UK' | 'US'): string => {
    switch (standards) {
      case 'AU': return 'Australian';
      case 'UK': return 'UK';
      case 'US': return 'US';
    }
  };
  
  const getStandardsDescription = (standards: 'AU' | 'UK' | 'US'): string => {
    switch (standards) {
      case 'AU': return 'Australian Curriculum';
      case 'UK': return 'UK National Curriculum';
      case 'US': return 'Common Core State Standards';
    }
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
      { subject: 'Reading & Language', progress: 85, color: 'bg-blue-100 text-blue-700' },
      { subject: 'Mathematics', progress: 72, color: 'bg-green-100 text-green-700' },
      { subject: 'Science Discovery', progress: 68, color: 'bg-purple-100 text-purple-700' },
      { subject: 'Creative Arts', progress: 90, color: 'bg-pink-100 text-pink-700' },
      { subject: 'Outdoor Exploration', progress: 75, color: 'bg-emerald-100 text-emerald-700' },
      { subject: 'Cultural Awareness', progress: 82, color: 'bg-amber-100 text-amber-700' }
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

  const mockStandardsMapping: StandardsMapping[] = [
    {
      subject: 'Reading & Language',
      ageGroup: '5-7',
      standards: {
        'AU': [
          {
            code: 'ACELY1650',
            description: 'Understand concepts about print and screen, including how books, film and simple digital texts work',
            progress: 90,
            activities: ['Story Time Adventures', 'Book Exploration']
          },
          {
            code: 'ACELY1651',
            description: 'Understand that English is one of many languages spoken in Australia',
            progress: 75,
            activities: ['Cultural Stories', 'Language Discovery']
          }
        ],
        'UK': [
          {
            code: 'Y1-W1',
            description: 'Apply phonic knowledge and skills to decode words',
            progress: 85,
            activities: ['Phonics Games', 'Word Building']
          },
          {
            code: 'Y1-R1',
            description: 'Understand both the books they can already read accurately and fluently',
            progress: 80,
            activities: ['Reading Practice', 'Comprehension Games']
          }
        ],
        'US': [
          {
            code: 'CCSS.ELA-LITERACY.RF.K.1',
            description: 'Demonstrate understanding of the organization and basic features of print',
            progress: 88,
            activities: ['Print Concepts', 'Book Handling']
          },
          {
            code: 'CCSS.ELA-LITERACY.RF.K.3',
            description: 'Know and apply grade-level phonics and word analysis skills',
            progress: 78,
            activities: ['Phonics Practice', 'Word Games']
          }
        ]
      }
    }
  ];

  useEffect(() => {
    if (mockChildren.length > 0 && !selectedChild) {
      setSelectedChild(mockChildren[0].id);
    }
  }, [selectedChild]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="text-center">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Parent Access Required</h2>
              <p className="text-gray-600 mb-4">
                Please log in to access your children's learning dashboard.
              </p>
              <Button onClick={() => window.location.href = '/api/auth/demo-login'}>
                Sign In
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentChild = mockChildren.find(child => child.id === selectedChild);

  return (
    <div className="min-h-screen bg-gray-50 p-6" data-testid="parent-dashboard">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Parent Dashboard
            </h1>
            <p className="text-gray-600">
              Track your child's worldschooling journey and learning progress
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Standards Toggle */}
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-gray-500" />
              <Select value={selectedStandards} onValueChange={(value: any) => setSelectedStandards(value)}>
                <SelectTrigger className="w-28" data-testid="select-standards">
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
            <Button variant="outline" className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export Report
            </Button>

            {/* Settings */}
            <Button variant="ghost" size="icon">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Child Selection */}
        {mockChildren.length > 1 && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="font-medium text-gray-700">Viewing progress for:</span>
                <div className="flex gap-2">
                  {mockChildren.map((child) => (
                    <Button
                      key={child.id}
                      variant={selectedChild === child.id ? 'default' : 'outline'}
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
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {currentChild && (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:grid-cols-none">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="standards">Standards</TabsTrigger>
              <TabsTrigger value="achievements">Achievements</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Progress Tracker */}
              <ProgressTracker
                childName={currentChild.name}
                progressData={mockProgressData}
                showDetailed={true}
              />

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-sm font-medium">This Week</CardTitle>
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">12 Activities</div>
                    <p className="text-xs text-muted-foreground">
                      +3 from last week
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-sm font-medium">Learning Time</CardTitle>
                    <BookOpen className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">8h 45m</div>
                    <p className="text-xs text-muted-foreground">
                      This month
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                    <Target className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">84%</div>
                    <p className="text-xs text-muted-foreground">
                      Excellent progress
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Standards Tab */}
            <TabsContent value="standards" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5 text-blue-600" />
                    {getStandardsName(selectedStandards)} Educational Standards
                    <Badge className="ml-2">Ages {currentChild.ageGroup}</Badge>
                  </CardTitle>
                  <p className="text-gray-600">
                    Track progress against {getStandardsDescription(selectedStandards)}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-8">
                    {mockStandardsMapping.map((mapping, index) => (
                      <div key={index}>
                        <h3 className="font-semibold text-lg text-gray-800 mb-4">
                          {mapping.subject}
                        </h3>
                        <div className="space-y-4">
                          {mapping.standards[selectedStandards]?.map((standard, stdIndex) => (
                            <div key={stdIndex} className="border rounded-lg p-4 bg-gray-50">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Badge variant="outline" className="font-mono text-xs">
                                      {standard.code}
                                    </Badge>
                                    <Badge className="bg-green-100 text-green-700">
                                      {Math.round(standard.progress)}% Complete
                                    </Badge>
                                  </div>
                                  <p className="text-gray-700 text-sm">
                                    {standard.description}
                                  </p>
                                </div>
                              </div>
                              
                              <Progress 
                                value={standard.progress} 
                                className="mb-3"
                                data-testid={`progress-standard-${stdIndex}`}
                              />
                              
                              <div>
                                <p className="text-xs text-gray-500 mb-2">Related Activities:</p>
                                <div className="flex flex-wrap gap-2">
                                  {standard.activities.map((activity, actIndex) => (
                                    <Badge key={actIndex} variant="secondary" className="text-xs">
                                      {activity}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )) || (
                            <div className="text-center py-8 text-gray-500">
                              No standards mapping available for {selectedStandards}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Achievements Tab */}
            <TabsContent value="achievements" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-yellow-600" />
                    {currentChild.name}'s Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {/* Mock achievements data */}
                    {[
                      { id: '1', type: 'completion', category: 'reading', title: 'First Book!', earnedAt: '2024-08-15T10:00:00Z', meta: { points: 10 } },
                      { id: '2', type: 'streak', category: 'milestone', title: '7-Day Streak', earnedAt: '2024-08-16T09:00:00Z', meta: { points: 20 } },
                      { id: '3', type: 'mastery', category: 'math', title: 'Math Master', earnedAt: '2024-08-17T14:00:00Z', meta: { points: 25 } },
                      { id: '4', type: 'cultural', category: 'awareness', title: 'World Explorer', earnedAt: '2024-08-18T16:00:00Z', meta: { points: 15 } },
                      { id: '5', type: 'creativity', category: 'creative', title: 'Artist', earnedAt: '2024-08-19T11:00:00Z', meta: { points: 18 } },
                      { id: '6', type: 'completion', category: 'outdoor', title: 'Nature Friend', earnedAt: '2024-08-20T08:00:00Z', meta: { points: 12 } }
                    ].map((achievement) => (
                      <AchievementBadge
                        key={achievement.id}
                        achievement={achievement}
                        size="medium"
                        showDetails={true}
                      />
                    ))}
                  </div>

                  <Separator className="my-8" />

                  {/* Achievement Categories */}
                  <div>
                    <h3 className="font-semibold text-lg mb-4">Achievement Categories</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[
                        { category: 'Reading', count: 8, color: 'bg-blue-100 text-blue-700' },
                        { category: 'Mathematics', count: 5, color: 'bg-green-100 text-green-700' },
                        { category: 'Science', count: 6, color: 'bg-purple-100 text-purple-700' },
                        { category: 'Creative Arts', count: 12, color: 'bg-pink-100 text-pink-700' },
                        { category: 'Outdoor', count: 7, color: 'bg-emerald-100 text-emerald-700' },
                        { category: 'Cultural', count: 4, color: 'bg-amber-100 text-amber-700' }
                      ].map((cat, index) => (
                        <Card key={index}>
                          <CardContent className="pt-4">
                            <div className="text-center">
                              <Badge className={`${cat.color} text-2xl px-3 py-2 mb-2`}>
                                {cat.count}
                              </Badge>
                              <p className="font-medium">{cat.category}</p>
                              <p className="text-sm text-gray-500">achievements</p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-green-600" />
                      Learning Patterns
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Most Active Time</span>
                        <Badge>Morning (9-11 AM)</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Favorite Subject</span>
                        <Badge>Creative Arts</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Average Session</span>
                        <Badge>18 minutes</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Learning Style</span>
                        <Badge>Visual & Kinesthetic</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="w-5 h-5 text-purple-600" />
                      Skill Development
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">Problem Solving</span>
                          <span className="text-sm text-gray-600">Advanced</span>
                        </div>
                        <Progress value={88} />
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">Creativity</span>
                          <span className="text-sm text-gray-600">Excellent</span>
                        </div>
                        <Progress value={92} />
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">Communication</span>
                          <span className="text-sm text-gray-600">Developing</span>
                        </div>
                        <Progress value={72} />
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">Cultural Awareness</span>
                          <span className="text-sm text-gray-600">Good</span>
                        </div>
                        <Progress value={81} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-600" />
                    Personalized Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                      <h4 className="font-semibold text-blue-800 mb-2">📚 Reading Development</h4>
                      <p className="text-blue-700 text-sm">
                        {currentChild.name} shows strong comprehension skills. Try introducing longer stories with more complex vocabulary to continue challenging their reading ability.
                      </p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-400">
                      <h4 className="font-semibold text-green-800 mb-2">🎨 Creative Expression</h4>
                      <p className="text-green-700 text-sm">
                        Their creative achievements are outstanding! Consider introducing storytelling activities or collaborative art projects to further develop their creative confidence.
                      </p>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-400">
                      <h4 className="font-semibold text-orange-800 mb-2">🌍 Cultural Exploration</h4>
                      <p className="text-orange-700 text-sm">
                        Great progress in cultural awareness! As you travel, encourage {currentChild.name} to compare local customs with other places you've visited to deepen their global perspective.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}