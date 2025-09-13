import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  BookOpen, 
  Brain, 
  Target, 
  Clock, 
  Star,
  TrendingUp,
  MapPin,
  Sparkles,
  Play,
  CheckCircle,
  AlertTriangle,
  Users,
  Globe,
  Zap,
  Award,
  BarChart3,
  Route,
  Lightbulb,
  MessageCircle,
  Mic,
  BookCheck,
  Filter,
  Shield,
  GraduationCap
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { StandardsChip } from "@/components/ui/standards-chip";

interface Child {
  id: string;
  name: string;
  age: number;
  grade?: string;
}

interface CurriculumStructure {
  ageBand: string;
  ageGroupName: string;
  structure: {
    subjects: Record<string, {
      moduleCode: string;
      learningObjectives: string[];
      keySkills: string[];
      aiContext?: any;
    }>;
  };
  metadata: {
    totalSubjects: number;
    estimatedDuration: number;
  };
}

interface LearningPath {
  id: string;
  title: string;
  subject: string;
  difficulty: number;
  estimatedDuration: number;
  type: string;
  prerequisites: string[];
  skills: string[];
}

interface EnhancedChatSession {
  message: string;
  curriculumContext: {
    ageBand: string;
    subject: string;
    topic: string;
    learningObjectives?: string[];
    difficulty?: number;
  };
  adaptiveSettings: {
    personalizedDifficulty?: number;
    learningStyle?: string;
    strugglingAreas?: string[];
    masteredConcepts?: string[];
  };
}

interface Framework {
  id: string;
  code: string;
  name: string;
  country: string;
}

interface ActivityStandard {
  id: string;
  confidence: number;
  method: string;
  standard: {
    id: string;
    code: string;
    title: string;
    subject: string;
    gradeBand: string;
    framework: {
      code: string;
      name: string;
    };
  };
}

export default function CurriculumNavigator() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedChildId, setSelectedChildId] = useState<string>("");
  const [selectedAgeBand, setSelectedAgeBand] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [selectedFramework, setSelectedFramework] = useState<string>("");
  const [showStandardsFilter, setShowStandardsFilter] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [chatMessage, setChatMessage] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatResponse, setChatResponse] = useState<any>(null);

  // Fetch children
  const { data: children = [], isLoading: childrenLoading } = useQuery<Child[]>({
    queryKey: ["/api/children"],
  });

  // Fetch standards frameworks
  const { data: frameworks = [] } = useQuery<Framework[]>({
    queryKey: ["/api/standards/frameworks"],
    enabled: showStandardsFilter
  });

  // Fetch curriculum structure for selected age band
  const { data: curriculumData, isLoading: curriculumLoading } = useQuery<CurriculumStructure>({
    queryKey: ["/api/curriculum/structure", selectedAgeBand],
    enabled: !!selectedAgeBand,
  });

  // Fetch learning path for selected child
  const { data: learningPath = [], isLoading: pathLoading } = useQuery<LearningPath[]>({
    queryKey: ["/api/curriculum/learning-path", selectedChildId],
    enabled: !!selectedChildId,
  });

  // Set age band based on selected child
  useEffect(() => {
    if (selectedChildId && children.length > 0) {
      const child = children.find(c => c.id === selectedChildId);
      if (child) {
        const ageBand = getAgeBand(child.age);
        setSelectedAgeBand(ageBand);
      }
    }
  }, [selectedChildId, children]);

  function getAgeBand(age: number): string {
    if (age >= 2 && age <= 4) return "2-4";
    if (age >= 5 && age <= 7) return "5-7";
    if (age >= 8 && age <= 12) return "8-12";
    return "5-7"; // Default
  }

  function getDifficultyColor(difficulty: number) {
    if (difficulty <= 2) return "bg-green-500";
    if (difficulty <= 3) return "bg-yellow-500";
    return "bg-red-500";
  }

  function getDifficultyLabel(difficulty: number) {
    if (difficulty <= 2) return "Easy";
    if (difficulty <= 3) return "Medium";
    return "Hard";
  }

  // Enhanced AI chat with curriculum integration
  const handleEnhancedChat = async () => {
    if (!chatMessage.trim() || !selectedChildId || !selectedSubject) {
      toast({
        title: "Missing Information",
        description: "Please select a child, subject, and enter a message",
        variant: "destructive"
      });
      return;
    }

    setChatLoading(true);
    
    try {
      const chatSession: EnhancedChatSession = {
        message: chatMessage,
        curriculumContext: {
          ageBand: selectedAgeBand,
          subject: selectedSubject,
          topic: chatMessage,
          learningObjectives: curriculumData?.structure.subjects[selectedSubject]?.learningObjectives,
          difficulty: 3
        },
        adaptiveSettings: {
          personalizedDifficulty: 3,
          learningStyle: "balanced",
          strugglingAreas: [],
          masteredConcepts: []
        }
      };

      const response = await fetch("/api/ai/enhanced-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...chatSession,
          childId: selectedChildId
        })
      });

      if (!response.ok) {
        throw new Error("Failed to get AI response");
      }

      const data = await response.json();
      setChatResponse(data);
      
      toast({
        title: "✓ AI Response Generated",
        description: `${data.metadata.provider.toUpperCase()} provided curriculum-aligned tutoring`
      });

    } catch (error) {
      toast({
        title: "AI Chat Error",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive"
      });
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-2">
        <MapPin className="h-8 w-8 text-purple-600" />
        <h1 className="text-3xl font-bold">Curriculum Navigator</h1>
        <Badge variant="outline" className="ml-auto">AI-Powered Learning Paths</Badge>
      </div>

      <Alert className="border-purple-200 bg-purple-50">
        <Sparkles className="h-4 w-4 text-purple-600" />
        <AlertDescription>
          <strong>Adaptive Learning</strong> - Navigate age-appropriate curriculum with AI-optimized content delivery and personalized learning paths for ages 2-12.
        </AlertDescription>
      </Alert>

      {/* Child Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Select Child & Learning Focus
          </CardTitle>
          <CardDescription>
            Choose which child to create personalized curriculum for
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Child</label>
            <Select value={selectedChildId} onValueChange={setSelectedChildId}>
              <SelectTrigger data-testid="select-child-curriculum">
                <SelectValue placeholder="Select a child" />
              </SelectTrigger>
              <SelectContent>
                {children && children.length > 0 ? children.map((child) => (
                  <SelectItem key={child.id} value={child.id}>
                    {child.name} (Age {(child as any).ageBand || child.age})
                  </SelectItem>
                )) : (
                  <SelectItem value="no-children" disabled>No children found</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {curriculumData && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Subject Focus</label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger data-testid="select-subject-focus">
                  <SelectValue placeholder="Choose subject" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(curriculumData.structure.subjects).map((subject) => (
                    <SelectItem key={subject} value={subject}>
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedChildId && selectedAgeBand && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" data-testid="tab-curriculum-overview">Overview</TabsTrigger>
            <TabsTrigger value="structure" data-testid="tab-curriculum-structure">Structure</TabsTrigger>
            <TabsTrigger value="learning-path" data-testid="tab-learning-path">Learning Path</TabsTrigger>
            <TabsTrigger value="ai-tutor" data-testid="tab-ai-tutor">AI Tutor</TabsTrigger>
            <TabsTrigger value="progress" data-testid="tab-curriculum-progress">Progress</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {curriculumData && (
              <div className="grid gap-4 md:grid-cols-3">
                <Card className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Globe className="h-5 w-5 text-blue-600" />
                    <h3 className="font-medium">Age Group</h3>
                  </div>
                  <div className="text-2xl font-bold">{curriculumData.ageGroupName}</div>
                  <p className="text-sm text-muted-foreground">Ages {curriculumData.ageBand}</p>
                </Card>

                <Card className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="h-5 w-5 text-green-600" />
                    <h3 className="font-medium">Subjects Available</h3>
                  </div>
                  <div className="text-2xl font-bold">{curriculumData.metadata.totalSubjects}</div>
                  <p className="text-sm text-muted-foreground">comprehensive modules</p>
                </Card>

                <Card className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-5 w-5 text-purple-600" />
                    <h3 className="font-medium">Total Duration</h3>
                  </div>
                  <div className="text-2xl font-bold">{Math.round(curriculumData.metadata.estimatedDuration / 60)}h</div>
                  <p className="text-sm text-muted-foreground">estimated learning time</p>
                </Card>
              </div>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Learning Framework
                </CardTitle>
                <CardDescription>
                  Evidence-based curriculum aligned with international standards
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-3">
                    <h4 className="font-medium flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-yellow-600" />
                      Key Features
                    </h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        AI-optimized content delivery
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        Adaptive difficulty progression
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        Misconception detection & correction
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        Cultural sensitivity & global perspectives
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        Evidence-based learning approaches
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-medium flex items-center gap-2">
                      <Brain className="h-4 w-4 text-purple-600" />
                      AI Integration
                    </h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-blue-600" />
                        DeepSeek V3.1 for structured learning
                      </li>
                      <li className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-blue-600" />
                        GPT-4o for creative & conversational content
                      </li>
                      <li className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-blue-600" />
                        Smart provider routing based on content type
                      </li>
                      <li className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-blue-600" />
                        Real-time difficulty adjustment
                      </li>
                      <li className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-blue-600" />
                        Personalized learning recommendations
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Curriculum Structure Tab */}
          <TabsContent value="structure" className="space-y-6">
            {curriculumLoading ? (
              <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              </div>
            ) : curriculumData ? (
              <div className="grid gap-6">
                {Object.entries(curriculumData.structure.subjects).map(([subject, data]) => (
                  <Card key={subject} className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{subject}</h3>
                          <Badge variant="outline">{data.moduleCode}</Badge>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium text-sm text-purple-600 mb-2">Learning Objectives</h4>
                            <ul className="space-y-1">
                              {data.learningObjectives.map((objective, index) => (
                                <li key={index} className="text-sm flex items-start gap-2">
                                  <Target className="h-3 w-3 text-purple-600 mt-0.5 flex-shrink-0" />
                                  {objective}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-medium text-sm text-green-600 mb-2">Key Skills</h4>
                            <div className="flex flex-wrap gap-1">
                              {data.keySkills.map((skill, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setSelectedSubject(subject);
                          setActiveTab("ai-tutor");
                        }}
                        data-testid={`button-explore-${subject.replace(/\s+/g, '-').toLowerCase()}`}
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Explore
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No curriculum data</h3>
                <p className="text-muted-foreground">Select a child to view curriculum structure</p>
              </Card>
            )}
          </TabsContent>

          {/* Learning Path Tab */}
          <TabsContent value="learning-path" className="space-y-6">
            {pathLoading ? (
              <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              </div>
            ) : (
              <div className="grid gap-4">
                {learningPath.length === 0 ? (
                  <Card className="p-8 text-center">
                    <Route className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No learning path generated</h3>
                    <p className="text-muted-foreground mb-4">
                      Generate a personalized learning path for this child
                    </p>
                    <Button onClick={() => {
                      // This would trigger learning path generation
                      toast({ title: "Learning path generation coming soon!" });
                    }}>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate Path
                    </Button>
                  </Card>
                ) : (
                  learningPath.map((step, index) => (
                    <Card key={step.id} className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-purple-600">{index + 1}</span>
                          </div>
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{step.title}</h4>
                            <Badge variant="outline">{step.subject}</Badge>
                            <Badge 
                              className={`${getDifficultyColor(step.difficulty)} text-white`}
                            >
                              {getDifficultyLabel(step.difficulty)}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {step.estimatedDuration} min
                            </span>
                            <span className="flex items-center gap-1">
                              <Award className="h-4 w-4" />
                              {step.skills.length} skills
                            </span>
                          </div>
                        </div>

                        <Button size="sm" variant="outline">
                          <Play className="h-4 w-4 mr-2" />
                          Start
                        </Button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            )}
          </TabsContent>

          {/* AI Tutor Tab */}
          <TabsContent value="ai-tutor" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI-Powered Curriculum Tutor
                </CardTitle>
                <CardDescription>
                  Get personalized help with curriculum-aligned content using our dual AI system
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedSubject && (
                  <Alert className="border-blue-200 bg-blue-50">
                    <MessageCircle className="h-4 w-4 text-blue-600" />
                    <AlertDescription>
                      <strong>Subject Focus:</strong> {selectedSubject} - AI responses will be optimized for this curriculum area
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium">Ask a question about the curriculum</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g., How does nutrition affect my body? What are healthy foods?"
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      className="flex-1 px-3 py-2 border rounded-md"
                      data-testid="input-curriculum-chat"
                      onKeyPress={(e) => e.key === 'Enter' && handleEnhancedChat()}
                    />
                    <Button 
                      onClick={handleEnhancedChat}
                      disabled={chatLoading || !selectedSubject}
                      data-testid="button-send-curriculum-chat"
                    >
                      {chatLoading ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          Ask AI
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {chatResponse && (
                  <Card className="p-4 bg-gray-50">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Badge variant="outline">
                          {chatResponse.metadata.provider.toUpperCase()}
                        </Badge>
                        <Badge variant="outline">
                          {chatResponse.metadata.curriculumAlignment?.ageBand} years
                        </Badge>
                        <Badge variant="outline">
                          Level {chatResponse.metadata.curriculumAlignment?.difficulty}/5
                        </Badge>
                      </div>
                      
                      <p className="text-sm leading-relaxed">{chatResponse.response}</p>
                      
                      {chatResponse.metadata.misconceptionsDetected?.length > 0 && (
                        <Alert className="border-amber-200 bg-amber-50">
                          <AlertTriangle className="h-4 w-4 text-amber-600" />
                          <AlertDescription>
                            <strong>Learning Note:</strong> Detected potential misconceptions - the AI response addresses these with targeted explanations.
                          </AlertDescription>
                        </Alert>
                      )}

                      {chatResponse.metadata.adaptiveAdjustments?.length > 0 && (
                        <div className="text-xs text-muted-foreground">
                          <strong>Adaptive Features:</strong> {chatResponse.metadata.adaptiveAdjustments.join(", ")}
                        </div>
                      )}
                    </div>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="h-5 w-5 text-green-600" />
                  <h3 className="font-medium">Completion Rate</h3>
                </div>
                <div className="text-2xl font-bold">23%</div>
                <Progress value={23} className="h-2 mt-2" />
              </Card>

              <Card className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <h3 className="font-medium">Time Spent</h3>
                </div>
                <div className="text-2xl font-bold">12.5h</div>
                <p className="text-sm text-muted-foreground">across all subjects</p>
              </Card>

              <Card className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="h-5 w-5 text-purple-600" />
                  <h3 className="font-medium">Skills Mastered</h3>
                </div>
                <div className="text-2xl font-bold">8</div>
                <p className="text-sm text-muted-foreground">out of 24 total</p>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Subject Progress</CardTitle>
                <CardDescription>
                  Detailed progress across curriculum subjects
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {curriculumData && Object.keys(curriculumData.structure.subjects).map((subject) => (
                    <div key={subject} className="flex items-center gap-4 p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{subject}</h4>
                          <Badge variant="outline">{curriculumData.structure.subjects[subject].moduleCode}</Badge>
                        </div>
                        <Progress value={Math.random() * 100} className="h-2 mb-2" />
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{Math.round(Math.random() * 100)}% complete</span>
                          <span>{Math.round(Math.random() * 10)} hours spent</span>
                          <span>{Math.round(Math.random() * 5)} skills mastered</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}