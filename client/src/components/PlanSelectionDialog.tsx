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
import { Check, Sparkles, Globe2 } from 'lucide-react';
import { useLocation } from 'wouter';

interface PlanSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  childName: string;
}

export function PlanSelectionDialog({ isOpen, onClose, childName }: PlanSelectionDialogProps) {
  const [selectedPlan, setSelectedPlan] = useState<'explorer' | 'global-citizen' | null>(null);
  const [, setLocation] = useLocation();

  const plans = [
    {
      id: 'explorer',
      name: 'Explorer',
      price: 'FREE',
      period: 'Forever',
      icon: Sparkles,
      color: 'border-green-500',
      features: [
        '10,000 tokens per day per child',
        '50 AI requests per day per child',
        'Text-based AI learning only',
        'Single country curriculum (parent chooses)',
        'Basic assessments and weekly summary',
        'Community support',
        'Limited offline packs',
        'Voice AI training',
        '50 curricula (GLOBALLY)',
        'Advanced analytics',
        'Multiple experts',
        'Email support'
      ]
    },
    {
      id: 'global-citizen',
      name: 'Global Citizen',
      price: '$12.80',
      period: 'per month • 1 child',
      subPrice: 'Save $38.40 per year',
      icon: Globe2,
      popular: true,
      color: 'border-primary',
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
  ];

  const handlePlanSelection = (planId: string) => {
    setSelectedPlan(planId as 'explorer' | 'global-citizen');
    
    if (planId === 'explorer') {
      // Just close the dialog for free tier
      setTimeout(() => {
        onClose();
        setLocation('/dashboard');
      }, 500);
    } else {
      // Redirect to subscription page for paid plan
      setTimeout(() => {
        onClose();
        setLocation(`/subscribe?plan=${planId}`);
      }, 500);
    }
  };

  const handleSkip = () => {
    // Default to free tier if they skip
    handlePlanSelection('explorer');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center">Choose Your Learning Adventure</DialogTitle>
          <DialogDescription className="text-base mt-2 text-center">
            World-class multicultural education that adapts to your family's journey. Start free or unlock the full experience with our family-friendly plans.
          </DialogDescription>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-6 mt-6">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isSelected = selectedPlan === plan.id;
            
            return (
              <Card 
                key={plan.id} 
                className={`relative cursor-pointer transition-all flex flex-col h-full ${
                  isSelected ? plan.color + ' border-2' : 'hover:shadow-lg'
                } ${plan.popular ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                onClick={() => handlePlanSelection(plan.id)}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                    Complete worldschooling solution
                  </Badge>
                )}
                
                <CardHeader className="text-center pb-4">
                  <div className={`mx-auto p-3 rounded-full bg-gradient-to-br ${
                    plan.id === 'explorer' ? 'from-green-100 to-green-200' :
                    'from-blue-100 to-indigo-200'
                  }`}>
                    <Icon className="w-8 h-8" />
                  </div>
                  <CardTitle className="text-xl mt-4">{plan.name}</CardTitle>
                  <CardDescription className="text-sm">
                    {plan.id === 'explorer' ? 'Perfect for getting started' : 'Complete worldschooling solution'}
                  </CardDescription>
                  <div className="mt-3">
                    <span className={`${plan.id === 'explorer' ? 'text-2xl' : 'text-3xl'} font-bold`}>
                      {plan.price}
                    </span>
                    {plan.id === 'explorer' ? (
                      <div className="text-muted-foreground text-sm mt-1">{plan.period}</div>
                    ) : (
                      <>
                        <div className="text-muted-foreground text-sm mt-1">{plan.period}</div>
                        <div className="text-green-600 text-xs mt-1">{plan.subPrice}</div>
                      </>
                    )}
                  </div>
                </CardHeader>
                
                <CardContent className="flex flex-col h-full">
                  <ul className="space-y-2 flex-grow">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button 
                    className="w-full mt-6" 
                    variant={plan.id === 'explorer' ? 'outline' : 'default'}
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlanSelection(plan.id);
                    }}
                  >
                    {plan.id === 'explorer' ? 'Get Started Free' : 'Go Premium'}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-6 pt-6 border-t">
          <h3 className="font-semibold mb-3">Frequently Asked Questions</h3>
          
          <div className="space-y-4 text-sm">
            <div>
              <p className="font-medium">How do sibling discounts work?</p>
              <p className="text-muted-foreground">
                You get 5% off for each additional child, up to a maximum of 20% off (4+ children). The discount applies to your total subscription cost.
              </p>
            </div>
            
            <div>
              <p className="font-medium">What's included in the fair use policy?</p>
              <p className="text-muted-foreground">
                Global Citizen plans include unlimited AI use for normal educational activities. We monitor for abuse but typical family learning usage will never hit limits.
              </p>
            </div>
            
            <div>
              <p className="font-medium">Can I switch plans anytime?</p>
              <p className="text-muted-foreground">
                Yes! You can upgrade from Explorer to Global Citizen anytime. Downgrades take effect at your next billing cycle to avoid losing premium features mid-period.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-4">
          <Button 
            variant="ghost" 
            onClick={handleSkip}
            className="text-muted-foreground"
          >
            Continue with free Explorer tier
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}