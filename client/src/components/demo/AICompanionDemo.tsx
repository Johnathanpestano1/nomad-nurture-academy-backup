import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Sparkles, MessageSquare, Mic, History, User } from 'lucide-react';
import { Link } from 'wouter';

export const AICompanionDemo: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-gradient-to-br from-purple-500 to-blue-600 rounded-2xl shadow-xl">
              <Sparkles className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Modern AI Chat Interface Components
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Child-friendly AI chat components with dual model support, tier-based access control, 
            voice interactions, and educational context integration.
          </p>
        </div>

        {/* Component Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {/* AICompanionChat */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-5 h-5 text-blue-500" />
                <CardTitle className="text-lg">AICompanionChat</CardTitle>
              </div>
              <Badge className="w-fit bg-blue-100 text-blue-700">Main Component</Badge>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Complete chat interface with message bubbles, typing indicators, 
                model switching, and educational context display.
              </p>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• Child-friendly design with bright colors</li>
                <li>• Real-time message exchange</li>
                <li>• Educational context integration</li>
                <li>• Tier-based feature access</li>
              </ul>
            </CardContent>
          </Card>

          {/* ModelIndicator */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">AI</span>
                </div>
                <CardTitle className="text-lg">ModelIndicator</CardTitle>
              </div>
              <Badge className="w-fit bg-purple-100 text-purple-700">Visual Feedback</Badge>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Visual indicators showing which AI model is responding 
                with animated status and processing states.
              </p>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• DeepSeek & GPT-4o model indicators</li>
                <li>• Animated processing states</li>
                <li>• Voice/text mode indicators</li>
                <li>• Customizable sizes</li>
              </ul>
            </CardContent>
          </Card>

          {/* UsageMeter */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-5 h-5 bg-green-500 rounded-full relative overflow-hidden">
                  <div className="absolute bottom-0 left-0 w-full h-3/4 bg-green-600"></div>
                </div>
                <CardTitle className="text-lg">UsageMeter</CardTitle>
              </div>
              <Badge className="w-fit bg-green-100 text-green-700">Monitoring</Badge>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Real-time conversation counter with tier limits, 
                usage warnings, and upgrade prompts.
              </p>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• Tier-based limit enforcement</li>
                <li>• Progress visualization</li>
                <li>• Usage warnings at 80% & 90%</li>
                <li>• Upgrade flow integration</li>
              </ul>
            </CardContent>
          </Card>

          {/* VoiceControls */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2 mb-2">
                <Mic className="w-5 h-5 text-red-500" />
                <CardTitle className="text-lg">VoiceControls</CardTitle>
              </div>
              <Badge className="w-fit bg-red-100 text-red-700">Interactive</Badge>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Push-to-talk button with voice activity visualization, 
                recording timer, and audio processing feedback.
              </p>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• Push-to-talk recording</li>
                <li>• Real-time volume meter</li>
                <li>• Recording time limits</li>
                <li>• Processing indicators</li>
              </ul>
            </CardContent>
          </Card>

          {/* ConversationHistory */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2 mb-2">
                <History className="w-5 h-5 text-indigo-500" />
                <CardTitle className="text-lg">ConversationHistory</CardTitle>
              </div>
              <Badge className="w-fit bg-indigo-100 text-indigo-700">Archive</Badge>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Scrollable chat history with educational context, 
                search functionality, and session grouping.
              </p>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• Searchable conversation archive</li>
                <li>• Educational context tracking</li>
                <li>• Date-based grouping</li>
                <li>• Session replay capability</li>
              </ul>
            </CardContent>
          </Card>

          {/* AIPersonalitySelector */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2 mb-2">
                <User className="w-5 h-5 text-orange-500" />
                <CardTitle className="text-lg">PersonalitySelector</CardTitle>
              </div>
              <Badge className="w-fit bg-orange-100 text-orange-700">Customization</Badge>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Choose AI companion personality with tier-based access 
                to different teaching styles and interaction modes.
              </p>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• 8 unique AI personalities</li>
                <li>• Tier-based unlocking system</li>
                <li>• Educational Pioneer exclusive</li>
                <li>• Custom teaching styles</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Features Overview */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-purple-500" />
              Key Features
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <h4 className="font-semibold text-sm text-gray-900 mb-2">Child-Friendly Design</h4>
                <ul className="text-xs text-gray-600 space-y-1">
                  <li>• Bright colors and animations</li>
                  <li>• Playful emoji and icons</li>
                  <li>• Simple, clear language</li>
                  <li>• Touch-friendly interface</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-sm text-gray-900 mb-2">Dual Model Support</h4>
                <ul className="text-xs text-gray-600 space-y-1">
                  <li>• DeepSeek V3 integration</li>
                  <li>• GPT-4o premium access</li>
                  <li>• Model switching indicators</li>
                  <li>• Priority routing system</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-sm text-gray-900 mb-2">Tier-Based Access</h4>
                <ul className="text-xs text-gray-600 space-y-1">
                  <li>• Explorer: 200 conv/month</li>
                  <li>• Global Citizen: Unlimited</li>
                  <li>• Academic: Priority routing</li>
                  <li>• Pioneer: Custom personalities</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-sm text-gray-900 mb-2">Safety Controls</h4>
                <ul className="text-xs text-gray-600 space-y-1">
                  <li>• Parental control integration</li>
                  <li>• Content filtering</li>
                  <li>• Session time limits</li>
                  <li>• Usage notifications</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Technical Implementation */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="text-xl">Technical Implementation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-sm text-gray-900 mb-3">Component Architecture</h4>
                <div className="bg-gray-50 rounded-lg p-4 text-xs font-mono">
                  <div className="text-blue-600">client/src/components/chat/</div>
                  <div className="ml-2 space-y-1 text-gray-700">
                    <div>├── AICompanionChat.tsx</div>
                    <div>├── ModelIndicator.tsx</div>
                    <div>├── UsageMeter.tsx</div>
                    <div>├── VoiceControls.tsx</div>
                    <div>├── ConversationHistory.tsx</div>
                    <div>├── AIPersonalitySelector.tsx</div>
                    <div>└── index.ts</div>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-sm text-gray-900 mb-3">Technology Stack</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">React + TypeScript</Badge>
                    <span className="text-xs text-gray-600">Component framework</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">shadcn/ui + Tailwind</Badge>
                    <span className="text-xs text-gray-600">Design system</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">Framer Motion</Badge>
                    <span className="text-xs text-gray-600">Animations</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">Web Audio API</Badge>
                    <span className="text-xs text-gray-600">Voice controls</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="text-center">
          <div className="bg-gradient-to-r from-purple-500 to-blue-600 text-white rounded-2xl p-8 shadow-xl">
            <h2 className="text-2xl font-bold mb-4">Ready to Experience the AI Chat Interface?</h2>
            <p className="text-purple-100 mb-6">
              Explore the interactive demo to see how these components work together 
              to create an engaging learning experience for children.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100">
                <ExternalLink className="w-4 h-4 mr-2" />
                View Live Demo
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-purple-600">
                <MessageSquare className="w-4 h-4 mr-2" />
                Try Interactive Chat
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};