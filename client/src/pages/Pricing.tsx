import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, ArrowRight, Globe2, Users, Brain, BookOpen, Trophy, WifiOff, Star, ArrowLeft } from 'lucide-react';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { apiRequest } from '@/lib/queryClient';

interface PricingResult {
  planName: string;
  childrenCount: number;
  billingPeriod: string;
  baseCostPerChild: number;
  baseCostTotal: number;
  subtotal: number;
  siblingDiscount: {
    percentage: number;
    amount: number;
  };
  termDiscount: {
    percentage: number;
    amount: number;
  };
  totalDiscount: number;
  finalAmount: number;
  effectiveMonthlyRate: number;
  appliedDiscounts: Array<{
    type: string;
    description: string;
    percentage: number;
    amount: number;
  }>;
}

export default function Pricing() {
  const [, setLocation] = useLocation();
  const [childrenCount, setChildrenCount] = useState(1);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | '3-months' | '6-months' | '12-months'>('monthly');
  const [pricingData, setPricingData] = useState<{
    explorer: PricingResult;
    globalCitizen: PricingResult;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Calculate pricing when inputs change
  useEffect(() => {
    const calculatePricing = async () => {
      setIsLoading(true);
      try {
        // Calculate locally for immediate feedback
        const baseMonthlyRateCents = 3750; // $37.50 per child per month (in cents)
        const baseMonthlyRateDollars = baseMonthlyRateCents / 100; // Convert to dollars
        
        // Calculate billing period multiplier and discount
        let months = 1;
        let termDiscount = 0;
        if (billingPeriod === '3-months') {
          months = 3;
          termDiscount = 5; // 5% discount
        } else if (billingPeriod === '6-months') {
          months = 6;
          termDiscount = 10; // 10% discount
        } else if (billingPeriod === '12-months') {
          months = 12;
          termDiscount = 20; // 20% discount
        }
        
        // Calculate sibling discount
        const siblingDiscountPercentage = childrenCount > 1 ? Math.min((childrenCount - 1) * 5, 20) : 0;
        
        // Calculate totals for Global Citizen (in dollars)
        const subtotal = baseMonthlyRateDollars * childrenCount * months;
        const termDiscountAmount = subtotal * (termDiscount / 100);
        const afterTermDiscount = subtotal - termDiscountAmount;
        const siblingDiscountAmount = afterTermDiscount * (siblingDiscountPercentage / 100);
        const totalDiscount = termDiscountAmount + siblingDiscountAmount;
        const finalAmount = subtotal - totalDiscount;
        const effectiveMonthlyRate = finalAmount / months / childrenCount;
        
        setPricingData({
          explorer: {
            planName: 'explorer',
            childrenCount,
            billingPeriod,
            baseCostPerChild: 0,
            baseCostTotal: 0,
            subtotal: 0,
            siblingDiscount: { percentage: 0, amount: 0 },
            termDiscount: { percentage: 0, amount: 0 },
            totalDiscount: 0,
            finalAmount: 0,
            effectiveMonthlyRate: 0,
            appliedDiscounts: []
          },
          globalCitizen: {
            planName: 'global-citizen',
            childrenCount,
            billingPeriod,
            baseCostPerChild: baseMonthlyRateDollars,
            baseCostTotal: baseMonthlyRateDollars * childrenCount,
            subtotal: subtotal,
            siblingDiscount: { percentage: siblingDiscountPercentage, amount: siblingDiscountAmount },
            termDiscount: { percentage: termDiscount, amount: termDiscountAmount },
            totalDiscount: totalDiscount,
            finalAmount: finalAmount,
            effectiveMonthlyRate: effectiveMonthlyRate,
            appliedDiscounts: []
          }
        });
      } catch (error) {
        console.error('Error calculating pricing:', error);
      } finally {
        setIsLoading(false);
      }
    };

    calculatePricing();
  }, [childrenCount, billingPeriod]);

  const handleSubscribe = (plan: string) => {
    // Store the selected plan in session storage to bypass activity onboarding
    sessionStorage.setItem('selectedPlan', plan);
    sessionStorage.setItem('skipActivityOnboarding', 'true');
    
    // Store subscription data consistently for both free and paid plans
    const subscriptionData = {
      plan: plan,
      billing: plan === 'explorer' ? 'monthly' : billingPeriod,
      children: childrenCount
    };
    
    sessionStorage.setItem('pendingSubscription', JSON.stringify(subscriptionData));
    
    if (plan === 'explorer') {
      // For free plan, redirect to login which will be handled by AuthenticatedHome in App.tsx
      console.log('Redirecting to login for free Explorer plan with', childrenCount, 'children');
      window.location.assign('/api/login');
    } else {
      // For paid plan, go to subscribe page which will handle auth if needed
      console.log('Redirecting to subscribe page for paid plan:', plan);
      setLocation(`/subscribe?plan=${plan}&billing=${billingPeriod}&children=${childrenCount}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/30 to-sky-blue/20 flex flex-col">
      <Header activeView="parent" onViewChange={() => {}} />
      
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 w-full">
        {/* Home Button - Subtle return button in top left */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation('/')}
          className="mb-4 text-muted-foreground hover:text-foreground"
          data-testid="button-home"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Home
        </Button>
        
        {/* Header Section */}
        <div className="text-center mb-6 sm:mb-10">
          <h1 className="font-nunito font-bold text-2xl sm:text-4xl lg:text-5xl mb-3 sm:mb-4" data-testid="text-pricing-title">
            Simple, Transparent Pricing
          </h1>
          <p className="text-base sm:text-xl text-gray-600 mb-4 sm:mb-6 max-w-3xl mx-auto px-4" data-testid="text-pricing-subtitle">
            Choose the plan that fits your family's worldschooling journey. Start with our free Explorer plan or unlock unlimited potential with Global Citizen.
          </p>

          {/* Children Count Selector */}
          <div className="flex flex-col items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
            <label className="text-base sm:text-lg font-medium text-gray-700" data-testid="label-children-count">
              How many children will be learning?
            </label>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setChildrenCount(Math.max(1, childrenCount - 1))}
                disabled={childrenCount <= 1}
                className="w-10 h-10 sm:w-12 sm:h-12 p-0"
                data-testid="button-decrease-children"
              >
                -
              </Button>
              <span className="text-xl sm:text-2xl font-bold w-12 text-center" data-testid="text-children-count">{childrenCount}</span>
              <Button
                variant="outline"
                size="lg"
                onClick={() => setChildrenCount(Math.min(10, childrenCount + 1))}
                disabled={childrenCount >= 10}
                className="w-10 h-10 sm:w-12 sm:h-12 p-0"
                data-testid="button-increase-children"
              >
                +
              </Button>
            </div>
          </div>

          {/* Billing Period Selector */}
          <div className="flex flex-col items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
            <label className="text-base sm:text-lg font-medium text-gray-700">Choose your billing period:</label>
            <div className="flex flex-col sm:flex-row gap-2 bg-white rounded-lg border p-2 w-full sm:w-auto max-w-3xl">
              <Button
                variant={billingPeriod === 'monthly' ? 'default' : 'ghost'}
                onClick={() => setBillingPeriod('monthly')}
                className="w-full sm:w-auto sm:min-w-[100px] px-3 py-2"
                data-testid="button-monthly-billing"
              >
                Monthly
              </Button>
              <Button
                variant={billingPeriod === '3-months' ? 'default' : 'ghost'}
                onClick={() => setBillingPeriod('3-months')}
                className="w-full sm:w-auto sm:min-w-[140px] flex items-center justify-center gap-2 px-3 py-2"
                data-testid="button-3months-billing"
              >
                <span>3 Months</span>
                <Badge className="bg-green-100 text-green-800 text-xs px-1 py-0">Save 5%</Badge>
              </Button>
              <Button
                variant={billingPeriod === '6-months' ? 'default' : 'ghost'}
                onClick={() => setBillingPeriod('6-months')}
                className="w-full sm:w-auto sm:min-w-[140px] flex items-center justify-center gap-2 px-3 py-2"
                data-testid="button-6months-billing"
              >
                <span>6 Months</span>
                <Badge className="bg-green-100 text-green-800 text-xs px-1 py-0">Save 10%</Badge>
              </Button>
              <Button
                variant={billingPeriod === '12-months' ? 'default' : 'ghost'}
                onClick={() => setBillingPeriod('12-months')}
                className="w-full sm:w-auto sm:min-w-[150px] flex items-center justify-center gap-2 px-3 py-2"
                data-testid="button-12months-billing"
              >
                <span>12 Months</span>
                <Badge className="bg-green-100 text-green-800 text-xs px-1 py-0">Save 20%</Badge>
              </Button>
            </div>
          </div>
          
          {/* Pricing Summary Box */}
          {pricingData && !isLoading && (
            <div className="bg-white rounded-lg border-2 border-primary-purple/20 p-4 max-w-md mx-auto mb-6">
              <div className="text-center">
                <div className="text-sm text-gray-600 mb-1">Global Citizen Plan</div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2">
                  <span className="text-xl sm:text-2xl font-bold text-primary-purple">
                    ${pricingData.globalCitizen.finalAmount.toFixed(2)}
                  </span>
                  <span className="text-sm sm:text-base text-gray-600">
                    {billingPeriod === 'monthly' ? '/month' : 
                     billingPeriod === '3-months' ? ' every 3 months' : 
                     billingPeriod === '6-months' ? ' every 6 months' : ' annually'}
                  </span>
                </div>
                {billingPeriod !== 'monthly' && (
                  <div className="text-xs sm:text-sm text-gray-500 mt-1">
                    (${pricingData.globalCitizen.effectiveMonthlyRate.toFixed(2)}/month per child)
                  </div>
                )}
                {pricingData.globalCitizen.totalDiscount > 0 && (
                  <div className="text-xs sm:text-sm text-green-600 mt-2">
                    You save ${pricingData.globalCitizen.totalDiscount.toFixed(2)} with this plan!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Sibling Discount Info */}
          {childrenCount > 1 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4 max-w-md mx-auto">
              <div className="text-green-700 text-center flex flex-col sm:flex-row items-center justify-center gap-2">
                <Badge className="bg-green-100 text-green-800">
                  {Math.min((childrenCount - 1) * 5, 20)}% Sibling Discount
                </Badge>
                <span className="text-sm sm:text-base">Applied for {childrenCount} children</span>
              </div>
            </div>
          )}
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 max-w-5xl mx-auto px-0 sm:px-4 lg:px-0">
          {/* Explorer Plan */}
          <Card className="relative border-2 border-gray-200 hover:border-primary-purple transition-colors flex flex-col h-full" data-testid="card-explorer-plan">
            <CardHeader className="text-center pb-4 sm:pb-6">
              <div className="mx-auto mb-2 sm:mb-3 p-2 sm:p-3 bg-gray-100 rounded-full w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
                <BookOpen className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" />
              </div>
              <CardTitle className="text-lg sm:text-xl lg:text-2xl font-bold mb-1 sm:mb-2" data-testid="text-explorer-title">Explorer</CardTitle>
              <CardDescription className="text-xs sm:text-sm lg:text-base text-gray-600 px-2" data-testid="text-explorer-description">
                Perfect for getting started with worldschooling
              </CardDescription>
              <div className="mt-2 sm:mt-3 min-h-[60px] flex flex-col justify-center">
                <div>
                  <span className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-purple" data-testid="text-explorer-price">$0</span>
                  <span className="text-xs sm:text-sm lg:text-base text-gray-600 ml-1" data-testid="text-explorer-period">per month</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-3 sm:px-4 lg:px-6 flex-1 flex flex-col">
              <ul className="space-y-1.5 sm:space-y-2 mb-4 sm:mb-6 flex-1">
                {[
                  'Basic curriculum access',
                  'Learning activities & games',
                  'Progress tracking',
                  'Community forum access',
                  'Email support',
                  '',
                  '',
                  '',
                  ''
                ].map((feature, index) => (
                  feature ? (
                    <li key={index} className="flex items-center gap-2" data-testid={`feature-explorer-${index}`}>
                      <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-green-500 flex-shrink-0" />
                      <span className="text-xs sm:text-sm lg:text-base text-gray-700">{feature}</span>
                    </li>
                  ) : (
                    <li key={index} className="h-5 sm:h-6" />
                  )
                ))}
              </ul>
              <Button
                className="w-full"
                variant="outline"
                onClick={() => handleSubscribe('explorer')}
                data-testid="button-start-explorer"
              >
                Start Free
              </Button>
            </CardContent>
          </Card>

          {/* Global Citizen Plan */}
          <Card className="relative border-2 border-primary-purple shadow-lg flex flex-col h-full" data-testid="card-global-citizen-plan">
            <div className="absolute -top-2.5 left-1/2 transform -translate-x-1/2 z-10">
              <Badge className="bg-primary-purple text-white px-2 sm:px-3 py-0.5 text-xs" data-testid="badge-most-popular">
                Most Popular
              </Badge>
            </div>
            <CardHeader className="text-center pb-4 sm:pb-6 pt-6">
              <div className="mx-auto mb-2 sm:mb-3 p-2 sm:p-3 bg-primary-purple rounded-full w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
                <Globe2 className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <CardTitle className="text-lg sm:text-xl lg:text-2xl font-bold mb-1 sm:mb-2" data-testid="text-global-citizen-title">Global Citizen</CardTitle>
              <CardDescription className="text-xs sm:text-sm lg:text-base text-gray-600 px-2" data-testid="text-global-citizen-description">
                Unlock unlimited learning potential
              </CardDescription>
              <div className="mt-2 sm:mt-3 min-h-[60px] flex flex-col justify-center">
                {isLoading || !pricingData ? (
                  <div className="animate-pulse">
                    <div className="h-8 sm:h-10 bg-gray-200 rounded w-24 sm:w-28 mx-auto"></div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1">
                      <span className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-purple" data-testid="text-global-citizen-price">
                        ${pricingData.globalCitizen.finalAmount.toFixed(2)}
                      </span>
                      <span className="text-xs sm:text-sm lg:text-base text-gray-600" data-testid="text-global-citizen-period">
                        {billingPeriod === 'monthly' ? 'per month' : 
                         billingPeriod === '3-months' ? 'for 3 months' : 
                         billingPeriod === '6-months' ? 'for 6 months' : 'for 12 months'}
                      </span>
                    </div>
                    {(billingPeriod !== 'monthly' || childrenCount > 1) && (
                      <div className="text-xs sm:text-sm text-gray-500">
                        {billingPeriod !== 'monthly' && (
                          <>Only ${pricingData.globalCitizen.effectiveMonthlyRate.toFixed(2)}/month per child</>
                        )}
                        {childrenCount > 1 && billingPeriod !== 'monthly' && (
                          <> (${(pricingData.globalCitizen.finalAmount / (
                            billingPeriod === '3-months' ? 3 : 
                            billingPeriod === '6-months' ? 6 : 12
                          )).toFixed(2)}/month total)</>
                        )}
                      </div>
                    )}
                    {(pricingData.globalCitizen.siblingDiscount.percentage > 0 || 
                      pricingData.globalCitizen.termDiscount.percentage > 0) && (
                      <div className="space-y-1 px-2 mt-2">
                        {pricingData.globalCitizen.termDiscount.percentage > 0 && (
                          <div className="text-xs sm:text-sm text-green-600" data-testid="text-term-discount">
                            ✓ {pricingData.globalCitizen.termDiscount.percentage}% discount for {billingPeriod === '3-months' ? '3-month' : billingPeriod === '6-months' ? '6-month' : '12-month'} billing
                          </div>
                        )}
                        {pricingData.globalCitizen.siblingDiscount.percentage > 0 && (
                          <div className="text-xs sm:text-sm text-green-600" data-testid="text-sibling-discount">
                            ✓ {pricingData.globalCitizen.siblingDiscount.percentage}% sibling discount applied
                          </div>
                        )}
                        <div className="text-xs sm:text-sm font-medium text-green-700">
                          Total savings: ${pricingData.globalCitizen.totalDiscount.toFixed(2)}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="px-3 sm:px-4 lg:px-6 flex-1 flex flex-col">
              <ul className="space-y-1.5 sm:space-y-2 mb-4 sm:mb-6 flex-1">
                {[
                  'Everything in Explorer',
                  'Unlimited AI companion access',
                  'Voice learning & conversations',
                  'Full curriculum library',
                  'Adaptive assessments',
                  'Advanced analytics',
                  'Offline learning mode',
                  'Portfolio exports',
                  'Priority support'
                ].map((feature, index) => (
                  <li key={index} className="flex items-center gap-2" data-testid={`feature-global-citizen-${index}`}>
                    <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-green-500 flex-shrink-0" />
                    <span className="text-xs sm:text-sm lg:text-base text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                className="w-full bg-primary-purple hover:bg-primary-blue"
                onClick={() => handleSubscribe('global-citizen')}
                disabled={isLoading}
                data-testid="button-start-global-citizen"
              >
                Start Global Citizen
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <div className="mt-12 sm:mt-20 px-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12" data-testid="text-faq-title">
            Frequently Asked Questions
          </h2>
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-8 max-w-4xl mx-auto">
            <Card data-testid="card-faq-multiple-children">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="text-base sm:text-lg" data-testid="text-faq-multiple-children-title">
                  How does pricing work for multiple children?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm sm:text-base text-gray-600" data-testid="text-faq-multiple-children-answer">
                  Each additional child starts on the Explorer (free) plan. You
                  can upgrade individual children to Global Citizen as needed.
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-faq-offline-support">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="text-base sm:text-lg" data-testid="text-faq-offline-support-title">
                  Is there offline support?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm sm:text-base text-gray-600" data-testid="text-faq-offline-support-answer">
                  Yes! Global Citizen subscribers get offline learning
                  capabilities, perfect for remote travel locations.
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-faq-cancel-anytime">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="text-base sm:text-lg" data-testid="text-faq-cancel-anytime-title">
                  Can I cancel anytime?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm sm:text-base text-gray-600" data-testid="text-faq-cancel-anytime-answer">
                  Absolutely! You can cancel your subscription at any time.
                  Your access continues until the end of your billing period.
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-faq-curriculum-access">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="text-base sm:text-lg" data-testid="text-faq-curriculum-access-title">
                  What curriculum do you offer?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm sm:text-base text-gray-600" data-testid="text-faq-curriculum-access-answer">
                  We offer internationally recognized curricula including
                  standards-based learning paths for all core subjects.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}