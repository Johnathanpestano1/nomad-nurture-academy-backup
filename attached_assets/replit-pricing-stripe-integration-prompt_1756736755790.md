# REPLIT AGENT PROMPT: Complete Pricing & Stripe Integration Implementation

Build comprehensive pricing system with Stripe payment integration for Nomad Nurture Academy using the established tech stack:

## TECH STACK REQUIREMENTS:
- Frontend: React + TypeScript with Vite build tool
- UI Components: Shadcn/ui built on Radix UI primitives with Tailwind CSS styling
- Backend: Node.js + Express.js server
- Database: Drizzle ORM with PostgreSQL (Neon serverless hosting)
- Authentication: Replit Auth with OpenID Connect integration
- State Management: TanStack Query for server state with optimistic updates
- Payment Processing: Stripe with webhooks for subscription management

## PRICING STRUCTURE IMPLEMENTATION:

### Plan Configuration:
```typescript
// shared/types/pricing.ts
export interface PricingPlan {
  id: 'explorer' | 'global_citizen';
  name: string;
  description: string;
  features: string[];
  monthlyPrice: number; // per child in cents
  isFreeTier: boolean;
  stripeProductId?: string;
  stripePriceId?: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'explorer',
    name: 'Explorer',
    description: 'Start exploring—always free',
    features: [
      'Basic curriculum access',
      'Learning activities & games',
      'Progress tracking',
      'Community forum access',
      'Email support'
    ],
    monthlyPrice: 0,
    isFreeTier: true
  },
  {
    id: 'global_citizen',
    name: 'Global Citizen',
    description: 'Everything you need for worldschooling',
    features: [
      'Everything in Explorer',
      'Unlimited AI companion access',
      'Voice learning & conversations',
      'Full curriculum library',
      'Adaptive assessments',
      'Advanced analytics',
      'Offline learning mode (up to 30 days)',
      'Portfolio exports',
      'Priority support'
    ],
    monthlyPrice: 3750, // $37.50 in cents
    isFreeTier: false,
    stripeProductId: 'prod_global_citizen',
    stripePriceId: 'price_global_citizen_monthly'
  }
];

// Sibling discount calculator
export function calculateSiblingDiscount(childrenCount: number): number {
  if (childrenCount <= 1) return 0;
  const discount = Math.min((childrenCount - 1) * 5, 20); // 5% per child, max 20%
  return discount;
}

export function calculateTotalPrice(childrenCount: number, basePrice: number): number {
  const discount = calculateSiblingDiscount(childrenCount);
  const totalBeforeDiscount = childrenCount * basePrice;
  return totalBeforeDiscount * (1 - discount / 100);
}
```

## DATABASE SCHEMA EXTENSIONS:

```typescript
// server/db/schema.ts - Add to existing schema

// subscriptions table
export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').defaultRandom().primaryKey(),
  familyId: uuid('family_id').references(() => families.id),
  stripeSubscriptionId: text('stripe_subscription_id').unique(),
  stripeCustomerId: text('stripe_customer_id'),
  planId: text('plan_id').notNull(), // 'explorer' | 'global_citizen'
  status: text('status').notNull(), // 'active', 'canceled', 'past_due', 'unpaid'
  childrenCount: integer('children_count').default(1),
  currentPeriodStart: timestamp('current_period_start'),
  currentPeriodEnd: timestamp('current_period_end'),
  cancelAtPeriodEnd: boolean('cancel_at_period_end').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

// billing_history table
export const billingHistory = pgTable('billing_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  familyId: uuid('family_id').references(() => families.id),
  subscriptionId: uuid('subscription_id').references(() => subscriptions.id),
  stripeInvoiceId: text('stripe_invoice_id'),
  amount: integer('amount'), // in cents
  status: text('status'), // 'paid', 'open', 'void', 'uncollectible'
  billingDate: timestamp('billing_date'),
  createdAt: timestamp('created_at').defaultNow()
});

// Add subscription relationship to families table
export const familiesRelations = relations(families, ({one, many}) => ({
  subscription: one(subscriptions, {
    fields: [families.id],
    references: [subscriptions.familyId]
  }),
  billingHistory: many(billingHistory)
}));
```

## BACKEND API IMPLEMENTATION:

```typescript
// server/routes/pricing.ts
import express from 'express';
import Stripe from 'stripe';
import { db } from '../db/connection';
import { subscriptions, families, children } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import { requireAuth } from '../middleware/auth';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16'
});

// Get pricing plans
router.get('/plans', (req, res) => {
  res.json({ plans: PRICING_PLANS });
});

// Get family subscription status
router.get('/subscription', requireAuth, async (req, res) => {
  try {
    const familyId = req.user.familyId;
    
    const subscription = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.familyId, familyId))
      .limit(1);
    
    const childrenCount = await db
      .select({ count: children.id })
      .from(children)
      .where(eq(children.familyId, familyId));
    
    res.json({
      subscription: subscription[0] || null,
      childrenCount: childrenCount.length,
      currentPlan: subscription[0]?.planId || 'explorer'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch subscription' });
  }
});

// Create subscription checkout session
router.post('/checkout', requireAuth, async (req, res) => {
  try {
    const { planId, childrenCount } = req.body;
    const familyId = req.user.familyId;
    
    if (planId === 'explorer') {
      // Free plan - just update database
      await db
        .insert(subscriptions)
        .values({
          familyId,
          planId: 'explorer',
          status: 'active',
          childrenCount
        })
        .onConflictDoUpdate({
          target: subscriptions.familyId,
          set: {
            planId: 'explorer',
            status: 'active',
            childrenCount,
            updatedAt: new Date()
          }
        });
      
      return res.json({ success: true, subscriptionId: null });
    }
    
    // Paid plan - create Stripe session
    const plan = PRICING_PLANS.find(p => p.id === planId);
    if (!plan || plan.isFreeTier) {
      return res.status(400).json({ error: 'Invalid plan' });
    }
    
    const totalPrice = calculateTotalPrice(childrenCount, plan.monthlyPrice);
    const discount = calculateSiblingDiscount(childrenCount);
    
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${plan.name} - ${childrenCount} ${childrenCount === 1 ? 'child' : 'children'}`,
            description: discount > 0 ? `${discount}% sibling discount applied` : undefined
          },
          recurring: {
            interval: 'month'
          },
          unit_amount: Math.round(totalPrice)
        },
        quantity: 1
      }],
      success_url: `${process.env.FRONTEND_URL}/dashboard/billing?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/pricing`,
      metadata: {
        familyId,
        planId,
        childrenCount: childrenCount.toString()
      }
    });
    
    res.json({ sessionUrl: session.url });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Handle billing portal
router.post('/portal', requireAuth, async (req, res) => {
  try {
    const familyId = req.user.familyId;
    
    const subscription = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.familyId, familyId))
      .limit(1);
    
    if (!subscription[0]?.stripeCustomerId) {
      return res.status(400).json({ error: 'No customer found' });
    }
    
    const session = await stripe.billingPortal.sessions.create({
      customer: subscription[0].stripeCustomerId,
      return_url: `${process.env.FRONTEND_URL}/dashboard/billing`
    });
    
    res.json({ url: session.url });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create portal session' });
  }
});

// Stripe webhooks
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature']!;
  let event: Stripe.Event;
  
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send('Webhook Error');
  }
  
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const { familyId, planId, childrenCount } = session.metadata!;
        
        await db
          .insert(subscriptions)
          .values({
            familyId,
            stripeSubscriptionId: session.subscription as string,
            stripeCustomerId: session.customer as string,
            planId,
            status: 'active',
            childrenCount: parseInt(childrenCount),
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
          })
          .onConflictDoUpdate({
            target: subscriptions.familyId,
            set: {
              stripeSubscriptionId: session.subscription as string,
              stripeCustomerId: session.customer as string,
              planId,
              status: 'active',
              childrenCount: parseInt(childrenCount),
              updatedAt: new Date()
            }
          });
        break;
      }
      
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        
        await db
          .update(subscriptions)
          .set({
            status: subscription.status,
            currentPeriodStart: new Date(subscription.current_period_start * 1000),
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
            updatedAt: new Date()
          })
          .where(eq(subscriptions.stripeSubscriptionId, subscription.id));
        break;
      }
      
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        
        if (invoice.subscription) {
          const subscription = await db
            .select()
            .from(subscriptions)
            .where(eq(subscriptions.stripeSubscriptionId, invoice.subscription as string))
            .limit(1);
          
          if (subscription[0]) {
            await db
              .insert(billingHistory)
              .values({
                familyId: subscription[0].familyId,
                subscriptionId: subscription[0].id,
                stripeInvoiceId: invoice.id,
                amount: invoice.amount_paid,
                status: 'paid',
                billingDate: new Date(invoice.created * 1000)
              });
          }
        }
        break;
      }
    }
    
    res.json({ received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

export default router;
```

## FRONTEND PRICING COMPONENTS:

```tsx
// client/components/pricing/PricingPage.tsx
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check, Users } from 'lucide-react';
import { PRICING_PLANS, calculateTotalPrice, calculateSiblingDiscount } from '@/shared/types/pricing';

export function PricingPage() {
  const [childrenCount, setChildrenCount] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  
  const { data: subscriptionData } = useQuery({
    queryKey: ['subscription'],
    queryFn: async () => {
      const response = await fetch('/api/pricing/subscription');
      if (!response.ok) throw new Error('Failed to fetch subscription');
      return response.json();
    }
  });
  
  const handleSubscribe = async (planId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/pricing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, childrenCount })
      });
      
      const data = await response.json();
      
      if (planId === 'explorer') {
        // Free plan - redirect to dashboard
        window.location.href = '/dashboard';
      } else if (data.sessionUrl) {
        // Paid plan - redirect to Stripe
        window.location.href = data.sessionUrl;
      }
    } catch (error) {
      console.error('Subscription error:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const formatPrice = (basePrice: number, children: number) => {
    if (basePrice === 0) return 'Free';
    
    const totalPrice = calculateTotalPrice(children, basePrice);
    const discount = calculateSiblingDiscount(children);
    
    return (
      <div className="text-center">
        <div className="text-3xl font-bold">
          ${(totalPrice / 100).toFixed(2)}
          <span className="text-lg font-normal text-muted-foreground">/month</span>
        </div>
        {discount > 0 && (
          <div className="text-sm text-green-600 font-medium">
            {discount}% sibling discount applied
          </div>
        )}
      </div>
    );
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4">Choose Your Family Plan</h1>
        <p className="text-xl text-muted-foreground mb-6">
          Wherever learning takes you, choose the perfect plan for your family.
        </p>
        
        {/* Children Count Selector */}
        <div className="max-w-md mx-auto mb-8">
          <Label htmlFor="children-count" className="text-base font-medium">
            How many children? (Ages 2-12)
          </Label>
          <div className="flex items-center mt-2 space-x-4">
            <Users className="w-5 h-5 text-muted-foreground" />
            <Input
              id="children-count"
              type="number"
              min="1"
              max="10"
              value={childrenCount}
              onChange={(e) => setChildrenCount(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-20 text-center"
            />
            <span className="text-sm text-muted-foreground">
              {childrenCount === 1 ? 'child' : 'children'}
            </span>
          </div>
        </div>
      </div>
      
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {PRICING_PLANS.map((plan) => (
          <Card key={plan.id} className={`relative ${plan.id === 'global_citizen' ? 'border-primary' : ''}`}>
            {plan.id === 'global_citizen' && (
              <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                Most Popular
              </Badge>
            )}
            
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="mt-4">
                {formatPrice(plan.monthlyPrice, childrenCount)}
              </div>
            </CardHeader>
            
            <CardContent>
              <ul className="space-y-3">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            
            <CardFooter>
              <Button
                className="w-full"
                variant={plan.id === 'global_citizen' ? 'default' : 'outline'}
                onClick={() => handleSubscribe(plan.id)}
                disabled={isLoading || subscriptionData?.currentPlan === plan.id}
              >
                {subscriptionData?.currentPlan === plan.id ? 'Current Plan' : 
                 plan.isFreeTier ? 'Start Free' : 'Subscribe Now'}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      
      {/* FAQ Section */}
      <div className="max-w-3xl mx-auto mt-16">
        <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
        <div className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Do I pay for each child?</h3>
            <p className="text-muted-foreground">Yes, with generous sibling discounts for bigger families.</p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-2">What does offline mode mean?</h3>
            <p className="text-muted-foreground">
              Work, play, and learn offline for up to 30 days. When you reconnect, 
              all activities and progress sync automatically—perfect for travel and adventures.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-2">Can I change plans?</h3>
            <p className="text-muted-foreground">
              Yes! Upgrade, downgrade, or pause your subscription anytime from your billing dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
```

## ENVIRONMENT VARIABLES:

Add to your Replit `.env` file:
```bash
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=https://your-replit-url.replit.app
```

## INTEGRATION STEPS:

1. Install Stripe dependency: `npm install stripe`
2. Create Stripe products and prices in your Stripe dashboard
3. Update environment variables with your Stripe keys
4. Add the pricing router to your main Express app
5. Implement the PricingPage component in your React app
6. Add proper error handling and loading states
7. Test the complete flow in Stripe test mode

## TESTING CHECKLIST:

- [ ] Free plan signup works without Stripe
- [ ] Paid plan checkout redirects to Stripe
- [ ] Webhook properly updates subscription status
- [ ] Sibling discounts calculate correctly
- [ ] Billing portal allows plan management
- [ ] Subscription status reflects throughout app
- [ ] Children count limits enforce plan features
- [ ] Error handling works for failed payments

This implementation provides a complete, production-ready pricing and subscription system integrated with your existing Nomad Nurture Academy architecture.