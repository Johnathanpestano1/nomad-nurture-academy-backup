import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, ArrowRight, Star, Gift } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

export default function Success() {
  const [location] = useLocation();
  const [sessionData, setSessionData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    
    if (sessionId) {
      // You could verify the session with your backend here
      setSessionData({
        sessionId,
        planName: 'global-citizen',
        trialDays: 14
      });
    }
    
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center">
          
          {/* Success Animation */}
          <div className="mb-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Welcome to Global Citizen! 🎉
            </h1>
            <p className="text-xl text-gray-600">
              Your subscription is now active with a 14-day free trial
            </p>
          </div>

          {/* Trial Information */}
          <Card className="mb-8 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center justify-center gap-2 text-green-800">
                <Gift className="w-5 h-5" />
                14-Day Free Trial Started
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-green-700">
                Explore all premium features risk-free! Your first payment will be processed after the trial period ends.
                You can cancel anytime during the trial with no charges.
              </p>
            </CardContent>
          </Card>

          {/* What's Next */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>What's Next?</CardTitle>
            </CardHeader>
            <CardContent className="text-left">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-medium text-blue-600">1</span>
                  </div>
                  <div>
                    <h3 className="font-medium">Complete your family setup</h3>
                    <p className="text-gray-600 text-sm">Add your children's profiles and learning preferences</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-medium text-blue-600">2</span>
                  </div>
                  <div>
                    <h3 className="font-medium">Take the placement assessment</h3>
                    <p className="text-gray-600 text-sm">Get personalized learning paths for each child</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-medium text-blue-600">3</span>
                  </div>
                  <div>
                    <h3 className="font-medium">Start learning!</h3>
                    <p className="text-gray-600 text-sm">Access unlimited AI tutoring and all curriculum standards</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Premium Features Unlocked */}
          <Card className="mb-8 border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center justify-center gap-2 text-purple-800">
                <Star className="w-5 h-5" />
                Premium Features Unlocked
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Unlimited AI conversations</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Voice AI tutoring</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>All curricula (AU/UK/US)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Advanced analytics</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Full offline mode</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Priority support</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CTA Button */}
          <Button 
            onClick={() => window.location.href = '/onboarding'}
            className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 text-lg"
            data-testid="button-start-setup"
          >
            Start Family Setup
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>

          {/* Help Text */}
          <p className="text-sm text-gray-500 mt-6">
            Need help? Email us at{' '}
            <a href="mailto:support@nomadnurture.academy" className="text-blue-600 hover:underline">
              support@nomadnurture.academy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}