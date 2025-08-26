import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MessageCircle, Mic, BookCheck, Zap, Crown, Play } from 'lucide-react';

const DualAITester = () => {
  const [chatMessage, setChatMessage] = useState('');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [assessmentTopic, setAssessmentTopic] = useState('');
  const [responses, setResponses] = useState<any>({});
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});
  const [demoMode, setDemoMode] = useState(false);
  const [usage, setUsage] = useState({
    tier: 'global-citizen',
    used: 45,
    limit: 'unlimited',
    conversations: []
  });

  // Load usage data on component mount
  useEffect(() => {
    const loadUsage = async () => {
      try {
        let response = await fetch('/api/ai/usage');
        if (response.status === 401) {
          setDemoMode(true);
          response = await fetch('/api/ai/demo-usage');
        }
        if (response.ok) {
          const data = await response.json();
          if (data.usage) {
            setUsage((prev: any) => ({ ...prev, ...data.usage }));
          }
        }
      } catch (error) {
        console.log('Using demo mode due to error:', error);
        setDemoMode(true);
      }
    };
    loadUsage();
  }, []);

  const makeRequest = async (endpoint: string, data: any, key: string) => {
    setLoading((prev: any) => ({ ...prev, [key]: true }));
    try {
      // Try the authenticated endpoint first, then fall back to demo
      let response = await fetch(`/api/ai/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      // If authentication fails, automatically use demo endpoint
      if (response.status === 401) {
        console.log(`Using demo endpoint for ${endpoint}`);
        setDemoMode(true);
        response = await fetch(`/api/ai/demo-${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });
      }

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 429) {
          setResponses((prev: any) => ({ 
            ...prev, 
            [key]: { 
              error: errorData.error,
              upgrade: errorData.upgrade,
              usage: errorData.usage
            }
          }));
          return;
        }
        throw new Error(errorData.error || 'Request failed');
      }

      const result = await response.json();
      setResponses((prev: any) => ({ ...prev, [key]: result }));
      
      // Update usage if provided
      if (result.metadata?.usage) {
        setUsage((prev: any) => ({ ...prev, ...result.metadata.usage }));
      }
    } catch (error) {
      setResponses((prev: any) => ({ 
        ...prev, 
        [key]: { 
          error: error instanceof Error ? error.message : 'Unknown error occurred'
        }
      }));
    } finally {
      setLoading((prev: any) => ({ ...prev, [key]: false }));
    }
  };

  const testChat = async () => {
    if (!chatMessage.trim()) return;
    await makeRequest('chat', {
      message: chatMessage,
      context: {
        subject: 'general',
        ageBand: 'ages-6-8'
      }
    }, 'chat');
  };

  const testVoice = async () => {
    if (!voiceTranscript.trim()) return;
    await makeRequest('voice', {
      transcript: voiceTranscript,
      voiceSettings: {
        speed: 1.0,
        voice: 'alloy'
      }
    }, 'voice');
  };

  const testAssess = async () => {
    if (!assessmentTopic.trim()) return;
    await makeRequest('assess', {
      topic: assessmentTopic,
      difficulty: 'medium',
      questionCount: 5,
      format: 'multiple-choice',
      context: {
        ageBand: 'ages-6-8',
        subject: 'general'
      }
    }, 'assess');
  };

  const renderResponse = (key: string) => {
    const response = responses[key];
    if (!response) return null;

    if (response.error) {
      return (
        <Alert className="mt-4">
          <AlertDescription>
            <div className="space-y-2">
              <p className="text-red-600 font-medium">{response.error}</p>
              {response.showLogin && (
                <Button 
                  onClick={() => window.location.href = '/api/auth/demo-login'}
                  className="mt-2"
                >
                  Log In to Test AI Features
                </Button>
              )}
              {response.upgrade && (
                <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-blue-700 dark:text-blue-300 font-medium">
                    {response.upgrade.message}
                  </p>
                  <Button variant="outline" className="mt-2">
                    Upgrade Subscription
                  </Button>
                </div>
              )}
            </div>
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <div className="mt-4 space-y-3">
        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <p className="text-green-800 dark:text-green-300">
            {key === 'assess' ? 'Assessment Generated!' : response.response}
          </p>
        </div>
        
        {response.metadata && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
              <div className="font-medium">Provider</div>
              <div className="text-gray-600 dark:text-gray-400">
                {response.metadata.provider === 'openai' ? 'GPT-4o' : 'DeepSeek V3'}
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
              <div className="font-medium">Tokens</div>
              <div className="text-gray-600 dark:text-gray-400">{response.metadata.tokens}</div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
              <div className="font-medium">Cost</div>
              <div className="text-gray-600 dark:text-gray-400">${response.metadata.cost}</div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
              <div className="font-medium">Response Time</div>
              <div className="text-gray-600 dark:text-gray-400">~1.2s</div>
            </div>
          </div>
        )}

        {key === 'assess' && response.assessment && (
          <div className="mt-4 p-4 border rounded-lg">
            <h4 className="font-semibold mb-2">{response.assessment.title}</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              {response.assessment.description}
            </p>
            <div className="space-y-2">
              {response.assessment.questions?.slice(0, 2).map((q: any, i: number) => (
                <div key={i} className="p-3 bg-gray-50 dark:bg-gray-800 rounded">
                  <p className="font-medium">{q.question}</p>
                  {q.options && (
                    <div className="mt-2 space-y-1">
                      {q.options.map((option: string, j: number) => (
                        <div key={j} className="text-sm text-gray-600 dark:text-gray-400">
                          {option}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {response.assessment.questions?.length > 2 && (
                <p className="text-sm text-gray-500">
                  ... and {response.assessment.questions.length - 2} more questions
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <h1 className="text-3xl font-bold">Dual AI Integration Demo</h1>
          {demoMode && (
            <Badge variant="outline" className="flex items-center gap-1">
              <Play className="h-3 w-3" />
              Demo Mode
            </Badge>
          )}
        </div>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Test the conversation-based AI system with smart routing between DeepSeek V3.1 and GPT-4o
          {demoMode && " (Running in demo mode with simulated responses)"}
        </p>

        {/* Usage Meter */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {usage.tier === 'global-citizen' ? <Crown className="h-5 w-5 text-yellow-500" /> : <Zap className="h-5 w-5" />}
              Subscription: {usage.tier === 'global-citizen' ? 'Global Citizen' : 'Explorer'}
            </CardTitle>
            <CardDescription>
              Conversation-based usage tracking and smart AI routing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span>Conversations this month</span>
                <Badge variant={usage.limit === 'unlimited' ? 'default' : 'secondary'}>
                  {usage.used} / {usage.limit === 'unlimited' ? '∞' : usage.limit}
                </Badge>
              </div>
              {usage.limit !== 'unlimited' && (
                <Progress value={(usage.used / parseInt(usage.limit)) * 100} className="w-full" />
              )}
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {usage.tier === 'global-citizen' 
                  ? 'Unlimited conversations with full AI features access'
                  : 'Explorer plan: 200 conversations/month, chat + assess features'
                }
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="chat" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="chat" className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4" />
            Chat (Smart Routing)
          </TabsTrigger>
          <TabsTrigger value="voice" className="flex items-center gap-2">
            <Mic className="h-4 w-4" />
            Voice (GPT-4o)
          </TabsTrigger>
          <TabsTrigger value="assess" className="flex items-center gap-2">
            <BookCheck className="h-4 w-4" />
            Assess (DeepSeek)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chat">
          <Card>
            <CardHeader>
              <CardTitle>AI Chat with Smart Routing</CardTitle>
              <CardDescription>
                Educational content routes to DeepSeek V3.1, conversational content routes to GPT-4o
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Ask about math, science, or have a conversation..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                rows={3}
                data-testid="input-chat-message"
              />
              <div className="flex gap-2">
                <Button 
                  onClick={testChat} 
                  disabled={loading.chat || !chatMessage.trim()}
                  data-testid="button-test-chat"
                >
                  {loading.chat ? 'Processing...' : 'Send Message'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setChatMessage('Explain how fractions work')}
                >
                  Example: Math Help
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setChatMessage('Tell me a story about space adventures')}
                >
                  Example: Creative Story
                </Button>
              </div>
              {renderResponse('chat')}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="voice">
          <Card>
            <CardHeader>
              <CardTitle>Voice Conversations (GPT-4o)</CardTitle>
              <CardDescription>
                Natural voice interactions optimized for conversational AI
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Enter voice transcript to test voice conversation..."
                value={voiceTranscript}
                onChange={(e) => setVoiceTranscript(e.target.value)}
                rows={3}
                data-testid="input-voice-transcript"
              />
              <div className="flex gap-2">
                <Button 
                  onClick={testVoice} 
                  disabled={loading.voice || !voiceTranscript.trim()}
                  data-testid="button-test-voice"
                >
                  {loading.voice ? 'Processing...' : 'Process Voice'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setVoiceTranscript('Hey, can you help me with my homework?')}
                >
                  Example: Homework Help
                </Button>
              </div>
              {renderResponse('voice')}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assess">
          <Card>
            <CardHeader>
              <CardTitle>Assessment Generation (DeepSeek V3.1)</CardTitle>
              <CardDescription>
                Structured educational assessments with precise question generation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Enter a topic to generate an assessment..."
                value={assessmentTopic}
                onChange={(e) => setAssessmentTopic(e.target.value)}
                rows={2}
                data-testid="input-assessment-topic"
              />
              <div className="flex gap-2">
                <Button 
                  onClick={testAssess} 
                  disabled={loading.assess || !assessmentTopic.trim()}
                  data-testid="button-test-assess"
                >
                  {loading.assess ? 'Generating...' : 'Generate Assessment'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setAssessmentTopic('Basic addition and subtraction')}
                >
                  Example: Math
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setAssessmentTopic('Solar system planets')}
                >
                  Example: Science
                </Button>
              </div>
              {renderResponse('assess')}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-2">Smart Routing</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Chat messages are automatically routed to the best AI provider based on content type and intent.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-2">Conversation Limits</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Explorer: 200 conversations/month. Global Citizen: Unlimited conversations with all features.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-2">Cost Optimization</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                DeepSeek V3.1 for educational content, GPT-4o for creative and conversational interactions.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DualAITester;