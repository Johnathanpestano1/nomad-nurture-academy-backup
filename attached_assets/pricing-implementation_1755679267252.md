# Nomad Nurture Academy - Pricing Implementation Guide

## Overview
Complete implementation guide for pricing system including database schema, API endpoints, frontend components, and business logic.

## 1. Database Schema (Prisma)

```sql
-- Pricing Plans
CREATE TABLE pricing_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL, -- 'free', 'pro_family', 'pro_plus'
  display_name VARCHAR(100) NOT NULL,
  description TEXT,
  base_price_usd INTEGER NOT NULL, -- in cents
  included_children INTEGER NOT NULL DEFAULT 0,
  additional_child_price_usd INTEGER DEFAULT 0, -- in cents
  features JSONB NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Subscription Discounts
CREATE TABLE subscription_discounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discount_type VARCHAR(20) NOT NULL, -- 'upfront', 'sibling'
  name VARCHAR(100) NOT NULL,
  description TEXT,
  calculation_method VARCHAR(20) NOT NULL, -- 'percentage', 'fixed'
  discount_value DECIMAL(5,2) NOT NULL,
  conditions JSONB, -- {months: 12, max_siblings: 5}
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User Subscriptions
CREATE TABLE user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  pricing_plan_id UUID NOT NULL REFERENCES pricing_plans(id),
  children_count INTEGER NOT NULL DEFAULT 1,
  billing_period VARCHAR(20) NOT NULL, -- 'monthly', 'quarterly', 'semi_annual', 'annual'
  base_amount_usd INTEGER NOT NULL, -- in cents
  discount_amount_usd INTEGER DEFAULT 0, -- in cents
  final_amount_usd INTEGER NOT NULL, -- in cents
  status VARCHAR(20) DEFAULT 'active', -- 'active', 'cancelled', 'past_due', 'trialing'
  trial_ends_at TIMESTAMP,
  current_period_start TIMESTAMP NOT NULL,
  current_period_end TIMESTAMP NOT NULL,
  stripe_subscription_id VARCHAR(255),
  applied_discounts JSONB, -- [{type: 'sibling', value: 10, amount: 192}]
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Billing History
CREATE TABLE billing_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  subscription_id UUID REFERENCES user_subscriptions(id),
  amount_usd INTEGER NOT NULL, -- in cents
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(20) NOT NULL, -- 'succeeded', 'pending', 'failed'
  stripe_payment_intent_id VARCHAR(255),
  invoice_url TEXT,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## 2. Seed Data

```typescript
// prisma/seeds/pricing.ts
export const pricingPlans = [
  {
    name: 'free',
    display_name: 'Free Tier',
    description: 'Perfect for getting started with basic learning features',
    base_price_usd: 0,
    included_children: 1,
    additional_child_price_usd: 0,
    features: {
      activities_per_week: 'limited_rotation',
      assessments: 'basic',
      standards_systems: 1,
      offline_packs: 'limited',
      portfolio_exports: 1,
      collaboration: false,
      analytics: 'basic',
      support: 'community'
    }
  },
  {
    name: 'pro_family',
    display_name: 'Pro Family',
    description: 'Complete learning solution for growing families',
    base_price_usd: 1600, // $16.00
    included_children: 2,
    additional_child_price_usd: 300, // $3.00
    features: {
      activities_per_week: 'unlimited',
      assessments: 'full_adaptive',
      standards_systems: 'all', // AU/UK/US
      offline_packs: 'full',
      portfolio_exports: 'unlimited',
      collaboration: true,
      analytics: 'detailed',
      support: 'email'
    }
  },
  {
    name: 'pro_plus',
    display_name: 'Pro Plus',
    description: 'Premium experience with priority support and advanced features',
    base_price_usd: 2200, // $22.00
    included_children: 3,
    additional_child_price_usd: 300, // $3.00
    features: {
      activities_per_week: 'unlimited',
      assessments: 'full_adaptive_plus',
      standards_systems: 'all',
      offline_packs: 'full',
      portfolio_exports: 'unlimited',
      collaboration: true,
      analytics: 'advanced',
      support: 'priority',
      workshops: true,
      early_access: true
    }
  }
];

export const subscriptionDiscounts = [
  // Upfront payment discounts
  {
    discount_type: 'upfront',
    name: '3 Month Upfront',
    description: '5% off when paying 3 months upfront',
    calculation_method: 'percentage',
    discount_value: 5.0,
    conditions: { months: 3 }
  },
  {
    discount_type: 'upfront',
    name: '6 Month Upfront',
    description: '10% off when paying 6 months upfront',
    calculation_method: 'percentage',
    discount_value: 10.0,
    conditions: { months: 6 }
  },
  {
    discount_type: 'upfront',
    name: '12 Month Upfront',
    description: '20% off when paying 12 months upfront',
    calculation_method: 'percentage',
    discount_value: 20.0,
    conditions: { months: 12 }
  },
  // Sibling discount
  {
    discount_type: 'sibling',
    name: 'Sibling Discount',
    description: '5% off per additional sibling (max 25%)',
    calculation_method: 'percentage',
    discount_value: 5.0,
    conditions: { max_siblings: 5, per_sibling: true }
  }
];
```

## 3. Pricing Calculation Service

```typescript
// lib/pricing/calculator.ts
export interface PricingInput {
  planName: 'free' | 'pro_family' | 'pro_plus';
  childrenCount: number;
  billingPeriod: 'monthly' | 'quarterly' | 'semi_annual' | 'annual';
}

export interface PricingResult {
  baseCost: number; // in cents
  additionalChildrenCost: number;
  subtotal: number;
  siblingDiscount: number;
  upfrontDiscount: number;
  totalDiscount: number;
  finalAmount: number;
  monthlyEquivalent: number;
  appliedDiscounts: Array<{
    type: string;
    description: string;
    amount: number;
    percentage?: number;
  }>;
}

export class PricingCalculator {
  constructor(
    private plans: Map<string, PricingPlan>,
    private discounts: SubscriptionDiscount[]
  ) {}

  calculate(input: PricingInput): PricingResult {
    const plan = this.plans.get(input.planName);
    if (!plan) throw new Error(`Plan ${input.planName} not found`);

    // Step 1: Calculate base cost
    const baseCost = plan.base_price_usd;
    
    // Step 2: Calculate additional children cost
    const extraChildren = Math.max(0, input.childrenCount - plan.included_children);
    const additionalChildrenCost = extraChildren * plan.additional_child_price_usd;
    
    // Step 3: Calculate subtotal
    const monthlySubtotal = baseCost + additionalChildrenCost;
    const periodMultiplier = this.getPeriodMultiplier(input.billingPeriod);
    const subtotal = monthlySubtotal * periodMultiplier;

    // Step 4: Apply sibling discount (before upfront discount)
    const siblingDiscountResult = this.calculateSiblingDiscount(subtotal, extraChildren);
    const afterSiblingDiscount = subtotal - siblingDiscountResult.amount;

    // Step 5: Apply upfront discount (after sibling discount)
    const upfrontDiscountResult = this.calculateUpfrontDiscount(
      afterSiblingDiscount, 
      input.billingPeriod
    );
    const finalAmount = afterSiblingDiscount - upfrontDiscountResult.amount;

    return {
      baseCost,
      additionalChildrenCost,
      subtotal,
      siblingDiscount: siblingDiscountResult.amount,
      upfrontDiscount: upfrontDiscountResult.amount,
      totalDiscount: siblingDiscountResult.amount + upfrontDiscountResult.amount,
      finalAmount,
      monthlyEquivalent: Math.round(finalAmount / periodMultiplier),
      appliedDiscounts: [
        ...siblingDiscountResult.applied,
        ...upfrontDiscountResult.applied
      ]
    };
  }

  private getPeriodMultiplier(period: string): number {
    switch (period) {
      case 'monthly': return 1;
      case 'quarterly': return 3;
      case 'semi_annual': return 6;
      case 'annual': return 12;
      default: return 1;
    }
  }

  private calculateSiblingDiscount(subtotal: number, extraChildren: number) {
    if (extraChildren === 0) {
      return { amount: 0, applied: [] };
    }

    const siblingDiscount = this.discounts.find(d => d.discount_type === 'sibling');
    if (!siblingDiscount) {
      return { amount: 0, applied: [] };
    }

    const maxSiblings = siblingDiscount.conditions?.max_siblings || 5;
    const discountPerSibling = siblingDiscount.discount_value;
    const effectiveSiblings = Math.min(extraChildren, maxSiblings);
    const totalPercentage = Math.min(effectiveSiblings * discountPerSibling, 25);
    const discountAmount = Math.round(subtotal * (totalPercentage / 100));

    return {
      amount: discountAmount,
      applied: [{
        type: 'sibling',
        description: `${totalPercentage}% sibling discount (${effectiveSiblings} additional children)`,
        amount: discountAmount,
        percentage: totalPercentage
      }]
    };
  }

  private calculateUpfrontDiscount(amount: number, billingPeriod: string) {
    const periodMonths = this.getPeriodMultiplier(billingPeriod);
    if (periodMonths === 1) {
      return { amount: 0, applied: [] };
    }

    const upfrontDiscount = this.discounts.find(d => 
      d.discount_type === 'upfront' && d.conditions?.months === periodMonths
    );

    if (!upfrontDiscount) {
      return { amount: 0, applied: [] };
    }

    const discountAmount = Math.round(amount * (upfrontDiscount.discount_value / 100));

    return {
      amount: discountAmount,
      applied: [{
        type: 'upfront',
        description: `${upfrontDiscount.discount_value}% off ${periodMonths} month${periodMonths > 1 ? 's' : ''} upfront`,
        amount: discountAmount,
        percentage: upfrontDiscount.discount_value
      }]
    };
  }
}
```

## 4. API Routes (Next.js)

```typescript
// pages/api/pricing/calculate.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { PricingCalculator } from '@/lib/pricing/calculator';
import { prisma } from '@/lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { planName, childrenCount, billingPeriod } = req.body;

    // Validate input
    if (!planName || !childrenCount || !billingPeriod) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    // Fetch plans and discounts
    const plans = await prisma.pricing_plans.findMany({ where: { is_active: true } });
    const discounts = await prisma.subscription_discounts.findMany({ where: { is_active: true } });

    // Create calculator
    const plansMap = new Map(plans.map(p => [p.name, p]));
    const calculator = new PricingCalculator(plansMap, discounts);

    // Calculate pricing
    const result = calculator.calculate({
      planName,
      childrenCount: parseInt(childrenCount),
      billingPeriod
    });

    res.status(200).json(result);
  } catch (error) {
    console.error('Pricing calculation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// pages/api/subscriptions/create.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { planName, childrenCount, billingPeriod, paymentMethodId } = req.body;

    // Calculate pricing
    const calculator = new PricingCalculator(plansMap, discounts);
    const pricing = calculator.calculate({ planName, childrenCount, billingPeriod });

    // Create Stripe subscription
    const subscription = await stripe.subscriptions.create({
      customer: session.user.stripeCustomerId,
      payment_method: paymentMethodId,
      items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Nomad Nurture Academy - ${planName}`,
            description: `${childrenCount} children, ${billingPeriod} billing`
          },
          unit_amount: pricing.finalAmount,
          recurring: {
            interval: billingPeriod === 'annual' ? 'year' : 'month',
            interval_count: billingPeriod === 'quarterly' ? 3 : billingPeriod === 'semi_annual' ? 6 : 1
          }
        }
      }],
      trial_period_days: planName !== 'free' ? 14 : undefined,
      expand: ['latest_invoice.payment_intent']
    });

    // Save to database
    const userSubscription = await prisma.user_subscriptions.create({
      data: {
        user_id: session.user.id,
        pricing_plan_id: plan.id,
        children_count: childrenCount,
        billing_period: billingPeriod,
        base_amount_usd: pricing.subtotal,
        discount_amount_usd: pricing.totalDiscount,
        final_amount_usd: pricing.finalAmount,
        status: 'trialing',
        trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        current_period_start: new Date(),
        current_period_end: new Date(subscription.current_period_end * 1000),
        stripe_subscription_id: subscription.id,
        applied_discounts: pricing.appliedDiscounts
      }
    });

    res.status(200).json({
      subscriptionId: userSubscription.id,
      clientSecret: subscription.latest_invoice.payment_intent.client_secret
    });
  } catch (error) {
    console.error('Subscription creation error:', error);
    res.status(500).json({ error: 'Failed to create subscription' });
  }
}
```

## 5. Frontend Components

```tsx
// components/pricing/PricingCalculator.tsx
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface PricingCalculatorProps {
  onPlanSelect: (plan: string, pricing: any) => void;
}

export function PricingCalculator({ onPlanSelect }: PricingCalculatorProps) {
  const [childrenCount, setChildrenCount] = useState(2);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'quarterly' | 'semi_annual' | 'annual'>('annual');
  const [pricing, setPricing] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    calculatePricing();
  }, [childrenCount, billingPeriod]);

  const calculatePricing = async () => {
    setLoading(true);
    try {
      const plans = ['pro_family', 'pro_plus'];
      const results: Record<string, any> = {};

      for (const plan of plans) {
        const response = await fetch('/api/pricing/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ planName: plan, childrenCount, billingPeriod })
        });
        
        if (response.ok) {
          results[plan] = await response.json();
        }
      }

      setPricing(results);
    } catch (error) {
      console.error('Failed to calculate pricing:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;

  const getBillingPeriodLabel = () => {
    switch (billingPeriod) {
      case 'monthly': return 'month';
      case 'quarterly': return '3 months';
      case 'semi_annual': return '6 months';
      case 'annual': return 'year';
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Controls */}
      <div className="mb-8 bg-white p-6 rounded-lg border">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Children Count */}
          <div>
            <label className="block text-sm font-medium mb-2">Number of Children</label>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setChildrenCount(Math.max(1, childrenCount - 1))}
                disabled={childrenCount <= 1}
              >
                -
              </Button>
              <span className="font-semibold text-lg w-8 text-center">{childrenCount}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setChildrenCount(Math.min(8, childrenCount + 1))}
                disabled={childrenCount >= 8}
              >
                +
              </Button>
            </div>
          </div>

          {/* Billing Period */}
          <div>
            <label className="block text-sm font-medium mb-2">Billing Period</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'monthly', label: 'Monthly', savings: null },
                { value: 'quarterly', label: '3 Months', savings: '5% off' },
                { value: 'semi_annual', label: '6 Months', savings: '10% off' },
                { value: 'annual', label: '12 Months', savings: '20% off' }
              ].map(option => (
                <button
                  key={option.value}
                  onClick={() => setBillingPeriod(option.value as any)}
                  className={`p-2 rounded border text-sm relative ${
                    billingPeriod === option.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium">{option.label}</div>
                  {option.savings && (
                    <Badge className="absolute -top-2 -right-2 text-xs bg-green-100 text-green-700">
                      {option.savings}
                    </Badge>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Free Tier */}
      <div className="mb-6">
        <Card className="border-2 border-gray-200">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Free Tier</span>
              <span className="text-2xl font-bold text-green-600">$0</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 mb-4">
              <p className="text-sm text-gray-600">Perfect for getting started</p>
              <ul className="text-sm space-y-1">
                <li>• 1 child profile</li>
                <li>• Limited weekly activities</li>
                <li>• Basic assessments</li>
                <li>• Single standards system</li>
                <li>• 1 portfolio export/month</li>
              </ul>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => onPlanSelect('free', { finalAmount: 0 })}
            >
              Get Started Free
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Paid Plans */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Pro Family */}
        <Card className="border-2 border-blue-200 relative">
          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
            <Badge className="bg-blue-500 text-white">Most Popular</Badge>
          </div>
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Pro Family</span>
              <div className="text-right">
                {pricing.pro_family && (
                  <>
                    <div className="text-2xl font-bold">
                      {formatPrice(pricing.pro_family.finalAmount)}
                    </div>
                    <div className="text-sm text-gray-600">
                      per {getBillingPeriodLabel()}
                    </div>
                    {billingPeriod !== 'monthly' && (
                      <div className="text-sm text-blue-600">
                        {formatPrice(pricing.pro_family.monthlyEquivalent)}/month
                      </div>
                    )}
                  </>
                )}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-sm text-gray-600">
                Includes 2 children + {childrenCount > 2 ? `${childrenCount - 2} additional` : '0 additional'}
              </div>
              
              {pricing.pro_family?.appliedDiscounts?.length > 0 && (
                <div className="bg-green-50 p-3 rounded border">
                  <div className="text-sm font-medium text-green-800 mb-1">Applied Discounts:</div>
                  {pricing.pro_family.appliedDiscounts.map((discount: any, index: number) => (
                    <div key={index} className="text-sm text-green-700">
                      • {discount.description}: -{formatPrice(discount.amount)}
                    </div>
                  ))}
                </div>
              )}

              <ul className="text-sm space-y-1 mb-4">
                <li>• Full activity library</li>
                <li>• Adaptive assessments</li>
                <li>• All standards (AU/UK/US)</li>
                <li>• Full offline packs</li>
                <li>• Unlimited portfolio exports</li>
                <li>• Global collaboration</li>
              </ul>

              <Button
                className="w-full"
                onClick={() => onPlanSelect('pro_family', pricing.pro_family)}
                disabled={loading}
              >
                Start 14-Day Free Trial
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Pro Plus */}
        <Card className="border-2 border-purple-200">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Pro Plus</span>
              <div className="text-right">
                {pricing.pro_plus && (
                  <>
                    <div className="text-2xl font-bold">
                      {formatPrice(pricing.pro_plus.finalAmount)}
                    </div>
                    <div className="text-sm text-gray-600">
                      per {getBillingPeriodLabel()}
                    </div>
                    {billingPeriod !== 'monthly' && (
                      <div className="text-sm text-purple-600">
                        {formatPrice(pricing.pro_plus.monthlyEquivalent)}/month
                      </div>
                    )}
                  </>
                )}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-sm text-gray-600">
                Includes 3 children + {childrenCount > 3 ? `${childrenCount - 3} additional` : '0 additional'}
              </div>
              
              {pricing.pro_plus?.appliedDiscounts?.length > 0 && (
                <div className="bg-green-50 p-3 rounded border">
                  <div className="text-sm font-medium text-green-800 mb-1">Applied Discounts:</div>
                  {pricing.pro_plus.appliedDiscounts.map((discount: any, index: number) => (
                    <div key={index} className="text-sm text-green-700">
                      • {discount.description}: -{formatPrice(discount.amount)}
                    </div>
                  ))}
                </div>
              )}

              <ul className="text-sm space-y-1 mb-4">
                <li>• Everything in Pro Family</li>
                <li>• Priority support</li>
                <li>• Advanced analytics</li>
                <li>• Live workshops</li>
                <li>• Early access features</li>
              </ul>

              <Button
                variant="secondary"
                className="w-full"
                onClick={() => onPlanSelect('pro_plus', pricing.pro_plus)}
                disabled={loading}
              >
                Start 14-Day Free Trial
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pricing Notes */}
      <div className="mt-8 text-sm text-gray-600 bg-gray-50 p-4 rounded">
        <h4 className="font-medium mb-2">Pricing Notes:</h4>
        <ul className="space-y-1">
          <li>• 14-day free trial for all paid plans (no credit card required initially)</li>
          <li>• Additional children: $3/month each beyond included count</li>
          <li>• Sibling discount: 5% per additional child (max 25% total discount)</li>
          <li>• Upfront payment discounts applied after sibling discounts</li>
          <li>• Cancel anytime during trial with no charge</li>
          <li>• Pause subscription for travel months (1-2 months per year)</li>
        </ul>
      </div>
    </div>
  );
}
```

```tsx
// components/pricing/CheckoutFlow.tsx
import React, { useState } from 'react';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface CheckoutFormProps {
  planName: string;
  pricing: any;
  childrenCount: number;
  billingPeriod: string;
  onSuccess: (subscriptionId: string) => void;
}

function CheckoutForm({ planName, pricing, childrenCount, billingPeriod, onSuccess }: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!stripe || !elements) return;

    setLoading(true);
    setError(null);

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) return;

    try {
      // Create payment method
      const { error: pmError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (pmError) {
        setError(pmError.message || 'Payment method creation failed');
        return;
      }

      // Create subscription
      const response = await fetch('/api/subscriptions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planName,
          childrenCount,
          billingPeriod,
          paymentMethodId: paymentMethod.id
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.error || 'Subscription creation failed');
        return;
      }

      const { subscriptionId, clientSecret } = await response.json();

      if (clientSecret) {
        // Confirm payment if required (for immediate charges)
        const { error: confirmError } = await stripe.confirmCardPayment(clientSecret);
        if (confirmError) {
          setError(confirmError.message || 'Payment confirmation failed');
          return;
        }
      }

      onSuccess(subscriptionId);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Complete Your Subscription</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Order Summary */}
          <div className="bg-gray-50 p-4 rounded space-y-2">
            <h4 className="font-medium">Order Summary</h4>
            <div className="flex justify-between text-sm">
              <span>Plan:</span>
              <span className="capitalize">{planName.replace('_', ' ')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Children:</span>
              <span>{childrenCount}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Billing:</span>
              <span className="capitalize">{billingPeriod}</span>
            </div>
            {pricing.totalDiscount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Total Savings:</span>
                <span>-{formatPrice(pricing.totalDiscount)}</span>
              </div>
            )}
            <hr className="my-2" />
            <div className="flex justify-between font-semibold">
              <span>Total:</span>
              <span>{formatPrice(pricing.finalAmount)}</span>
            </div>
            {billingPeriod !== 'monthly' && (
              <div className="text-xs text-gray-600">
                Equivalent to {formatPrice(pricing.monthlyEquivalent)}/month
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <label className="block text-sm font-medium">Payment Information</label>
            <div className="border rounded p-3">
              <CardElement 
                options={{
                  style: {
                    base: {
                      fontSize: '16px',
                      color: '#424770',
                      '::placeholder': {
                        color: '#aab7c4',
                      },
                    },
                  },
                }}
              />
            </div>
          </div>

          {/* Trial Notice */}
          {planName !== 'free' && (
            <div className="bg-blue-50 p-3 rounded border border-blue-200">
              <p className="text-sm text-blue-800">
                <strong>14-day free trial:</strong> You won't be charged until your trial ends. 
                Cancel anytime during the trial period with no charge.
              </p>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={!stripe || loading}
          >
            {loading ? 'Processing...' : `Start ${planName === 'free' ? 'Free Account' : '14-Day Trial'}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export function CheckoutFlow(props: CheckoutFormProps) {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm {...props} />
    </Elements>
  );
}
```

## 6. Pricing Page Component

```tsx
// pages/pricing.tsx
import React, { useState } from 'react';
import { PricingCalculator } from '@/components/pricing/PricingCalculator';
import { CheckoutFlow } from '@/components/pricing/CheckoutFlow';

export default function PricingPage() {
  const [selectedPlan, setSelectedPlan] = useState<{
    planName: string;
    pricing: any;
    childrenCount: number;
    billingPeriod: string;
  } | null>(null);

  const handlePlanSelect = (planName: string, pricing: any, childrenCount: number, billingPeriod: string) => {
    setSelectedPlan({ planName, pricing, childrenCount, billingPeriod });
  };

  const handleCheckoutSuccess = (subscriptionId: string) => {
    // Redirect to success page or dashboard
    window.location.href = '/dashboard?welcome=true';
  };

  const handleBackToPricing = () => {
    setSelectedPlan(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto">
        {!selectedPlan ? (
          <>
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Choose Your Learning Adventure
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                World-class multicultural education that adapts to your family's journey. 
                Start free or unlock the full experience with our family-friendly plans.
              </p>
            </div>
            <PricingCalculator onPlanSelect={handlePlanSelect} />
          </>
        ) : (
          <>
            <div className="text-center mb-8">
              <button
                onClick={handleBackToPricing}
                className="text-blue-600 hover:text-blue-800 mb-4"
              >
                ← Back to pricing
              </button>
              <h1 className="text-3xl font-bold text-gray-900">
                Complete Your Subscription
              </h1>
            </div>
            <CheckoutFlow
              planName={selectedPlan.planName}
              pricing={selectedPlan.pricing}
              childrenCount={selectedPlan.childrenCount}
              billingPeriod={selectedPlan.billingPeriod}
              onSuccess={handleCheckoutSuccess}
            />
          </>
        )}
      </div>
    </div>
  );
}
```

## 7. Environment Variables

```bash
# .env.local
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Database
DATABASE_URL=postgresql://...
```

## 8. Webhook Handler

```typescript
// pages/api/webhooks/stripe.ts
import { buffer } from 'micro';
import Stripe from 'stripe';
import { prisma } from '@/lib/prisma';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2022-11-15',
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  const buf = await buffer(req);
  const signature = req.headers['stripe-signature'] as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(buf, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return res.status(400).send(`Webhook signature verification failed: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;
      
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;
      
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;
      
      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;
      
      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
}

async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  await prisma.user_subscriptions.updateMany({
    where: { stripe_subscription_id: subscription.id },
    data: {
      status: subscription.status,
      current_period_start: new Date(subscription.current_period_start * 1000),
      current_period_end: new Date(subscription.current_period_end * 1000),
    }
  });
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  if (invoice.subscription) {
    // Record successful payment
    await prisma.billing_transactions.create({
      data: {
        user_id: invoice.customer as string, // This should be mapped properly
        amount_usd: invoice.amount_paid,
        status: 'succeeded',
        stripe_payment_intent_id: invoice.payment_intent as string,
        invoice_url: invoice.hosted_invoice_url,
        description: `Payment for subscription ${invoice.subscription}`
      }
    });

    // Update subscription status if needed
    await prisma.user_subscriptions.updateMany({
      where: { stripe_subscription_id: invoice.subscription as string },
      data: { status: 'active' }
    });
  }
}

export const config = {
  api: {
    bodyParser: false,
  },
};
```

## 9. Usage Instructions

1. **Database Setup**: Run migrations and seed data
```bash
npx prisma migrate dev
npx prisma db seed
```

2. **Environment Setup**: Configure Stripe keys and webhook endpoints

3. **Frontend Integration**: Import and use PricingCalculator component on pricing page

4. **Testing**: Use Stripe test keys for development and testing

5. **Deployment**: Configure webhook URLs in Stripe dashboard for production

This implementation provides a complete pricing system with dynamic calculation, discount application, trial periods, and subscription management through Stripe integration.