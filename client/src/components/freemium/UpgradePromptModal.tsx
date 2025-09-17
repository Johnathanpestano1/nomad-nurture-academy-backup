import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
  Crown, 
  Users, 
  Star, 
  Zap,
  CheckCircle,
  Globe,
  Download,
  BarChart3,
  Shield,
  Clock,
  X
} from 'lucide-react';

interface UpgradePromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
  blockedFeature?: string;
  currentTier: 'free' | 'premium' | 'family';
  remainingActivities?: {
    day: number;
    week: number;
    month: number;
  };
}

export const UpgradePromptModal: React.FC<UpgradePromptModalProps> = ({
  isOpen,
  onClose,
  reason,
  blockedFeature,
  currentTier,
  remainingActivities
}) => {
  const getUpgradeMessage = () => {
    if (reason) return reason;
    if (blockedFeature) return `Upgrade to access ${blockedFeature}`;
    return "Upgrade to unlock unlimited learning potential!";
  };

  const plans = [
    {
      id: 'premium',
      name: 'Premium',
      icon: <Star className="w-6 h-6 text-yellow-500" />,
      price: { monthly: 37.50, yearly: 375.00 },
      description: 'Perfect for worldschooling families',
      badge: currentTier === 'free' ? 'Most Popular' : null,
      features: [
        'Up to 6 children',
        'Unlimited AI tutoring sessions',
        'Advanced learning analytics',
        'Offline learning content',
        'Custom curriculum paths',
        'Priority support',
        '7-day free trial'
      ],
      color: 'border-yellow-200 bg-yellow-50',
      buttonColor: 'bg-yellow-500 hover:bg-yellow-600 text-white'
    },
    {
      id: 'family',
      name: 'Family',
      icon: <Users className="w-6 h-6 text-purple-500" />,
      price: { monthly: 39.99, yearly: 399.99 },
      description: 'For larger families and educators',
      badge: currentTier === 'premium' ? 'Upgrade' : null,
      features: [
        'Unlimited children',
        'Unlimited activities',
        'All Premium features',
        'Custom assessments',
        'Priority support',
        'Bulk progress reports',
        'Educator resources',
        '14-day free trial'
      ],
      color: 'border-purple-200 bg-purple-50',
      buttonColor: 'bg-purple-500 hover:bg-purple-600 text-white'
    }
  ];

  const currentPlanLimits = {
    free: {
      children: 1,
      activitiesPerDay: 3,
      features: ['Basic learning activities', 'Limited progress tracking']
    }
  };

  const savings = {
    premium: Math.round((19.99 * 12 - 199.99) / (19.99 * 12) * 100),
    family: Math.round((39.99 * 12 - 399.99) / (39.99 * 12) * 100)
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center pb-6">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4">
            <Crown className="w-8 h-8 text-white" />
          </div>
          
          <DialogTitle className="text-3xl font-bold text-gray-900">
            Unlock Your Child's Full Potential
          </DialogTitle>
          
          <p className="text-lg text-gray-600 mt-2">
            {getUpgradeMessage()}
          </p>

          {/* Current usage info */}
          {remainingActivities && currentTier === 'free' && (
            <div className="mt-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-center justify-center gap-6 text-sm">
                <div className="text-center">
                  <p className="font-semibold text-orange-700">Today</p>
                  <p className="text-orange-600">{remainingActivities.day} left</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-orange-700">This Week</p>
                  <p className="text-orange-600">{remainingActivities.week} left</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-orange-700">This Month</p>
                  <p className="text-orange-600">{remainingActivities.month} left</p>
                </div>
              </div>
            </div>
          )}
        </DialogHeader>

        {/* Pricing Plans */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {plans.map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative ${plan.color} border-2 transition-all hover:shadow-lg`}
              data-testid={`plan-card-${plan.id}`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-1">
                    {plan.badge}
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center pb-4">
                <div className="flex items-center justify-center gap-3 mb-2">
                  {plan.icon}
                  <CardTitle className="text-2xl font-bold">
                    {plan.name}
                  </CardTitle>
                </div>
                
                <p className="text-gray-600 text-sm mb-4">
                  {plan.description}
                </p>

                <div className="space-y-2">
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-gray-900">
                      ${plan.price.monthly}
                    </span>
                    <span className="text-gray-600">/month</span>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-sm text-gray-500">
                      or ${plan.price.yearly}/year{' '}
                      <Badge variant="outline" className="text-green-600 border-green-300">
                        Save {savings[plan.id as keyof typeof savings]}%
                      </Badge>
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-3">
                  <Button 
                    className={`w-full ${plan.buttonColor} font-semibold py-3`}
                    onClick={() => {
                      // Handle plan selection - navigate to Stripe checkout
                      window.location.href = `/checkout?plan=${plan.id}&billing=monthly`;
                    }}
                    data-testid={`button-select-${plan.id}-monthly`}
                  >
                    Start Free Trial
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => {
                      window.location.href = `/checkout?plan=${plan.id}&billing=yearly`;
                    }}
                    data-testid={`button-select-${plan.id}-yearly`}
                  >
                    Choose Yearly (Save {savings[plan.id as keyof typeof savings]}%)
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Separator className="my-6" />

        {/* Feature Comparison */}
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-center mb-6">
            Why Families Choose Our Premium Plans
          </h3>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center space-y-3">
              <Globe className="w-12 h-12 text-blue-500 mx-auto" />
              <h4 className="font-semibold">Global Standards</h4>
              <p className="text-sm text-gray-600">
                Align learning with Australian, UK, or US educational standards
              </p>
            </div>
            
            <div className="text-center space-y-3">
              <BarChart3 className="w-12 h-12 text-green-500 mx-auto" />
              <h4 className="font-semibold">Advanced Analytics</h4>
              <p className="text-sm text-gray-600">
                Deep insights into learning patterns and skill development
              </p>
            </div>
            
            <div className="text-center space-y-3">
              <Download className="w-12 h-12 text-purple-500 mx-auto" />
              <h4 className="font-semibold">Offline Learning</h4>
              <p className="text-sm text-gray-600">
                Learn anywhere in the world, even without internet
              </p>
            </div>
          </div>
        </div>

        {/* Trust indicators */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-center gap-8 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-green-500" />
              <span>Secure payments</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <span>Cancel anytime</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-500" />
              <span>Instant access</span>
            </div>
          </div>
        </div>

        {/* Close option */}
        <div className="text-center">
          <Button 
            variant="ghost" 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            data-testid="button-maybe-later"
          >
            Maybe Later
          </Button>
        </div>

        {/* Close button in top right */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="absolute right-4 top-4 p-2"
          data-testid="button-close-upgrade-modal"
        >
          <X className="h-4 w-4" />
        </Button>
      </DialogContent>
    </Dialog>
  );
};