import React from 'react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  TestTube,
  Shield,
  Database,
  Wifi,
  BarChart3,
  Bell,
  Settings,
  MapPin,
  RefreshCw,
  Target
} from 'lucide-react';

export default function FeatureTestingSuite() {
  const newFeatures = [
    {
      id: 'parent-controls',
      title: 'Enhanced Parent Controls',
      description: 'Granular control toggles, screen time management, and family learning philosophy settings',
      route: '/parent-controls',
      icon: Shield,
      category: 'Parent Controls',
      status: 'ready'
    },
    {
      id: 'learning-evidence',
      title: 'Learning Evidence System',
      description: 'Track concrete skills and mastery with portfolio building and evidence collection',
      route: '/learning-evidence/demo-child-1',
      icon: Target,
      category: 'Learning Analytics',
      status: 'ready'
    },
    {
      id: 'balance-reporting',
      title: 'Balance Reporting',
      description: 'Screen vs real-world activity analysis with learning outcomes',
      route: '/balance-reporting/demo-child-1',
      icon: BarChart3,
      category: 'Learning Analytics',
      status: 'ready'
    },
    {
      id: 'parent-notifications',
      title: 'Smart Notifications',
      description: 'Intelligent detection of breakthroughs, patterns, and learning moments',
      route: '/parent-notifications',
      icon: Bell,
      category: 'Parent Features',
      status: 'ready'
    },
    {
      id: 'data-ownership',
      title: 'Data Ownership Center',
      description: 'Complete GDPR/COPPA compliance with export/delete controls',
      route: '/data-ownership',
      icon: Database,
      category: 'Privacy & Data',
      status: 'ready'
    },
    {
      id: 'destination-mode',
      title: 'Destination Mode',
      description: 'Location-specific content for extended offline trips',
      route: '/destination-mode',
      icon: MapPin,
      category: 'Offline Features',
      status: 'ready'
    },
    {
      id: 'sync-queue',
      title: 'Sync Queue Manager',
      description: 'Seamless data preservation and recovery with conflict resolution',
      route: '/sync-queue',
      icon: RefreshCw,
      category: 'Offline Features',
      status: 'ready'
    },
    {
      id: 'offline-testing',
      title: 'Offline Testing Suite',
      description: 'Comprehensive testing for 30+ day offline functionality',
      route: '/offline-testing',
      icon: TestTube,
      category: 'Testing & Validation',
      status: 'ready'
    }
  ];

  const categories = Array.from(new Set(newFeatures.map(f => f.category)));

  return (
    <div className="container max-w-6xl mx-auto p-6 space-y-6" data-testid="feature-testing-suite">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">
          New Features Testing Suite
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Comprehensive offline-first educational platform designed for nomadic families requiring 
          30+ day offline capability with complete parent control and data ownership.
        </p>
        <div className="flex justify-center gap-4">
          <Badge variant="default" className="px-3 py-1">
            <Wifi className="w-3 h-3 mr-1" />
            Offline-First Architecture
          </Badge>
          <Badge variant="secondary" className="px-3 py-1">
            <Shield className="w-3 h-3 mr-1" />
            Enhanced Parent Controls
          </Badge>
          <Badge variant="outline" className="px-3 py-1">
            <Database className="w-3 h-3 mr-1" />
            GDPR/COPPA Compliant
          </Badge>
        </div>
      </div>

      {/* Feature Categories */}
      {categories.map(category => (
        <div key={category} className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">
            {category}
          </h2>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {newFeatures
              .filter(feature => feature.category === category)
              .map(feature => {
                const IconComponent = feature.icon;
                return (
                  <Card 
                    key={feature.id} 
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    data-testid={`feature-card-${feature.id}`}
                  >
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <IconComponent className="w-5 h-5 text-blue-600" />
                        {feature.title}
                        <Badge 
                          variant={feature.status === 'ready' ? 'default' : 'secondary'}
                          className="ml-auto text-xs"
                        >
                          {feature.status}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-gray-600 line-clamp-3">
                        {feature.description}
                      </p>
                      
                      <Link href={feature.route}>
                        <Button 
                          variant="outline" 
                          className="w-full"
                          data-testid={`button-test-${feature.id}`}
                        >
                          <TestTube className="w-3 h-3 mr-2" />
                          Test Feature
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        </div>
      ))}

      {/* Architecture Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Technical Architecture
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-medium mb-2">Offline-First Features</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>✅ Service Worker for complete offline caching</li>
                <li>✅ Enhanced IndexedDB with 2GB+ capacity</li>
                <li>✅ Intelligent sync queue with conflict resolution</li>
                <li>✅ Destination mode for location-specific content</li>
                <li>✅ 30+ day offline capability validated</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Parent Control Features</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>✅ Granular content and interaction controls</li>
                <li>✅ Screen time management with offline transitions</li>
                <li>✅ Learning philosophy customization</li>
                <li>✅ Real-world priority balance settings</li>
                <li>✅ Smart notification system for breakthroughs</li>
              </ul>
            </div>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-medium mb-2">Learning Analytics</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>✅ Concrete skills evidence tracking</li>
                <li>✅ Screen vs real-world balance analysis</li>
                <li>✅ Learning pattern detection</li>
                <li>✅ Portfolio building and mastery tracking</li>
                <li>✅ Progress visualization and insights</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Privacy & Compliance</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>✅ GDPR/COPPA compliant data controls</li>
                <li>✅ Complete data export capabilities</li>
                <li>✅ Granular privacy settings</li>
                <li>✅ Right to be forgotten implementation</li>
                <li>✅ Transparent data ownership</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Navigation */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Navigation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Link href="/parent-dashboard">
              <Button variant="outline" size="sm">Parent Dashboard</Button>
            </Link>
            <Link href="/child-learning">
              <Button variant="outline" size="sm">Child Learning</Button>
            </Link>
            <Link href="/ai-companion">
              <Button variant="outline" size="sm">AI Companion</Button>
            </Link>
            <Link href="/curriculum">
              <Button variant="outline" size="sm">Curriculum</Button>
            </Link>
            <Link href="/assessments">
              <Button variant="outline" size="sm">Assessments</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}