import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, 
  Bot, 
  Mic, 
  FileText, 
  CheckCircle2, 
  AlertTriangle,
  Loader2,
  Crown,
  DollarSign,
  Clock,
  Zap
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AiResponse {
  content: string;
  provider: string;
  model: string;
  cost: number;
  requestDurationMs: number;
  interactionType: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

interface TierLimit {
  feature: string;
  limit: number;
  used: number;
  remaining: number;
  percentage: number;
}

export default function AiTestingDemo() {
  const { toast } = useToast();
  const [testContent, setTestContent] = useState("");
  const [responses, setResponses] = useState<Record<string, AiResponse>>({});
  const [selectedChild] = useState("demo-child-1");

  // Mock tier status for demo
  const [tierStatus] = useState({
    currentTier: "freemium",
    limits: [
      { feature: "Daily Tokens", limit: 10000, used: 7500, remaining: 2500, percentage: 75 },
      { feature: "Monthly Tokens", limit: 100000, used: 45000, remaining: 55000, percentage: 45 },
      { feature: "Daily Requests", limit: 20, used: 15, remaining: 5, percentage: 75 },
      { feature: "Monthly Requests", limit: 200, used: 89, remaining: 111, percentage: 44.5 }
    ]
  });

  // Test mutations for different AI interaction types
  const testTextTutoring = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch("/api/ai/demo/text_tutoring", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          childId: selectedChild, 
          content: content || "Explain fractions using pizza slices"
        }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 429) {
          throw new Error(errorData.error || "Rate limit reached. Please try again in a moment.");
        }
        throw new Error(errorData.error || "Failed to test text tutoring");
      }
      return response.json();
    },
    onSuccess: (data: { data: AiResponse }) => {
      setResponses(prev => ({ ...prev, text_tutoring: data.data }));
      toast({ title: "✓ Text tutoring test completed!" });
    },
    onError: (error: Error) => {
      toast({ title: "Text tutoring test failed", description: error.message, variant: "destructive" });
    },
  });

  const testVoiceInteraction = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch("/api/ai/demo/voice_interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          childId: selectedChild, 
          content: content || "Hi! Can you help me with my math homework? I'm having trouble with addition."
        }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 429) {
          throw new Error(errorData.error || "Rate limit reached. Please try again in a moment.");
        }
        throw new Error(errorData.error || "Failed to test voice interaction");
      }
      return response.json();
    },
    onSuccess: (data: { data: AiResponse }) => {
      setResponses(prev => ({ ...prev, voice_interactions: data.data }));
      toast({ title: "✓ Voice interaction test completed!" });
    },
    onError: (error: Error) => {
      toast({ title: "Voice interaction test failed", description: error.message, variant: "destructive" });
    },
  });

  const testAssessment = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch("/api/ai/demo/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          childId: selectedChild, 
          content: content || "Create a simple addition quiz for a 8-year-old"
        }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 429) {
          throw new Error(errorData.error || "Rate limit reached. Please try again in a moment.");
        }
        throw new Error(errorData.error || "Failed to test assessment");
      }
      return response.json();
    },
    onSuccess: (data: { data: AiResponse }) => {
      setResponses(prev => ({ ...prev, assessments: data.data }));
      toast({ title: "✓ Assessment test completed!" });
    },
    onError: (error: Error) => {
      toast({ title: "Assessment test failed", description: error.message, variant: "destructive" });
    },
  });

  const testFeedback = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch("/api/ai/demo/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          childId: selectedChild, 
          content: content || "Student answered: What is 2 + 2? Answer: 5"
        }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 429) {
          throw new Error(errorData.error || "Rate limit reached. Please try again in a moment.");
        }
        throw new Error(errorData.error || "Failed to test feedback");
      }
      return response.json();
    },
    onSuccess: (data: { data: AiResponse }) => {
      setResponses(prev => ({ ...prev, feedback: data.data }));
      toast({ title: "✓ Feedback test completed!" });
    },
    onError: (error: Error) => {
      toast({ title: "Feedback test failed", description: error.message, variant: "destructive" });
    },
  });

  const getInteractionIcon = (type: string) => {
    switch (type) {
      case 'text_tutoring': return <FileText className="h-5 w-5" />;
      case 'voice_interactions': return <Mic className="h-5 w-5" />;
      case 'assessments': return <CheckCircle2 className="h-5 w-5" />;
      case 'feedback': return <Bot className="h-5 w-5" />;
      default: return <Brain className="h-5 w-5" />;
    }
  };

  const getProviderBadge = (provider: string) => {
    const colors = {
      deepseek: "bg-blue-100 text-blue-800",
      openai: "bg-green-100 text-green-800"
    };
    return (
      <Badge className={colors[provider as keyof typeof colors] || "bg-gray-100 text-gray-800"}>
        {provider === 'deepseek' ? 'DeepSeek V3.1' : 'GPT-4o'}
      </Badge>
    );
  };

  const getLimitColor = (percentage: number) => {
    if (percentage >= 90) return "text-red-600";
    if (percentage >= 75) return "text-yellow-600";
    return "text-green-600";
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Zap className="h-8 w-8 text-purple-600" />
        <h1 className="text-3xl font-bold">AI Integration Testing Demo</h1>
      </div>

      <Alert className="border-purple-200 bg-purple-50">
        <Brain className="h-4 w-4 text-purple-600" />
        <AlertDescription>
          <strong>AI Routing Demo</strong> - Test different interaction types to see intelligent routing between DeepSeek V3.1 and GPT-4o providers with real-time tier enforcement.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="testing" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="testing" data-testid="tab-testing">AI Interaction Testing</TabsTrigger>
          <TabsTrigger value="tier-enforcement" data-testid="tab-tier-enforcement">Tier Enforcement</TabsTrigger>
        </TabsList>

        <TabsContent value="testing" className="space-y-6">
          {/* Custom Test Input */}
          <Card>
            <CardHeader>
              <CardTitle>Custom Test Input</CardTitle>
              <CardDescription>
                Enter custom content to test AI responses across different interaction types
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Enter your test content here..."
                value={testContent}
                onChange={(e) => setTestContent(e.target.value)}
                data-testid="textarea-test-content"
              />
            </CardContent>
          </Card>

          {/* Test Buttons */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="h-5 w-5 text-blue-600" />
                <h3 className="font-medium">Text Tutoring</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Routes to <strong>DeepSeek V3.1</strong> for structured educational content
              </p>
              <Button 
                onClick={() => testTextTutoring.mutate(testContent)}
                disabled={testTextTutoring.isPending}
                className="w-full"
                data-testid="button-test-text-tutoring"
              >
                {testTextTutoring.isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" />Testing...</>
                ) : (
                  "Test Text Tutoring"
                )}
              </Button>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Mic className="h-5 w-5 text-green-600" />
                <h3 className="font-medium">Voice Chat</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Routes to <strong>GPT-4o</strong> optimized for natural conversation<br/>
                <span className="text-xs text-orange-600">Note: Demo shows text response - full version would include audio</span>
              </p>
              <Button 
                onClick={() => testVoiceInteraction.mutate(testContent)}
                disabled={testVoiceInteraction.isPending}
                className="w-full"
                data-testid="button-test-voice"
              >
                {testVoiceInteraction.isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" />Testing...</>
                ) : (
                  "Test Voice Chat"
                )}
              </Button>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="h-5 w-5 text-purple-600" />
                <h3 className="font-medium">Assessments</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Routes to <strong>DeepSeek V3.1</strong> for structured assessment generation
              </p>
              <Button 
                onClick={() => testAssessment.mutate(testContent)}
                disabled={testAssessment.isPending}
                className="w-full"
                data-testid="button-test-assessment"
              >
                {testAssessment.isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" />Testing...</>
                ) : (
                  "Test Assessment"
                )}
              </Button>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Bot className="h-5 w-5 text-orange-600" />
                <h3 className="font-medium">AI Feedback</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Routes to <strong>DeepSeek V3.1</strong> for educational feedback
              </p>
              <Button 
                onClick={() => testFeedback.mutate(testContent)}
                disabled={testFeedback.isPending}
                className="w-full"
                data-testid="button-test-feedback"
              >
                {testFeedback.isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" />Testing...</>
                ) : (
                  "Test Feedback"
                )}
              </Button>
            </Card>
          </div>

          {/* Test Results */}
          {Object.keys(responses).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Test Results</CardTitle>
                <CardDescription>
                  Responses from different AI providers showing intelligent routing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {Object.entries(responses).map(([type, response]) => (
                  <div key={type} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getInteractionIcon(type)}
                        <h4 className="font-medium capitalize">{type.replace('_', ' ')}</h4>
                      </div>
                      <div className="flex items-center gap-2">
                        {getProviderBadge(response.provider)}
                        <Badge variant="outline">{response.model}</Badge>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-3 rounded text-sm">
                      <strong>Response:</strong>
                      {type === 'voice_interactions' && (
                        <div className="flex items-center gap-2 mt-1 mb-2">
                          <Mic className="h-4 w-4 text-blue-600" />
                          <span className="text-xs text-blue-600">In production: This would be spoken aloud using text-to-speech</span>
                        </div>
                      )}
                      <p className="mt-1">{response.content}</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span>Cost: ${response.cost.toFixed(6)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-blue-600" />
                        <span>Time: {response.requestDurationMs}ms</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Brain className="h-4 w-4 text-purple-600" />
                        <span>Tokens: {response.usage.totalTokens}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Bot className="h-4 w-4 text-orange-600" />
                        <span>Provider: {response.provider}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="tier-enforcement" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5" />
                Tier Enforcement Demo - Current: <Badge variant="secondary">{tierStatus.currentTier}</Badge>
              </CardTitle>
              <CardDescription>
                Real-time usage tracking and intelligent tier limit enforcement
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                {tierStatus.limits.map((limit, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{limit.feature}</span>
                      <span className={`font-bold ${getLimitColor(limit.percentage)}`}>
                        {limit.percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div 
                        className={`h-2 rounded-full ${
                          limit.percentage >= 90 ? 'bg-red-500' :
                          limit.percentage >= 75 ? 'bg-yellow-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(limit.percentage, 100)}%` }}
                      />
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {limit.used.toLocaleString()} / {limit.limit.toLocaleString()} 
                      ({limit.remaining.toLocaleString()} remaining)
                    </div>
                  </div>
                ))}
              </div>

              <Alert className="border-yellow-200 bg-yellow-50">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription>
                  <strong>Approaching Limits</strong> - You're using 75% of your daily tokens and requests. 
                  <Button variant="link" className="p-0 ml-2 h-auto" data-testid="button-upgrade-tier">
                    Upgrade to Premium for unlimited access →
                  </Button>
                </AlertDescription>
              </Alert>

              <div className="grid gap-4 md:grid-cols-3">
                <Card className="p-4">
                  <h4 className="font-medium mb-2">Explorer (Free)</h4>
                  <ul className="text-sm space-y-1">
                    <li>✓ 2K daily tokens</li>
                    <li>✓ 5 daily requests</li>
                    <li>✓ Basic text tutoring</li>
                    <li>✗ Voice interactions</li>
                    <li>✗ Advanced analytics</li>
                    <li>✗ Multiple curricula</li>
                  </ul>
                  <div className="mt-2 text-xs text-orange-600">
                    Limited features - upgrade for full experience
                  </div>
                </Card>

                <Card className="p-4 border-blue-200">
                  <h4 className="font-medium mb-2">Basic Tier</h4>
                  <ul className="text-sm space-y-1">
                    <li>✓ 50K daily tokens</li>
                    <li>✓ 100 daily requests</li>
                    <li>✓ All interaction types</li>
                    <li>✓ Voice chat</li>
                    <li>✓ Assessment generation</li>
                  </ul>
                </Card>

                <Card className="p-4 border-purple-200">
                  <h4 className="font-medium mb-2">Premium Tier</h4>
                  <ul className="text-sm space-y-1">
                    <li>✓ 200K daily tokens</li>
                    <li>✓ 500 daily requests</li>
                    <li>✓ All features</li>
                    <li>✓ Advanced analytics</li>
                    <li>✓ Priority support</li>
                  </ul>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}