import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, TrendingUp, TrendingDown, Calendar, Award, Clock, Target, ChevronRight, RefreshCw, Settings, Bell, Users, Activity, BookOpen, Brain, Heart, Shield } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

// Type definitions for the enhanced dashboard
interface FamilyDashboardData {
  children: ChildDashboardData[];
  familyInsights: FamilyInsights;
  safetyAlerts: SafetyAlert[];
  subscriptionStatus: SubscriptionStatus;
}

interface ChildDashboardData {
  child: {
    id: string;
    name: string;
    birthDate: string;
    currentAge: number;
    subscriptionTier: string;
    avatar?: string;
  };
  stats: {
    totalActivities: number;
    currentStreak: number;
    totalBadges: number;
    level: number;
    points: number;
    weeklyActivities: number;
    engagementScore: number;
    longestStreak: number;
    favoriteSubject: string;
  };
  currentWeek: {
    weekNumber: number;
    theme: string;
    totalActivities: number;
    completedActivities: number;
    progressPercentage: number;
  } | null;
  recentActivities: ActivityProgress[];
  engagement: EngagementMetrics;
  voiceUsage: VoiceUsageStats;
  safetyStatus: SafetyStatus;
}

interface EngagementMetrics {
  overallScore: number;
  consistency: number;
  completion: number;
  enjoyment: number;
  progression: number;
  recommendations: string[];
  trend: 'improving' | 'stable' | 'declining';
}

interface FamilyInsights {
  totalActivitiesThisWeek: number;
  activeStreaks: number;
  averageEngagement: number;
  weeklyActivityTrend: number;
  streakTrend: number;
  engagementTrend: number;
}

interface SafetyAlert {
  id: string;
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  childId: string;
  timestamp: string;
}

interface ActivityProgress {
  id: string;
  title: string;
  subject: string;
  completedAt: string;
  rating: number;
  timeSpent?: number;
}

interface VoiceUsageStats {
  used: number;
  limit: number;
  totalMinutes: number;
}

interface SafetyStatus {
  status: 'good' | 'attention' | 'warning';
  lastCheck: string;
}

interface SubscriptionStatus {
  planType: 'explorer' | 'global_citizen';
  status: 'active' | 'trialing' | 'expired';
  trialDaysRemaining?: number;
}

export function ParentDashboard() {
  const { user } = useAuth();
  const [selectedChild, setSelectedChild] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter'>('week');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const queryClient = useQueryClient();

  const { 
    data: dashboardData, 
    isLoading, 
    error, 
    refetch 
  } = useQuery<FamilyDashboardData>({
    queryKey: ['parent-dashboard', user?.id, timeRange],
    queryFn: async () => {
      // Mock data for now - replace with actual API call
      const mockData: FamilyDashboardData = {
        children: [
          {
            child: {
              id: '1',
              name: 'Emma',
              birthDate: '2018-03-15',
              currentAge: 6,
              subscriptionTier: 'global_citizen',
              avatar: undefined
            },
            stats: {
              totalActivities: 45,
              currentStreak: 7,
              totalBadges: 12,
              level: 3,
              points: 850,
              weeklyActivities: 8,
              engagementScore: 87,
              longestStreak: 14,
              favoriteSubject: 'Science'
            },
            currentWeek: {
              weekNumber: 12,
              theme: 'Ocean Exploration',
              totalActivities: 10,
              completedActivities: 6,
              progressPercentage: 60
            },
            recentActivities: [
              {
                id: '1',
                title: 'Marine Life Discovery',
                subject: 'Science',
                completedAt: '2025-01-11T14:30:00Z',
                rating: 5,
                timeSpent: 25
              },
              {
                id: '2',
                title: 'Ocean Math Adventure',
                subject: 'Math',
                completedAt: '2025-01-10T16:15:00Z',
                rating: 4,
                timeSpent: 20
              }
            ],
            engagement: {
              overallScore: 87,
              consistency: 85,
              completion: 92,
              enjoyment: 88,
              progression: 83,
              recommendations: [
                'Try more creative writing activities to boost expression skills',
                'Consider exploring advanced math concepts given strong performance'
              ],
              trend: 'improving'
            },
            voiceUsage: {
              used: 3,
              limit: 5,
              totalMinutes: 45
            },
            safetyStatus: {
              status: 'good',
              lastCheck: '2025-01-11T18:00:00Z'
            }
          }
        ],
        familyInsights: {
          totalActivitiesThisWeek: 8,
          activeStreaks: 1,
          averageEngagement: 87,
          weeklyActivityTrend: 15,
          streakTrend: 1,
          engagementTrend: 5
        },
        safetyAlerts: [],
        subscriptionStatus: {
          planType: 'global_citizen',
          status: 'active'
        }
      };
      
      return mockData;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
    retry: 2,
    staleTime: 10000, // Consider fresh for 10 seconds
    enabled: !!user
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <h3 className="text-lg font-medium text-gray-900">Loading family dashboard...</h3>
          <p className="text-gray-600">Gathering insights on your children's progress</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Dashboard Temporarily Unavailable</h3>
          <p className="text-gray-600 mb-6">We're having trouble loading your family's data. Please try again.</p>
          <button 
            onClick={handleRefresh}
            className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            data-testid="button-retry"
          >
            <RefreshCw className="w-4 h-4 inline-block mr-2" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No dashboard data available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900" data-testid="text-dashboard-title">
                Family Learning Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                Track your children's progress and engagement across all subjects
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Time Range Selector */}
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                data-testid="select-timerange"
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
              </select>

              {/* Refresh Button */}
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-purple-600 transition-colors disabled:opacity-50"
                data-testid="button-refresh"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>

              {/* Settings */}
              <button 
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                data-testid="button-settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Family Insights Header */}
        <FamilyInsightsHeader insights={dashboardData.familyInsights} />

        {/* Safety Alerts */}
        {dashboardData.safetyAlerts.length > 0 && (
          <SafetyAlertsPanel alerts={dashboardData.safetyAlerts} />
        )}

        {/* Subscription Status */}
        <SubscriptionStatusBanner status={dashboardData.subscriptionStatus} />

        {/* Children Overview */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900" data-testid="text-children-progress">
              Children Progress
            </h2>
            <div className="text-sm text-gray-500" data-testid="text-last-updated">
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {dashboardData.children.map((childData) => (
              <ChildProgressCard
                key={childData.child.id}
                data={childData}
                isSelected={selectedChild === childData.child.id}
                onClick={() => setSelectedChild(
                  selectedChild === childData.child.id ? null : childData.child.id
                )}
              />
            ))}
          </div>
        </div>

        {/* Detailed Child View */}
        {selectedChild && (
          <DetailedChildView 
            childData={dashboardData.children.find(c => c.child.id === selectedChild)!}
            onClose={() => setSelectedChild(null)}
          />
        )}

        {/* Family Insights Panel */}
        <FamilyInsightsPanel insights={dashboardData.familyInsights} />
      </div>
    </div>
  );
}

function FamilyInsightsHeader({ insights }: { insights: FamilyInsights }) {
  return (
    <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 mb-8 text-white">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center">
          <div className="flex items-center justify-center mb-2">
            <Activity className="w-6 h-6 mr-2" />
            <span className="text-3xl font-bold" data-testid="text-weekly-activities">
              {insights.totalActivitiesThisWeek}
            </span>
          </div>
          <div className="text-purple-100">Activities This Week</div>
          {insights.weeklyActivityTrend !== 0 && (
            <div className={`flex items-center justify-center mt-1 text-sm ${
              insights.weeklyActivityTrend > 0 ? 'text-green-200' : 'text-orange-200'
            }`}>
              {insights.weeklyActivityTrend > 0 ? (
                <TrendingUp className="w-4 h-4 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-1" />
              )}
              {Math.abs(insights.weeklyActivityTrend)}% vs last week
            </div>
          )}
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center mb-2">
            <Target className="w-6 h-6 mr-2" />
            <span className="text-3xl font-bold" data-testid="text-active-streaks">
              {insights.activeStreaks}
            </span>
          </div>
          <div className="text-purple-100">Active Learning Streaks</div>
          {insights.streakTrend !== 0 && (
            <div className={`flex items-center justify-center mt-1 text-sm ${
              insights.streakTrend > 0 ? 'text-green-200' : 'text-orange-200'
            }`}>
              {insights.streakTrend > 0 ? (
                <TrendingUp className="w-4 h-4 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-1" />
              )}
              {Math.abs(insights.streakTrend)} streaks
            </div>
          )}
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center mb-2">
            <Heart className="w-6 h-6 mr-2" />
            <span className="text-3xl font-bold" data-testid="text-avg-engagement">
              {insights.averageEngagement}%
            </span>
          </div>
          <div className="text-purple-100">Average Engagement</div>
          {insights.engagementTrend !== 0 && (
            <div className={`flex items-center justify-center mt-1 text-sm ${
              insights.engagementTrend > 0 ? 'text-green-200' : 'text-orange-200'
            }`}>
              {insights.engagementTrend > 0 ? (
                <TrendingUp className="w-4 h-4 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-1" />
              )}
              {Math.abs(insights.engagementTrend)}% change
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SafetyAlertsPanel({ alerts }: { alerts: SafetyAlert[] }) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const visibleAlerts = alerts.filter(alert => !dismissed.has(alert.id));

  if (visibleAlerts.length === 0) return null;

  return (
    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-8">
      <div className="flex items-center mb-3">
        <Shield className="w-5 h-5 text-orange-600 mr-2" />
        <h3 className="text-lg font-semibold text-orange-900">Safety & Privacy Alerts</h3>
      </div>

      <div className="space-y-3">
        {visibleAlerts.map(alert => (
          <div key={alert.id} className={`p-3 rounded-lg border ${
            alert.severity === 'high' ? 'bg-red-50 border-red-200' :
            alert.severity === 'medium' ? 'bg-yellow-50 border-yellow-200' :
            'bg-blue-50 border-blue-200'
          }`}>
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-1">{alert.title}</h4>
                <p className="text-gray-700 text-sm mb-2">{alert.message}</p>
                <div className="text-xs text-gray-500">
                  {new Date(alert.timestamp).toLocaleString()}
                </div>
              </div>
              <div className="flex items-center space-x-2 ml-4">
                <button 
                  className="text-purple-600 hover:text-purple-800 text-sm font-medium"
                  onClick={() => {
                    console.log('Review alert:', alert.id);
                  }}
                  data-testid={`button-review-${alert.id}`}
                >
                  Review
                </button>
                <button 
                  className="text-gray-400 hover:text-gray-600"
                  onClick={() => {
                    const newDismissed = new Set(dismissed);
                    newDismissed.add(alert.id);
                    setDismissed(newDismissed);
                  }}
                  data-testid={`button-dismiss-${alert.id}`}
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SubscriptionStatusBanner({ status }: { status: SubscriptionStatus }) {
  if (status.planType === 'explorer') {
    return (
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4 mb-8 text-white">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-semibold mb-1">Ready to unlock the full learning experience?</h3>
            <p className="text-blue-100">Upgrade to Global Citizen for voice learning, offline packs, and advanced analytics.</p>
          </div>
          <button 
            onClick={() => window.location.href = '/pricing'}
            className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            data-testid="button-upgrade"
          >
            Upgrade Now
          </button>
        </div>
      </div>
    );
  }

  if (status.status === 'trialing') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className="bg-green-100 rounded-full p-2 mr-3">
              <Award className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-green-900">Global Citizen Trial Active</h3>
              <p className="text-green-700 text-sm">
                {status.trialDaysRemaining} days left • Full access to all features
              </p>
            </div>
          </div>
          <button 
            onClick={() => window.location.href = '/billing'}
            className="text-green-600 hover:text-green-800 font-medium"
            data-testid="button-manage-plan"
          >
            Manage Plan
          </button>
        </div>
      </div>
    );
  }

  return null;
}

function ChildProgressCard({ 
  data, 
  isSelected, 
  onClick 
}: { 
  data: ChildDashboardData; 
  isSelected: boolean;
  onClick: () => void;
}) {
  const { child, stats, engagement, safetyStatus } = data;

  const getEngagementColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div 
      className={`bg-white rounded-lg shadow-sm border-2 p-6 cursor-pointer transition-all duration-200 hover:shadow-md ${
        isSelected ? 'border-purple-500 ring-2 ring-purple-200' : 'border-gray-200'
      }`}
      onClick={onClick}
      data-testid={`card-child-${child.id}`}
    >
      {/* Child Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {child.name.charAt(0)}
          </div>
          <div className="ml-3">
            <h3 className="text-lg font-semibold text-gray-900" data-testid={`text-child-name-${child.id}`}>
              {child.name}
            </h3>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Age {child.currentAge}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                child.subscriptionTier === 'global_citizen' 
                  ? 'bg-purple-100 text-purple-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {child.subscriptionTier === 'global_citizen' ? 'Global Citizen' : 'Explorer'}
              </span>
              {safetyStatus.status === 'attention' && (
                <AlertTriangle className="w-4 h-4 text-orange-500" />
              )}
            </div>
          </div>
        </div>
        <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${
          isSelected ? 'rotate-90' : ''
        }`} />
      </div>

      {/* Engagement Score Circle */}
      <div className="flex justify-center mb-6">
        <div className="relative">
          <svg className="w-24 h-24" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="#e5e7eb"
              strokeWidth="8"
              fill="transparent"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={`${2 * Math.PI * 40}`}
              strokeDashoffset={`${2 * Math.PI * 40 * (1 - engagement.overallScore / 100)}`}
              strokeLinecap="round"
              className={getEngagementColor(engagement.overallScore)}
              transform="rotate(-90 50 50)"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-xl font-bold text-gray-900" data-testid={`text-engagement-${child.id}`}>
                {engagement.overallScore}%
              </div>
              <div className="text-xs text-gray-500">Engagement</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="text-lg font-bold text-gray-900" data-testid={`text-streak-${child.id}`}>
            {stats.currentStreak}
          </div>
          <div className="text-xs text-gray-600">Day Streak</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-gray-900" data-testid={`text-weekly-${child.id}`}>
            {stats.weeklyActivities}
          </div>
          <div className="text-xs text-gray-600">This Week</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-gray-900" data-testid={`text-badges-${child.id}`}>
            {stats.totalBadges}
          </div>
          <div className="text-xs text-gray-600">Badges</div>
        </div>
      </div>

      {/* Current Week Progress */}
      {data.currentWeek && (
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-sm font-medium text-gray-700">
              Week {data.currentWeek.weekNumber}: {data.currentWeek.theme}
            </h4>
            <span className="text-sm text-gray-500">
              {data.currentWeek.completedActivities}/{data.currentWeek.totalActivities}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-purple-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${data.currentWeek.progressPercentage}%` }}
            />
          </div>
        </div>
      )}

      {/* Top Recommendation */}
      {engagement.recommendations.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-start">
            <div className="text-blue-400 mr-2">💡</div>
            <p className="text-sm text-blue-800 leading-relaxed">
              {engagement.recommendations[0]}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailedChildView({ 
  childData, 
  onClose 
}: { 
  childData: ChildDashboardData; 
  onClose: () => void;
}) {
  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 mb-8">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-900" data-testid="text-detailed-progress">
            {childData.child.name}'s Detailed Progress
          </h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl"
            data-testid="button-close-detailed"
          >
            ×
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Engagement Breakdown */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 mb-3">Engagement Factors</h4>
            {[
              { label: 'Consistency', value: childData.engagement.consistency, color: 'bg-blue-500' },
              { label: 'Completion', value: childData.engagement.completion, color: 'bg-green-500' },
              { label: 'Enjoyment', value: childData.engagement.enjoyment, color: 'bg-yellow-500' },
              { label: 'Progression', value: childData.engagement.progression, color: 'bg-purple-500' },
            ].map(factor => (
              <div key={factor.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{factor.label}</span>
                  <span className="text-gray-900 font-medium">{factor.value}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`${factor.color} h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${factor.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Recent Activities */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">Recent Activities</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {childData.recentActivities.slice(0, 5).map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {activity.title || 'Learning Activity'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {activity.subject} • {new Date(activity.completedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={`text-xs ${
                        i < activity.rating ? 'text-yellow-400' : 'text-gray-300'
                      }`}>
                        ⭐
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Voice Usage Stats */}
          {childData.child.subscriptionTier === 'global_citizen' && (
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Voice Learning</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Daily Sessions</span>
                  <span className="text-sm font-medium">
                    {childData.voiceUsage?.used || 0}/{childData.voiceUsage?.limit || 0}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full"
                    style={{ 
                      width: `${Math.min(
                        ((childData.voiceUsage?.used || 0) / (childData.voiceUsage?.limit || 1)) * 100, 
                        100
                      )}%` 
                    }}
                  />
                </div>
                <div className="text-xs text-gray-500">
                  Total time: {childData.voiceUsage?.totalMinutes || 0} minutes this week
                </div>
              </div>
            </div>
          )}

          {/* All Recommendations */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">Recommendations</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {childData.engagement.recommendations.map((rec, index) => (
                <div key={index} className="p-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800">
                  {rec}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FamilyInsightsPanel({ insights }: { insights: FamilyInsights }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="text-family-insights">
        Family Learning Insights
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <h4 className="font-medium text-gray-700 mb-2">Weekly Performance</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Activities Completed</span>
              <span className="text-sm font-medium text-gray-900">
                {insights.totalActivitiesThisWeek}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Average Engagement</span>
              <span className="text-sm font-medium text-gray-900">
                {insights.averageEngagement}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Learning Streaks</span>
              <span className="text-sm font-medium text-gray-900">
                {insights.activeStreaks} active
              </span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-gray-700 mb-2">Trends</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Activity Trend</span>
              <div className={`flex items-center text-sm ${
                insights.weeklyActivityTrend > 0 ? 'text-green-600' : 
                insights.weeklyActivityTrend < 0 ? 'text-red-600' : 'text-gray-600'
              }`}>
                {insights.weeklyActivityTrend > 0 ? (
                  <TrendingUp className="w-4 h-4 mr-1" />
                ) : insights.weeklyActivityTrend < 0 ? (
                  <TrendingDown className="w-4 h-4 mr-1" />
                ) : null}
                {insights.weeklyActivityTrend === 0 ? 'Stable' : 
                 `${Math.abs(insights.weeklyActivityTrend)}%`}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Engagement Trend</span>
              <div className={`flex items-center text-sm ${
                insights.engagementTrend > 0 ? 'text-green-600' : 
                insights.engagementTrend < 0 ? 'text-red-600' : 'text-gray-600'
              }`}>
                {insights.engagementTrend > 0 ? (
                  <TrendingUp className="w-4 h-4 mr-1" />
                ) : insights.engagementTrend < 0 ? (
                  <TrendingDown className="w-4 h-4 mr-1" />
                ) : null}
                {insights.engagementTrend === 0 ? 'Stable' : 
                 `${Math.abs(insights.engagementTrend)}%`}
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-gray-700 mb-2">Family Goals</h4>
          <div className="space-y-2">
            <div className="text-sm text-gray-600">
              🎯 Complete 25 activities this week
            </div>
            <div className="text-sm text-gray-600">
              🔥 Maintain 3+ learning streaks
            </div>
            <div className="text-sm text-gray-600">
              📈 Improve engagement to 85%+
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ParentDashboard;