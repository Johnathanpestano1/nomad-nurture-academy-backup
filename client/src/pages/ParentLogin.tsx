import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Shield, Eye, EyeOff } from "lucide-react";

export default function ParentLogin() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Demo password validation - in real app this would be a secure API call
    if (password === "parent123" || password === "demo") {
      toast({
        title: "Login Successful",
        description: "Welcome to the parent dashboard!",
      });
      setLocation("/parent-dashboard");
    } else {
      toast({
        title: "Invalid Password",
        description: "Please check your parent/guardian password and try again.",
        variant: "destructive",
      });
    }
    
    setIsLoading(false);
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
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="password">Parent Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your parent password"
                  className="pr-10"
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

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isLoading || !password.trim()}
              data-testid="parent-login-submit"
            >
              {isLoading ? "Signing in..." : "Access Parent Dashboard"}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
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