import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { 
  ArrowLeft, ArrowRight, Mail, Sparkles, CheckCircle, 
  Shield, Zap, Globe, Users
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function OnboardingEmailCapture() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const sessionId = localStorage.getItem("onboarding_session");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes("@")) {
      toast({
        title: "Please enter a valid email",
        description: "We need your email to save your progress",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      const ageBand = localStorage.getItem("selectedAgeBand") || undefined;
      const utmParams = {
        utm_source: new URLSearchParams(window.location.search).get('utm_source'),
        utm_medium: new URLSearchParams(window.location.search).get('utm_medium'),
        utm_campaign: new URLSearchParams(window.location.search).get('utm_campaign'),
      };

      // Save email to waitlist table immediately
      await fetch("/api/email-capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source: "onboarding",
          ageBand,
          sessionId,
          utmParams
        })
      });

      // Track email capture event (for analytics)
      await fetch("/api/onboarding/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          event: "email_captured",
          data: {
            step: "email_capture",
            email: email,
            ageBand
          }
        })
      });

      // Save to localStorage for frontend state
      localStorage.setItem("onboarding_email", email);
      
      toast({
        title: "Welcome aboard! 🎉",
        description: "Your progress has been saved. Let's check out our plans!"
      });

      // Navigate to pricing page after successful onboarding
      setTimeout(() => {
        setLocation("/pricing");
      }, 1500);
    } catch (error) {
      console.error("Error capturing email:", error);
      toast({
        title: "Something went wrong",
        description: "Please try again",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const benefits = [
    {
      icon: <Zap className="w-5 h-5" />,
      title: "Personalized Learning",
      description: "AI-powered curriculum adapted to your child"
    },
    {
      icon: <Globe className="w-5 h-5" />,
      title: "World Education",
      description: "Learn from cultures around the globe"
    },
    {
      icon: <Shield className="w-5 h-5" />,
      title: "Safe & Secure",
      description: "COPPA compliant, parent-controlled"
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: "Community",
      description: "Connect with worldschooling families"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => setLocation("/onboarding/sample-activities/toddler_2_4")}
          className="mb-4"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Progress indicator */}
            <div className="flex items-center justify-center mb-8">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <div className="w-20 h-1 bg-green-500"></div>
                <CheckCircle className="w-6 h-6 text-green-500" />
                <div className="w-20 h-1 bg-green-500"></div>
                <CheckCircle className="w-6 h-6 text-green-500" />
                <div className="w-20 h-1 bg-gray-300"></div>
                <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center">
                  <Mail className="w-4 h-4 text-white" />
                </div>
              </div>
            </div>

            {/* Main card */}
            <Card className="shadow-2xl">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-3xl mb-2">
                  Your child loved the activities! 🌟
                </CardTitle>
                <CardDescription className="text-lg">
                  Create your free account to save their progress and unlock the full experience
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Benefits grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {benefits.map((benefit, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50"
                    >
                      <div className="text-purple-600 mt-1">{benefit.icon}</div>
                      <div>
                        <p className="font-semibold text-sm">{benefit.title}</p>
                        <p className="text-xs text-gray-600">{benefit.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Email form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-base">
                      Your email address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="parent@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="text-lg h-12"
                      disabled={isLoading}
                      required
                      data-testid="input-email"
                    />
                    <p className="text-xs text-gray-500">
                      We'll send you login details and learning updates
                    </p>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 text-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                    disabled={isLoading}
                    data-testid="button-continue"
                  >
                    {isLoading ? (
                      "Creating account..."
                    ) : (
                      <>
                        Continue to Sign Up
                        <ArrowRight className="ml-2 w-5 h-5" />
                      </>
                    )}
                  </Button>
                </form>

                {/* Trust badges */}
                <div className="flex items-center justify-center space-x-6 pt-4 border-t">
                  <Badge variant="secondary" className="text-xs">
                    <Shield className="w-3 h-3 mr-1" />
                    COPPA Compliant
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    No Credit Card Required
                  </Badge>
                </div>

                {/* Skip option */}
                <div className="text-center">
                  <Button
                    variant="link"
                    onClick={() => setLocation("/api/auth/demo-login")}
                    className="text-gray-500 text-sm"
                    data-testid="button-skip"
                  >
                    Already have an account? Sign in
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Testimonial */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 text-center"
            >
              <p className="text-gray-600 italic">
                "My kids love the activities! It's perfect for our travel lifestyle."
              </p>
              <p className="text-sm text-gray-500 mt-2">- Sarah, mom of 2</p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}