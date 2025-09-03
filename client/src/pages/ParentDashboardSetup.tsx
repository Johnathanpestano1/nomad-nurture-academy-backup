import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { 
  Shield, 
  Eye, 
  EyeOff, 
  CheckCircle,
  ArrowRight,
  Lock,
  Key
} from 'lucide-react';

export default function ParentDashboardSetup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [childId, setChildId] = useState('');
  const [childName, setChildName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Extract URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const childIdParam = urlParams.get('childId');
    const childNameParam = urlParams.get('childName');
    
    if (childIdParam && childNameParam) {
      setChildId(childIdParam);
      setChildName(decodeURIComponent(childNameParam));
    } else {
      // Redirect back if no parameters
      setLocation('/child-profile-management');
    }
  }, [setLocation]);

  // Create parent dashboard password
  const setupPasswordMutation = useMutation({
    mutationFn: async ({ password }: { password: string }) => {
      return await apiRequest('POST', '/api/parent-dashboard/setup-password', {
        password,
        childId
      });
    },
    onSuccess: () => {
      toast({
        title: "Parent Dashboard Ready! 🎉",
        description: `Your secure access is set up. Let's start ${childName}'s learning journey!`,
      });
      
      // Redirect to child dashboard for first lessons
      setTimeout(() => {
        setLocation(`/child-learning?childId=${childId}&first=true`);
      }, 2000);
    },
    onError: (error: any) => {
      toast({
        title: "Setup Error",
        description: error.message || "Failed to set up parent dashboard password.",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password.length < 6) {
      toast({
        title: "Password too short",
        description: "Password must be at least 6 characters long.",
        variant: "destructive"
      });
      return;
    }
    
    if (password !== confirmPassword) {
      toast({
        title: "Passwords don't match",
        description: "Please make sure both password fields match.",
        variant: "destructive"
      });
      return;
    }
    
    setupPasswordMutation.mutate({ password });
  };

  const isFormValid = password.length >= 6 && password === confirmPassword;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-6">
            <Shield className="w-10 h-10 text-white" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Set Up Parent Dashboard Access
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            Create a secure password to access your parent dashboard and monitor {childName}'s learning progress.
          </p>
        </div>

        {/* Setup Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="w-5 h-5 text-blue-600" />
              Secure Parent Access
            </CardTitle>
            <CardDescription>
              This password will let you access the parent dashboard from the child interface and view detailed learning analytics.
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="password">Parent Dashboard Password *</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter secure password (min 6 characters)"
                    className="pr-10"
                    data-testid="input-parent-password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password *</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    className="pr-10"
                    data-testid="input-confirm-password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              {/* Password Requirements */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">Password Requirements:</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${password.length >= 6 ? 'text-green-600' : 'text-gray-400'}`} />
                    At least 6 characters long
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 ${password === confirmPassword && password ? 'text-green-600' : 'text-gray-400'}`} />
                    Passwords match
                  </li>
                </ul>
              </div>

              {/* Security Note */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-gray-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-gray-800 mb-1">How You'll Use This:</h4>
                    <p className="text-sm text-gray-600">
                      While {childName} is using the learning activities, you can enter this password 
                      to access parent controls, view progress reports, and adjust settings.
                    </p>
                  </div>
                </div>
              </div>

              <Button 
                type="submit"
                disabled={!isFormValid || setupPasswordMutation.isPending}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                data-testid="button-setup-password"
              >
                {setupPasswordMutation.isPending ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Setting up secure access...
                  </>
                ) : (
                  <>
                    Complete Setup & Start Learning
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}