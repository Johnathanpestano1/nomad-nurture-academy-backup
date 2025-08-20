import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  AlertTriangle, 
  Crown, 
  Clock,
  Star,
  TrendingUp,
  ArrowRight
} from 'lucide-react';

interface UsageLimitBannerProps {
  currentTier: 'free' | 'premium' | 'family';
  usage: {
    activitiesToday: number;
    activitiesThisWeek: number;
    activitiesThisMonth: number;
    childrenCount: number;
  };
  limits: {
    activitiesPerDay: number;
    activitiesPerWeek: number;
    activitiesPerMonth: number;
    childrenMax: number;
  };
  onUpgradeClick: () => void;
  variant?: 'warning' | 'info' | 'critical';
}

export const UsageLimitBanner: React.FC<UsageLimitBannerProps> = ({
  currentTier,
  usage,
  limits,
  onUpgradeClick,
  variant = 'info'
}) => {
  // Calculate usage percentages
  const dailyPercentage = limits.activitiesPerDay === -1 ? 0 : (usage.activitiesToday / limits.activitiesPerDay) * 100;
  const weeklyPercentage = limits.activitiesPerWeek === -1 ? 0 : (usage.activitiesThisWeek / limits.activitiesPerWeek) * 100;
  const monthlyPercentage = limits.activitiesPerMonth === -1 ? 0 : (usage.activitiesThisMonth / limits.activitiesPerMonth) * 100;

  // Determine most restrictive limit
  const mostRestrictive = Math.max(dailyPercentage, weeklyPercentage, monthlyPercentage);
  
  // Don't show banner for family tier (unlimited)
  if (currentTier === 'family') return null;
  
  // Don't show if usage is very low (less than 50%)
  if (mostRestrictive < 50 && variant === 'info') return null;

  const getBannerStyle = () => {
    switch (variant) {
      case 'critical':
        return 'bg-red-50 border-red-200 border-2';
      case 'warning':
        return 'bg-orange-50 border-orange-200 border-2';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  const getIcon = () => {
    switch (variant) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <Clock className="w-5 h-5 text-orange-500" />;
      default:
        return <TrendingUp className="w-5 h-5 text-blue-500" />;
    }
  };

  const getTitle = () => {
    if (variant === 'critical') {
      return 'Activity Limit Reached';
    } else if (variant === 'warning') {
      return 'Approaching Activity Limit';
    } else {
      return 'Track Your Learning Progress';
    }
  };

  const getMessage = () => {
    if (variant === 'critical') {
      return 'You\'ve reached your activity limit. Upgrade to continue learning without interruption.';
    } else if (variant === 'warning') {
      return 'You\'re using most of your activities. Consider upgrading for unlimited learning.';
    } else {
      return 'Upgrade for unlimited activities and advanced features.';
    }
  };

  const formatLimit = (limit: number) => {
    return limit === -1 ? '∞' : limit.toString();
  };

  return (
    <Card className={`${getBannerStyle()} shadow-sm`} data-testid="usage-limit-banner">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {getIcon()}
            <div className="space-y-3 flex-1">
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  {getTitle()}
                </h3>
                <p className="text-sm text-gray-600">
                  {getMessage()}
                </p>
              </div>

              {/* Usage Progress Bars */}
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  {/* Daily Usage */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Today</span>
                      <Badge variant="outline" className="text-xs">
                        {usage.activitiesToday} / {formatLimit(limits.activitiesPerDay)}
                      </Badge>
                    </div>
                    {limits.activitiesPerDay !== -1 && (
                      <Progress 
                        value={dailyPercentage} 
                        className="h-2"
                        data-testid="progress-daily-usage"
                      />
                    )}
                  </div>

                  {/* Weekly Usage */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">This Week</span>
                      <Badge variant="outline" className="text-xs">
                        {usage.activitiesThisWeek} / {formatLimit(limits.activitiesPerWeek)}
                      </Badge>
                    </div>
                    {limits.activitiesPerWeek !== -1 && (
                      <Progress 
                        value={weeklyPercentage} 
                        className="h-2"
                        data-testid="progress-weekly-usage"
                      />
                    )}
                  </div>

                  {/* Monthly Usage */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">This Month</span>
                      <Badge variant="outline" className="text-xs">
                        {usage.activitiesThisMonth} / {formatLimit(limits.activitiesPerMonth)}
                      </Badge>
                    </div>
                    {limits.activitiesPerMonth !== -1 && (
                      <Progress 
                        value={monthlyPercentage} 
                        className="h-2"
                        data-testid="progress-monthly-usage"
                      />
                    )}
                  </div>
                </div>

                {/* Current Plan Badge */}
                <div className="flex items-center gap-3">
                  <Badge className="bg-gray-100 text-gray-700 capitalize">
                    {currentTier} Plan
                  </Badge>
                  
                  {currentTier === 'free' && (
                    <div className="text-xs text-gray-500">
                      Up to {limits.childrenMax} child, {limits.activitiesPerDay} activities/day
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Upgrade Button */}
          <div className="flex flex-col gap-2">
            <Button 
              onClick={onUpgradeClick}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold px-6"
              data-testid="button-upgrade-from-banner"
            >
              <Crown className="w-4 h-4 mr-2" />
              Upgrade
            </Button>
            
            <div className="text-center">
              <p className="text-xs text-gray-500">From $19.99/month</p>
              <div className="flex items-center gap-1 text-xs text-green-600">
                <Star className="w-3 h-3" />
                <span>14-day free trial</span>
              </div>
            </div>
          </div>
        </div>

        {/* Premium Features Preview */}
        {currentTier === 'free' && variant !== 'critical' && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <Crown className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-medium text-gray-700">Premium Features:</span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge variant="secondary">Unlimited Activities</Badge>
              <Badge variant="secondary">Up to 3 Children</Badge>
              <Badge variant="secondary">Parent Dashboard</Badge>
              <Badge variant="secondary">Standards Alignment</Badge>
              <Badge variant="secondary">Offline Mode</Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};