
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CheckCircle, Star, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SubscriptionUpgradePromptProps {
  childName: string;
  childId: string;
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: (childId: string, tierName: 'free' | 'premium' | 'family') => Promise<void>;
}

export function SubscriptionUpgradePrompt({ 
  childName, 
  childId, 
  isOpen, 
  onClose, 
  onUpgrade 
}: SubscriptionUpgradePromptProps) {
  const [isUpgrading, setIsUpgrading] = useState(false);
  const { toast } = useToast();

  const handleUpgrade = async (tierName: 'free' | 'premium' | 'family') => {
    setIsUpgrading(true);
    try {
      await onUpgrade(childId, tierName);
      toast({
        title: '✓ Success',
        description: `${childName} has been ${tierName === 'free' ? 'set to Free tier' : tierName === 'premium' ? 'upgraded to Premium tier' : 'upgraded to Family tier'}!`,
      });
      onClose();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update subscription. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsUpgrading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Choose Learning Plan for {childName}
          </DialogTitle>
          <DialogDescription>
            Your new child profile has been created! Select a learning plan to get started.
          </DialogDescription>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-4 py-4">
          {/* Explorer Plan */}
          <Card className="border-2 border-green-200 hover:border-green-300 transition-colors">
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Sparkles className="w-6 h-6 text-green-600" />
              </div>
              <CardTitle className="text-lg">Explorer</CardTitle>
              <div className="text-2xl font-bold text-green-600">FREE</div>
              <Badge variant="outline" className="w-fit mx-auto">Perfect for getting started</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>200 conversations per month</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Text-based AI tutoring</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Single curriculum choice</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Basic assessments</span>
                </div>
              </div>
              <Button 
                onClick={() => handleUpgrade('explorer')}
                disabled={isUpgrading}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                Start with Explorer
              </Button>
            </CardContent>
          </Card>

          {/* Global Citizen Plan */}
          <Card className="border-2 border-blue-500 shadow-lg relative">
            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
              <Badge className="bg-blue-500">Most Popular</Badge>
            </div>
            <CardHeader className="text-center pt-6">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Star className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle className="text-lg">Global Citizen</CardTitle>
              <div className="text-2xl font-bold text-blue-600">$16/mo</div>
              <Badge variant="secondary" className="w-fit mx-auto">Complete solution</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-500" />
                  <span className="font-medium">Unlimited conversations</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-500" />
                  <span className="font-medium">Text + Voice AI tutoring</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-500" />
                  <span>All curricula (AU/UK/US)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-500" />
                  <span>Advanced analytics</span>
                </div>
              </div>
              <Button 
                onClick={() => handleUpgrade('global-citizen')}
                disabled={isUpgrading}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {isUpgrading ? 'Processing...' : 'Upgrade to Global Citizen'}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          You can change your child's plan anytime from the dashboard
        </div>
      </DialogContent>
    </Dialog>
  );
}
