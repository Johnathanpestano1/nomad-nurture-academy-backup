import { useEffect, useState } from 'react';
import { useLocation, useRoute } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, ArrowLeft, Globe2, CreditCard } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function Subscribe() {
  const [, params] = useRoute('/subscribe');
  const searchParams = new URLSearchParams(window.location.search);
  const plan = searchParams.get('plan') || 'global-citizen';
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubscribe = async () => {
    setIsProcessing(true);
    // Simulate subscription processing
    setTimeout(() => {
      setIsProcessing(false);
      setLocation('/dashboard');
    }, 2000);
  };

  const planDetails = {
    'global-citizen': {
      name: 'Global Citizen',
      price: '$12.80',
      period: 'per month • 1 child',
      savings: 'Save $38.40 per year',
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-6">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => setLocation('/dashboard')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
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
              <div className="mt-4">
                <span className="text-3xl font-bold">{selectedPlan.price}</span>
                <div className="text-sm text-muted-foreground mt-1">{selectedPlan.period}</div>
                <div className="text-sm text-green-600 mt-1">{selectedPlan.savings}</div>
              </div>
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
                {/* Mock payment form */}
                <div className="p-4 border rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground text-center">
                    Payment processing will be integrated here.
                    <br />
                    For demo purposes, click Subscribe to continue.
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
                    <>Processing...</>
                  ) : (
                    <>Subscribe to Global Citizen</>
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground mt-4">
                  By subscribing, you agree to our Terms of Service and Privacy Policy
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
              <p className="font-medium">Can I change or cancel my subscription?</p>
              <p className="text-sm text-muted-foreground mt-1">
                Yes! You can upgrade, downgrade, or cancel your subscription anytime from your account settings. 
                Changes take effect at your next billing cycle.
              </p>
            </div>
            <div>
              <p className="font-medium">How do sibling discounts work?</p>
              <p className="text-sm text-muted-foreground mt-1">
                You automatically get 5% off for each additional child, up to 20% off for 4+ children. 
                The discount is applied automatically to your subscription.
              </p>
            </div>
            <div>
              <p className="font-medium">What payment methods do you accept?</p>
              <p className="text-sm text-muted-foreground mt-1">
                We accept all major credit cards, debit cards, and PayPal. 
                All payments are processed securely through Stripe.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}