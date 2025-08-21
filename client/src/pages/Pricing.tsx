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
  Sparkles,
  Compass,
  GraduationCap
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
  const [selectedPlan, setSelectedPlan] = useState<string>('pro');
  const [childrenCount, setChildrenCount] = useState<number>(1);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'quarterly' | 'semi_annual' | 'annual'>('annual');

  // Fetch pricing plans
  const { data: plans, isLoading: plansLoading } = useQuery<PricingPlan[]>({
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
    pro: [
      { text: "Per child subscription ($16/month)", included: true },
      { text: "Unlimited activities", included: true },
      { text: "Full adaptive assessments", included: true },
      { text: "All curriculum standards (AU/UK/US)", included: true },
      { text: "Complete offline packs", included: true },
      { text: "Detailed progress analytics", included: true },
      { text: "Email support", included: true },
      { text: "Portfolio exports", included: true },
      { text: "Live group tutoring sessions", included: true },
      { text: "14-day free trial", included: true }
    ],
    pro_plus: [
      { text: "Per child subscription ($22/month)", included: true },
      { text: "Everything in Pro Plan", included: true },
      { text: "Advanced adaptive assessments", included: true },
      { text: "Priority support", included: true },
      { text: "Live workshops access", included: true },
      { text: "Early access to new features", included: true },
      { text: "Advanced analytics & insights", included: true },
      { text: "Personal learning coach", included: true },
      { text: "1-on-1 tutoring sessions", included: true },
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
  const proPlan = plans?.find((p: PricingPlan) => p.name === 'pro');
  const proPlusPlan = plans?.find((p: PricingPlan) => p.name === 'pro_plus');

  return (
    <div className="min-h-screen bg-background">
      <Header activeView={activeView} onViewChange={setActiveView} />
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary-purple via-coral to-coral-pink text-white relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full animate-pulse"></div>
          <div className="absolute top-32 right-20 w-24 h-24 bg-sunshine-yellow rounded-full animate-bounce"></div>
          <div className="absolute bottom-20 left-32 w-20 h-20 bg-coral rounded-full animate-ping"></div>
          <div className="absolute bottom-32 right-10 w-28 h-28 bg-white rounded-full animate-pulse"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Visual Hero Elements */}
          <div className="flex justify-center items-center mb-8">
            <div className="relative">
              {/* Central learning hub */}
              <div className="relative bg-white/20 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/30">
                
                {/* Main educational icon cluster */}
                <div className="flex justify-center items-center space-x-6 mb-6">
                  {/* Globe for worldschooling */}
                  <div className="relative group">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center shadow-xl animate-bounce hover:scale-110 transition-all duration-300">
                      <Globe className="w-8 h-8 text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-sunshine-yellow rounded-full flex items-center justify-center animate-pulse">
                      <Sparkles className="w-3 h-3 text-primary-purple" />
                    </div>
                  </div>
                  
                  {/* Book for learning */}
                  <div className="relative group">
                    <div className="w-20 h-20 bg-gradient-to-br from-coral via-coral-pink to-coral rounded-full flex items-center justify-center shadow-2xl transform scale-110 animate-pulse hover:scale-125 transition-all duration-300">
                      <BookOpen className="w-10 h-10 text-white" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full flex items-center justify-center animate-ping">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  
                  {/* Compass for adventure */}
                  <div className="relative group">
                    <div className="w-16 h-16 bg-gradient-to-br from-sunshine-yellow to-orange-400 rounded-full flex items-center justify-center shadow-xl animate-bounce hover:scale-110 transition-all duration-300" style={{animationDelay: '1s'}}>
                      <Compass className="w-8 h-8 text-white" />
                    </div>
                    <div className="absolute -top-1 -left-2 w-4 h-4 bg-primary-purple rounded-full animate-bounce" style={{animationDelay: '0.5s'}}></div>
                  </div>
                </div>

                {/* Connecting lines */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
                </div>
                
                {/* Family icons below */}
                <div className="flex justify-center space-x-3 mt-4">
                  <div className="w-8 h-8 bg-white/30 rounded-full flex items-center justify-center hover:bg-white/50 transition-colors">
                    <Users className="w-4 h-4 text-white" />
                  </div>
                  <div className="w-6 h-6 bg-sunshine-yellow/80 rounded-full animate-bounce hover:bg-sunshine-yellow transition-colors" style={{animationDelay: '0.2s'}}></div>
                  <div className="w-6 h-6 bg-coral/80 rounded-full animate-bounce hover:bg-coral transition-colors" style={{animationDelay: '0.4s'}}></div>
                  <div className="w-6 h-6 bg-blue-400/80 rounded-full animate-bounce hover:bg-blue-400 transition-colors" style={{animationDelay: '0.6s'}}></div>
                </div>
              </div>
              
              {/* Floating elements around the main hub */}
              <div className="absolute -top-6 -left-8 w-12 h-12 bg-white/20 rounded-full flex items-center justify-center animate-bounce hover:bg-white/30 transition-colors" style={{animationDelay: '2s'}}>
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -bottom-4 -right-6 w-10 h-10 bg-sunshine-yellow/30 rounded-full flex items-center justify-center animate-bounce hover:bg-sunshine-yellow/50 transition-colors" style={{animationDelay: '1.5s'}}>
                <Award className="w-5 h-5 text-white" />
              </div>
              <div className="absolute top-8 -right-10 w-8 h-8 bg-coral/30 rounded-full flex items-center justify-center animate-bounce hover:bg-coral/50 transition-colors" style={{animationDelay: '0.8s'}}>
                <Heart className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
          
          <h1 className="font-nunito font-bold text-4xl lg:text-6xl mb-6 bg-gradient-to-r from-white via-sunshine-yellow to-white bg-clip-text text-transparent drop-shadow-lg" data-testid="text-pricing-title">
            Choose Your Learning Adventure
          </h1>
          <p className="text-xl mb-8 max-w-3xl mx-auto text-white/90 leading-relaxed" data-testid="text-pricing-subtitle">🌍 Flexible plans designed for worldschooling and homeschooling families who learn while they explore. Try our free-forever plan or start with a 14-day free trial on any paid plan.</p>
          
          {/* Key benefits highlight */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105">
              <Globe className="w-8 h-8 text-sunshine-yellow mx-auto mb-2" />
              <h3 className="font-semibold text-lg mb-1">Multi-Curriculum</h3>
              <p className="text-sm text-white/80">AU, UK & US standards</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105">
              <Users className="w-8 h-8 text-coral mx-auto mb-2" />
              <h3 className="font-semibold text-lg mb-1">Family Focused</h3>
              <p className="text-sm text-white/80">Multiple children discounts</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-105">
              <Zap className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <h3 className="font-semibold text-lg mb-1">Offline Ready</h3>
              <p className="text-sm text-white/80">Learn anywhere, anytime</p>
            </div>
          </div>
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
                    <span className="text-gray-600 ml-2">{childrenCount === 1 ? 'child' : 'children'}</span>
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
                <div className="bg-gradient-to-br from-primary-purple/5 via-coral/5 to-sunshine-yellow/5 rounded-lg p-6 border border-primary-purple/20">
                  <h3 className="font-semibold text-lg mb-4 text-center">💰 Your Custom Pricing</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">{childrenCount} × {selectedPlan === 'pro_plus' ? 'Pro Plus' : 'Pro'} subscription{childrenCount > 1 ? 's' : ''}</span>
                      <span className="font-semibold">${formatPrice(pricing.baseCost)}/month</span>
                    </div>
                    
                    <div className="flex justify-between items-center text-sm text-gray-600">
                      <span>Billing period: {billingPeriod}</span>
                      <span>${formatPrice(pricing.subtotal)} subtotal</span>
                    </div>

                    {pricing.appliedDiscounts.length > 0 && (
                      <>
                        <Separator className="my-3" />
                        {pricing.appliedDiscounts.map((discount: any, index: number) => (
                          <div key={index} className="flex justify-between items-center text-green-600">
                            <span className="text-sm">🎉 {discount.description}</span>
                            <span className="font-semibold">-${formatPrice(discount.amount)}</span>
                          </div>
                        ))}
                      </>
                    )}

                    <Separator className="my-4" />
                    <div className="flex justify-between items-center font-bold text-lg bg-white/50 rounded-lg p-3">
                      <span>Total for {billingPeriod === 'annual' ? '12 months' : billingPeriod === 'semi_annual' ? '6 months' : billingPeriod === 'quarterly' ? '3 months' : '1 month'}</span>
                      <span className="text-primary-purple">${formatPrice(pricing.finalAmount)}</span>
                    </div>
                    <div className="text-center">
                      <span className="text-lg font-semibold text-coral">${formatPrice(pricing.monthlyEquivalent)}/month</span>
                      <span className="text-sm text-gray-600 ml-2">effective rate</span>
                      {childrenCount > 1 && pricing.siblingDiscount > 0 && (
                        <div className="text-sm text-green-600 mt-1">Includes family discount! 👨‍👩‍👧‍👦</div>
                      )}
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

            {/* Pro Plan */}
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
                <CardTitle className="text-2xl">Pro Plan</CardTitle>
                <p className="text-gray-600">Complete per-child subscription</p>
                <div className="mt-4">
                  <span className="text-4xl font-bold">
                    ${formatPrice(proPlan?.basePriceUsd || 1600)}
                  </span>
                  <span className="text-gray-600">/month per child</span>
                  {childrenCount > 1 && pricing && selectedPlan === 'pro' && (
                    <div className="text-sm text-primary-purple font-medium mt-2">
                      {childrenCount} children = ${formatPrice(pricing.monthlyEquivalent)}/month total
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {planFeatures.pro.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-3">
                      <Check className="w-5 h-5 text-green-500" />
                      <span className="text-gray-900">{feature.text}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className="w-full bg-primary-purple hover:bg-primary-purple/90" 
                  onClick={() => {
                    setSelectedPlan('pro');
                    handleStartTrial('pro');
                  }}
                  disabled={createSubscriptionMutation.isPending}
                  data-testid="button-plan-pro"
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
                <p className="text-gray-600">Premium per-child subscription</p>
                <div className="mt-4">
                  <span className="text-4xl font-bold">
                    ${formatPrice(proPlusPlan?.basePriceUsd || 2200)}
                  </span>
                  <span className="text-gray-600">/month per child</span>
                  {childrenCount > 1 && pricing && selectedPlan === 'pro_plus' && (
                    <div className="text-sm text-coral font-medium mt-2">
                      {childrenCount} children = ${formatPrice(pricing.monthlyEquivalent)}/month total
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
                <div className="pt-2">
                  <Button 
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium" 
                    onClick={() => {
                      setSelectedPlan('pro_plus');
                      handleStartTrial('pro_plus');
                    }}
                    disabled={createSubscriptionMutation.isPending}
                    data-testid="button-plan-pro-plus"
                  >
                    {createSubscriptionMutation.isPending ? 'Processing...' : 'Start 14-Day Free Trial'}
                  </Button>
                </div>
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