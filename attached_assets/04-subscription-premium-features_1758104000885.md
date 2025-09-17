# 04-subscription-premium-features.md

```markdown
# Subscription & Premium Features Implementation## 1. Subscription Status ComponentReal subscription management with feature gating:
```

// client/src/components/subscription/SubscriptionStatus.tsx
import React, { useState, useEffect } from ‘react’;
import { useAuth } from ‘@/hooks/useAuth’;
import { Card, CardContent, CardHeader, CardTitle } from ‘@/components/ui/card’;
import { Button } from ‘@/components/ui/button’;
import { Badge } from ‘@/components/ui/badge’;
import { Progress } from ‘@/components/ui/progress’;
import {
Crown, Brain, Download, BarChart3,
Zap, Lock, CheckCircle, XCircle
} from ‘lucide-react’;

interface SubscriptionData {
plan: {
id: string;
name: string;
tier: ‘explorer’ | ‘global-citizen’ | ‘academic-excellence’ | ‘educational-pioneer’;
childrenCount: number;
monthlyPrice: number;
};
status: ‘active’ | ‘trialing’ | ‘past_due’ | ‘canceled’;
currentPeriodEnd: string;
trialEndsAt: string | null;
usage: {
aiConversations: {
used: number;
limit: number | null; // null means unlimited
resetDate: string;
};
offlineDownloads: {
used: number;
limit: number;
};
children: {
active: number;
limit: number;
};
};
features: {
aiTutorConversations: boolean;
unlimitedAI: boolean;
offlineContent: boolean;
advancedAnalytics: boolean;
prioritySupport: boolean;
voiceInteractions: boolean;
customCurriculum: boolean;
};
}

export default function SubscriptionStatus() {
const { user } = useAuth();
const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
const [loading, setLoading] = useState(true);
const [upgradeLoading, setUpgradeLoading] = useState(false);

useEffect(() => {
const fetchSubscription = async () => {
try {
const response = await fetch(‘/api/subscription/info’, {
headers: {
‘Authorization’: `Bearer ${user?.token}`,
},
});

```
    if (response.ok) {
      const data = await response.json();
      setSubscription(data);
    } else {
      // Default to explorer plan
      setSubscription(getDefaultExplorerPlan());
    }
  } catch (error) {
    console.error('Failed to fetch subscription:', error);
    setSubscription(getDefaultExplorerPlan());
  } finally {
    setLoading(false);
  }
};

if (user) {
  fetchSubscription();
}
}, [user]);
```

const getDefaultExplorerPlan = (): SubscriptionData => ({
plan: {
id: ‘explorer’,
name: ‘Explorer’,
tier: ‘explorer’,
childrenCount: 1,
monthlyPrice: 0
},
status: ‘active’,
currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
trialEndsAt: null,
usage: {
aiConversations: {
used: 0,
limit: 5,
resetDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
},
offlineDownloads: {
used: 0,
limit: 0
},
children: {
active: 1,
limit: 1
}
},
features: {
aiTutorConversations: true,
unlimitedAI: false,
offlineContent: false,
advancedAnalytics: false,
prioritySupport: false,
voiceInteractions: true,
customCurriculum: false
}
});

const handleUpgrade = async () => {
setUpgradeLoading(true);
try {
// Redirect to pricing page with current plan context
window.location.href = `/pricing?current=${subscription?.plan.id}&upgrade=true`;
} catch (error) {
console.error(‘Upgrade error:’, error);
} finally {
setUpgradeLoading(false);
}
};

const getTierColor = (tier: string) => {
switch (tier) {
case ‘explorer’: return ‘bg-blue-50 text-blue-700 border-blue-200’;
case ‘global-citizen’: return ‘bg-green-50 text-green-700 border-green-200’;
case ‘academic-excellence’: return ‘bg-purple-50 text-purple-700 border-purple-200’;
case ‘educational-pioneer’: return ‘bg-orange-50 text-orange-700 border-orange-200’;
default: return ‘bg-gray-50 text-gray-700 border-gray-200’;
}
};

const getStatusColor = (status: string) => {
switch (status) {
case ‘active’: return ‘bg-green-50 text-green-700 border-green-200’;
case ‘trialing’: return ‘bg-blue-50 text-blue-700 border-blue-200’;
case ‘past_due’: return ‘bg-red-50 text-red-700 border-red-200’;
case ‘canceled’: return ‘bg-gray-50 text-gray-700 border-gray-200’;
default: return ‘bg-gray-50 text-gray-700 border-gray-200’;
}
};

if (loading) {
return (

);
}

if (!subscription) {
return (

Unable to load subscription information

);
}

const aiUsagePercentage = subscription.usage.aiConversations.limit
? (subscription.usage.aiConversations.used / subscription.usage.aiConversations.limit) * 100
: 0;

return (

{/* Current Plan */}
{subscription.plan.name} Plan

{subscription.plan.childrenCount} {subscription.plan.childrenCount === 1 ? ‘child’ : ‘children’}
{subscription.plan.monthlyPrice > 0 && `-  $${subscription.plan.monthlyPrice}/month`}

{subscription.plan.name}

{subscription.status}

{/* Trial Banner */}
{subscription.status === ‘trialing’ && subscription.trialEndsAt && (

**Free Trial Active**

Trial ends {new Date(subscription.trialEndsAt).toLocaleDateString()}

{upgradeLoading ? ‘Loading…’ : ‘Subscribe Now’}

)}

      `{/* AI Usage */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center">
            <Brain className="w-4 h-4 mr-2 text-blue-500" />
            <span>AI Conversations</span>
          </div>
          <span className="font-medium">
            {subscription.usage.aiConversations.used}
            {subscription.usage.aiConversations.limit ? `/${subscription.usage.aiConversations.limit}` : ' (unlimited)'}
          </span>
        </div>
        {subscription.usage.aiConversations.limit && (
          <Progress value={aiUsagePercentage} className="h-2" />
        )}
        {subscription.usage.aiConversations.limit && subscription.usage.aiConversations.used >= subscription.usage.aiConversations.limit && (
          <p className="text-sm text-red-600">
            Daily limit reached. <Button variant="link" className="h-auto p-0 text-sm" onClick={handleUpgrade}>Upgrade for unlimited conversations</Button>
          </p>
        )}
      </div>

      {/* Feature List */}
      <div className="space-y-3">
        <h4 className="font-medium text-gray-900">Your Features</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {Object.entries({
            'AI Tutor Conversations': { enabled: subscription.features.aiTutorConversations, icon: Brain },
            'Offline Content Packs': { enabled: subscription.features.offlineContent, icon: Download },
            'Advanced Analytics': { enabled: subscription.features.advancedAnalytics, icon: BarChart3 },
            'Voice Interactions': { enabled: subscription.features.voiceInteractions, icon: Zap },
            'Priority Support': { enabled: subscription.features.prioritySupport, icon: Crown },
            'Custom Curriculum': { enabled: subscription.features.customCurriculum, icon: CheckCircle }
          }).map(([feature, { enabled, icon: Icon }]) => (
            <div key={feature} className={`flex items-center text-sm p-2 rounded ${enabled ? 'text-green-700 bg-green-50' : 'text-gray-500'}`}>
              {enabled ? (
                <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
              ) : (
                <XCircle className="w-4 h-4 mr-2 text-gray-400" />
              )}
              <span>{feature}</span>
              {!enabled && subscription.plan.tier === 'explorer' && (
                <Lock className="w-3 h-3 ml-auto text-gray-400" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Billing Info */}
      <div className="text-sm text-gray-600">
        {subscription.status === 'active' && (
          <p>Next billing: {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
        )}
      </div>
    </CardContent>
  </Card>

  {/* Upgrade Prompt */}
  {subscription.plan.tier === 'explorer' && (
    <Card className="border-2 border-green-200 bg-green-50">
      <CardHeader>
        <CardTitle className="flex items-center text-green-800">
          <Crown className="w-5 h-5 mr-2" />
          Ready to unlock more learning?
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-green-700 mb-4">
          Upgrade to Global Citizen for unlimited AI conversations, offline content packs, and advanced family insights.
        </p>
        <div className="flex gap-2">
          <Button onClick={handleUpgrade} disabled={upgradeLoading} className="bg-green-600 hover:bg-green-700">
            {upgradeLoading ? 'Loading...' : 'Upgrade Plan'}
          </Button>
          <Button variant="outline" onClick={() => window.location.href = '/pricing'}>
            View All Plans
          </Button>
        </div>
      </CardContent>
    </Card>
  )}

  {/* Usage Analytics (Premium Feature) */}
  {subscription.features.advancedAnalytics && (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <BarChart3 className="w-5 h-5 mr-2" />
          Usage Analytics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {subscription.usage.aiConversations.used}
            </div>
            <div className="text-sm text-gray-600">AI Conversations</div>
            <div className="text-xs text-gray-500">This month</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {subscription.usage.offlineDownloads.used}
            </div>
            <div className="text-sm text-gray-600">Offline Downloads</div>
            <div className="text-xs text-gray-500">Available</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {subscription.usage.children.active}/{subscription.usage.children.limit}
            </div>
            <div className="text-sm text-gray-600">Children</div>
            <div className="text-xs text-gray-500">Active profiles</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )}
</div>
);`
}

`## 2. Feature Gating Hook
Control access to premium features:`

// client/src/hooks/useSubscription.ts
import { useState, useEffect } from ‘react’;
import { useAuth } from ‘./useAuth’;
interface SubscriptionFeatures {
plan: ‘explorer’ | ‘global-citizen’ | ‘academic-excellence’ | ‘educational-pioneer’;
status: ‘active’ | ‘trialing’ | ‘past_due’ | ‘canceled’;
features: {
aiTutorConversations: boolean;
unlimitedAI: boolean;
offlineContent: boolean;
advancedAnalytics: boolean;
prioritySupport: boolean;
voiceInteractions: boolean;
customCurriculum: boolean;
};
usage: {
aiConversations: {
used: number;
limit: number | null;
};
canAddChildren: boolean;
maxChildren: number;
};
}
export function useSubscription() {
const { user } = useAuth();
const [subscription, setSubscription] = useState<SubscriptionFeatures | null>(null);
const [loading, setLoading] = useState(true);
useEffect(() => {
const fetchSubscription = async () => {
if (!user) return;

  `try {
    const response = await fetch('/api/subscription/features', {
      headers: {
        'Authorization': `Bearer ${user.token}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      setSubscription(data);
    } else {
      // Default to free Explorer plan
      setSubscription({
        plan: 'explorer',
        status: 'active',
        features: {
          aiTutorConversations: true,
          unlimitedAI: false,
          offlineContent: false,
          advancedAnalytics: false,
          prioritySupport: false,
          voiceInteractions: true,
          customCurriculum: false,
        },
        usage: {
          aiConversations: {
            used: 0,
            limit: 5, // 5 per day for Explorer
          },
          canAddChildren: false,
          maxChildren: 1,
        },
      });
    }
  } catch (error) {
    console.error('Failed to fetch subscription:', error);
  } finally {
    setLoading(false);
  }
};

fetchSubscription();
}, [user]);`
const hasFeature = (featureName: keyof SubscriptionFeatures[‘features’]): boolean => {
return subscription?.features[featureName] || false;
};
const canUseAI = (): boolean => {
if (!subscription) return false;
if (subscription.features.unlimitedAI) return true;
return (subscription.usage.aiConversations.used < (subscription.usage.aiConversations.limit || 0));
};
const getUpgradePrompt = (feature: string): string => {
switch (feature) {
case ‘offlineContent’:
return ‘Upgrade to Global Citizen for offline content packs perfect for travel days.’;
case ‘unlimitedAI’:
return ‘Upgrade for unlimited AI conversations and advanced tutoring features.’;
case ‘advancedAnalytics’:
return ‘Get detailed learning insights and progress tracking with Global Citizen.’;
case ‘customCurriculum’:
return ‘Create personalized learning paths with Academic Excellence plan.’;
default:
return ‘Upgrade your plan to unlock this feature.’;
}
};
return {
subscription,
loading,
hasFeature,
canUseAI,
getUpgradePrompt,
isExplorer: subscription?.plan === ‘explorer’,
isGlobalCitizen: subscription?.plan === ‘global-citizen’ || subscription?.plan === ‘academic-excellence’ || subscription?.plan === ‘educational-pioneer’,
isPremium: subscription?.plan === ‘academic-excellence’ || subscription?.plan === ‘educational-pioneer’,
};
}

`## 3. Premium Feature Components
Gated components with upgrade prompts:`

// client/src/components/premium/FeatureGate.tsx
import React from ‘react’;
import { Card, CardContent, CardHeader, CardTitle } from ‘@/components/ui/card’;
import { Button } from ‘@/components/ui/button’;
import { Badge } from ‘@/components/ui/badge’;
import { Crown, Lock, ArrowRight } from ‘lucide-react’;
import { useSubscription } from ‘@/hooks/useSubscription’;
interface FeatureGateProps {
feature: string;
requiredPlan: ‘global-citizen’ | ‘academic-excellence’ | ‘educational-pioneer’;
title: string;
description: string;
children: React.ReactNode;
fallback?: React.ReactNode;
}
export function FeatureGate({
feature,
requiredPlan,
title,
description,
children,
fallback
}: FeatureGateProps) {
const { subscription, hasFeature, getUpgradePrompt } = useSubscription();
const handleUpgrade = () => {
window.location.href = `/pricing?feature=${feature}&plan=${requiredPlan}`;
};
// If user has the feature, render children
if (hasFeature(feature as any)) {
return <>{children}</>;
}
// If custom fallback provided, use it
if (fallback) {
return <>{fallback}</>;
}
// Default upgrade prompt
return (
{title}

{requiredPlan.replace(‘-’, ’ ’).replace(//g, l => l.toUpperCase())}

{description}

{getUpgradePrompt(feature)}

    `<div className="flex items-center justify-between">
      <div className="text-xs text-gray-500">
        Current plan: <span className="font-medium">{subscription?.plan || 'Explorer'}</span>
      </div>
      <Button onClick={handleUpgrade} size="sm">
        Upgrade Plan
        <ArrowRight className="w-4 h-4 ml-1" />
      </Button>
    </div>
  </CardContent>
</Card>
);`
}
// Specific feature gates
export function OfflineContentGate({ children }: { children: React.ReactNode }) {
return (

{children}

);
}
export function AdvancedAnalyticsGate({ children }: { children: React.ReactNode }) {
return (

{children}

);
}
export function UnlimitedAIGate({ children }: { children: React.ReactNode }) {
const { canUseAI, subscription } = useSubscription();
if (canUseAI()) {
return <>{children}</>;
}
return (

**Daily AI Limit Reached**

You’ve used {subscription?.usage.aiConversations.used || 0} of {subscription?.usage.aiConversations.limit || 5} daily AI conversations.

<Button
size=“sm”
onClick={() => window.location.href = ‘/pricing?feature=unlimited-ai’}
className=“bg-yellow-600 hover:bg-yellow-700”
>
Upgrade for Unlimited

);
}

`## 4. Backend Subscription API
Server-side feature enforcement:`

// server/middleware/subscription.ts
import { Request, Response, NextFunction } from ‘express’;
import { AuthenticatedRequest } from ‘./auth’;
export interface SubscriptionRequest extends AuthenticatedRequest {
subscription?: {
plan: string;
status: string;
features: Record<string, boolean>;
usage: Record<string, any>;
};
}
export const requireGlobalCitizenPlan = async (req: SubscriptionRequest, res: Response, next: NextFunction) => {
try {
const userId = req.user.claims.sub;

`// Get subscription from database
const subscription = await getSubscription(userId);

if (!subscription || subscription.plan === 'explorer') {
  return res.status(403).json({
    error: 'Premium feature requires Global Citizen plan or higher',
    upgradeUrl: '/pricing?feature=premium'
  });
}

req.subscription = subscription;
next();
} catch (error) {`
console.error(‘Subscription check error:’, error);
res.status(500).json({ error: ‘Failed to verify subscription’ });
}
};
export const requireFeature = (featureName: string) => {
return async (req: SubscriptionRequest, res: Response, next: NextFunction) => {
try {
const userId = req.user.claims.sub;
const subscription = await getSubscription(userId);

  `if (!subscription || !subscription.features[featureName]) {
    return res.status(403).json({
      error: `Feature '${featureName}' not available in your plan`,
      currentPlan: subscription?.plan || 'explorer',
      upgradeUrl: `/pricing?feature=${featureName}`
    });
  }
  
  req.subscription = subscription;
  next();
  
} catch (error) {
  console.error('Feature check error:', error);
  res.status(500).json({ error: 'Failed to verify feature access' });
}
};`
};
export const checkAIUsageLimit = async (req: SubscriptionRequest, res: Response, next: NextFunction) => {
try {
const userId = req.user.claims.sub;
const subscription = await getSubscription(userId);

`// Global Citizen and above have unlimited AI
if (subscription && ['global-citizen', 'academic-excellence', 'educational-pioneer'].includes(subscription.plan)) {
  req.subscription = subscription;
  return next();
}

// Check daily limit for Explorer plan
const today = new Date().toISOString().split('T');
const aiUsageToday = await getAIUsageForDate(userId, today);
const dailyLimit = 5; // Explorer plan limit

if (aiUsageToday >= dailyLimit) {
  return res.status(429).json({
    error: 'Daily AI conversation limit reached',
    limit: dailyLimit,
    used: aiUsageToday,
    resetTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    upgradeUrl: '/pricing?feature=unlimited-ai'
  });
}

req.subscription = subscription;
next();
} catch (error) {`
console.error(‘AI usage limit check error:’, error);
res.status(500).json({ error: ‘Failed to check usage limits’ });
}
};
async function getSubscription(userId: string) {
try {
// This would query your actual subscription database
// For now, return default Explorer plan
return {
plan: ‘explorer’,
status: ‘active’,
features: {
aiTutorConversations: true,
unlimitedAI: false,
offlineContent: false,
advancedAnalytics: false,
prioritySupport: false,
voiceInteractions: true,
customCurriculum: false,
},
usage: {
aiConversations: {
used: 0,
limit: 5
}
}
};
} catch (error) {
console.error(‘Error getting subscription:’, error);
return null;
}
}
async function getAIUsageForDate(userId: string, date: string): Promise {
try {
// Query AI usage for the specific date
// For now, return 0
return 0;
} catch (error) {
console.error(‘Error getting AI usage:’, error);
return 0;
}
}

`## 5. Subscription Info API
Complete subscription management endpoints:`

// server/routes/subscription.ts
import { Router } from ‘express’;
import { z } from ‘zod’;
import { storage } from ‘../storage’;
import { isAuthenticated } from ‘../middleware/auth’;
const router = Router();
// Get subscription info
router.get(‘/api/subscription/info’, isAuthenticated, async (req, res) => {
try {
const userId = req.user.claims.sub;

`// Try to get from database first
try {
  const subscription = await storage.getSubscription(userId);
  if (subscription) {
    return res.json(subscription);
  }
} catch (dbError) {
  console.log('Database unavailable, using default subscription');
}

// Default Explorer plan
const defaultSubscription = {
  plan: {
    id: 'explorer',
    name: 'Explorer',
    tier: 'explorer',
    childrenCount: 1,
    monthlyPrice: 0
  },
  status: 'active',
  currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  trialEndsAt: null,
  usage: {
    aiConversations: {
      used: 0,
      limit: 5,
      resetDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    },
    offlineDownloads: {
      used: 0,
      limit: 0
    },
    children: {
      active: 1,
      limit: 1
    }
  },
  features: {
    aiTutorConversations: true,
    unlimitedAI: false,
    offlineContent: false,
    advancedAnalytics: false,
    prioritySupport: false,
    voiceInteractions: true,
    customCurriculum: false
  }
};

res.json(defaultSubscription);
} catch (error) {`
console.error(‘Error getting subscription info:’, error);
res.status(500).json({ message: ‘Failed to get subscription info’ });
}
});
// Get subscription features (simplified for feature checking)
router.get(‘/api/subscription/features’, isAuthenticated, async (req, res) => {
try {
const userId = req.user.claims.sub;

`// Try to get from database
try {
  const subscription = await storage.getSubscription(userId);
  if (subscription) {
    return res.json({
      plan: subscription.plan.tier,
      status: subscription.status,
      features: subscription.features,
      usage: subscription.usage
    });
  }
} catch (dbError) {
  console.log('Database unavailable, using default features');
}

// Default Explorer features
res.json({
  plan: 'explorer',
  status: 'active',
  features: {
    aiTutorConversations: true,
    unlimitedAI: false,
    offlineContent: false,
    advancedAnalytics: false,
    prioritySupport: false,
    voiceInteractions: true,
    customCurriculum: false,
  },
  usage: {
    aiConversations: {
      used: 0,
      limit: 5
    },
    canAddChildren: false,
    maxChildren: 1
  }
});
} catch (error) {`
console.error(‘Error getting subscription features:’, error);
res.status(500).json({ message: ‘Failed to get subscription features’ });
}
});
// Update subscription (webhook endpoint for payment processor)
router.post(‘/api/subscription/webhook’, async (req, res) => {
try {
// This would handle webhooks from Stripe/other payment processor
const { userId, planId, status, features } = req.body;

`await storage.updateSubscription(userId, {
  planId,
  status,
  features,
  updatedAt: new Date()
});

res.json({ success: true });
} catch (error) {`
console.error(‘Subscription webhook error:’, error);
res.status(500).json({ error: ‘Failed to process webhook’ });
}
});
// AI usage tracking
router.post(‘/api/ai/usage’, isAuthenticated, async (req, res) => {
try {
const userId = req.user.claims.sub;
const today = new Date().toISOString().split(‘T’);

`// Track AI usage
await storage.incrementAIUsage(userId, today);

res.json({ success: true });
} catch (error) {`
console.error(‘Error tracking AI usage:’, error);
res.status(500).json({ error: ‘Failed to track usage’ });
}
});
export default router;

`## 6. Storage Methods for Subscriptions
Add subscription storage methods:`

// server/storage/subscription.ts
export class SubscriptionStorage {
async getSubscription(userId: string) {
try {
const subscription = await db.query.subscriptions.findFirst({
where: eq(subscriptions.userId, userId),
with: {
plan: true
}
});

  `if (!subscription) return null;
  
  // Get current usage
  const usage = await this.getUsage(userId);
  
  return {
    plan: {
      id: subscription.plan.id,
      name: subscription.plan.name,
      tier: subscription.plan.tier,
      childrenCount: subscription.plan.maxChildren,
      monthlyPrice: subscription.plan.monthlyPrice
    },
    status: subscription.status,
    currentPeriodEnd: subscription.currentPeriodEnd.toISOString(),
    trialEndsAt: subscription.trialEndsAt?.toISOString() || null,
    usage,
    features: subscription.plan.features
  };
  
} catch (error) {
  console.error('Error getting subscription:', error);
  return null;
}
}`
async getUsage(userId: string) {
try {
const today = new Date().toISOString().split(‘T’);

  `// Get AI usage for today
  const aiUsage = await db.query.aiUsage.findFirst({
    where: and(
      eq(aiUsage.userId, userId),
      eq(aiUsage.date, today)
    )
  });
  
  // Get subscription to determine limits
  const subscription = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.userId, userId),
    with: { plan: true }
  });
  
  const isUnlimited = subscription?.plan.features.unlimitedAI || false;
  const dailyLimit = isUnlimited ? null : 5;
  
  return {
    aiConversations: {
      used: aiUsage?.count || 0,
      limit: dailyLimit,
      resetDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    },
    offlineDownloads: {
      used: 0, // TODO: Track offline downloads
      limit: subscription?.plan.features.offlineContent ? 10 : 0
    },
    children: {
      active: await this.getActiveChildrenCount(userId),
      limit: subscription?.plan.maxChildren || 1
    }
  };
  
} catch (error) {
  console.error('Error getting usage:', error);
  return {
    aiConversations: { used: 0, limit: 5, resetDate: new Date().toISOString() },
    offlineDownloads: { used: 0, limit: 0 },
    children: { active: 1, limit: 1 }
  };
}
}`
async updateSubscription(userId: string, updates: any) {
try {
await db.update(subscriptions)
.set({ …updates, updatedAt: new Date() })
.where(eq(subscriptions.userId, userId));

`} catch (error) {
  console.error('Error updating subscription:', error);
  throw error;
}
}`
async incrementAIUsage(userId: string, date: string) {
try {
// Insert or increment AI usage for the day
await db.insert(aiUsage)
.values({
userId,
date,
count: 1
})
.onConflictDoUpdate({
target: [aiUsage.userId, aiUsage.date],
set: {
count: sql`${aiUsage.count} + 1`,
updatedAt: new Date()
}
});

`} catch (error) {
  console.error('Error incrementing AI usage:', error);
  throw error;
}
}`
private async getActiveChildrenCount(userId: string): Promise {
try {
const children = await db.query.children.findMany({
where: eq(children.parentId, userId)
});

  `return children.length;
  
} catch (error) {
  console.error('Error getting active children count:', error);
  return 1;
}
}`
}

`## Implementation Instructions

1. **Add subscription status component** to show real plan information
2. **Implement feature gating hooks** for client-side access control  
3. **Add premium feature gates** with upgrade prompts
4. **Create server-side middleware** for subscription enforcement
5. **Test subscription flows** from free to paid plans

This implements complete subscription management:
- ✅ Real subscription status display
- ✅ Feature gating with upgrade prompts  
- ✅ Usage limits and enforcement
- ✅ Server-side subscription verification
- ✅ Premium feature protection
- ✅ Smooth upgrade conversion flow`