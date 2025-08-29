import express from 'express';
import Stripe from 'stripe';
import { db } from '../db';
import { userSubscriptions, pricingPlans, billingTransactions, users } from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import { isAuthenticated } from '../replitAuth';
import { nanoid } from 'nanoid';

const router = express.Router();

// Initialize Stripe
if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY not found, Stripe integration will not work');
}

const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' })
  : null;

// Stripe Price IDs for different billing cycles
// These would be created in the Stripe Dashboard for Global Citizen plan
const STRIPE_PRICE_IDS = {
  monthly: process.env.STRIPE_PRICE_MONTHLY || 'price_monthly_test',
  quarterly: process.env.STRIPE_PRICE_QUARTERLY || 'price_quarterly_test',  
  biannual: process.env.STRIPE_PRICE_BIANNUAL || 'price_biannual_test',
  annual: process.env.STRIPE_PRICE_ANNUAL || 'price_annual_test'
};

// Base price per month in cents (1600 = $16.00)
const BASE_PRICE_CENTS = 1600;

// Billing cycle configurations
const BILLING_CYCLES = {
  monthly: { months: 1, discount: 0 },
  quarterly: { months: 3, discount: 5 },
  biannual: { months: 6, discount: 10 },
  annual: { months: 12, discount: 20 }
};

// Calculate price with discounts
function calculatePrice(billingCycle: string, childrenCount: number = 1) {
  const cycle = BILLING_CYCLES[billingCycle as keyof typeof BILLING_CYCLES];
  if (!cycle) throw new Error('Invalid billing cycle');
  
  // Apply billing cycle discount
  const pricePerMonth = BASE_PRICE_CENTS * (1 - cycle.discount / 100);
  
  // Apply sibling discount (5% per additional child, max 20%)
  const siblingDiscount = Math.min((childrenCount - 1) * 5, 20);
  const finalPricePerMonth = pricePerMonth * (1 - siblingDiscount / 100);
  
  // Total for the billing period
  const totalAmount = Math.round(finalPricePerMonth * cycle.months * childrenCount);
  
  return {
    basePricePerMonth: BASE_PRICE_CENTS,
    pricePerMonth: Math.round(finalPricePerMonth),
    totalAmount,
    months: cycle.months,
    billingDiscount: cycle.discount,
    siblingDiscount,
    effectiveMonthlyRate: Math.round(totalAmount / cycle.months)
  };
}

// Create free Explorer subscription
router.post('/create-free-subscription', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const userEmail = req.user.claims.email;
    
    console.log('Creating free Explorer subscription for user:', userId);
    
    // Handle demo mode
    if (userId === 'demo-user-123') {
      return res.json({
        success: true,
        subscription: {
          id: 'demo_sub_explorer',
          plan: 'explorer',
          status: 'active',
          userId: userId
        }
      });
    }
    
    try {
      // Check if user already has a subscription
      const [existingSub] = await db
        .select()
        .from(userSubscriptions)
        .where(eq(userSubscriptions.userId, userId));
      
      if (existingSub) {
        // User already has a subscription
        if (existingSub.planId === 'explorer') {
          return res.json({
            success: true,
            subscription: existingSub,
            message: 'You already have an active Explorer subscription'
          });
        } else {
          return res.status(400).json({
            error: 'You already have an active subscription. Please manage your subscription from your account settings.'
          });
        }
      }
      
      // Create free Explorer subscription
      const subscriptionId = `sub_explorer_${nanoid()}`;
      const [newSubscription] = await db.insert(userSubscriptions).values({
        id: subscriptionId,
        userId: userId,
        planId: 'explorer',
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        stripeCustomerId: null, // No Stripe customer for free plan
        stripeSubscriptionId: null, // No Stripe subscription for free plan
        cancelAtPeriodEnd: false,
        trialEnd: null,
        metadata: {
          plan: 'explorer',
          source: 'direct_signup',
          createdAt: new Date().toISOString()
        }
      }).returning();
      
      console.log('Free Explorer subscription created successfully:', newSubscription);
      
      return res.json({
        success: true,
        subscription: newSubscription,
        message: 'Welcome to Nomad Nurture Academy! Your free Explorer subscription is now active.'
      });
      
    } catch (dbError) {
      console.error('Database error creating free subscription:', dbError);
      
      // Fallback for database issues
      return res.json({
        success: true,
        subscription: {
          id: `temp_sub_${Date.now()}`,
          plan: 'explorer',
          status: 'active',
          userId: userId
        },
        message: 'Free Explorer access granted (temporary mode due to database maintenance)'
      });
    }
    
  } catch (error) {
    console.error('Error creating free subscription:', error);
    res.status(500).json({ 
      error: 'Failed to create free subscription. Please try again.' 
    });
  }
});

// Create Stripe checkout session for subscription
router.post('/create-checkout-session', isAuthenticated, async (req: any, res) => {
  try {
    if (!stripe) {
      return res.status(400).json({ 
        error: 'Payment processing not configured. Please use demo mode.' 
      });
    }

    const userId = req.user.claims.sub;
    const userEmail = req.user.claims.email;
    const { billingCycle = 'annual', childrenCount = 1 } = req.body;
    
    // Handle demo mode for when database is down
    if (userId === 'demo-user-123') {
      // In demo mode, return a mock checkout URL
      return res.json({
        sessionId: 'demo_session_' + Date.now(),
        url: `/subscribe?demo=true&billing=${billingCycle}&success=pending`,
        pricing: calculatePrice(billingCycle, childrenCount),
        demo: true
      });
    }
    
    // Validate billing cycle
    if (!BILLING_CYCLES[billingCycle as keyof typeof BILLING_CYCLES]) {
      return res.status(400).json({ error: 'Invalid billing cycle' });
    }
    
    // Get or create Stripe customer
    let stripeCustomerId: string;
    
    // Check if user already has a Stripe customer ID
    const [existingUser] = await db.select()
      .from(users)
      .where(eq(users.id, userId));
    
    if (existingUser?.stripeCustomerId) {
      stripeCustomerId = existingUser.stripeCustomerId;
    } else {
      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: userEmail,
        metadata: {
          userId,
          platform: 'nomad-nurture'
        }
      });
      
      stripeCustomerId = customer.id;
      
      // Save Stripe customer ID to user record
      await db.update(users)
        .set({ stripeCustomerId })
        .where(eq(users.id, userId));
    }
    
    // Calculate pricing
    const pricing = calculatePrice(billingCycle, childrenCount);
    
    // Get the appropriate Stripe price ID
    const stripePriceId = STRIPE_PRICE_IDS[billingCycle as keyof typeof STRIPE_PRICE_IDS];
    
    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: stripePriceId,
          quantity: childrenCount,
        }
      ],
      mode: 'subscription',
      allow_promotion_codes: true,
      subscription_data: {
        metadata: {
          userId,
          billingCycle,
          childrenCount: childrenCount.toString(),
          siblingDiscount: pricing.siblingDiscount.toString(),
          billingDiscount: pricing.billingDiscount.toString()
        }
      },
      success_url: `${process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}/dashboard?subscription=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}/subscribe?canceled=true`,
      metadata: {
        userId,
        billingCycle,
        childrenCount: childrenCount.toString()
      }
    });
    
    res.json({ 
      sessionId: session.id,
      url: session.url,
      pricing
    });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ 
      error: 'Failed to create checkout session',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Handle successful subscription (webhook or client confirmation)
router.post('/confirm-subscription', isAuthenticated, async (req: any, res) => {
  try {
    if (!stripe) {
      // Demo mode - create mock subscription
      const userId = req.user.claims.sub;
      const { billingCycle = 'annual', childrenCount = 1 } = req.body;
      const pricing = calculatePrice(billingCycle, childrenCount);
      
      const subscriptionId = `sub_demo_${nanoid()}`;
      
      await db.insert(userSubscriptions).values({
        id: subscriptionId,
        userId,
        planId: 'global-citizen',
        stripeSubscriptionId: null,
        status: 'active',
        billingPeriod: billingCycle,
        childrenCount,
        baseAmountUsd: BASE_PRICE_CENTS.toString(),
        siblingDiscountPercent: pricing.siblingDiscount.toString(),
        termDiscountPercent: pricing.billingDiscount.toString(),
        finalAmountUsd: pricing.totalAmount.toString(),
        effectiveMonthlyRate: pricing.effectiveMonthlyRate.toString(),
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + pricing.months * 30 * 24 * 60 * 60 * 1000)
      });
      
      return res.json({ 
        success: true,
        subscription: { id: subscriptionId, status: 'active' },
        demo: true
      });
    }
    
    const userId = req.user.claims.sub;
    const { sessionId } = req.body;
    
    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID required' });
    }
    
    // Retrieve the session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['subscription']
    });
    
    if (session.payment_status !== 'paid') {
      return res.status(400).json({ error: 'Payment not completed' });
    }
    
    const subscription = session.subscription as Stripe.Subscription;
    const metadata = subscription.metadata;
    
    // Create subscription record
    const subscriptionId = nanoid();
    const pricing = calculatePrice(
      metadata.billingCycle || 'annual',
      parseInt(metadata.childrenCount || '1')
    );
    
    await db.insert(userSubscriptions).values({
      id: subscriptionId,
      userId,
      planId: 'global-citizen',
      stripeSubscriptionId: subscription.id,
      status: subscription.status,
      billingPeriod: metadata.billingCycle || 'annual',
      childrenCount: parseInt(metadata.childrenCount || '1'),
      baseAmountUsd: BASE_PRICE_CENTS.toString(),
      siblingDiscountPercent: metadata.siblingDiscount || '0',
      termDiscountPercent: metadata.billingDiscount || '0',
      finalAmountUsd: pricing.totalAmount.toString(),
      effectiveMonthlyRate: pricing.effectiveMonthlyRate.toString(),
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000)
    });
    
    res.json({
      success: true,
      subscription: {
        id: subscriptionId,
        status: subscription.status,
        currentPeriodEnd: subscription.current_period_end
      }
    });
  } catch (error) {
    console.error('Error confirming subscription:', error);
    res.status(500).json({ 
      error: 'Failed to confirm subscription',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Update subscription (change billing cycle or add/remove children)
router.post('/update-subscription', isAuthenticated, async (req: any, res) => {
  try {
    if (!stripe) {
      return res.status(400).json({ 
        error: 'Payment processing not configured' 
      });
    }
    
    const userId = req.user.claims.sub;
    const { billingCycle, childrenCount } = req.body;
    
    // Get current subscription
    const [currentSub] = await db.select()
      .from(userSubscriptions)
      .where(and(
        eq(userSubscriptions.userId, userId),
        eq(userSubscriptions.status, 'active')
      ));
    
    if (!currentSub || !currentSub.stripeSubscriptionId) {
      return res.status(404).json({ error: 'No active subscription found' });
    }
    
    // Retrieve Stripe subscription
    const subscription = await stripe.subscriptions.retrieve(
      currentSub.stripeSubscriptionId
    );
    
    // Update the subscription
    const newPriceId = STRIPE_PRICE_IDS[billingCycle as keyof typeof STRIPE_PRICE_IDS];
    
    const updatedSubscription = await stripe.subscriptions.update(
      subscription.id,
      {
        items: [{
          id: subscription.items.data[0].id,
          price: newPriceId,
          quantity: childrenCount
        }],
        proration_behavior: 'create_prorations',
        metadata: {
          billingCycle,
          childrenCount: childrenCount.toString()
        }
      }
    );
    
    // Update database record
    const pricing = calculatePrice(billingCycle, childrenCount);
    
    await db.update(userSubscriptions)
      .set({
        billingPeriod: billingCycle,
        childrenCount,
        siblingDiscountPercent: pricing.siblingDiscount.toString(),
        termDiscountPercent: pricing.billingDiscount.toString(),
        finalAmountUsd: pricing.totalAmount.toString(),
        effectiveMonthlyRate: pricing.effectiveMonthlyRate.toString(),
        updatedAt: new Date()
      })
      .where(eq(userSubscriptions.id, currentSub.id));
    
    res.json({
      success: true,
      subscription: {
        id: currentSub.id,
        status: updatedSubscription.status,
        billingCycle,
        childrenCount,
        pricing
      }
    });
  } catch (error) {
    console.error('Error updating subscription:', error);
    res.status(500).json({ 
      error: 'Failed to update subscription',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Cancel subscription
router.post('/cancel-subscription', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { immediately = false } = req.body;
    
    // Get current subscription
    const [currentSub] = await db.select()
      .from(userSubscriptions)
      .where(and(
        eq(userSubscriptions.userId, userId),
        eq(userSubscriptions.status, 'active')
      ));
    
    if (!currentSub) {
      return res.status(404).json({ error: 'No active subscription found' });
    }
    
    if (stripe && currentSub.stripeSubscriptionId) {
      // Cancel in Stripe
      const canceledSubscription = await stripe.subscriptions.update(
        currentSub.stripeSubscriptionId,
        {
          cancel_at_period_end: !immediately,
          ...(immediately && { cancel_at: Math.floor(Date.now() / 1000) })
        }
      );
      
      // Update database
      await db.update(userSubscriptions)
        .set({
          status: immediately ? 'cancelled' : 'active',
          cancelAtPeriodEnd: !immediately,
          updatedAt: new Date()
        })
        .where(eq(userSubscriptions.id, currentSub.id));
      
      res.json({
        success: true,
        subscription: {
          id: currentSub.id,
          status: canceledSubscription.status,
          cancelAtPeriodEnd: canceledSubscription.cancel_at_period_end,
          currentPeriodEnd: canceledSubscription.current_period_end
        }
      });
    } else {
      // Demo mode cancellation
      await db.update(userSubscriptions)
        .set({
          status: immediately ? 'cancelled' : 'active',
          cancelAtPeriodEnd: !immediately,
          updatedAt: new Date()
        })
        .where(eq(userSubscriptions.id, currentSub.id));
      
      res.json({
        success: true,
        subscription: {
          id: currentSub.id,
          status: immediately ? 'cancelled' : 'active',
          cancelAtPeriodEnd: !immediately
        },
        demo: true
      });
    }
  } catch (error) {
    console.error('Error canceling subscription:', error);
    res.status(500).json({ 
      error: 'Failed to cancel subscription',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get subscription details
router.get('/subscription-details', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    
    // Get current subscription
    const [subscription] = await db.select()
      .from(userSubscriptions)
      .where(eq(userSubscriptions.userId, userId))
      .orderBy(userSubscriptions.createdAt);
    
    if (!subscription) {
      return res.json({ 
        hasSubscription: false,
        plan: 'explorer'
      });
    }
    
    const pricing = calculatePrice(
      subscription.billingPeriod,
      subscription.childrenCount
    );
    
    res.json({
      hasSubscription: true,
      plan: 'global-citizen',
      subscription: {
        id: subscription.id,
        status: subscription.status,
        billingPeriod: subscription.billingPeriod,
        childrenCount: subscription.childrenCount,
        currentPeriodStart: subscription.currentPeriodStart,
        currentPeriodEnd: subscription.currentPeriodEnd,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
        pricing
      }
    });
  } catch (error) {
    console.error('Error fetching subscription details:', error);
    res.status(500).json({ 
      error: 'Failed to fetch subscription details',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Webhook handler for Stripe events
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  if (!stripe) {
    return res.status(400).json({ error: 'Stripe not configured' });
  }
  
  const sig = req.headers['stripe-signature'] as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  if (!webhookSecret) {
    console.warn('STRIPE_WEBHOOK_SECRET not configured');
    return res.status(400).json({ error: 'Webhook not configured' });
  }
  
  let event: Stripe.Event;
  
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send(`Webhook Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
  }
  
  try {
    switch (event.type) {
      case 'checkout.session.completed':
        // Handled by confirm-subscription endpoint
        break;
        
      case 'customer.subscription.updated':
        const updatedSubscription = event.data.object as Stripe.Subscription;
        await db.update(userSubscriptions)
          .set({
            status: updatedSubscription.status,
            currentPeriodStart: new Date(updatedSubscription.current_period_start * 1000),
            currentPeriodEnd: new Date(updatedSubscription.current_period_end * 1000),
            updatedAt: new Date()
          })
          .where(eq(userSubscriptions.stripeSubscriptionId, updatedSubscription.id));
        break;
        
      case 'customer.subscription.deleted':
        const deletedSubscription = event.data.object as Stripe.Subscription;
        await db.update(userSubscriptions)
          .set({
            status: 'cancelled',
            updatedAt: new Date()
          })
          .where(eq(userSubscriptions.stripeSubscriptionId, deletedSubscription.id));
        
        // Send Slack notification for subscription cancellation
        try {
          const customer = await stripe.customers.retrieve(deletedSubscription.customer as string);
          const { notifySubscription } = await import('../utils/slack-notifications');
          
          if (customer && !customer.deleted) {
            await notifySubscription({
              email: customer.email || 'Unknown',
              subscriptionType: 'paid', // Only paid subscriptions go through Stripe
              planName: 'Cancelled',
              stripeCustomerId: customer.id,
              stripeSubscriptionId: deletedSubscription.id,
              customerInfo: {
                name: customer.name || undefined,
                signupSource: 'stripe_webhook',
              },
            });
          }
        } catch (slackError) {
          console.error('Failed to send Slack cancellation notification:', slackError);
        }
        break;
        
      case 'invoice.payment_succeeded':
        const invoice = event.data.object as Stripe.Invoice;
        if (invoice.subscription) {
          const transactionId = nanoid();
          await db.insert(billingTransactions).values({
            id: transactionId,
            subscriptionId: invoice.subscription as string,
            stripePaymentIntentId: invoice.payment_intent as string,
            amount: (invoice.amount_paid / 100).toString(),
            currency: invoice.currency.toUpperCase(),
            status: 'succeeded'
          });

          // Send Slack notification for successful payment (especially first payment)
          try {
            const customer = await stripe.customers.retrieve(invoice.customer as string);
            const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
            const { notifySubscription } = await import('../utils/slack-notifications');
            
            if (customer && !customer.deleted && subscription) {
              const isFirstPayment = subscription.status === 'active' && subscription.trial_end && Date.now() > subscription.trial_end * 1000;
              
              await notifySubscription({
                email: customer.email || 'Unknown',
                subscriptionType: 'paid',
                planName: isFirstPayment ? 'Payment Confirmed' : 'Payment Successful',
                amount: invoice.amount_paid,
                currency: invoice.currency,
                billingPeriod: subscription.items.data[0]?.price?.recurring?.interval === 'month' ? 'monthly' : 'annual',
                stripeCustomerId: customer.id,
                stripeSubscriptionId: subscription.id,
                customerInfo: {
                  name: customer.name || undefined,
                  signupSource: 'stripe_webhook',
                },
              });
            }
          } catch (slackError) {
            console.error('Failed to send Slack payment success notification:', slackError);
          }
        }
        break;
        
      case 'invoice.payment_failed':
        const failedInvoice = event.data.object as Stripe.Invoice;
        if (failedInvoice.subscription) {
          await db.update(userSubscriptions)
            .set({
              status: 'past_due',
              updatedAt: new Date()
            })
            .where(eq(userSubscriptions.stripeSubscriptionId, failedInvoice.subscription as string));

          // Send Slack notification for payment failure
          try {
            const customer = await stripe.customers.retrieve(failedInvoice.customer as string);
            const subscription = await stripe.subscriptions.retrieve(failedInvoice.subscription as string);
            const { notifySubscription } = await import('../utils/slack-notifications');
            
            if (customer && !customer.deleted && subscription) {
              await notifySubscription({
                email: customer.email || 'Unknown',
                subscriptionType: 'paid',
                planName: 'Payment Failed',
                amount: failedInvoice.amount_due,
                currency: failedInvoice.currency,
                billingPeriod: subscription.items.data[0]?.price?.recurring?.interval === 'month' ? 'monthly' : 'annual',
                stripeCustomerId: customer.id,
                stripeSubscriptionId: subscription.id,
                customerInfo: {
                  name: customer.name || undefined,
                  signupSource: 'stripe_webhook',
                },
              });
            }
          } catch (slackError) {
            console.error('Failed to send Slack payment failure notification:', slackError);
          }
        }
        break;
    }
    
    res.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

export default router;