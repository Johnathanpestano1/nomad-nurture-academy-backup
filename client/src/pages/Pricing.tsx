import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Check, X } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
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
  appliedDiscounts?: Array<{
    type: 'sibling' | 'term';
    description: string;
    percentage: number;
    amount: number;
  }>;
}

const Pricing = () => {
  const [globalCitizenPricing, setGlobalCitizenPricing] = useState<PricingResult | null>(null);
  const [childrenCount, setChildrenCount] = useState(1);
  const [billingPeriod, setBillingPeriod] = useState('monthly');
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    async function fetchPricing() {
      try {
        const response = await apiRequest<PricingResult>('/api/pricing/global-citizen', {
          method: 'POST',
          body: JSON.stringify({ childrenCount, billingPeriod }),
          headers: { 'Content-Type': 'application/json' }
        });
        setGlobalCitizenPricing(response);
      } catch (error) {
        toast({ 
          title: "Error loading pricing.", 
          description: String(error), 
          variant: "destructive" 
        });
      }
    }
    fetchPricing();
  }, [childrenCount, billingPeriod]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Adventure
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Flexible pricing for worldschooling families. Start free, upgrade when you need more.
          </p>
        </div>

        {/* Pricing Plans */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Explorer Plan - Free */}
          <Card className="relative border-2 border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="text-2xl font-bold text-gray-900">Explorer</span>
                <Badge variant="secondary">Free</Badge>
              </CardTitle>
              <div className="text-3xl font-bold text-gray-900">
                $0<span className="text-lg font-normal text-gray-600">/month</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  2,000 tokens per day
                </li>
                <li className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  5 AI conversations per day
                </li>
                <li className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  Basic text-based learning
                </li>
                <li className="flex items-center">
                  <X className="h-4 w-4 text-gray-400 mr-2" />
                  Voice AI tutoring
                </li>
                <li className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  Progress tracking
                </li>
                <li className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  Community support
                </li>
              </ul>
              <Button className="w-full" variant="outline">
                Start Free
              </Button>
            </CardContent>
          </Card>

          {/* Global Citizen Plan - Paid */}
          <Card className="relative border-2 border-blue-500 shadow-lg">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <Badge className="bg-blue-500 text-white px-4 py-1">
                Most Popular
              </Badge>
            </div>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="text-2xl font-bold text-blue-900">Global Citizen</span>
                <Badge variant="default">Premium</Badge>
              </CardTitle>
              {globalCitizenPricing && (
                <div className="text-3xl font-bold text-blue-900">
                  ${globalCitizenPricing.finalAmount.toFixed(2)}
                  <span className="text-lg font-normal text-gray-600">
                    /{billingPeriod === 'monthly' ? 'month' : 'year'}
                  </span>
                </div>
              )}
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-6">
                <li className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  Unlimited tokens & conversations
                </li>
                <li className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  Voice AI tutoring
                </li>
                <li className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  GPT-4 powered learning
                </li>
                <li className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  Advanced analytics
                </li>
                <li className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  Priority support
                </li>
                <li className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  Offline learning capabilities
                </li>
              </ul>
              <Button className="w-full">
                Get Started
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Pricing Details and Discounts */}
        {globalCitizenPricing && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Pricing Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span>Base cost per child:</span>
                  <span>${globalCitizenPricing.baseCostPerChild.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Children ({globalCitizenPricing.childrenCount}):</span>
                  <span>${globalCitizenPricing.baseCostTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${globalCitizenPricing.subtotal.toFixed(2)}</span>
                </div>
                {globalCitizenPricing.totalDiscount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Total Discounts:</span>
                    <span>-${globalCitizenPricing.totalDiscount.toFixed(2)}</span>
                  </div>
                )}
                <hr className="my-3" />
                <div className="flex justify-between font-bold text-lg">
                  <span>Final Amount:</span>
                  <span>${globalCitizenPricing.finalAmount.toFixed(2)}</span>
                </div>
                <div className="text-sm text-gray-600">
                  Effective rate: ${globalCitizenPricing.effectiveMonthlyRate.toFixed(2)}/month per child
                </div>
              </CardContent>
            </Card>

            {/* Applied Discounts - FIXED VERSION WITH OPTIONAL CHAINING */}
            {globalCitizenPricing?.appliedDiscounts?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Applied Discounts</CardTitle>
                </CardHeader>
                <CardContent>
                  {globalCitizenPricing.appliedDiscounts.map((discount, index) => (
                    <div key={index} className="flex justify-between items-center py-2">
                      <div>
                        <Badge variant={discount.type === 'sibling' ? 'secondary' : 'default'}>
                          {discount.type === 'sibling' ? 'Family' : 'Annual'}
                        </Badge>
                        <span className="ml-2">{discount.description}</span>
                      </div>
                      <span className="text-green-600 font-semibold">
                        -{discount.percentage}% (${discount.amount.toFixed(2)})
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Pricing;