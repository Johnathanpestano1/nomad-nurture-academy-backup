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
  
  // Progressive disclosure thresholds
  const getVariantFromUsage = () => {
    if (mostRestrictive >= 100) return 'critical';
    if (mostRestrictive >= 90) return 'warning';
    if (mostRestrictive >= 75) return 'info';
    return null; // Don't show if under 75%
  };

  // Override variant based on usage if not explicitly set to critical
  const effectiveVariant = variant === 'critical' ? variant : (getVariantFromUsage() || variant);
  
  // Don't show if usage is below 75% threshold
  if (!getVariantFromUsage() && variant !== 'critical') return null;

  const getBannerStyle = () => {
    switch (effectiveVariant) {
      case 'critical':
        return 'bg-red-50 border-red-200 border-2 shadow-lg';
      case 'warning':
        return 'bg-orange-50 border-orange-200 border-2 shadow-md';
      default:
        return 'bg-blue-50 border-blue-200 border shadow-sm';
    }
  };

  const getIcon = () => {
    switch (effectiveVariant) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <Clock className="w-5 h-5 text-orange-500" />;
      default:
        return <TrendingUp className="w-5 h-5 text-blue-500" />;
    }
  };

  const getTitle = () => {
    if (effectiveVariant === 'critical') {
      return 'Activity Limit Reached';
    } else if (effectiveVariant === 'warning') {
      return 'Running Low on Activities';
    } else if (mostRestrictive >= 75) {
      return 'Time to Consider Upgrading';
    } else {
      return 'Track Your Learning Progress';
    }
  };

  const getMessage = () => {
    const remainingToday = Math.max(0, limits.activitiesPerDay - usage.activitiesToday);
    
    if (effectiveVariant === 'critical') {
      return 'Learning blocked! Your activities are maxed out. Join 2,000+ families who upgraded for unlimited learning.';
    } else if (effectiveVariant === 'warning') {
      return `Only ${remainingToday} activities left today. Upgrade now to keep your child's momentum going!`;
    } else if (mostRestrictive >= 75) {
      return `You're at ${Math.round(mostRestrictive)}% of your limit. Avoid interruptions with unlimited activities.`;
    } else {
      return 'Join 2,000+ worldschooling families with unlimited learning adventures!';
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
              <p className="text-xs text-gray-500">Starting $37.50/month</p>
              <div className="flex items-center gap-1 text-xs text-green-600">
                <Star className="w-3 h-3" />
                <span>7-day guarantee</span>
              </div>
              <div className="text-xs text-purple-600 font-semibold mt-1">
                ✨ Save 50% today
              </div>
            </div>
          </div>
        </div>

        {/* Premium Features Preview */}
        {currentTier === 'free' && effectiveVariant !== 'critical' && (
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

        {/* Social Proof for Critical/Warning States */}
        {(effectiveVariant === 'critical' || effectiveVariant === 'warning') && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="text-center space-y-2">
              <div className="flex justify-center gap-6 text-xs">
                <div className="text-purple-600 font-semibold">2,000+ families upgraded</div>
                <div className="text-green-600 font-semibold">4.9/5⭐ satisfaction</div>
              </div>
              <p className="text-xs italic text-gray-600">
                "Best investment for our worldschooling journey!" - Sarah C., Thailand
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};