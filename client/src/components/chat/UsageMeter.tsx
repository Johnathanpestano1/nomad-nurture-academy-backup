import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageCircle, Crown, Zap, ArrowUp, Heart, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { UsageStatus } from '@/types/chat';

interface UsageMeterProps {
  usageStatus: UsageStatus;
  onUpgrade?: () => void;
  compact?: boolean;
  className?: string;
}

const tierConfig = {
  explorer: {
    name: 'Explorer',
    color: 'bg-blue-500',
    lightColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    icon: MessageCircle
  },
  global_citizen: {
    name: 'Global Citizen',
    color: 'bg-green-500',
    lightColor: 'bg-green-50',
    textColor: 'text-green-700',
    icon: Crown
  },
  academic_excellence: {
    name: 'Academic Excellence',
    color: 'bg-purple-500',
    lightColor: 'bg-purple-50',
    textColor: 'text-purple-700',
    icon: Zap
  },
  educational_pioneer: {
    name: 'Educational Pioneer',
    color: 'bg-orange-500',
    lightColor: 'bg-orange-50',
    textColor: 'text-orange-700',
    icon: Crown
  }
};

const getProgressColor = (percentUsed: number) => {
  if (percentUsed >= 95) return 'bg-red-500';
  if (percentUsed >= 80) return 'bg-amber-500';
  if (percentUsed >= 60) return 'bg-yellow-500';
  return 'bg-green-500';
};

const getWarningLevel = (percentUsed: number) => {
  if (percentUsed >= 95) return 'critical';
  if (percentUsed >= 80) return 'warning';
  if (percentUsed >= 60) return 'notice';
  return 'good';
};

export const UsageMeter: React.FC<UsageMeterProps> = ({
  usageStatus,
  onUpgrade,
  compact = false,
  className
}) => {
  const tier = tierConfig[usageStatus.tier as keyof typeof tierConfig] || tierConfig.explorer;
  const IconComponent = tier.icon;
  const progressColor = getProgressColor(usageStatus.percentUsed);
  const warningLevel = getWarningLevel(usageStatus.percentUsed);
  
  const isUnlimited = usageStatus.limit === null;
  const remainingCount = usageStatus.remainingConversations;

  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Badge variant="outline" className={`${tier.lightColor} ${tier.textColor} border-current`}>
          <IconComponent className="w-3 h-3 mr-1" />
          {tier.name}
        </Badge>
        
        {!isUnlimited && (
          <>
            <div className="flex-1 max-w-24">
              <Progress 
                value={usageStatus.percentUsed} 
                className="h-2"
                style={{ 
                  backgroundColor: '#f1f5f9',
                }}
              />
            </div>
            <span className="text-xs text-gray-600 min-w-0">
              {remainingCount !== null ? `${remainingCount} left` : `${usageStatus.percentUsed}%`}
            </span>
          </>
        )}
        
        {isUnlimited && (
          <Badge className="bg-green-100 text-green-700">
            <Heart className="w-3 h-3 mr-1" />
            Unlimited
          </Badge>
        )}
      </div>
    );
  }

  return (
    <Card className={className}>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-lg ${tier.lightColor}`}>
                <IconComponent className={`w-5 h-5 ${tier.textColor}`} />
              </div>
              <div>
                <h3 className="font-semibold text-sm">{tier.name} Plan</h3>
                <p className="text-xs text-gray-500">
                  {isUnlimited ? 'Unlimited conversations' : 'Monthly conversation limit'}
                </p>
              </div>
            </div>
            
            {!isUnlimited && onUpgrade && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={onUpgrade}
                className="text-xs"
              >
                <ArrowUp className="w-3 h-3 mr-1" />
                Upgrade
              </Button>
            )}
          </div>

          {/* Usage Display */}
          {isUnlimited ? (
            <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
              <Heart className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-700">
                Unlimited conversations available
              </span>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">This Month</span>
                  <span className="text-gray-600">
                    {usageStatus.currentUsage} of {usageStatus.limit}
                  </span>
                </div>
                <Progress value={usageStatus.percentUsed} className="h-3" />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>0</span>
                  <span>{usageStatus.limit}</span>
                </div>
              </div>

              {/* Status Messages */}
              {warningLevel === 'critical' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-2 p-3 bg-red-50 rounded-lg border border-red-200"
                >
                  <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-medium text-red-700">Limit Almost Reached</p>
                    <p className="text-red-600">
                      {remainingCount !== null 
                        ? `Only ${remainingCount} conversations remaining`
                        : `${usageStatus.percentUsed}% used`
                      }
                    </p>
                  </div>
                </motion.div>
              )}

              {warningLevel === 'warning' && (
                <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <div className="text-sm">
                    <p className="font-medium text-amber-700">Approaching Limit</p>
                    <p className="text-amber-600">
                      {remainingCount !== null 
                        ? `${remainingCount} conversations remaining`
                        : `${usageStatus.percentUsed}% used`
                      }
                    </p>
                  </div>
                </div>
              )}

              {warningLevel === 'good' && remainingCount !== null && (
                <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                  <MessageCircle className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-blue-700">
                    {remainingCount} conversations remaining this month
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Upgrade CTA */}
          {!isUnlimited && onUpgrade && (warningLevel === 'warning' || warningLevel === 'critical') && (
            <Button 
              onClick={onUpgrade}
              className="w-full text-sm bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
            >
              <Crown className="w-4 h-4 mr-2" />
              Upgrade for Unlimited Conversations
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// Mini version for inline display
export const UsageMeterMini: React.FC<{
  usageStatus: UsageStatus;
  onClick?: () => void;
}> = ({ usageStatus, onClick }) => {
  const isUnlimited = usageStatus.limit === null;
  const warningLevel = getWarningLevel(usageStatus.percentUsed);
  
  const getIndicatorColor = () => {
    if (isUnlimited) return 'text-green-500';
    if (warningLevel === 'critical') return 'text-red-500';
    if (warningLevel === 'warning') return 'text-amber-500';
    return 'text-blue-500';
  };

  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded-lg transition-colors"
    >
      <MessageCircle className={`w-4 h-4 ${getIndicatorColor()}`} />
      <span className="text-sm font-medium">
        {isUnlimited 
          ? 'Unlimited' 
          : usageStatus.remainingConversations !== null
            ? `${usageStatus.remainingConversations} left`
            : `${usageStatus.percentUsed}%`
        }
      </span>
      {!isUnlimited && warningLevel === 'critical' && (
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <AlertTriangle className="w-3 h-3 text-red-500" />
        </motion.div>
      )}
    </button>
  );
};