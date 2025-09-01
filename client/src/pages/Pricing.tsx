import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Check, X, Sparkles, Users, Globe, Shield, Star, Zap } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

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
    type: 'sibling' | 'term';
    description: string;
    percentage: number;
    amount: number;
  }>;
}

interface PlanFeature {
  text: string;
  included: boolean;
  highlight?: boolean;
}

const formatPrice = (cents: number): string => {
  return `$${(cents / 100).toFixed(2)}`;
};

const explorerFeatures: PlanFeature[] = [
  { text: "✨ 2,000 tokens per day per child", included: true, highlight: true },
  { text: "🤖 5 AI requests per day per child", included: true, highlight: true },
  { text: "🗣️ Basic text tutoring only", included: true },
  { text: "🤖 Powered by DeepSeek AI model", included: true },
  { text: "🌍 Single country curriculum", included: true },
  { text: "📊 Advanced analytics dashboard", included: true },
  { text: "📁 Progress & portfolio exports", included: true },
  { text: "✉️ Email support", included: true },
  { text: "📝 Basic assessments & weekly summaries", included: true },
  { text: "📥 Limited offline packs", included: true },
  { text: "🌐 All curricula (AU/UK/US)", included: false },
  { text: "🧠 GPT-4o AI model access", included: false },
  { text: "🎯 Adaptive assessments", included: false },
  { text: "🌙 Full offline mode", included: false },
  { text: "⚡ Priority support", included: false },
];

const globalCitizenFeatures: PlanFeature[] = [
  { text: "🚀 Unlimited AI use (fair use policy)", included: true, highlight: true },
  { text: "🎤 Text + Voice AI tutoring", included: true, highlight: true },
  { text: "🌐 All curricula (AU/UK/US)", included: true, highlight: true },
  { text: "⚡ Priority support", included: true, highlight: true },
  { text: "🎯 Adaptive assessments", included: true },
  { text: "📊 Advanced analytics", included: true },
  { text: "🌙 Full offline mode", included: true },
  { text: "📁 Portfolio exports", included: true },
  { text: "✉️ Email + Priority support", included: true },
  { text: "🤖 Access to GPT-4o & DeepSeek models", included: true, highlight: true },
  { text: "👨‍👩‍👧‍👦 Perfect for multi-child families", included: true },
  { text: "🎓 Professional learning reports", included: true },
];

export default function Pricing() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [childrenCount, setChildrenCount] = useState(1);
  const [billingPeriod, setBillingPeriod] = useState<'month' | 'quarter' | 'semi-annual' | 'annual'>('annual');
  const [pricingData, setPricingData] = useState<Record<string, PricingResult>>({});
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'explorer' | 'global-citizen' | null>(null);

  // Calculate pricing when inputs change
  useEffect(() => {
    calculatePricing();
  }, [childrenCount, billingPeriod]);

  const calculatePricing = async () => {
    setLoading(true);
    try {
      const plans = ['explorer', 'global-citizen'];
      const results: Record<string, PricingResult> = {};

      for (const plan of plans) {
        try {
          const response = await apiRequest('POST', '/api/pricing/calculate', {
            planName: plan,
            childrenCount,
            billingPeriod
          });
          
          // Check if response is actually JSON
          const contentType = response.headers.get('Content-Type');
          if (!contentType || !contentType.includes('application/json')) {
            throw new Error(`Expected JSON response but got ${contentType}`);
          }
          
          const data = await response.json();
          results[plan] = data;
          console.log(`✅ Successfully calculated pricing for ${plan}:`, data);
        } catch (error: any) {
          console.error(`❌ Failed to calculate pricing for ${plan}:`, error);
          
          // Create realistic fallback pricing
          const periodMultiplier = billingPeriod === 'month' ? 1 : 
                                  billingPeriod === 'quarter' ? 3 : 
                                  billingPeriod === 'semi-annual' ? 6 : 12;
          
          const baseCostPerChild = plan === 'explorer' ? 0 : 1280; // $12.80 in cents
          const baseCostTotal = baseCostPerChild * childrenCount * periodMultiplier;
          
          // Calculate sibling discount (5% per additional child, max 20%)
          const siblingDiscountPercent = childrenCount > 1 ? Math.min((childrenCount - 1) * 5, 20) : 0;
          const siblingDiscountAmount = Math.round(baseCostTotal * siblingDiscountPercent / 100);
          
          // Calculate term discount
          const termDiscountPercent = billingPeriod === 'quarter' ? 5 :
                                     billingPeriod === 'semi-annual' ? 10 :
                                     billingPeriod === 'annual' ? 20 : 0;
          const afterSiblingDiscount = baseCostTotal - siblingDiscountAmount;
          const termDiscountAmount = Math.round(afterSiblingDiscount * termDiscountPercent / 100);
          
          const finalAmount = afterSiblingDiscount - termDiscountAmount;
          const effectiveMonthlyRate = billingPeriod === 'month' ? finalAmount : Math.round(finalAmount / periodMultiplier);
          
          results[plan] = {
            planName: plan,
            childrenCount,
            billingPeriod,
            baseCostPerChild,
            baseCostTotal,
            subtotal: baseCostTotal,
            siblingDiscount: { percentage: siblingDiscountPercent, amount: siblingDiscountAmount },
            termDiscount: { percentage: termDiscountPercent, amount: termDiscountAmount },
            totalDiscount: siblingDiscountAmount + termDiscountAmount,
            finalAmount,
            effectiveMonthlyRate,
            appliedDiscounts: [
              ...(siblingDiscountPercent > 0 ? [{
                type: 'sibling' as const,
                description: `${siblingDiscountPercent}% multi-child discount`,
                percentage: siblingDiscountPercent,
                amount: siblingDiscountAmount
              }] : []),
              ...(termDiscountPercent > 0 ? [{
                type: 'term' as const,
                description: `${termDiscountPercent}% ${getBillingPeriodLabel(billingPeriod).toLowerCase()} discount`,
                percentage: termDiscountPercent,
                amount: termDiscountAmount
              }] : [])
            ]
          };
        }
      }

      setPricingData(results);
      console.log('✅ Pricing calculation completed:', results);
    } catch (error: any) {
      console.error('❌ Failed to calculate pricing:', error);
      toast({
        title: "Pricing Calculation Error",
        description: "Unable to load current pricing. Using default rates.",
        variant: "default",
      });
    } finally {
      setLoading(false);
    }
  };

  const getBillingPeriodLabel = (period: string) => {
    switch (period) {
      case 'month': return 'Monthly';
      case 'quarter': return '3 Months';
      case 'semi-annual': return '6 Months';
      case 'annual': return 'Annual';
      default: return period;
    }
  };

  const getBillingPeriodDiscount = (period: string) => {
    switch (period) {
      case 'quarter': return '5% off';
      case 'semi-annual': return '10% off';
      case 'annual': return '20% off';
      default: return null;
    }
  };

  const handlePlanSelect = async (planName: 'explorer' | 'global-citizen') => {
    // Check if user is signed in first
    if (!user) {
      toast({
        title: 'Sign In Required',
        description: 'Please sign in to select a plan and get started.',
        variant: 'default'
      });

      // Save the selected plan in session storage to return after login
      sessionStorage.setItem('selectedPlan', JSON.stringify({ 
        plan: planName, 
        billing: billingPeriod 
      }));

      // Redirect to sign in
      setTimeout(() => {
        window.location.href = '/api/login';
      }, 1000);
      return;
    }

    if (planName === 'explorer') {
      // For Explorer plan, create free subscription directly
      try {
        setLoading(true);
        const response = await apiRequest('POST', '/api/stripe/create-free-subscription');
        const data = await response.json();

        if (data.success) {
          toast({
            title: 'Welcome to Explorer!',
            description: data.message || 'Your free Explorer subscription is now active. Let\'s get started!',
            variant: 'default'
          });

          // Redirect to dashboard after successful signup
          setTimeout(() => {
            window.location.href = '/dashboard';
          }, 1500);
        } else {
          throw new Error(data.error || 'Failed to create subscription');
        }
      } catch (error: any) {
        console.error('Error creating free subscription:', error);
        toast({
          title: 'Sign Up Error',
          description: error.message || 'Unable to create your free subscription. Please try again.',
          variant: 'destructive'
        });
      } finally {
        setLoading(false);
      }
      return;
    }

    // For Global Citizen plan, redirect to Subscribe page with billing options
    // Convert billing period format for the Subscribe page
    const billingCycleMap: Record<string, string> = {
      'month': 'monthly',
      'quarter': 'quarterly',
      'semi-annual': 'biannual',
      'annual': 'annual'
    };

    const billingCycle = billingCycleMap[billingPeriod] || 'annual';

    // Redirect to the Subscribe page with plan and billing cycle
    window.location.href = `/subscribe?plan=global-citizen&billing=${billingCycle}`;
  };

  const explorerPricing = pricingData['explorer'];
  const globalCitizenPricing = pricingData['global-citizen'];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge className="inline-flex items-center gap-1 mb-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-1">
            <Sparkles className="w-4 h-4" />
            Simplified Pricing - Only 2 Plans!
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent leading-tight py-2">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Start free with Explorer or unlock unlimited AI-powered learning with Global Citizen.
            No hidden fees, no surprises - just world-class education for your worldschooling family.
          </p>
        </div>

        {/* Dynamic Pricing Calculator */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-12 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-2">Your Custom Pricing</h2>
          <p className="text-sm text-gray-500 text-center mb-6">All prices in USD</p>

          {/* Controls */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            {/* Children Count */}
            <div>
              <label className="block text-sm font-medium mb-4">Number of Children</label>
              <div className="space-y-4">
                <Slider
                  value={[childrenCount]}
                  onValueChange={(value) => setChildrenCount(value[0])}
                  max={6}
                  min={1}
                  step={1}
                  className="w-full"
                  data-testid="slider-children-count"
                />
                <div className="flex justify-between text-sm text-gray-500">
                  <span>1 child</span>
                  <span className="font-medium text-blue-600">{childrenCount} {childrenCount === 1 ? 'child' : 'children'}</span>
                  <span>6 children</span>
                </div>
              </div>
            </div>

            {/* Billing Period */}
            <div>
              <label className="block text-sm font-medium mb-4">Billing Period</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'month', label: 'Monthly', discount: null },
                  { value: 'quarter', label: '3 Months', discount: '5% off' },
                  { value: 'semi-annual', label: '6 Months', discount: '10% off' },
                  { value: 'annual', label: 'Annual', discount: '20% off' }
                ].map((option) => {
                  // Calculate total amount for this billing period
                  const calculateTotalForPeriod = () => {
                    if (!globalCitizenPricing || option.value === 'month') return null;

                    const basePricePerChild = 1280; // $12.80 in cents
                    const periodMultiplier = option.value === 'quarter' ? 3 : 
                                           option.value === 'semi-annual' ? 6 : 12;
                    const baseCostTotal = basePricePerChild * childrenCount * periodMultiplier;

                    // Apply sibling discount
                    let afterSiblingDiscount = baseCostTotal;
                    if (childrenCount > 1) {
                      const siblingDiscountPercent = Math.min((childrenCount - 1) * 5, 20);
                      afterSiblingDiscount = baseCostTotal * (1 - siblingDiscountPercent / 100);
                    }

                    // Apply term discount
                    const termDiscountPercent = option.value === 'quarter' ? 5 :
                                               option.value === 'semi-annual' ? 10 : 20;
                    const finalAmount = afterSiblingDiscount * (1 - termDiscountPercent / 100);

                    return Math.round(finalAmount);
                  };

                  const totalAmount = calculateTotalForPeriod();

                  return (
                    <button
                      key={option.value}
                      onClick={() => setBillingPeriod(option.value as any)}
                      className={cn(
                        "p-3 rounded-lg border-2 text-sm font-medium transition-all",
                        billingPeriod === option.value
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                      data-testid={`button-billing-${option.value}`}
                    >
                      <div>{option.label}</div>
                      {option.discount && (
                        <div className="text-xs text-green-600 font-medium">{option.discount}</div>
                      )}
                      {totalAmount && (
                        <div className="text-xs text-gray-600 mt-1 font-medium">
                          Total: {formatPrice(totalAmount)}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Discount Summary */}
          {globalCitizenPricing && globalCitizenPricing.appliedDiscounts.length > 0 && (
            <div className="bg-green-50 rounded-lg p-4 mb-8">
              <h3 className="font-medium text-green-800 mb-2">Applied Discounts:</h3>
              <div className="space-y-1">
                {globalCitizenPricing.appliedDiscounts.map((discount, index) => (
                  <div key={index} className="text-sm text-green-700">
                    • {discount.description}: -{formatPrice(discount.amount)}
                  </div>
                ))}
              </div>
              <div className="text-sm font-medium text-green-800 mt-2">
                Total Savings: {formatPrice(globalCitizenPricing.totalDiscount)}
              </div>
            </div>
          )}
        </div>

        {/* Plan Comparison */}
        <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Explorer Plan */}
          <Card className="relative overflow-hidden border-2 border-gray-200 hover:border-green-300 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 flex flex-col h-full">
            <CardHeader className="text-center pb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-3xl font-bold">Explorer</CardTitle>
              <div className="space-y-2 mb-4">
              <p className="text-sm text-gray-600">Perfect for trying our platform</p>
              <ul className="text-sm space-y-1">
                <li>• 1 child profile</li>
                <li>• 2,000 tokens/day (5 requests)</li>
                <li>• Basic text tutoring only</li>
                <li>• Single curriculum access</li>
                <li>• Community support</li>
              </ul>
              <div className="text-xs text-orange-600 mt-2">
                No voice AI • Limited daily usage
              </div>
            </div>
              <div className="mt-6">
                <div className="text-5xl font-bold text-green-600">FREE</div>
                <div className="text-sm text-gray-500 font-medium">Forever • No credit card required</div>
                <div className="mt-2 text-xs bg-green-100 text-green-800 px-3 py-1 rounded-full inline-block font-medium">
                  2,000 tokens/day • 5 AI requests/day
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0 flex flex-col flex-1">
              <div className="space-y-4 flex-1">
                {explorerFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    {feature.included ? (
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <X className="w-5 h-5 text-gray-300 flex-shrink-0 mt-0.5" />
                    )}
                    <span className={cn(
                      "text-sm",
                      feature.included ? "text-gray-700" : "text-gray-400"
                    )}>
                      {feature.text}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Button 
                  onClick={() => handlePlanSelect('explorer')}
                  disabled={loading}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-3 disabled:opacity-50"
                  data-testid="button-select-explorer"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 w-4 h-4" />
                      Get Started Free
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Global Citizen Plan */}
          <Card className="relative overflow-hidden border-2 border-blue-500 shadow-lg hover:border-purple-400 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 flex flex-col h-full">
            <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-center py-2 text-sm font-medium">
              <Star className="inline w-4 h-4 mr-1" />
              Most Popular
            </div>
            <CardHeader className="text-center pb-8 pt-12">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-blue-600" />
              </div>
              <CardTitle className="text-3xl font-bold">Global Citizen</CardTitle>
              <p className="text-gray-600 font-medium">Unlimited AI-powered learning</p>
              <div className="mt-6">
                {loading ? (
                  <div className="animate-pulse">
                    <div className="h-12 bg-gray-200 rounded w-32 mx-auto"></div>
                  </div>
                ) : globalCitizenPricing ? (
                  <>
                    <div className="text-4xl font-bold text-blue-600">
                      {formatPrice(globalCitizenPricing.effectiveMonthlyRate)}
                    </div>
                    <div className="text-sm text-gray-500">
                      per month • {childrenCount} {childrenCount === 1 ? 'child' : 'children'}
                    </div>
                    <div className="mt-2 text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full inline-block font-medium">
                      Unlimited AI • All features unlocked
                    </div>
                    {globalCitizenPricing.totalDiscount > 0 && (
                      <div className="text-sm text-green-600 font-medium mt-1">
                        Save {formatPrice(globalCitizenPricing.totalDiscount)} {billingPeriod === 'annual' ? 'per year' : billingPeriod !== 'month' ? `per ${getBillingPeriodLabel(billingPeriod).toLowerCase()}` : 'monthly'}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-4xl font-bold text-blue-600">$12.80</div>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0 flex flex-col flex-1">
              <div className="space-y-4 flex-1">
                {globalCitizenFeatures.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    {feature.included ? (
                      <Check className={cn(
                        "w-5 h-5 flex-shrink-0 mt-0.5",
                        feature.highlight ? "text-blue-500" : "text-green-500"
                      )} />
                    ) : (
                      <X className="w-5 h-5 text-gray-300 flex-shrink-0 mt-0.5" />
                    )}
                    <span className={cn(
                      "text-sm",
                      feature.included 
                        ? feature.highlight 
                          ? "text-blue-700 font-medium" 
                          : "text-gray-700"
                        : "text-gray-400"
                    )}>
                      {feature.text}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Button 
                  onClick={() => handlePlanSelect('global-citizen')}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3"
                  data-testid="button-select-global-citizen"
                >
                  <Zap className="mr-2 w-4 h-4" />
                  Go Premium
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto mt-20">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="grid gap-8">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="font-semibold mb-3">How do sibling discounts work?</h3>
              <p className="text-gray-600">You get 5% off for each additional child, up to a maximum of 20% off (4+ children). The discount applies to your total subscription cost.</p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="font-semibold mb-3">What's included in the fair use policy?</h3>
              <p className="text-gray-600">Global Citizen plans include unlimited AI use for normal educational activities. We monitor for abuse but typical family learning usage will never hit limits.</p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="font-semibold mb-3">Can I switch plans anytime?</h3>
              <p className="text-gray-600">Yes! You can upgrade from Explorer to Global Citizen anytime. Downgrades take effect at your next billing cycle to avoid losing premium features mid-period.</p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="font-semibold mb-3">Do you offer refunds?</h3>
              <p className="text-gray-600">We offer a 30-day money-back guarantee for Global Citizen subscriptions. Explorer is free forever, so no refunds needed!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}