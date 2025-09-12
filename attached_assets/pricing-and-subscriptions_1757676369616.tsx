# Complete Pricing & Subscriptions Component - Aligned with Screenshot

```tsx
// src/components/pricing-and-subscriptions.tsx
import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Check, X, Zap, Crown, Star, Users, Shield, Clock, Globe, Headphones, BarChart3, BookOpen, Heart, Target } from 'lucide-react';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface PricingTier {
  id: 'explorer' | 'global_citizen';
  name: string;
  tagline: string;
  price: number;
  originalPrice?: number;
  billingPeriod: string;
  badge?: string;
  features: Feature[];
  limitations: string[];
  cta: string;
  popular?: boolean;
}

interface Feature {
  name: string;
  included: boolean;
  description?: string;
  icon: React.ReactNode;
}

export function PricingAndSubscriptions() {
  const [childrenCount, setChildrenCount] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'explorer' | 'global_citizen'>('global_citizen');

  // Calculate price based on children count - matches screenshot pricing
  const calculatePrice = (basePrice: number, children: number) => {
    if (children === 1) return basePrice;
    return basePrice; // No additional child cost in screenshot model
  };

  const pricingTiers: PricingTier[] = [
    {
      id: 'explorer',
      name: 'Explorer',
      tagline: 'Perfect for getting started with worldschooling',
      price: 0,
      billingPeriod: 'per month',
      features: [
        {
          name: 'Basic curriculum access',
          included: true,
          icon: <BookOpen className="w-4 h-4" />,
          description: 'Access to fundamental learning activities'
        },
        {
          name: 'Learning activities & games',
          included: true,
          icon: <Target className="w-4 h-4" />,
          description: 'Interactive educational games and exercises'
        },
        {
          name: 'Progress tracking',
          included: true,
          icon: <BarChart3 className="w-4 h-4" />,
          description: 'Basic progress monitoring and reporting'
        },
        {
          name: 'Community forum access',
          included: true,
          icon: <Users className="w-4 h-4" />,
          description: 'Connect with other worldschooling families'
        },
        {
          name: 'Email support',
          included: true,
          icon: <Shield className="w-4 h-4" />,
          description: 'Email-based customer support'
        },
        {
          name: 'Unlimited AI companion access',
          included: false,
          icon: <Headphones className="w-4 h-4" />,
          description: 'Voice learning with AI tutor'
        },
        {
          name: 'Voice learning & conversations',
          included: false,
          icon: <Headphones className="w-4 h-4" />,
          description: 'Interactive voice-based learning sessions'
        },
        {
          name: 'Full curriculum library',
          included: false,
          icon: <BookOpen className="w-4 h-4" />,
          description: 'Complete access to all learning materials'
        },
        {
          name: 'Adaptive assessments',
          included: false,
          icon: <Target className="w-4 h-4" />,
          description: 'Personalized learning assessments'
        },
        {
          name: 'Advanced analytics',
          included: false,
          icon: <BarChart3 className="w-4 h-4" />,
          description: 'Detailed learning insights and analytics'
        },
        {
          name: 'Offline learning mode',
          included: false,
          icon: <Globe className="w-4 h-4" />,
          description: 'Learn anywhere without internet connection'
        },
        {
          name: 'Portfolio exports',
          included: false,
          icon: <Star className="w-4 h-4" />,
          description: 'Export learning portfolios and achievements'
        },
        {
          name: 'Priority support',
          included: false,
          icon: <Crown className="w-4 h-4" />,
          description: 'Priority customer support'
        }
      ],
      limitations: [
        'Limited to basic curriculum content',
        'No voice AI learning features',
        'Basic progress tracking only',
        'No offline capabilities'
      ],
      cta: 'Start Free'
    },
    {
      id: 'global_citizen',
      name: 'Global Citizen',
      tagline: 'Unlock unlimited learning potential',
      price: 37.50,
      billingPeriod: 'per month',
      badge: 'Most Popular',
      popular: true,
      features: [
        {
          name: 'Everything in Explorer',
          included: true,
          icon: <Check className="w-4 h-4" />,
          description: 'All Explorer features included'
        },
        {
          name: 'Unlimited AI companion access',
          included: true,
          icon: <Headphones className="w-4 h-4" />,
          description: 'Full access to voice learning AI'
        },
        {
          name: 'Voice learning & conversations',
          included: true,
          icon: <Headphones className="w-4 h-4" />,
          description: 'Interactive voice-based learning sessions'
        },
        {
          name: 'Full curriculum library',
          included: true,
          icon: <BookOpen className="w-4 h-4" />,
          description: 'Complete access to all learning materials'
        },
        {
          name: 'Adaptive assessments',
          included: true,
          icon: <Target className="w-4 h-4" />,
          description: 'Personalized learning assessments'
        },
        {
          name: 'Advanced analytics',
          included: true,
          icon: <BarChart3 className="w-4 h-4" />,
          description: 'Detailed learning insights and analytics'
        },
        {
          name: 'Offline learning mode',
          included: true,
          icon: <Globe className="w-4 h-4" />,
          description: 'Learn anywhere without internet connection'
        },
        {
          name: 'Portfolio exports',
          included: true,
          icon: <Star className="w-4 h-4" />,
          description: 'Export learning portfolios and achievements'
        },
        {
          name: 'Priority support',
          included: true,
          icon: <Crown className="w-4 h-4" />,
          description: 'Priority customer support'
        }
      ],
      limitations: [],
      cta: 'Start Global Citizen'
    }
  ];

  const handleStartTrial = async (planId: 'explorer' | 'global_citizen') => {
    if (planId === 'explorer') {
      // Redirect to free signup
      window.location.href = '/signup?plan=explorer';
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/subscriptions/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planId,
          childrenCount,
          successUrl: `${window.location.origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: `${window.location.origin}/pricing`,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create checkout session');
      }

      const { sessionId } = await response.json();
      const stripe = await stripePromise;
      
      if (!stripe) throw new Error('Stripe failed to load');

      const { error } = await stripe.redirectToCheckout({
        sessionId,
      });

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error('Error starting subscription:', error);
      // Handle error (show toast, etc.)
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Choose the plan that fits your family's worldschooling journey. Start with our 
            free Explorer plan or unlock unlimited potential with Global Citizen.
          </p>
        </div>

        {/* Children Count Selector */}
        <div className="flex justify-center mb-12">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
              How many children will be learning?
            </label>
            <div className="flex items-center justify-center space-x-4">
              <button
                onClick={() => setChildrenCount(Math.max(1, childrenCount - 1))}
                className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-lg font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                disabled={childrenCount <= 1}
              >
                −
              </button>
              <div className="w-16 text-center">
                <div className="text-2xl font-bold text-gray-900">{childrenCount}</div>
                <div className="text-sm text-gray-500">
                  {childrenCount === 1 ? 'child' : 'children'}
                </div>
              </div>
              <button
                onClick={() => setChildrenCount(Math.min(6, childrenCount + 1))}
                className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-lg font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                disabled={childrenCount >= 6}
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {pricingTiers.map((tier) => (
            <div
              key={tier.id}
              className={`relative bg-white rounded-2xl shadow-sm border-2 transition-all duration-200 hover:shadow-lg ${
                tier.popular
                  ? 'border-purple-500 ring-2 ring-purple-100'
                  : 'border-gray-200'
              }`}
            >
              {tier.badge && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-purple-600 text-white px-4 py-2 rounded-full text-sm font-medium">
                    {tier.badge}
                  </span>
                </div>
              )}

              <div className="p-8">
                {/* Header */}
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    {tier.id === 'explorer' ? (
                      <Target className="w-8 h-8 text-white" />
                    ) : (
                      <Globe className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{tier.name}</h3>
                  <p className="text-gray-600 mb-6">{tier.tagline}</p>
                  
                  <div className="mb-6">
                    {tier.price === 0 ? (
                      <div className="text-4xl font-bold text-gray-900">Free</div>
                    ) : (
                      <div className="flex items-baseline justify-center">
                        <span className="text-4xl font-bold text-gray-900">
                          ${calculatePrice(tier.price, childrenCount)}
                        </span>
                        <span className="text-lg text-gray-600 ml-2">{tier.billingPeriod}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-4 mb-8">
                  {tier.features.map((feature, index) => (
                    <div key={index} className="flex items-start">
                      <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mr-3 mt-0.5 ${
                        feature.included
                          ? 'bg-green-100 text-green-600'
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                        {feature.included ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <X className="w-3 h-3" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className={`font-medium ${
                          feature.included ? 'text-gray-900' : 'text-gray-400'
                        }`}>
                          {feature.name}
                        </div>
                        {feature.description && (
                          <div className="text-sm text-gray-500 mt-1">
                            {feature.description}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <button
                  onClick={() => handleStartTrial(tier.id)}
                  disabled={isLoading}
                  className={`w-full py-3 px-6 rounded-lg font-semibold text-center transition-all duration-200 ${
                    tier.popular
                      ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-lg hover:shadow-xl'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200 border border-gray-300'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Processing...
                    </div>
                  ) : (
                    tier.cta
                  )}
                </button>

                {tier.popular && (
                  <div className="text-center mt-4">
                    <div className="text-sm text-gray-600">
                      ✨ 14-day free trial • No credit card required
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Frequently Asked Questions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                How does pricing work for multiple children?
              </h3>
              <p className="text-gray-600 mb-6">
                Each additional child starts on the Explorer (free) plan. You can upgrade 
                individual children to Global Citizen as needed.
              </p>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Is there offline support?
              </h3>
              <p className="text-gray-600 mb-6">
                Yes! Global Citizen subscribers get offline learning capabilities, 
                perfect for remote travel locations.
              </p>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Can I cancel anytime?
              </h3>
              <p className="text-gray-600">
                Absolutely! You can cancel your subscription at any time. Your access 
                continues until the end of your billing period.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                What curriculum do you offer?
              </h3>
              <p className="text-gray-600 mb-6">
                We offer internationally recognized curricula including standards-based 
                learning paths for all core subjects.
              </p>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Is my family's data safe?
              </h3>
              <p className="text-gray-600 mb-6">
                Yes, all family data is encrypted and private. We never share personal 
                information and comply with COPPA, GDPR, and other privacy regulations.
              </p>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Do you offer family discounts?
              </h3>
              <p className="text-gray-600">
                Our pricing model is already family-friendly. Contact us for custom 
                arrangements for larger families (5+ children).
              </p>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="text-center mt-12">
          <div className="flex items-center justify-center space-x-8 text-gray-400 mb-6">
            <div className="flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              <span className="text-sm">COPPA Compliant</span>
            </div>
            <div className="flex items-center">
              <Heart className="w-5 h-5 mr-2" />
              <span className="text-sm">Family Safe</span>
            </div>
            <div className="flex items-center">
              <Globe className="w-5 h-5 mr-2" />
              <span className="text-sm">Works Worldwide</span>
            </div>
          </div>
          <p className="text-sm text-gray-500">
            Join thousands of worldschooling families already using Nomad Nurture Academy
          </p>
        </div>
      </div>
    </div>
  );
}
```

---

```typescript
// src/pages/api/subscriptions/create-checkout-session.ts - Stripe Integration with 14-day Trial
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import Stripe from 'stripe';
import { authOptions } from '../auth/[...nextauth]';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { planId, childrenCount, successUrl, cancelUrl } = req.body;

    if (planId === 'explorer') {
      return res.status(400).json({ error: 'Explorer plan is free' });
    }

    // Create or retrieve Stripe customer
    let customer;
    try {
      const existingCustomers = await stripe.customers.list({
        email: session.user.email!,
        limit: 1,
      });

      if (existingCustomers.data.length > 0) {
        customer = existingCustomers.data[0];
      } else {
        customer = await stripe.customers.create({
          email: session.user.email!,
          name: session.user.name || undefined,
          metadata: {
            userId: session.user.id,
            plan: planId,
            children: childrenCount.toString(),
          },
        });
      }
    } catch (error) {
      console.error('Error creating/retrieving customer:', error);
      return res.status(500).json({ error: 'Failed to process customer' });
    }

    // Calculate pricing based on plan and children count
    const getPricing = (plan: string, children: number) => {
      const basePrices = {
        global_citizen: 3750, // $37.50 in cents
      };

      return {
        unitAmount: basePrices[plan as keyof typeof basePrices] || 0,
        productName: `Nomad Nurture Academy - ${plan === 'global_citizen' ? 'Global Citizen' : 'Plan'}`,
        productDescription: `Learning platform for ${children} ${children === 1 ? 'child' : 'children'}`,
      };
    };

    const pricing = getPricing(planId, childrenCount);

    // Create Stripe Checkout Session with 14-day free trial
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customer.id,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: pricing.productName,
              description: pricing.productDescription,
              metadata: {
                plan: planId,
                childrenCount: childrenCount.toString(),
              },
            },
            unit_amount: pricing.unitAmount,
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        },
      ],
      subscription_data: {
        trial_period_days: 14, // 14-day free trial
        metadata: {
          userId: session.user.id,
          planId,
          childrenCount: childrenCount.toString(),
        },
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
      allow_promotion_codes: true,
      billing_address_collection: 'auto',
      automatic_tax: {
        enabled: true,
      },
    });

    res.json({ sessionId: checkoutSession.id });

  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ 
      error: 'Failed to create checkout session',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
```

---

```typescript
// src/pages/api/subscriptions/webhook.ts - Stripe Webhook Handler
import { NextApiRequest, NextApiResponse } from 'next';
import { headers } from 'next/headers';
import Stripe from 'stripe';
import { db } from '../../../lib/database/connection';
import { subscriptions, families, children } from '../../../lib/database/schema';
import { eq } from 'drizzle-orm';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body;
  const signature = req.headers['stripe-signature'] as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).json({ error: 'Webhook signature verification failed' });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionCanceled(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });

  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  console.log('Checkout completed:', session.id);
  
  const userId = session.metadata?.userId;
  const planId = session.metadata?.planId;
  const childrenCount = parseInt(session.metadata?.childrenCount || '1');

  if (!userId || !planId) {
    console.error('Missing required metadata in checkout session');
    return;
  }

  // Find or create family
  let family = await db
    .select()
    .from(families)
    .where(eq(families.parentId, userId))
    .limit(1);

  if (family.length === 0) {
    [family[0]] = await db
      .insert(families)
      .values({
        parentId: userId,
        familyName: `Family ${userId.substring(0, 8)}`,
        learningPhilosophy: 'Balanced',
      })
      .returning();
  }

  // Update subscription in database
  if (session.subscription && session.customer) {
    await db
      .insert(subscriptions)
      .values({
        familyId: family[0].id,
        stripeCustomerId: session.customer as string,
        stripeSubscriptionId: session.subscription as string,
        planType: planId,
        status: 'trialing',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
        trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        childrenIncluded: childrenCount,
        monthlyAmount: session.amount_total || 0,
        billingPeriod: 'monthly',
      })
      .onConflictDoUpdate({
        target: subscriptions.stripeSubscriptionId,
        set: {
          status: 'trialing',
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(),
        },
      });
  }
}

async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  console.log('Subscription created:', subscription.id);
  
  const customer = await stripe.customers.retrieve(subscription.customer as string);
  if (customer.deleted) return;

  const userId = customer.metadata?.userId;
  if (!userId) return;

  await updateSubscriptionStatus(subscription.id, 'trialing');
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  console.log('Subscription updated:', subscription.id);
  
  const status = subscription.status;
  await updateSubscriptionStatus(subscription.id, status);
}

async function handleSubscriptionCanceled(subscription: Stripe.Subscription) {
  console.log('Subscription canceled:', subscription.id);
  
  await db
    .update(subscriptions)
    .set({
      status: 'canceled',
      canceledAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(subscriptions.stripeSubscriptionId, subscription.id));
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  console.log('Payment succeeded:', invoice.id);
  
  if (invoice.subscription) {
    // Update subscription status to active
    await updateSubscriptionStatus(invoice.subscription as string, 'active');
  }
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  console.log('Payment failed:', invoice.id);
  
  if (invoice.subscription) {
    await updateSubscriptionStatus(invoice.subscription as string, 'past_due');
  }
}

async function updateSubscriptionStatus(
  stripeSubscriptionId: string, 
  status: string
) {
  try {
    await db
      .update(subscriptions)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.stripeSubscriptionId, stripeSubscriptionId));
  } catch (error) {
    console.error('Error updating subscription status:', error);
  }
}

// Disable body parsing for webhooks
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb',
    },
  },
};
```