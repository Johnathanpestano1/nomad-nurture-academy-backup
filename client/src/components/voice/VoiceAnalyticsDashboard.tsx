import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import {
  TrendingUp,
  Mic,
  Volume2,
  Star,
  Brain,
  Clock,
  Award,
  MessageCircle,
  Sparkles,
  Download,
  Eye
} from "lucide-react";
import type { SubscriptionTier } from "@/../../shared/subscription-types";

interface VoiceAnalyticsDashboardProps {
  childId: string;
  tier: SubscriptionTier;
}

interface VoiceInsights {
  totalInteractions: number;
  averageSessionLength: number;
  favoriteVoices: string[];
  topicsDiscussed: string[];
  progressMetrics: {
    speechClarity: number;
    vocabularyGrowth: number;
    conversationLength: number;
  };
  recommendations: string[];
}

interface VoiceInteraction {
  id: string;
  timestamp: string;
  type: 'stt' | 'tts';
  content: string;
  voice: string;
  duration: number;
  subject: string;
}

export default function VoiceAnalyticsDashboard({ childId, tier }: VoiceAnalyticsDashboardProps) {
  const { toast } = useToast();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'all'>('week');

  // Fetch voice insights
  const { data: insights, isLoading: insightsLoading } = useQuery({
    queryKey: [`/api/voice/insights/${childId}`, { tier }],
    enabled: tier === 'premium' || tier === 'family'
  });

  // Fetch voice interaction history
  const { data: historyData, isLoading: historyLoading } = useQuery({
    queryKey: [`/api/voice/history/${childId}`, { tier, limit: 100 }],
    enabled: tier === 'free' || tier === 'premium' || tier === 'family'
  });

  const voiceUsageData = [
    { name: 'Alex (Friendly)', value: 35, color: '#8884d8' },
    { name: 'Nova (Energetic)', value: 28, color: '#82ca9d' },
    { name: 'Shimmer (Playful)', value: 22, color: '#ffc658' },
    { name: 'Echo (Calm)', value: 15, color: '#ff7c7c' }
  ];

  const weeklyProgressData = [
    { day: 'Mon', interactions: 12, minutes: 45 },
    { day: 'Tue', interactions: 15, minutes: 38 },
    { day: 'Wed', interactions: 8, minutes: 32 },
    { day: 'Thu', interactions: 18, minutes: 52 },
    { day: 'Fri', interactions: 14, minutes: 41 },
    { day: 'Sat', interactions: 22, minutes: 67 },
    { day: 'Sun', interactions: 16, minutes: 48 }
  ];

  const exportData = () => {
    const exportContent = {
      insights,
      history: historyData?.history,
      exportDate: new Date().toISOString(),
      timeRange
    };
    
    const blob = new Blob([JSON.stringify(exportContent, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voice-analytics-${childId}-${timeRange}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Data Exported! 📊",
      description: "Voice analytics data has been downloaded.",
    });
  };

  if (tier !== 'explorer' && tier !== 'global_citizen') {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <Sparkles className="w-12 h-12 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Voice Analytics</h3>
          <p className="text-gray-500 mb-4">
            Upgrade to Explorer or Global Citizen to unlock voice interaction insights!
          </p>
          <Button className="bg-gradient-to-r from-purple-500 to-pink-500">
            Upgrade Now
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6" data-testid="voice-analytics-dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Mic className="w-6 h-6 text-purple-500" />
            Voice Analytics
          </h2>
          <p className="text-gray-600 mt-1">
            Insights into voice learning progress and interactions
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
            <Star className="w-3 h-3 mr-1" />
            {tier === 'free' ? 'Free Plan' : tier === 'premium' ? 'Premium Plan' : 'Family Plan'}
          </Badge>
          <Button variant="outline" onClick={exportData} data-testid="export-data-button">
            <Download className="w-4 h-4 mr-2" />
            Export Data
          </Button>
        </div>
      </div>

      {/* Global Citizen Exclusive Insights */}
      {(tier === 'premium' || tier === 'family') && insights && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Interactions</p>
                  <p className="text-2xl font-bold text-blue-500">{insights.totalInteractions}</p>
                </div>
                <MessageCircle className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Avg Session</p>
                  <p className="text-2xl font-bold text-green-500">{insights.averageSessionLength}m</p>
                </div>
                <Clock className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Speech Clarity</p>
                  <p className="text-2xl font-bold text-purple-500">{insights.progressMetrics.speechClarity}%</p>
                </div>
                <Volume2 className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">New Words/Week</p>
                  <p className="text-2xl font-bold text-yellow-500">{insights.progressMetrics.vocabularyGrowth}</p>
                </div>
                <Brain className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Analytics Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="voices">Voice Usage</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Weekly Activity Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Weekly Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weeklyProgressData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="interactions" fill="#8884d8" name="Interactions" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Favorite Topics */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Star className="w-5 h-5" />
                  Favorite Learning Topics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {insights?.topicsDiscussed?.slice(0, 5).map((topic, index) => (
                    <div key={topic} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{topic}</span>
                      <div className="flex items-center gap-2">
                        <Progress value={85 - index * 15} className="w-20" />
                        <span className="text-xs text-gray-500">{85 - index * 15}%</span>
                      </div>
                    </div>
                  )) || (
                    <p className="text-sm text-gray-500">No topic data available yet.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Global Citizen Recommendations */}
          {(tier === 'premium' || tier === 'family') && insights?.recommendations && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  AI Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {insights.recommendations.map((recommendation, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold text-blue-600">{index + 1}</span>
                      </div>
                      <p className="text-sm text-gray-700">{recommendation}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Progress Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Learning Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Speech Clarity</span>
                    <span className="text-sm text-gray-500">{insights?.progressMetrics?.speechClarity || 85}%</span>
                  </div>
                  <Progress value={insights?.progressMetrics?.speechClarity || 85} />
                </div>
                
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Conversation Length</span>
                    <span className="text-sm text-gray-500">{insights?.progressMetrics?.conversationLength || 23} words avg</span>
                  </div>
                  <Progress value={(insights?.progressMetrics?.conversationLength || 23) * 2} />
                </div>
                
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Vocabulary Growth</span>
                    <span className="text-sm text-gray-500">{insights?.progressMetrics?.vocabularyGrowth || 15} words/week</span>
                  </div>
                  <Progress value={(insights?.progressMetrics?.vocabularyGrowth || 15) * 3} />
                </div>
              </CardContent>
            </Card>

            {/* Time Spent Learning */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Time Spent Learning</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={weeklyProgressData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="minutes" stroke="#8884d8" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="voices" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Voice Usage Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Favorite Voice Characters</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={voiceUsageData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {voiceUsageData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Voice Preferences */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Voice Preferences</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {insights?.favoriteVoices?.map((voice, index) => (
                    <div key={voice} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                          {index + 1}
                        </div>
                        <span className="font-medium">{voice}</span>
                      </div>
                      <Badge variant="outline">Most Used</Badge>
                    </div>
                  )) || (
                    <p className="text-sm text-gray-500">Voice preference data will appear here.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Recent Voice Interactions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {historyData?.history?.map((interaction: VoiceInteraction) => (
                  <div key={interaction.id} className="flex items-start gap-3 p-3 border rounded-lg">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      interaction.type === 'stt' ? 'bg-blue-100' : 'bg-green-100'
                    }`}>
                      {interaction.type === 'stt' ? (
                        <Mic className="w-4 h-4 text-blue-600" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-green-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{interaction.subject}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(interaction.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">"{interaction.content}"</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>Voice: {interaction.voice}</span>
                        <span>•</span>
                        <span>{interaction.duration}s</span>
                      </div>
                    </div>
                  </div>
                )) || (
                  <p className="text-sm text-gray-500 text-center py-8">
                    Voice interaction history will appear here.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}