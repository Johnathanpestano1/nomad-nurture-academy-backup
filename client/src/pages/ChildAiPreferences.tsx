import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Bot, 
  Volume2, 
  Settings, 
  Brain, 
  Heart,
  VolumeX,
  Mic,
  User,
  Sparkles,
  Shield,
  Save,
  RotateCcw
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AiPreferences {
  preferredModel?: "deepseek" | "openai" | "auto";
  conversationStyle?: "friendly" | "formal" | "playful" | "encouraging";
  voiceSettings?: {
    speed?: number;
    pitch?: number;
    voice?: string;
    enabled?: boolean;
  };
  learningPreferences?: {
    explanationDepth?: "simple" | "detailed" | "comprehensive";
    encouragementLevel?: "minimal" | "moderate" | "high";
    challengeLevel?: "easy" | "medium" | "hard";
    interactionFrequency?: "low" | "medium" | "high";
  };
  contentFilters?: {
    maxComplexity?: number;
    avoidTopics?: string[];
    culturalConsiderations?: string[];
  };
}

interface Child {
  id: string;
  name: string;
  age: number;
  grade?: string;
  aiPreferences?: AiPreferences;
}

export default function ChildAiPreferences() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedChildId, setSelectedChildId] = useState<string>("");
  const [preferences, setPreferences] = useState<AiPreferences>({});

  // Fetch children
  const { data: children = [], isLoading: childrenLoading } = useQuery<Child[]>({
    queryKey: ["/api/children"],
  });

  // Fetch child AI preferences
  const { data: childPreferences, isLoading: preferencesLoading } = useQuery({
    queryKey: ["/api/children", selectedChildId, "ai-preferences"],
    enabled: !!selectedChildId,
  });

  // Update preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: async (data: { childId: string; preferences: AiPreferences }) => {
      const response = await fetch(`/api/children/${data.childId}/ai-preferences`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data.preferences),
      });
      if (!response.ok) throw new Error("Failed to update AI preferences");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "✓ AI preferences updated successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/children"] });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to update preferences", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  // Load preferences when child is selected
  useEffect(() => {
    if (selectedChildId && childPreferences) {
      // Handle both direct child data and API response with { data: child } structure
      const childData = childPreferences.data || childPreferences;
      setPreferences(childData?.aiPreferences || {});
    }
  }, [selectedChildId, childPreferences]);

  const updatePreference = (path: string, value: any) => {
    setPreferences(prev => {
      const newPrefs = { ...prev };
      const pathArray = path.split('.');
      let current = newPrefs as any;
      
      for (let i = 0; i < pathArray.length - 1; i++) {
        if (!current[pathArray[i]]) {
          current[pathArray[i]] = {};
        }
        current = current[pathArray[i]];
      }
      
      current[pathArray[pathArray.length - 1]] = value;
      return newPrefs;
    });
  };

  const resetToDefaults = () => {
    setPreferences({
      preferredModel: "auto",
      conversationStyle: "friendly",
      voiceSettings: {
        speed: 1.0,
        pitch: 1.0,
        voice: "default",
        enabled: true
      },
      learningPreferences: {
        explanationDepth: "simple",
        encouragementLevel: "moderate",
        challengeLevel: "medium",
        interactionFrequency: "medium"
      },
      contentFilters: {
        maxComplexity: 5,
        avoidTopics: [],
        culturalConsiderations: []
      }
    });
  };

  const savePreferences = () => {
    if (!selectedChildId) return;
    updatePreferencesMutation.mutate({ childId: selectedChildId, preferences });
  };

  if (childrenLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Settings className="h-8 w-8 text-purple-600" />
        <h1 className="text-3xl font-bold">Child AI Preferences</h1>
      </div>

      <Alert className="border-purple-200 bg-purple-50">
        <Sparkles className="h-4 w-4 text-purple-600" />
        <AlertDescription>
          <strong>Personalized AI Learning</strong> - Configure how AI tutors interact with each child based on their learning style, age, and preferences.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Select Child</CardTitle>
          <CardDescription>
            Choose which child's AI preferences you want to configure
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedChildId} onValueChange={setSelectedChildId}>
            <SelectTrigger data-testid="select-child">
              <SelectValue placeholder="Select a child" />
            </SelectTrigger>
            <SelectContent>
              {children && children.length > 0 ? children.map((child) => (
                <SelectItem key={child.id} value={child.id}>
                  {child.name} (Age {child.age})
                </SelectItem>
              )) : (
                <SelectItem value="no-children" disabled>No children found</SelectItem>
              )}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedChildId && (
        <Tabs defaultValue="model" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="model" data-testid="tab-model">AI Model</TabsTrigger>
            <TabsTrigger value="conversation" data-testid="tab-conversation">Conversation</TabsTrigger>
            <TabsTrigger value="voice" data-testid="tab-voice">Voice Settings</TabsTrigger>
            <TabsTrigger value="learning" data-testid="tab-learning">Learning Style</TabsTrigger>
            <TabsTrigger value="safety" data-testid="tab-safety">Safety & Filters</TabsTrigger>
          </TabsList>

          <TabsContent value="model" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Model Preferences
                </CardTitle>
                <CardDescription>
                  Choose which AI model to use for different types of interactions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="preferred-model">Preferred AI Model</Label>
                  <Select 
                    value={preferences.preferredModel || "auto"} 
                    onValueChange={(value) => updatePreference("preferredModel", value)}
                  >
                    <SelectTrigger data-testid="select-preferred-model">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto (Smart Routing)</SelectItem>
                      <SelectItem value="deepseek">DeepSeek V3.1 (Educational Focus)</SelectItem>
                      <SelectItem value="openai">GPT-4o (Conversational)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    Auto routing uses DeepSeek for structured learning and GPT-4o for conversations
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <Card className="p-4">
                    <h4 className="font-medium mb-2">Auto Routing (Recommended)</h4>
                    <ul className="text-sm space-y-1">
                      <li>✓ Best of both models</li>
                      <li>✓ Cost optimized</li>
                      <li>✓ Task-specific routing</li>
                    </ul>
                  </Card>

                  <Card className="p-4">
                    <h4 className="font-medium mb-2">DeepSeek V3.1</h4>
                    <ul className="text-sm space-y-1">
                      <li>✓ Educational content</li>
                      <li>✓ Structured lessons</li>
                      <li>✓ Lower cost</li>
                    </ul>
                  </Card>

                  <Card className="p-4">
                    <h4 className="font-medium mb-2">GPT-4o</h4>
                    <ul className="text-sm space-y-1">
                      <li>✓ Natural conversation</li>
                      <li>✓ Creative tasks</li>
                      <li>✓ Voice optimized</li>
                    </ul>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="conversation" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5" />
                  Conversation Style
                </CardTitle>
                <CardDescription>
                  Adjust how the AI tutor communicates with your child
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="conversation-style">Communication Style</Label>
                  <Select 
                    value={preferences.conversationStyle || "friendly"} 
                    onValueChange={(value) => updatePreference("conversationStyle", value)}
                  >
                    <SelectTrigger data-testid="select-conversation-style">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="playful">Playful & Fun</SelectItem>
                      <SelectItem value="friendly">Friendly & Warm</SelectItem>
                      <SelectItem value="encouraging">Encouraging & Supportive</SelectItem>
                      <SelectItem value="formal">Formal & Structured</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Encouragement Level</Label>
                    <Select 
                      value={preferences.learningPreferences?.encouragementLevel || "moderate"} 
                      onValueChange={(value) => updatePreference("learningPreferences.encouragementLevel", value)}
                    >
                      <SelectTrigger data-testid="select-encouragement-level">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minimal">Minimal</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Interaction Frequency</Label>
                    <Select 
                      value={preferences.learningPreferences?.interactionFrequency || "medium"} 
                      onValueChange={(value) => updatePreference("learningPreferences.interactionFrequency", value)}
                    >
                      <SelectTrigger data-testid="select-interaction-frequency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Let child work independently</SelectItem>
                        <SelectItem value="medium">Moderate check-ins</SelectItem>
                        <SelectItem value="high">Frequent guidance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="voice" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Volume2 className="h-5 w-5" />
                  Voice & Audio Settings
                </CardTitle>
                <CardDescription>
                  Configure voice interaction preferences for AI conversations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Voice Interactions</Label>
                    <p className="text-sm text-muted-foreground">
                      Allow your child to speak with the AI tutor
                    </p>
                  </div>
                  <Switch 
                    checked={preferences.voiceSettings?.enabled ?? true}
                    onCheckedChange={(checked) => updatePreference("voiceSettings.enabled", checked)}
                    data-testid="switch-voice-enabled"
                  />
                </div>

                {preferences.voiceSettings?.enabled !== false && (
                  <>
                    <div className="space-y-3">
                      <Label>Voice Speed: {preferences.voiceSettings?.speed || 1.0}x</Label>
                      <Slider
                        value={[preferences.voiceSettings?.speed || 1.0]}
                        onValueChange={([value]) => updatePreference("voiceSettings.speed", value)}
                        min={0.5}
                        max={2.0}
                        step={0.1}
                        className="w-full"
                        data-testid="slider-voice-speed"
                      />
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Slower</span>
                        <span>Normal</span>
                        <span>Faster</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label>Voice Pitch: {preferences.voiceSettings?.pitch || 1.0}x</Label>
                      <Slider
                        value={[preferences.voiceSettings?.pitch || 1.0]}
                        onValueChange={([value]) => updatePreference("voiceSettings.pitch", value)}
                        min={0.5}
                        max={2.0}
                        step={0.1}
                        className="w-full"
                        data-testid="slider-voice-pitch"
                      />
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Lower</span>
                        <span>Normal</span>
                        <span>Higher</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Voice Character</Label>
                      <Select 
                        value={preferences.voiceSettings?.voice || "default"} 
                        onValueChange={(value) => updatePreference("voiceSettings.voice", value)}
                      >
                        <SelectTrigger data-testid="select-voice-character">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="default">Default (Neutral)</SelectItem>
                          <SelectItem value="friendly">Friendly Teacher</SelectItem>
                          <SelectItem value="energetic">Energetic Coach</SelectItem>
                          <SelectItem value="calm">Calm Guide</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="learning" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5" />
                  Learning Preferences
                </CardTitle>
                <CardDescription>
                  Customize the learning experience to match your child's style
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Explanation Depth</Label>
                    <Select 
                      value={preferences.learningPreferences?.explanationDepth || "simple"} 
                      onValueChange={(value) => updatePreference("learningPreferences.explanationDepth", value)}
                    >
                      <SelectTrigger data-testid="select-explanation-depth">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="simple">Simple & Concise</SelectItem>
                        <SelectItem value="detailed">Detailed Explanations</SelectItem>
                        <SelectItem value="comprehensive">Comprehensive Deep-Dives</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Challenge Level</Label>
                    <Select 
                      value={preferences.learningPreferences?.challengeLevel || "medium"} 
                      onValueChange={(value) => updatePreference("learningPreferences.challengeLevel", value)}
                    >
                      <SelectTrigger data-testid="select-challenge-level">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy (Build Confidence)</SelectItem>
                        <SelectItem value="medium">Medium (Balanced Growth)</SelectItem>
                        <SelectItem value="hard">Hard (Push Boundaries)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Content Complexity: {preferences.contentFilters?.maxComplexity || 5}/10</Label>
                  <Slider
                    value={[preferences.contentFilters?.maxComplexity || 5]}
                    onValueChange={([value]) => updatePreference("contentFilters.maxComplexity", value)}
                    min={1}
                    max={10}
                    step={1}
                    className="w-full"
                    data-testid="slider-complexity"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Simple</span>
                    <span>Age-Appropriate</span>
                    <span>Advanced</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="safety" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Safety & Content Filters
                </CardTitle>
                <CardDescription>
                  Set content guidelines and safety preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="avoid-topics">Topics to Avoid (Optional)</Label>
                    <Textarea
                      id="avoid-topics"
                      placeholder="Enter topics separated by commas (e.g., violence, scary content)"
                      value={preferences.contentFilters?.avoidTopics?.join(", ") || ""}
                      onChange={(e) => updatePreference("contentFilters.avoidTopics", 
                        e.target.value.split(",").map(s => s.trim()).filter(s => s)
                      )}
                      data-testid="textarea-avoid-topics"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cultural-considerations">Cultural Considerations (Optional)</Label>
                    <Textarea
                      id="cultural-considerations"
                      placeholder="Any cultural, religious, or family values to consider"
                      value={preferences.contentFilters?.culturalConsiderations?.join(", ") || ""}
                      onChange={(e) => updatePreference("contentFilters.culturalConsiderations", 
                        e.target.value.split(",").map(s => s.trim()).filter(s => s)
                      )}
                      data-testid="textarea-cultural-considerations"
                    />
                  </div>
                </div>

                <Alert>
                  <Shield className="h-4 w-4" />
                  <AlertDescription>
                    All AI interactions are monitored and filtered for age-appropriate content. These settings provide additional customization for your family's specific needs.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          <div className="flex justify-between">
            <Button 
              variant="outline" 
              onClick={resetToDefaults}
              disabled={updatePreferencesMutation.isPending}
              data-testid="button-reset-defaults"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset to Defaults
            </Button>

            <Button 
              onClick={savePreferences}
              disabled={updatePreferencesMutation.isPending || !selectedChildId}
              data-testid="button-save-preferences"
            >
              {updatePreferencesMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Preferences
                </>
              )}
            </Button>
          </div>
        </Tabs>
      )}
    </div>
  );
}