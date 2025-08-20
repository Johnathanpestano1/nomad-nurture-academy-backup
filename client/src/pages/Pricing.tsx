import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { 
  Check, 
  Star, 
  Users, 
  Clock, 
  Shield, 
  Zap,
  Globe,
  BookOpen,
  Award,
  Heart,
  Sparkles
} from "lucide-react";

interface PricingPlan {
  id: string;
  name: string;
  displayName: string;
  description: string;
  basePriceUsd: number;
  includedChildren: number;
  additionalChildPriceUsd: number;
  features: any;
}

interface PricingResult {
  baseCost: number;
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

export default function Pricing() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeView, setActiveView] = useState<'parent' | 'child'>('parent');
  const [selectedPlan, setSelectedPlan] = useState<string>('pro_family');
  const [childrenCount, setChildrenCount] = useState<number>(2);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'quarterly' | 'semi_annual' | 'annual'>('annual');

  // Fetch pricing plans
  const { data: plans, isLoading: plansLoading } = useQuery({
    queryKey: ["/api/pricing/plans"],
  });

  // Calculate pricing in real-time
  const { data: pricing, isLoading: pricingLoading } = useQuery({
    queryKey: ["/api/pricing/calculate", selectedPlan, childrenCount, billingPeriod],
    enabled: !!selectedPlan && childrenCount > 0,
    queryFn: async () => {
      const response = await apiRequest("POST", "/api/pricing/calculate", {
        planName: selectedPlan,
        childrenCount,
        billingPeriod
      });
      return response.json();
    }
  });

  const createSubscriptionMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/subscriptions/create", data);
    },
    onSuccess: (response: any) => {
      toast({
        title: "Subscription Created! 🎉",
        description: "Your 14-day free trial has started. Welcome to Nomad Nurture Academy!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subscription/info"] });
      // In a real app, redirect to payment confirmation or dashboard
      window.location.href = '/child-dashboard';
    },
    onError: (error) => {
      toast({
        title: "Something went wrong",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
    }
  });

  const handleStartTrial = (planName: string) => {
    if (!isAuthenticated) {
      window.location.href = '/api/login';
      return;
    }

    createSubscriptionMutation.mutate({
      planName,
      childrenCount,
      billingPeriod
    });
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toFixed(2);
  };

  const planFeatures = {
    free: [
      { text: "1 child profile", included: true },
      { text: "Limited weekly activities", included: true },
      { text: "Basic assessments", included: true },
      { text: "1 curriculum standard", included: true },
      { text: "Limited offline packs", included: true },
      { text: "Community support", included: true },
      { text: "Unlimited activities", included: false },
      { text: "Full assessments", included: false },
      { text: "All curriculum standards", included: false },
      { text: "Priority support", included: false }
    ],
    pro_family: [
      { text: "2 children included", included: true },
      { text: "Unlimited activities", included: true },
      { text: "Full adaptive assessments", included: true },
      { text: "All curriculum standards (AU/UK/US)", included: true },
      { text: "Complete offline packs", included: true },
      { text: "Detailed analytics", included: true },
      { text: "Email support", included: true },
      { text: "Portfolio exports", included: true },
      { text: "Family collaboration", included: true },
      { text: "14-day free trial", included: true }
    ],
    pro_plus: [
      { text: "3 children included", included: true },
      { text: "Everything in Pro Family", included: true },
      { text: "Advanced assessments", included: true },
      { text: "Priority support", included: true },
      { text: "Live workshops access", included: true },
      { text: "Early access to new features", included: true },
      { text: "Advanced analytics", included: true },
      { text: "Custom learning paths", included: true },
      { text: "1-on-1 consultations", included: true },
      { text: "14-day free trial", included: true }
    ]
  };

  if (plansLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-coral"></div>
      </div>
    );
  }

  const freePlan = plans?.find((p: PricingPlan) => p.name === 'free');
  const proFamilyPlan = plans?.find((p: PricingPlan) => p.name === 'pro_family');
  const proPlusPlan = plans?.find((p: PricingPlan) => p.name === 'pro_plus');

  return (
    <div className="min-h-screen bg-background">
      <Header activeView={activeView} onViewChange={setActiveView} />
      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-primary-purple to-coral-pink text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="relative">
              {/* Animated background rings */}
              <div className="absolute inset-0 w-20 h-20 bg-gradient-to-r from-sunshine-yellow via-coral to-primary-purple rounded-full animate-spin opacity-20"></div>
              <div className="absolute inset-1 w-18 h-18 bg-gradient-to-r from-primary-purple via-coral to-sunshine-yellow rounded-full animate-pulse opacity-30"></div>
              
              {/* Main icon container */}
              <div className="relative w-20 h-20 bg-gradient-to-br from-white via-gray-50 to-white rounded-full shadow-2xl flex items-center justify-center border-2 border-white/50 backdrop-blur-sm">
                <div className="absolute inset-2 bg-gradient-to-br from-coral/10 via-primary-purple/10 to-sunshine-yellow/10 rounded-full"></div>
                <Sparkles className="relative w-10 h-10 text-coral drop-shadow-lg animate-pulse" />
                
                {/* Floating sparkle effects */}
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-sunshine-yellow rounded-full animate-bounce opacity-80"></div>
                <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-primary-purple rounded-full animate-ping opacity-60"></div>
                <div className="absolute top-2 -left-2 w-1.5 h-1.5 bg-coral rounded-full animate-pulse opacity-70"></div>
              </div>
            </div>
          </div>
          <h1 className="font-nunito font-bold text-4xl lg:text-6xl mb-6" data-testid="text-pricing-title">
            Choose Your Learning Adventure
          </h1>
          <p className="text-xl mb-8 max-w-3xl mx-auto" data-testid="text-pricing-subtitle">Flexible plans designed for worldschooling families. Try our free-forever plan or get started with a 14-day free trial on any paid plan.</p>
        </div>
      </section>
      {/* Pricing Calculator */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Calculator Controls */}
          <Card className="mb-12 border-0 shadow-2xl bg-gradient-to-br from-white via-gray-50/50 to-white backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-primary-purple/5 via-coral/5 to-sunshine-yellow/5 rounded-t-lg">
              <CardTitle className="text-center text-2xl bg-gradient-to-r from-primary-purple via-coral to-primary-purple bg-clip-text text-transparent">
                ✨ Customize Your Plan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                {/* Children Count */}
                <div className="space-y-4">
                  <Label className="text-lg font-semibold">Number of Children</Label>
                  <div className="px-3">
                    <Slider
                      value={[childrenCount]}
                      onValueChange={(value) => setChildrenCount(value[0])}
                      max={8}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                  </div>
                  <div className="text-center">
                    <span className="text-2xl font-bold text-primary-purple">{childrenCount}</span>
                    <span className="text-gray-600 ml-2">children</span>
                  </div>
                </div>

                {/* Billing Period */}
                <div className="space-y-4">
                  <Label className="text-lg font-semibold">Billing Period</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'monthly', label: 'Monthly', discount: '' },
                      { value: 'quarterly', label: '3 Months', discount: '5% off' },
                      { value: 'semi_annual', label: '6 Months', discount: '10% off' },
                      { value: 'annual', label: 'Annual', discount: '20% off' }
                    ].map((period) => (
                      <Button
                        key={period.value}
                        variant={billingPeriod === period.value ? 'default' : 'outline'}
                        onClick={() => setBillingPeriod(period.value as any)}
                        className="h-auto p-3 flex flex-col gap-1"
                        data-testid={`button-billing-${period.value}`}
                      >
                        <span className="font-medium">{period.label}</span>
                        {period.discount && (
                          <span className="text-xs text-green-600 font-semibold">{period.discount}</span>
                        )}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pricing Summary */}
              {pricing && !pricingLoading && selectedPlan !== 'free' && (
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="font-semibold text-lg mb-4">Pricing Breakdown</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Base plan ({childrenCount <= (proFamilyPlan?.includedChildren || 0) ? proFamilyPlan?.includedChildren : proPlusPlan?.includedChildren} children included)</span>
                      <span>${formatPrice(pricing.baseCost * (billingPeriod === 'annual' ? 12 : billingPeriod === 'semi_annual' ? 6 : billingPeriod === 'quarterly' ? 3 : 1))}</span>
                    </div>
                    
                    {pricing.additionalChildrenCost > 0 && (
                      <div className="flex justify-between">
                        <span>Additional children ({childrenCount - (selectedPlan === 'pro_plus' ? 3 : 2)} × ${formatPrice((selectedPlan === 'pro_plus' ? proPlusPlan?.additionalChildPriceUsd : proFamilyPlan?.additionalChildPriceUsd) || 0)}/month)</span>
                        <span>${formatPrice(pricing.additionalChildrenCost * (billingPeriod === 'annual' ? 12 : billingPeriod === 'semi_annual' ? 6 : billingPeriod === 'quarterly' ? 3 : 1))}</span>
                      </div>
                    )}

                    {pricing.appliedDiscounts.length > 0 && (
                      <>
                        <Separator />
                        {pricing.appliedDiscounts.map((discount, index) => (
                          <div key={index} className="flex justify-between text-green-600">
                            <span>{discount.description}</span>
                            <span>-${formatPrice(discount.amount)}</span>
                          </div>
                        ))}
                      </>
                    )}

                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total ({billingPeriod})</span>
                      <span>${formatPrice(pricing.finalAmount)}</span>
                    </div>
                    <div className="text-center text-gray-600">
                      <span>${formatPrice(pricing.monthlyEquivalent)}/month effective rate</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pricing Plans */}
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Free Plan */}
            <Card className="relative hover:shadow-xl transition-all duration-300 border-2 border-gray-100 hover:border-gray-200">
              <CardHeader className="text-center pb-8">
                <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Heart className="w-6 h-6 text-gray-600" />
                </div>
                <CardTitle className="text-2xl">Free Tier</CardTitle>
                <p className="text-gray-600">Perfect for getting started</p>
                <div className="mt-4">
                  <span className="text-4xl font-bold">$0</span>
                  <span className="text-gray-600">/month</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {planFeatures.free.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-3">
                      <Check className={`w-5 h-5 ${feature.included ? 'text-green-500' : 'text-gray-300'}`} />
                      <span className={feature.included ? 'text-gray-900' : 'text-gray-400'}>{feature.text}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className="w-full" 
                  variant="outline"
                  onClick={() => handleStartTrial('free')}
                  data-testid="button-plan-free"
                >
                  Get Started Free
                </Button>
              </CardContent>
            </Card>

            {/* Pro Family Plan */}
            <Card className="relative border-2 border-primary-purple shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2 bg-gradient-to-br from-white via-primary-purple/5 to-white">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-gradient-to-r from-primary-purple to-coral text-white px-4 py-1 shadow-lg animate-pulse">
                  ⭐ Most Popular
                </Badge>
              </div>
              <CardHeader className="text-center pb-8 pt-8">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-purple/10 via-primary-purple/20 to-primary-purple/10 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg border border-primary-purple/20">
                  <Users className="w-6 h-6 text-primary-purple" />
                </div>
                <CardTitle className="text-2xl">Pro Family</CardTitle>
                <p className="text-gray-600">Complete learning solution</p>
                <div className="mt-4">
                  <span className="text-4xl font-bold">
                    ${pricing && selectedPlan === 'pro_family' && !pricingLoading ? formatPrice(pricing.monthlyEquivalent) : formatPrice(proFamilyPlan?.basePriceUsd || 1600)}
                  </span>
                  <span className="text-gray-600">/month</span>
                  {billingPeriod !== 'monthly' && pricing && selectedPlan === 'pro_family' && (
                    <div className="text-sm text-green-600 font-medium">
                      Save ${formatPrice(pricing.totalDiscount)} with {billingPeriod} billing
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {planFeatures.pro_family.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-3">
                      <Check className="w-5 h-5 text-green-500" />
                      <span className="text-gray-900">{feature.text}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className="w-full bg-primary-purple hover:bg-primary-purple/90" 
                  onClick={() => {
                    setSelectedPlan('pro_family');
                    handleStartTrial('pro_family');
                  }}
                  disabled={createSubscriptionMutation.isPending}
                  data-testid="button-plan-pro-family"
                >
                  {createSubscriptionMutation.isPending ? 'Processing...' : 'Start 14-Day Free Trial'}
                </Button>
              </CardContent>
            </Card>

            {/* Pro Plus Plan */}
            <Card className="relative hover:shadow-xl transition-all duration-300 border-2 border-coral/30 hover:border-coral/50 bg-gradient-to-br from-white via-coral/5 to-white">
              <CardHeader className="text-center pb-8">
                <div className="w-12 h-12 bg-gradient-to-br from-coral/10 via-coral/20 to-coral/10 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg border border-coral/20">
                  <Star className="w-6 h-6 text-coral" />
                </div>
                <CardTitle className="text-2xl">Pro Plus</CardTitle>
                <p className="text-gray-600">Premium experience</p>
                <div className="mt-4">
                  <span className="text-4xl font-bold">
                    ${pricing && selectedPlan === 'pro_plus' && !pricingLoading ? formatPrice(pricing.monthlyEquivalent) : formatPrice(proPlusPlan?.basePriceUsd || 2200)}
                  </span>
                  <span className="text-gray-600">/month</span>
                  {billingPeriod !== 'monthly' && pricing && selectedPlan === 'pro_plus' && (
                    <div className="text-sm text-green-600 font-medium">
                      Save ${formatPrice(pricing.totalDiscount)} with {billingPeriod} billing
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {planFeatures.pro_plus.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-3">
                      <Check className="w-5 h-5 text-green-500" />
                      <span className="text-gray-900">{feature.text}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className="w-full bg-coral hover:bg-coral/90" 
                  onClick={() => {
                    setSelectedPlan('pro_plus');
                    handleStartTrial('pro_plus');
                  }}
                  disabled={createSubscriptionMutation.isPending}
                  data-testid="button-plan-pro-plus"
                >
                  {createSubscriptionMutation.isPending ? 'Processing...' : 'Start 14-Day Free Trial'}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Trust Indicators */}
          <div className="mt-16 text-center">
            <h3 className="text-2xl font-bold mb-8">Why Families Choose Nomad Nurture Academy</h3>
            <div className="grid md:grid-cols-4 gap-8">
              <div className="text-center">
                <Shield className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h4 className="font-semibold mb-2">14-Day Free Trial</h4>
                <p className="text-gray-600 text-sm">Try any paid plan risk-free</p>
              </div>
              <div className="text-center">
                <Globe className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                <h4 className="font-semibold mb-2">Global Standards</h4>
                <p className="text-gray-600 text-sm">AU, UK & US curriculum aligned</p>
              </div>
              <div className="text-center">
                <Zap className="w-12 h-12 text-purple-500 mx-auto mb-4" />
                <h4 className="font-semibold mb-2">Instant Access</h4>
                <p className="text-gray-600 text-sm">Start learning immediately</p>
              </div>
              <div className="text-center">
                <Award className="w-12 h-12 text-orange-500 mx-auto mb-4" />
                <h4 className="font-semibold mb-2">Expert Support</h4>
                <p className="text-gray-600 text-sm">Education specialists available</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}