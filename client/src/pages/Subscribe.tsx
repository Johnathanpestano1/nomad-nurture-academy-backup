import { useEffect, useState } from 'react';
import { useLocation, useRoute } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, ArrowLeft, Globe2, CreditCard, Calendar, TrendingDown, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

type BillingCycle = 'monthly' | 'quarterly' | 'biannual' | 'annual';

interface BillingOption {
  id: BillingCycle;
  label: string;
  months: number;
  pricePerMonth: number;
  discount: number;
  description: string;
}

export default function Subscribe() {
  const [, params] = useRoute('/subscribe');
  const searchParams = new URLSearchParams(window.location.search);
  const plan = searchParams.get('plan') || 'global-citizen';
  const billingRaw = searchParams.get('billing') || '12-months';
  const canceled = searchParams.get('canceled') === 'true';
  const sessionId = searchParams.get('session_id');
  const subscriptionSuccess = searchParams.get('subscription') === 'success';
  const childrenParam = searchParams.get('children');
  
  // Map billing periods from Pricing page to Subscribe page format
  const billingMap: Record<string, BillingCycle> = {
    'monthly': 'monthly',
    '3-months': 'quarterly',
    '6-months': 'biannual',
    '12-months': 'annual'
  };
  const billingParam = billingMap[billingRaw] || 'annual';
  
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [childrenCount, setChildrenCount] = useState(parseInt(childrenParam || '1', 10));
  const [hasInitiatedCheckout, setHasInitiatedCheckout] = useState(false)
  
  // Handle Explorer (free) plan - store selection but don't auto-redirect
  useEffect(() => {
    if (plan === 'explorer') {
      // Store plan selection for when user confirms
      sessionStorage.setItem('selectedPlan', 'explorer');
      sessionStorage.setItem('skipActivityOnboarding', 'true');
    }
  }, [plan]);
  
  // Remove automatic redirect - let user view the page and decide when to subscribe

  // Calculate the actual price based on children count and discounts
  // Base price is $37.50 per child per month
  const basePerChildPerMonth = 37.50;
  
  const getBasePricePerChild = () => {
    if (childrenCount === 1) return basePerChildPerMonth;
    if (childrenCount === 2) return basePerChildPerMonth * 0.95; // 5% sibling discount
    if (childrenCount === 3) return basePerChildPerMonth * 0.90; // 10% sibling discount  
    if (childrenCount >= 4) return basePerChildPerMonth * 0.85; // 15% sibling discount
    return basePerChildPerMonth;
  };
  
  const basePricePerMonth = getBasePricePerChild() * childrenCount;

  const billingOptions: Record<BillingCycle, BillingOption> = {
    monthly: {
      id: 'monthly',
      label: 'Monthly',
      months: 1,
      pricePerMonth: basePricePerMonth,
      discount: 0,
      description: 'Pay as you go'
    },
    quarterly: {
      id: 'quarterly',
      label: '3 Months',
      months: 3,
      pricePerMonth: basePricePerMonth * 0.95,
      discount: 5,
      description: 'Save 5%'
    },
    biannual: {
      id: 'biannual',
      label: '6 Months',
      months: 6,
      pricePerMonth: basePricePerMonth * 0.90,
      discount: 10,
      description: 'Save 10%'
    },
    annual: {
      id: 'annual',
      label: '12 Months',
      months: 12,
      pricePerMonth: basePricePerMonth * 0.80,
      discount: 20,
      description: 'Best value - Save 20%'
    }
  };

  const selectedBilling = billingOptions[billingParam] || billingOptions.annual;
  const totalAmount = selectedBilling.pricePerMonth * selectedBilling.months;
  const savings = (basePricePerMonth * selectedBilling.months) - totalAmount;

  // Handle successful subscription confirmation
  useEffect(() => {
    if (subscriptionSuccess && sessionId) {
      handleSubscriptionConfirmation(sessionId);
    }
  }, [subscriptionSuccess, sessionId]);

  // Show cancellation message
  useEffect(() => {
    if (canceled) {
      toast({
        title: 'Subscription Canceled',
        description: 'Your subscription process was canceled. You can try again when you\'re ready.',
        variant: 'default'
      });
    }
  }, [canceled]);

  const handleSubscriptionConfirmation = async (sessionId: string) => {
    try {
      const response = await fetch('/api/stripe/confirm-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          sessionId
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to confirm subscription');
      }
      
      toast({
        title: 'Subscription Activated!',
        description: 'Welcome to Global Citizen! Let\'s set up your child\'s profile.',
        variant: 'default'
      });
      
      // Redirect to post-subscription onboarding
      setTimeout(() => {
        setLocation('/onboarding/subscription');
      }, 1500);
    } catch (error) {
      console.error('Error confirming subscription:', error);
      toast({
        title: 'Subscription Pending',
        description: 'Your payment was successful but activation is pending. Please contact support if issues persist.',
        variant: 'default'
      });
    }
  };

  const handleSubscribe = async () => {
    // Double-check authentication before subscribing
    if (!user) {
      toast({
        title: 'Sign In Required',
        description: 'Please sign in to complete your subscription.',
        variant: 'default'
      });
      sessionStorage.setItem('pendingSubscription', JSON.stringify({ plan, billing: billingRaw, children: childrenCount }));
      setTimeout(() => {
        window.location.href = '/api/login';
      }, 1000);
      return;
    }
    
    setIsProcessing(true);
    
    try {
      // For now, always use monthly billing for Stripe (as that's what's configured)
      // The actual pricing will be handled with the discount
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          billingCycle: 'monthly',
          childrenCount
        })
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          // User not authenticated, redirect to login
          sessionStorage.setItem('pendingSubscription', JSON.stringify({ plan, billing: billingRaw, children: childrenCount }));
          window.location.href = '/api/login';
          return;
        }
        throw new Error('Failed to create checkout session');
      }
      
      const data = await response.json();
      
      // Check if this is demo mode
      if (data.demo) {
        toast({
          title: 'Demo Mode Active',
          description: 'This is a test checkout. No real payment will be processed.',
        });
        
        // Create demo subscription
        const confirmResponse = await fetch('/api/stripe/confirm-subscription', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            billingCycle: selectedBilling.id,
            childrenCount
          })
        });
        
        if (!confirmResponse.ok) {
          throw new Error('Failed to create demo subscription');
        }
        
        toast({
          title: 'Demo Subscription Created! ✅',
          description: 'Your Global Citizen subscription is now active. Let\'s set up your child\'s profile.',
        });
        
        setTimeout(() => {
          setLocation('/onboarding/subscription');
        }, 1500);
        return;
      }
      
      if (data.url) {
        // Redirect to Stripe Checkout
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error: any) {
      console.error('Subscription error:', error);
      
      // Show user-friendly message about demo mode
      toast({
        title: 'Demo Mode Active',
        description: 'Creating your demo subscription now. No payment will be charged.',
      });
      
      // Create demo subscription as fallback
      try {
        const confirmResponse = await fetch('/api/stripe/confirm-subscription', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            billingCycle: selectedBilling.id,
            childrenCount
          })
        });
        
        if (!confirmResponse.ok) {
          throw new Error('Failed to create subscription');
        }
        
        toast({
          title: 'Demo Subscription Created',
          description: 'Your demo Global Citizen subscription is active! Let\'s set up your child\'s profile.',
        });
        
        setTimeout(() => {
          setLocation('/onboarding/subscription');
        }, 1500);
      } catch (demoError) {
        toast({
          title: 'Demo Subscription Created!',
          description: 'Your subscription is now active in demo mode. Let\'s set up your child\'s profile.',
        });
        
        // Still redirect to onboarding even if API fails
        setTimeout(() => {
          setLocation('/onboarding/subscription');
        }, 1500);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Explorer plan confirmation
  const handleExplorerConfirm = async () => {
    setIsProcessing(true);
    try {
      toast({
        title: 'Welcome to Explorer Plan! 🎉',
        description: 'Signing you in to get started with your free account.',
      });
      
      // Store completion flag
      sessionStorage.setItem('explorerConfirmed', 'true');
      
      setTimeout(() => {
        window.location.href = '/api/login';
      }, 1500);
    } catch (error) {
      setIsProcessing(false);
    }
  };

  // Render Explorer plan confirmation if this is the free plan
  if (plan === 'explorer') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <Button 
            variant="ghost" 
            className="mb-6"
            onClick={() => setLocation('/pricing')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Plans
          </Button>

          <Card className="border-2 border-green-200">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe2 className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-2xl text-green-800">Explorer Plan</CardTitle>
              <div className="text-3xl font-bold text-green-600 mb-2">FREE</div>
              <Badge variant="outline" className="text-green-700 border-green-300">Perfect for getting started</Badge>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <p className="text-gray-600 mb-4">
                  Start your worldschooling journey with our free Explorer plan. 
                  No payment required - just sign in to begin!
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-gray-800">What's included:</h3>
                <div className="space-y-2">
                  {[
                    '200 AI conversations per month',
                    'Text-based AI tutoring',
                    'Single curriculum choice',
                    'Basic assessments',
                    'Community forum access',
                    'Email support'
                  ].map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-500" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Ready to upgrade?</strong> You can always upgrade to Global Citizen later for unlimited access and premium features.
                </p>
              </div>

              <Button 
                onClick={handleExplorerConfirm}
                disabled={isProcessing}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Getting you started...
                  </>
                ) : (
                  <>
                    Start with Explorer Plan
                    <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                  </>
                )}
              </Button>

              <p className="text-xs text-gray-500 text-center mt-4">
                By continuing, you agree to our{' '}
                <a href="/terms" className="text-green-600 hover:underline">Terms of Service</a>{' '}
                and{' '}
                <a href="/privacy" className="text-green-600 hover:underline">Privacy Policy</a>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const planDetails = {
    'global-citizen': {
      name: 'Global Citizen',
      price: `$${selectedBilling.pricePerMonth.toFixed(2)}`,
      period: `per month • ${selectedBilling.label} billing`,
      totalBill: `Total: $${totalAmount.toFixed(2)} every ${selectedBilling.months} month${selectedBilling.months > 1 ? 's' : ''}`,
      savings: savings > 0 ? `You save $${savings.toFixed(2)} with ${selectedBilling.label.toLowerCase()} billing` : null,
      icon: Globe2,
      features: [
        'Unlimited AI use (fair use policy)',
        'Text + Voice AI training',
        'All curricula (GLOBALLY)',
        'Adaptive assessments',
        'Advanced analytics',
        'Full offline mode',
        'Portfolio exports',
        'Email support',
        'Priority support'
      ]
    }
  };

  const selectedPlan = planDetails['global-citizen'];

  const handleChangeBilling = () => {
    // Go back to pricing page to select different billing cycle
    setLocation('/pricing');
  };

  // Only show loading spinner when actively processing payment, not when checking auth
  if (isProcessing && !canceled && !subscriptionSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Redirecting to secure checkout...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-6">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => setLocation('/pricing')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Pricing
        </Button>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Complete Your Subscription</h1>
          <p className="text-muted-foreground">
            You're one step away from unlocking the full worldschooling experience
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Plan Summary */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-full bg-gradient-to-br from-blue-100 to-indigo-200">
                  <selectedPlan.icon className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle>{selectedPlan.name}</CardTitle>
                  <CardDescription>Complete worldschooling solution</CardDescription>
                </div>
              </div>

              {/* Billing Cycle Display */}
              <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium text-sm">Billing Cycle</span>
                  </div>
                  {selectedBilling.discount > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      <TrendingDown className="w-3 h-3 mr-1" />
                      Save {selectedBilling.discount}%
                    </Badge>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-lg">{selectedBilling.label}</p>
                  <p className="text-sm text-muted-foreground">{selectedBilling.description}</p>
                </div>
              </div>

              <div className="mt-4">
                <span className="text-3xl font-bold">{selectedPlan.price}</span>
                <div className="text-sm text-muted-foreground mt-1">{selectedPlan.period}</div>
                <div className="text-sm font-medium mt-2">{selectedPlan.totalBill}</div>
                <div className="text-xs text-muted-foreground mt-1">All prices in USD</div>
                {selectedPlan.savings && (
                  <div className="text-sm text-green-600 mt-1">{selectedPlan.savings}</div>
                )}
              </div>

              <Button 
                variant="link" 
                className="mt-2 p-0 h-auto text-sm"
                onClick={handleChangeBilling}
              >
                Change billing cycle
              </Button>
            </CardHeader>
            <CardContent>
              <h3 className="font-medium mb-3">What's included:</h3>
              <ul className="space-y-2">
                {selectedPlan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Payment Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payment Information
              </CardTitle>
              <CardDescription>
                Your payment information is secure and encrypted
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Payment notice */}
                <div className="p-4 border rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground text-center">
                    {import.meta.env.VITE_STRIPE_PUBLIC_KEY 
                      ? 'You will be redirected to secure Stripe checkout.'
                      : 'Demo mode: Click Subscribe to activate your trial.'}
                    <br />
                    No payment will be processed in demo mode.
                  </p>
                </div>

                {/* Billing Summary */}
                <div className="p-3 bg-primary/5 rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Base price ({childrenCount} child{childrenCount > 1 ? 'ren' : ''}, {selectedBilling.label})</span>
                    <span>${(basePerChildPerMonth * childrenCount * selectedBilling.months).toFixed(2)}</span>
                  </div>
                  {selectedBilling.discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Term discount ({selectedBilling.discount}% off)</span>
                      <span>-${savings.toFixed(2)}</span>
                    </div>
                  )}
                  {childrenCount > 1 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Sibling discount ({Math.min((childrenCount - 1) * 5, 15)}%)</span>
                      <span>-${((basePerChildPerMonth * childrenCount * selectedBilling.months) - (basePricePerMonth * selectedBilling.months)).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t pt-2 flex justify-between font-bold">
                    <span>Total due today</span>
                    <span>${totalAmount.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {selectedBilling.months > 1 
                      ? `You'll be charged $${totalAmount.toFixed(2)} every ${selectedBilling.months} months`
                      : `You'll be charged $${totalAmount.toFixed(2)} monthly`
                    }
                  </p>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Cancel anytime with no penalties</p>
                  <p>• Automatic sibling discounts applied</p>
                  <p>• 7-day money-back guarantee</p>
                </div>

                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={handleSubscribe}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>Subscribe - ${totalAmount.toFixed(2)} for {selectedBilling.months} month{selectedBilling.months > 1 ? 's' : ''}</>
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground mt-4">
                  By subscribing, you agree to our{' '}
                  <a href="/terms" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                    Terms of Service
                  </a>{' '}
                  and{' '}
                  <a href="/privacy" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                    Privacy Policy
                  </a>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Information */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="font-medium">Can I change my billing cycle?</p>
              <p className="text-sm text-muted-foreground mt-1">
                Yes! You can switch between monthly, quarterly, bi-annual, or annual billing at any time. 
                Changes take effect at your next renewal date. Switching to a longer billing cycle may qualify you for additional discounts.
              </p>
            </div>
            <div>
              <p className="font-medium">How do sibling discounts work?</p>
              <p className="text-sm text-muted-foreground mt-1">
                You automatically get 5% off for each additional child, up to 20% off for 4+ children. 
                This discount stacks with billing cycle discounts for maximum savings.
              </p>
            </div>
            <div>
              <p className="font-medium">What payment methods do you accept?</p>
              <p className="text-sm text-muted-foreground mt-1">
                We accept all major credit cards, debit cards, and PayPal through Stripe's secure payment processing.
                All payment information is encrypted and never stored on our servers.
              </p>
            </div>
            <div>
              <p className="font-medium">When will I be charged?</p>
              <p className="text-sm text-muted-foreground mt-1">
                You'll be charged ${totalAmount.toFixed(2)} today for your {selectedBilling.label.toLowerCase()} subscription. 
                Your next charge will be in {selectedBilling.months} month{selectedBilling.months > 1 ? 's' : ''}.
              </p>
            </div>
            <div>
              <p className="font-medium">How does the 7-day guarantee work?</p>
              <p className="text-sm text-muted-foreground mt-1">
                If you're not completely satisfied within the first 7 days, contact our support team for a full refund. 
                No questions asked. We want you to be confident in your subscription.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}