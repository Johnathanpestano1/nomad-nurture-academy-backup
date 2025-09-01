import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Bell,
  Star,
  TrendingUp,
  Heart,
  Award,
  Brain,
  Users,
  Target,
  Clock,
  Settings,
  Eye,
  CheckCircle,
  Calendar,
  MessageSquare,
  Send
} from 'lucide-react';

interface NotificationItem {
  id: string;
  type: 'breakthrough' | 'milestone' | 'pattern' | 'celebration' | 'suggestion' | 'achievement';
  priority: 'high' | 'medium' | 'low';
  title: string;
  message: string;
  childId: string;
  childName: string;
  timestamp: Date;
  read: boolean;
  actionable: boolean;
  actionText?: string;
  relatedSkills?: string[];
  evidence?: {
    type: 'activity' | 'assessment' | 'observation';
    description: string;
    mediaUrl?: string;
  };
  category: 'learning' | 'behavior' | 'social' | 'creative' | 'physical';
}

interface NotificationSettings {
  enabled: boolean;
  frequency: 'immediate' | 'daily' | 'weekly';
  types: {
    breakthroughs: boolean;
    milestones: boolean;
    patterns: boolean;
    celebrations: boolean;
    suggestions: boolean;
  };
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  deliveryMethod: {
    inApp: boolean;
    email: boolean;
    slack: boolean;
  };
}

export function ParentNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    enabled: true,
    frequency: 'daily',
    types: {
      breakthroughs: true,
      milestones: true,
      patterns: true,
      celebrations: true,
      suggestions: false
    },
    quietHours: {
      enabled: true,
      start: '20:00',
      end: '07:00'
    },
    deliveryMethod: {
      inApp: true,
      email: false,
      slack: false
    }
  });
  const [selectedTab, setSelectedTab] = useState('recent');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
    loadSettings();
  }, []);

  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockNotifications: NotificationItem[] = [
        {
          id: 'notif_1',
          type: 'breakthrough',
          priority: 'high',
          title: '🎉 Math Breakthrough!',
          message: 'Emma just solved her first multi-step word problem independently! She used addition and subtraction together and showed clear understanding of the problem-solving process.',
          childId: 'emma_001',
          childName: 'Emma',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
          read: false,
          actionable: true,
          actionText: 'See Evidence',
          relatedSkills: ['multi_step_math', 'reading_comprehension', 'problem_solving'],
          evidence: {
            type: 'activity',
            description: 'Completed 3 word problems with 85% accuracy',
            mediaUrl: '/assets/math-evidence.jpg'
          },
          category: 'learning'
        },
        {
          id: 'notif_2',
          type: 'pattern',
          priority: 'medium',
          title: '📈 Learning Pattern Detected',
          message: 'Emma shows increased focus and engagement during morning learning sessions (9-11 AM). Consider scheduling challenging topics during this peak time.',
          childId: 'emma_001',
          childName: 'Emma',
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
          read: false,
          actionable: true,
          actionText: 'Adjust Schedule',
          category: 'behavior'
        },
        {
          id: 'notif_3',
          type: 'milestone',
          priority: 'high',
          title: '🏆 Reading Milestone Achieved',
          message: 'Congratulations! Emma has mastered sight word recognition and is now reading at a Grade 2 level. She can recognize 150+ sight words instantly.',
          childId: 'emma_001',
          childName: 'Emma',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
          read: true,
          actionable: true,
          actionText: 'View Certificate',
          relatedSkills: ['sight_words', 'reading_fluency', 'comprehension'],
          category: 'learning'
        },
        {
          id: 'notif_4',
          type: 'celebration',
          priority: 'medium',
          title: '🌟 Creative Expression',
          message: 'Emma created a beautiful story about your family\'s travels to Thailand, complete with detailed illustrations and cultural observations. Her creativity is flourishing!',
          childId: 'emma_001',
          childName: 'Emma',
          timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
          read: true,
          actionable: true,
          actionText: 'View Creation',
          evidence: {
            type: 'observation',
            description: 'Original story with 12 illustrations and cultural details',
            mediaUrl: '/assets/thailand-story.pdf'
          },
          category: 'creative'
        },
        {
          id: 'notif_5',
          type: 'suggestion',
          priority: 'low',
          title: '💡 Learning Suggestion',
          message: 'Based on Emma\'s interest in geography, consider visiting local markets to practice currency math and learn about regional produce. This combines her strengths in math and cultural curiosity.',
          childId: 'emma_001',
          childName: 'Emma',
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
          read: false,
          actionable: false,
          category: 'learning'
        }
      ];

      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSettings = async () => {
    try {
      // Load from localStorage or API
      const savedSettings = localStorage.getItem('parentNotificationSettings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
    } catch (error) {
      console.warn('Failed to load settings:', error);
    }
  };

  const saveSettings = async (newSettings: NotificationSettings) => {
    try {
      localStorage.setItem('parentNotificationSettings', JSON.stringify(newSettings));
      setSettings(newSettings);
      // In real app, would sync to server
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, read: true }
          : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const deleteNotification = (notificationId: string) => {
    setNotifications(prev => 
      prev.filter(notif => notif.id !== notificationId)
    );
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'breakthrough': return <Target className="w-4 h-4 text-green-600" />;
      case 'milestone': return <Award className="w-4 h-4 text-blue-600" />;
      case 'pattern': return <TrendingUp className="w-4 h-4 text-purple-600" />;
      case 'celebration': return <Star className="w-4 h-4 text-yellow-600" />;
      case 'suggestion': return <Brain className="w-4 h-4 text-orange-600" />;
      case 'achievement': return <CheckCircle className="w-4 h-4 text-green-600" />;
      default: return <Bell className="w-4 h-4 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50';
      case 'medium': return 'border-l-orange-500 bg-orange-50';
      case 'low': return 'border-l-blue-500 bg-blue-50';
      default: return 'border-l-gray-500 bg-gray-50';
    }
  };

  const formatTimeAgo = (timestamp: Date) => {
    const diff = Date.now() - timestamp.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return 'Just now';
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const recentNotifications = notifications.slice(0, 10);
  const todayNotifications = notifications.filter(n => 
    n.timestamp.toDateString() === new Date().toDateString()
  );

  return (
    <div className="space-y-6" data-testid="parent-notifications">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Parent Notifications
              {unreadCount > 0 && (
                <Badge variant="destructive" className="ml-2">
                  {unreadCount} new
                </Badge>
              )}
            </div>
            
            <div className="flex gap-2">
              {unreadCount > 0 && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={markAllAsRead}
                  data-testid="button-mark-all-read"
                >
                  Mark All Read
                </Button>
              )}
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setSelectedTab('settings')}
                data-testid="button-notification-settings"
              >
                <Settings className="w-3 h-3" />
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        
        {todayNotifications.length > 0 && (
          <CardContent>
            <Alert className="border-green-200 bg-green-50">
              <Star className="h-4 w-4 text-green-600" />
              <AlertTitle className="text-green-800">Today's Highlights</AlertTitle>
              <AlertDescription className="text-green-700">
                {todayNotifications.length} learning moment{todayNotifications.length !== 1 ? 's' : ''} detected today!
              </AlertDescription>
            </Alert>
          </CardContent>
        )}
      </Card>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="recent">Recent ({notifications.length})</TabsTrigger>
          <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
          <TabsTrigger value="patterns">Patterns</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Recent Notifications */}
        <TabsContent value="recent" className="space-y-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="pt-4">
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {recentNotifications.map(notification => (
                <Card 
                  key={notification.id}
                  className={`cursor-pointer transition-all ${
                    !notification.read ? 'border-l-4 ' + getPriorityColor(notification.priority) : ''
                  }`}
                  onClick={() => markAsRead(notification.id)}
                  data-testid={`notification-${notification.id}`}
                >
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {getNotificationIcon(notification.type)}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className={`font-medium text-sm ${!notification.read ? 'text-gray-900' : 'text-gray-600'}`}>
                              {notification.title}
                            </h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {notification.childName}
                              </Badge>
                              <Badge variant="secondary" className="text-xs capitalize">
                                {notification.category}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                {formatTimeAgo(notification.timestamp)}
                              </span>
                            </div>
                          </div>
                          
                          {!notification.read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          )}
                        </div>
                        
                        <p className="text-sm text-gray-700 mb-3">
                          {notification.message}
                        </p>
                        
                        {notification.relatedSkills && (
                          <div className="flex flex-wrap gap-1 mb-2">
                            {notification.relatedSkills.map(skill => (
                              <Badge key={skill} variant="outline" className="text-xs">
                                {skill.replace(/_/g, ' ')}
                              </Badge>
                            ))}
                          </div>
                        )}
                        
                        <div className="flex items-center gap-2">
                          {notification.actionable && (
                            <Button variant="outline" size="sm">
                              <Eye className="w-3 h-3 mr-1" />
                              {notification.actionText}
                            </Button>
                          )}
                          
                          {notification.evidence && (
                            <Button variant="ghost" size="sm">
                              <MessageSquare className="w-3 h-3 mr-1" />
                              View Evidence
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {notifications.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No notifications yet</p>
                  <p className="text-xs">You'll receive updates about learning breakthroughs and patterns</p>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        {/* Unread Notifications */}
        <TabsContent value="unread" className="space-y-4">
          <div className="space-y-3">
            {notifications.filter(n => !n.read).map(notification => (
              <Card 
                key={notification.id}
                className={`border-l-4 ${getPriorityColor(notification.priority)}`}
                data-testid={`unread-notification-${notification.id}`}
              >
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm mb-1">{notification.title}</h4>
                      <p className="text-sm text-gray-700 mb-2">{notification.message}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{notification.childName}</Badge>
                        <span className="text-xs text-gray-500">{formatTimeAgo(notification.timestamp)}</span>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => markAsRead(notification.id)}
                    >
                      <CheckCircle className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {unreadCount === 0 && (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
                <p className="text-sm">All caught up!</p>
                <p className="text-xs">No unread notifications</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Learning Patterns */}
        <TabsContent value="patterns" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Weekly Patterns</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span className="text-sm">Peak learning: 9-11 AM</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-green-600" />
                  <span className="text-sm">Most productive: Tue, Wed, Thu</span>
                </div>
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-purple-600" />
                  <span className="text-sm">Best subject retention: Math</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Social Learning</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-orange-600" />
                  <span className="text-sm">Enjoys peer collaboration</span>
                </div>
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-red-600" />
                  <span className="text-sm">Shows empathy in group activities</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm">Natural helper and teacher</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Enable/Disable */}
              <div className="flex items-center justify-between">
                <Label htmlFor="notifications-enabled">Enable Notifications</Label>
                <Switch
                  id="notifications-enabled"
                  checked={settings.enabled}
                  onCheckedChange={(checked) => 
                    saveSettings({ ...settings, enabled: checked })
                  }
                />
              </div>

              {/* Frequency */}
              <div className="space-y-2">
                <Label>Notification Frequency</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(['immediate', 'daily', 'weekly'] as const).map(freq => (
                    <Button
                      key={freq}
                      variant={settings.frequency === freq ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => saveSettings({ ...settings, frequency: freq })}
                      data-testid={`button-frequency-${freq}`}
                    >
                      {freq.charAt(0).toUpperCase() + freq.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Notification Types */}
              <div className="space-y-3">
                <Label>Notification Types</Label>
                {Object.entries(settings.types).map(([type, enabled]) => (
                  <div key={type} className="flex items-center justify-between">
                    <Label className="text-sm capitalize">
                      {type.replace(/([A-Z])/g, ' $1')}
                    </Label>
                    <Switch
                      checked={enabled}
                      onCheckedChange={(checked) => 
                        saveSettings({
                          ...settings,
                          types: { ...settings.types, [type]: checked }
                        })
                      }
                      data-testid={`switch-${type}`}
                    />
                  </div>
                ))}
              </div>

              {/* Quiet Hours */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Quiet Hours</Label>
                  <Switch
                    checked={settings.quietHours.enabled}
                    onCheckedChange={(checked) => 
                      saveSettings({
                        ...settings,
                        quietHours: { ...settings.quietHours, enabled: checked }
                      })
                    }
                  />
                </div>
                
                {settings.quietHours.enabled && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm">Start Time</Label>
                      <input
                        type="time"
                        value={settings.quietHours.start}
                        onChange={(e) => saveSettings({
                          ...settings,
                          quietHours: { ...settings.quietHours, start: e.target.value }
                        })}
                        className="w-full p-2 border rounded text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-sm">End Time</Label>
                      <input
                        type="time"
                        value={settings.quietHours.end}
                        onChange={(e) => saveSettings({
                          ...settings,
                          quietHours: { ...settings.quietHours, end: e.target.value }
                        })}
                        className="w-full p-2 border rounded text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Delivery Method */}
              <div className="space-y-3">
                <Label>Delivery Methods</Label>
                {Object.entries(settings.deliveryMethod).map(([method, enabled]) => (
                  <div key={method} className="flex items-center justify-between">
                    <Label className="text-sm capitalize flex items-center gap-2">
                      {method === 'inApp' && <Bell className="w-3 h-3" />}
                      {method === 'email' && <MessageSquare className="w-3 h-3" />}
                      {method === 'slack' && <Send className="w-3 h-3" />}
                      {method.replace(/([A-Z])/g, ' $1')}
                    </Label>
                    <Switch
                      checked={enabled}
                      onCheckedChange={(checked) => 
                        saveSettings({
                          ...settings,
                          deliveryMethod: { ...settings.deliveryMethod, [method]: checked }
                        })
                      }
                      data-testid={`switch-delivery-${method}`}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default ParentNotifications;