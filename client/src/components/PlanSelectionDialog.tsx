import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Sparkles, Rocket, Zap, X } from 'lucide-react';
import { useLocation } from 'wouter';

interface PlanSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  childName: string;
}

export function PlanSelectionDialog({ isOpen, onClose, childName }: PlanSelectionDialogProps) {
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'starter' | 'pro' | null>(null);
  const [, setLocation] = useLocation();

  const plans = [
    {
      id: 'free',
      name: 'Free Tier',
      price: '$0',
      period: '/month',
      icon: Sparkles,
      color: 'border-green-500',
      features: [
        '1 Child Profile',
        '5 AI Interactions/day',
        'Basic Learning Modules',
        'Community Support',
        'Standard Progress Tracking'
      ],
      limitations: [
        'Limited AI models',
        'No offline mode',
        'Basic curriculum only'
      ]
    },
    {
      id: 'starter',
      name: 'Starter',
      price: '$19',
      period: '/month',
      icon: Rocket,
      popular: true,
      color: 'border-primary',
      features: [
        'Up to 3 Child Profiles',
        '50 AI Interactions/day',
        'All Learning Modules',
        'Priority Support',
        'Advanced Progress Tracking',
        'Offline Mode',
        'Custom Learning Paths'
      ],
      limitations: []
    },
    {
      id: 'pro',
      name: 'Professional',
      price: '$49',
      period: '/month',
      icon: Zap,
      color: 'border-purple-500',
      features: [
        'Unlimited Child Profiles',
        'Unlimited AI Interactions',
        'Premium Content Library',
        'Dedicated Support',
        'Real-time Analytics',
        'API Access',
        'Custom AI Training',
        'White-label Options'
      ],
      limitations: []
    }
  ];

  const handlePlanSelection = (planId: string) => {
    setSelectedPlan(planId as 'free' | 'starter' | 'pro');
    
    if (planId === 'free') {
      // Just close the dialog for free tier
      setTimeout(() => {
        onClose();
        setLocation('/dashboard');
      }, 500);
    } else {
      // Redirect to subscription page for paid plans
      setTimeout(() => {
        onClose();
        setLocation(`/subscribe?plan=${planId}`);
      }, 500);
    }
  };

  const handleSkip = () => {
    // Default to free tier if they skip
    handlePlanSelection('free');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Choose Your Learning Journey</DialogTitle>
          <DialogDescription className="text-base mt-2">
            You've successfully created {childName}'s profile! Select the perfect plan to unlock their full learning potential.
          </DialogDescription>
        </DialogHeader>

        <div className="grid md:grid-cols-3 gap-4 mt-6">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isSelected = selectedPlan === plan.id;
            
            return (
              <Card 
                key={plan.id} 
                className={`relative cursor-pointer transition-all ${
                  isSelected ? plan.color + ' border-2' : 'hover:shadow-lg'
                } ${plan.popular ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                onClick={() => handlePlanSelection(plan.id)}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                    Most Popular
                  </Badge>
                )}
                
                <CardHeader className="text-center pb-4">
                  <div className={`mx-auto p-3 rounded-full bg-gradient-to-br ${
                    plan.id === 'free' ? 'from-green-100 to-green-200' :
                    plan.id === 'starter' ? 'from-blue-100 to-blue-200' :
                    'from-purple-100 to-purple-200'
                  }`}>
                    <Icon className="w-8 h-8" />
                  </div>
                  <CardTitle className="text-xl mt-4">{plan.name}</CardTitle>
                  <div className="mt-3">
                    <span className="text-3xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <ul className="space-y-2">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                    {plan.limitations.map((limitation, idx) => (
                      <li key={idx} className="flex items-start gap-2 opacity-60">
                        <X className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                        <span className="text-sm line-through">{limitation}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button 
                    className="w-full mt-6" 
                    variant={isSelected ? 'default' : 'outline'}
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlanSelection(plan.id);
                    }}
                  >
                    {isSelected ? 'Selected' : 'Select Plan'}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="flex justify-between items-center mt-6 pt-6 border-t">
          <Button 
            variant="ghost" 
            onClick={handleSkip}
            className="text-muted-foreground"
          >
            Continue with Free Tier
          </Button>
          <p className="text-sm text-muted-foreground">
            You can upgrade or change your plan anytime from your account settings
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}