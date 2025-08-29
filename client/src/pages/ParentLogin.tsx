import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Shield, Eye, EyeOff, Mail } from "lucide-react";

export default function ParentLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // For now, keep demo functionality for testing while implementing real auth
      if (password === "demo") {
        toast({
          title: "Login Successful",
          description: "Welcome to the parent dashboard!",
        });
        setLocation("/parent-dashboard");
        return;
      }

      // Real authentication for created accounts
      const response = await fetch("/api/auth/parent-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      if (response.ok) {
        toast({
          title: "Login Successful",
          description: "Welcome to the parent dashboard!",
        });
        setLocation("/parent-dashboard");
      } else {
        const errorData = await response.json();
        toast({
          title: "Login Failed",
          description: errorData.message || "Invalid email or password",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Login Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        title: "Email Required",
        description: "Please enter your email address",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      if (response.ok) {
        toast({
          title: "Password Reset Sent",
          description: "If this email exists, you'll receive a password reset link",
        });
        setShowForgotPassword(false);
      } else {
        const errorData = await response.json();
        toast({
          title: "Error",
          description: errorData.message || "Failed to send reset email",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToStudent = () => {
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-between mb-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={handleBackToStudent}
              data-testid="back-to-student"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="flex-1" />
          </div>
          
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-purple-600" />
          </div>
          
          <CardTitle className="text-2xl font-bold">Parent/Guardian Login</CardTitle>
          <p className="text-gray-600 mt-2">
            Enter your password to access account management, analytics, and settings.
          </p>
        </CardHeader>

        <CardContent>
          {showForgotPassword ? (
            <form onSubmit={handleForgotPassword} className="space-y-6">
              <div className="text-center mb-4">
                <h3 className="text-lg font-semibold">Reset Your Password</h3>
                <p className="text-gray-600 text-sm">
                  Enter your email address and we'll send you a password reset link
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="reset-email">Email Address</Label>
                <Input
                  id="reset-email"
                  type="email"
                  placeholder="your-email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12"
                  disabled={isLoading}
                  required
                  data-testid="input-reset-email"
                />
              </div>

              <div className="space-y-3">
                <Button
                  type="submit"
                  className="w-full h-12 bg-purple-600 hover:bg-purple-700"
                  disabled={isLoading}
                  data-testid="button-send-reset"
                >
                  {isLoading ? "Sending..." : "Send Reset Link"}
                </Button>
                
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => setShowForgotPassword(false)}
                  data-testid="button-back-to-login"
                >
                  Back to Login
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your-email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12"
                  disabled={isLoading}
                  data-testid="input-email"
                />
                <p className="text-xs text-gray-500">
                  Enter the email you used to create your account
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Parent Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your parent password"
                    className="h-12 pr-10"
                    required
                    data-testid="parent-password-input"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full w-10"
                    onClick={() => setShowPassword(!showPassword)}
                    data-testid="toggle-password-visibility"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                
                {/* Demo credentials hint */}
                <div className="bg-blue-50 p-3 rounded-lg mt-3">
                  <p className="text-sm text-blue-700">
                    <strong>Demo Access:</strong> Use password "demo" to try the parent dashboard
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Button 
                  type="submit" 
                  className="w-full h-12 bg-purple-600 hover:bg-purple-700" 
                  disabled={isLoading || !password.trim()}
                  data-testid="parent-login-submit"
                >
                  {isLoading ? "Signing in..." : "Access Parent Dashboard"}
                </Button>
                
                <Button
                  type="button"
                  variant="link"
                  className="w-full text-sm text-purple-600"
                  onClick={() => setShowForgotPassword(true)}
                  data-testid="button-forgot-password"
                >
                  Forgot your password?
                </Button>
              </div>
            </form>
          )}

          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-2">🚀 Demo Access</h4>
            <p className="text-sm text-blue-700 mb-2">
              For demo purposes, use any email and password <strong>"demo"</strong> or <strong>"parent123"</strong>
            </p>
          </div>

          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">As a Parent/Guardian, you can:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• View detailed learning analytics</li>
              <li>• Manage child profiles and settings</li>
              <li>• Control subscription and billing</li>
              <li>• Customize curriculum and learning paths</li>
              <li>• Monitor screen time and usage</li>
            </ul>
          </div>

          <div className="mt-4 text-center">
            <Button 
              variant="link" 
              onClick={handleBackToStudent}
              className="text-sm text-gray-500"
              data-testid="back-to-learning"
            >
              Back to Learning Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}