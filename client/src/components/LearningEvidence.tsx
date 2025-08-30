import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  BookOpen,
  Target,
  Star,
  TrendingUp,
  Camera,
  Mic,
  PenTool,
  Brain,
  Award,
  Calendar,
  Clock,
  Eye,
  AlertTriangle
} from 'lucide-react';

interface Skill {
  id: string;
  name: string;
  subject: string;
  ageBand: string;
  masteryLevel: 'exploring' | 'developing' | 'proficient' | 'mastered';
  evidenceCount: number;
  lastDemonstrated: Date;
  firstSeen: Date;
  progressPercentage: number;
}

interface LearningMoment {
  id: string;
  timestamp: Date;
  type: 'breakthrough' | 'creativity' | 'curiosity' | 'collaboration' | 'persistence';
  subject: string;
  description: string;
  context: string;
  evidenceType: 'assessment' | 'activity' | 'conversation' | 'creation' | 'observation';
  skillsRelated: string[];
  mediaUrl?: string;
  parentNotes?: string;
}

interface EvidencePortfolio {
  skills: Skill[];
  learningMoments: LearningMoment[];
  progressTrends: {
    mathematicalThinking: 'improving' | 'stable' | 'declining';
    readingComprehension: 'improving' | 'stable' | 'declining';
    creativeExpression: 'improving' | 'stable' | 'declining';
    scientificInquiry: 'improving' | 'stable' | 'declining';
    socialLearning: 'improving' | 'stable' | 'declining';
  };
  recentBreakthroughs: LearningMoment[];
  portfolioItems: {
    id: string;
    type: 'artwork' | 'writing' | 'project' | 'video' | 'recording';
    title: string;
    description: string;
    createdAt: Date;
    skillsShown: string[];
    mediaUrl: string;
  }[];
}

function LearningEvidence({ childId }: { childId: string }) {
  const [evidence, setEvidence] = useState<EvidencePortfolio | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter'>('month');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLearningEvidence();
  }, [childId, timeRange]);

  const loadLearningEvidence = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockEvidence: EvidencePortfolio = {
        skills: [
          {
            id: 'math_addition_10',
            name: 'Addition (1-10)',
            subject: 'Mathematics',
            ageBand: '5-7',
            masteryLevel: 'proficient',
            evidenceCount: 8,
            lastDemonstrated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            firstSeen: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            progressPercentage: 85
          },
          {
            id: 'reading_sight_words',
            name: 'Sight Words Recognition',
            subject: 'Reading',
            ageBand: '5-7',
            masteryLevel: 'mastered',
            evidenceCount: 15,
            lastDemonstrated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            firstSeen: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
            progressPercentage: 100
          },
          {
            id: 'geography_continents',
            name: 'Continent Recognition',
            subject: 'Geography',
            ageBand: '5-7',
            masteryLevel: 'developing',
            evidenceCount: 4,
            lastDemonstrated: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            firstSeen: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
            progressPercentage: 60
          },
          {
            id: 'science_animal_groups',
            name: 'Animal Classifications',
            subject: 'Science',
            ageBand: '5-7',
            masteryLevel: 'exploring',
            evidenceCount: 2,
            lastDemonstrated: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
            firstSeen: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            progressPercentage: 30
          }
        ],
        learningMoments: [
          {
            id: 'moment_1',
            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
            type: 'breakthrough',
            subject: 'Mathematics',
            description: 'Independently solved a multi-step word problem involving addition and subtraction',
            context: 'Passport Adventure: Market Math activity',
            evidenceType: 'activity',
            skillsRelated: ['math_addition_10', 'math_subtraction_10', 'reading_comprehension'],
            parentNotes: 'First time solving without any hints!'
          },
          {
            id: 'moment_2',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
            type: 'creativity',
            subject: 'Art',
            description: 'Created an original story with detailed illustrations about our trip to Thailand',
            context: 'Free exploration time',
            evidenceType: 'creation',
            skillsRelated: ['creative_writing', 'artistic_expression', 'cultural_awareness']
          },
          {
            id: 'moment_3',
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            type: 'curiosity',
            subject: 'Science',
            description: 'Asked thoughtful questions about why different animals live in different climates',
            context: 'Geography lesson about habitats',
            evidenceType: 'conversation',
            skillsRelated: ['scientific_inquiry', 'geography_continents']
          }
        ],
        progressTrends: {
          mathematicalThinking: 'improving',
          readingComprehension: 'stable',
          creativeExpression: 'improving',
          scientificInquiry: 'improving',
          socialLearning: 'stable'
        },
        recentBreakthroughs: [],
        portfolioItems: [
          {
            id: 'portfolio_1',
            type: 'artwork',
            title: 'My Family Around the World',
            description: 'Watercolor painting showing our family visiting different countries',
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            skillsShown: ['artistic_expression', 'cultural_awareness', 'fine_motor_skills'],
            mediaUrl: '/assets/sample-artwork.jpg'
          },
          {
            id: 'portfolio_2',
            type: 'writing',
            title: 'The Adventure of the Counting Elephants',
            description: 'Original story combining math concepts with creative narrative',
            createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
            skillsShown: ['creative_writing', 'math_addition_10', 'storytelling'],
            mediaUrl: '/assets/sample-story.pdf'
          }
        ]
      };

      setEvidence(mockEvidence);
    } catch (error) {
      console.error('Failed to load learning evidence:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getMasteryColor = (level: string) => {
    switch (level) {
      case 'mastered': return 'text-green-600 bg-green-50';
      case 'proficient': return 'text-blue-600 bg-blue-50';
      case 'developing': return 'text-orange-600 bg-orange-50';
      case 'exploring': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'stable': return <div className="w-4 h-4 bg-blue-600 rounded-full" />;
      case 'declining': return <TrendingUp className="w-4 h-4 text-red-600 rotate-180" />;
      default: return null;
    }
  };

  const getMomentIcon = (type: string) => {
    switch (type) {
      case 'breakthrough': return <Target className="w-4 h-4 text-green-600" />;
      case 'creativity': return <PenTool className="w-4 h-4 text-purple-600" />;
      case 'curiosity': return <Brain className="w-4 h-4 text-blue-600" />;
      case 'collaboration': return <Star className="w-4 h-4 text-orange-600" />;
      case 'persistence': return <Award className="w-4 h-4 text-red-600" />;
      default: return <BookOpen className="w-4 h-4 text-gray-600" />;
    }
  };

  const formatTimeAgo = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return 'Just now';
  };

  if (isLoading) {
    return (
      <div className="space-y-4" data-testid="learning-evidence-loading">
        <div className="animate-pulse">
          <Card>
            <CardHeader>
              <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!evidence) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>No Evidence Available</AlertTitle>
        <AlertDescription>
          Learning evidence will appear as your child completes activities and assessments.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6" data-testid="learning-evidence-dashboard">
      {/* Header with Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Learning Evidence Portfolio
            <Badge variant="outline" className="ml-auto">
              {evidence.skills.length} Skills Tracked
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-4">
            {Object.entries(evidence.progressTrends).map(([area, trend]) => (
              <div key={area} className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  {getTrendIcon(trend)}
                  <span className="text-xs font-medium capitalize">
                    {area.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                </div>
                <div className={`text-xs px-2 py-1 rounded ${
                  trend === 'improving' ? 'bg-green-100 text-green-700' :
                  trend === 'stable' ? 'bg-blue-100 text-blue-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {trend}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="skills" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="skills">Skills ({evidence.skills.length})</TabsTrigger>
          <TabsTrigger value="moments">Learning Moments ({evidence.learningMoments.length})</TabsTrigger>
          <TabsTrigger value="portfolio">Portfolio ({evidence.portfolioItems.length})</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        {/* Skills Tab */}
        <TabsContent value="skills" className="space-y-4">
          <div className="flex gap-2 mb-4">
            <Button 
              variant={timeRange === 'week' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setTimeRange('week')}
              data-testid="button-time-week"
            >
              This Week
            </Button>
            <Button 
              variant={timeRange === 'month' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setTimeRange('month')}
              data-testid="button-time-month"
            >
              This Month
            </Button>
            <Button 
              variant={timeRange === 'quarter' ? 'default' : 'outline'} 
              size="sm"
              onClick={() => setTimeRange('quarter')}
              data-testid="button-time-quarter"
            >
              This Quarter
            </Button>
          </div>

          <div className="grid gap-4">
            {evidence.skills.map((skill) => (
              <Card 
                key={skill.id} 
                className="cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setSelectedSkill(skill)}
                data-testid={`skill-card-${skill.id}`}
              >
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium">{skill.name}</h4>
                        <Badge variant="outline" className="text-xs">
                          {skill.subject}
                        </Badge>
                        <Badge className={`text-xs ${getMasteryColor(skill.masteryLevel)}`}>
                          {skill.masteryLevel}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {skill.evidenceCount} evidence
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Last: {formatTimeAgo(skill.lastDemonstrated)}
                          </span>
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>Progress to Next Level</span>
                            <span>{skill.progressPercentage}%</span>
                          </div>
                          <Progress value={skill.progressPercentage} className="h-1.5" />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Learning Moments Tab */}
        <TabsContent value="moments" className="space-y-4">
          <div className="space-y-3">
            {evidence.learningMoments.map((moment) => (
              <Card key={moment.id} data-testid={`moment-card-${moment.id}`}>
                <CardContent className="pt-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      {getMomentIcon(moment.type)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm capitalize">{moment.type}</span>
                        <Badge variant="outline" className="text-xs">{moment.subject}</Badge>
                        <span className="text-xs text-gray-500">{formatTimeAgo(moment.timestamp)}</span>
                      </div>
                      
                      <p className="text-sm text-gray-700 mb-2">{moment.description}</p>
                      
                      <div className="text-xs text-gray-500 mb-2">
                        Context: {moment.context}
                      </div>
                      
                      {moment.skillsRelated.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {moment.skillsRelated.map((skillId) => (
                            <Badge key={skillId} variant="secondary" className="text-xs">
                              {evidence.skills.find(s => s.id === skillId)?.name || skillId}
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      {moment.parentNotes && (
                        <div className="text-xs italic text-blue-600 bg-blue-50 p-2 rounded">
                          Parent note: {moment.parentNotes}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Portfolio Tab */}
        <TabsContent value="portfolio" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {evidence.portfolioItems.map((item) => (
              <Card key={item.id} data-testid={`portfolio-item-${item.id}`}>
                <CardContent className="pt-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      {item.type === 'artwork' && <PenTool className="w-4 h-4 text-purple-600" />}
                      {item.type === 'writing' && <BookOpen className="w-4 h-4 text-blue-600" />}
                      {item.type === 'project' && <Target className="w-4 h-4 text-green-600" />}
                      {item.type === 'video' && <Camera className="w-4 h-4 text-red-600" />}
                      {item.type === 'recording' && <Mic className="w-4 h-4 text-orange-600" />}
                      <span className="font-medium text-sm">{item.title}</span>
                    </div>
                    
                    <p className="text-sm text-gray-600">{item.description}</p>
                    
                    <div className="text-xs text-gray-500">
                      Created {formatTimeAgo(item.createdAt)}
                    </div>
                    
                    <div className="flex flex-wrap gap-1">
                      {item.skillsShown.map((skill) => (
                        <Badge key={skill} variant="outline" className="text-xs">
                          {skill.replace(/_/g, ' ')}
                        </Badge>
                      ))}
                    </div>
                    
                    <Button variant="outline" size="sm" className="w-full">
                      <Eye className="w-3 h-3 mr-1" />
                      View Item
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Learning Patterns</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-medium">Strongest Areas</div>
                    <div className="text-xs text-gray-600 space-y-1">
                      <div>✓ Reading comprehension</div>
                      <div>✓ Creative expression</div>
                      <div>✓ Mathematical reasoning</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium">Growth Opportunities</div>
                    <div className="text-xs text-gray-600 space-y-1">
                      <div>• Scientific inquiry methods</div>
                      <div>• Geography concepts</div>
                      <div>• Social collaboration</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Achievements</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-gold" />
                    <span>Mastered sight word recognition</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-green-600" />
                    <span>First independent math problem solving</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <PenTool className="w-4 h-4 text-purple-600" />
                    <span>Created original illustrated story</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default LearningEvidence;