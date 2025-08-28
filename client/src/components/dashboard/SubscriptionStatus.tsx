import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Zap } from 'lucide-react';

interface SubscriptionInfo {
  plan: 'explorer' | 'global-citizen';
  status: string;
  billingPeriod?: string;
  childrenCount?: number;
  features: {
    dailyTokenLimit: number | null;
    dailyRequestLimit: number | null;
    modelAccess: string[];
    voiceEnabled: boolean;
    curriculumAccess?: string;
    supportLevel?: string;
  };
}

interface SubscriptionStatusProps {
  subscriptionInfo: SubscriptionInfo;
}

const SubscriptionStatus = React.memo<SubscriptionStatusProps>(({ subscriptionInfo }) => {
  const handleUpgrade = React.useCallback(() => {
    window.location.href = '/pricing';
  }, []);

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-blue-900 mb-1 flex items-center gap-2">
              {subscriptionInfo.plan === 'explorer' ? (
                <>
                  <span className="text-green-600">✨</span> Explorer Plan
                </>
              ) : (
                <>
                  <span className="text-blue-600">🌐</span> Global Citizen Plan
                </>
              )}
            </h3>
            <p className="text-blue-700 text-sm">
              {subscriptionInfo.plan === 'explorer' 
                ? `${subscriptionInfo.features.dailyTokenLimit?.toLocaleString() || '10,000'} tokens/day • ${subscriptionInfo.features.dailyRequestLimit || 20} AI requests/day`
                : 'Unlimited AI usage • All features unlocked'
              }
            </p>
          </div>
          {subscriptionInfo.plan === 'explorer' && (
            <Button size="sm" onClick={handleUpgrade}>
              <Zap className="w-4 h-4 mr-1" />
              Upgrade
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
});

SubscriptionStatus.displayName = 'SubscriptionStatus';

export default SubscriptionStatus;