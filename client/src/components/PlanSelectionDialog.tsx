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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Check, Sparkles, Globe2, Calendar, TrendingDown } from 'lucide-react';
import { useLocation } from 'wouter';

interface PlanSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  childName: string;
}

type BillingCycle = 'monthly' | 'quarterly' | 'biannual' | 'annual';

interface BillingOption {
  id: BillingCycle;
  label: string;
  months: number;
  pricePerMonth: number;
  discount: number;
  description: string;
}

export function PlanSelectionDialog({ isOpen, onClose, childName }: PlanSelectionDialogProps) {
  const [selectedPlan, setSelectedPlan] = useState<'explorer' | 'global-citizen' | null>(null);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('annual');
  const [, setLocation] = useLocation();

  const basePricePerMonth = 16; // Base price without any discounts

  const billingOptions: BillingOption[] = [
    {
      id: 'monthly',
      label: 'Monthly',
      months: 1,
      pricePerMonth: basePricePerMonth,
      discount: 0,
      description: 'Pay as you go'
    },
    {
      id: 'quarterly',
      label: '3 Months',
      months: 3,
      pricePerMonth: basePricePerMonth * 0.95, // 5% discount
      discount: 5,
      description: 'Save 5%'
    },
    {
      id: 'biannual',
      label: '6 Months',
      months: 6,
      pricePerMonth: basePricePerMonth * 0.90, // 10% discount
      discount: 10,
      description: 'Save 10%'
    },
    {
      id: 'annual',
      label: '12 Months',
      months: 12,
      pricePerMonth: basePricePerMonth * 0.80, // 20% discount (matches the $12.80 shown)
      discount: 20,
      description: 'Best value - Save 20%'
    }
  ];

  const selectedBilling = billingOptions.find(opt => opt.id === billingCycle)!;
  const totalAmount = selectedBilling.pricePerMonth * selectedBilling.months;
  const savings = (basePricePerMonth * selectedBilling.months) - totalAmount;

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
      price: `$${selectedBilling.pricePerMonth.toFixed(2)}`,
      period: 'per month • 1 child',
      subPrice: savings > 0 ? `Save $${savings.toFixed(2)} per ${selectedBilling.months === 1 ? 'month' : 'period'}` : null,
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
      // Redirect to subscription page with billing cycle
      setTimeout(() => {
        onClose();
        setLocation(`/subscribe?plan=${planId}&billing=${billingCycle}`);
      }, 500);
    }
  };

  const handleSkip = () => {
    // Default to free tier if they skip
    handlePlanSelection('explorer');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center">Choose Your Learning Adventure</DialogTitle>
          <DialogDescription className="text-base mt-2 text-center">
            World-class multicultural education that adapts to your family's journey. Start free or unlock the full experience with our family-friendly plans.
          </DialogDescription>
        </DialogHeader>

        {/* Billing Cycle Selector - Only show when Global Citizen is selected or being hovered */}
        {(selectedPlan === 'global-citizen' || !selectedPlan) && (
          <div className="bg-muted/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium text-sm">Select Billing Cycle for Global Citizen</span>
              {selectedBilling.discount > 0 && (
                <Badge variant="secondary" className="ml-auto">
                  <TrendingDown className="w-3 h-3 mr-1" />
                  Save {selectedBilling.discount}%
                </Badge>
              )}
            </div>
            
            <RadioGroup value={billingCycle} onValueChange={(value) => setBillingCycle(value as BillingCycle)}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {billingOptions.map((option) => (
                  <div key={option.id} className="relative">
                    <RadioGroupItem
                      value={option.id}
                      id={option.id}
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor={option.id}
                      className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                    >
                      <span className="font-semibold text-sm">{option.label}</span>
                      <span className="text-xs text-muted-foreground mt-1">{option.description}</span>
                      <span className="font-bold text-sm mt-2">
                        ${option.pricePerMonth.toFixed(2)}/mo
                      </span>
                      {option.discount > 0 && (
                        <span className="text-xs line-through text-muted-foreground">
                          ${basePricePerMonth}/mo
                        </span>
                      )}
                    </Label>
                    {option.id === 'annual' && (
                      <Badge className="absolute -top-2 -right-2 text-xs" variant="default">
                        BEST VALUE
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </RadioGroup>

            {selectedBilling.months > 1 && (
              <div className="mt-3 p-2 bg-primary/10 rounded text-sm text-center">
                Total: <span className="font-bold">${totalAmount.toFixed(2)}</span> for {selectedBilling.months} months
                {savings > 0 && <span className="text-green-600 ml-2">(You save ${savings.toFixed(2)})</span>}
              </div>
            )}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 mt-6">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isSelected = selectedPlan === plan.id;
            
            return (
              <Card 
                key={plan.id} 
                className={`relative cursor-pointer transition-all flex flex-col h-full ${
                  isSelected ? plan.color + ' border-2' : 'hover:shadow-lg'
                }`}
                onClick={() => handlePlanSelection(plan.id)}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 px-3 py-1 whitespace-nowrap">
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
                        {plan.subPrice && (
                          <div className="text-green-600 text-xs mt-1">{plan.subPrice}</div>
                        )}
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
                    {plan.id === 'explorer' ? 'Get Started Free' : `Go Premium - ${selectedBilling.label}`}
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
              <p className="font-medium">How do billing cycles work?</p>
              <p className="text-muted-foreground">
                Choose your preferred billing cycle - pay monthly or save up to 20% with annual billing. You can change your billing cycle at any time, with changes taking effect at your next renewal.
              </p>
            </div>

            <div>
              <p className="font-medium">How do sibling discounts work?</p>
              <p className="text-muted-foreground">
                You get 5% off for each additional child, up to a maximum of 20% off (4+ children). The discount applies to your total subscription cost on top of any billing cycle discounts.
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