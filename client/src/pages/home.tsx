import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import QuickStats from "@/components/parent/quick-stats";
import ProgressOverview from "@/components/parent/progress-overview";
import RecentActivities from "@/components/parent/recent-activities";
import LearningActivities from "@/components/child/learning-activities";
import AchievementPassport from "@/components/child/achievement-passport";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SEOMeta, createSoftwareApplicationSchema, createOrganizationSchema } from "@/components/SEOMeta";
import { useToast } from "@/hooks/use-toast";
import { 
  Calendar,
  MapPin,
  Users,
  Settings,
  Plane,
  UserPlus,
  Globe,
  Brain
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [location, setLocation] = useLocation();
  const [activeView, setActiveView] = useState<'parent' | 'child'>('parent');

  // Check for child profiles
  const { data: childProfiles, isLoading: profilesLoading } = useQuery({
    queryKey: ["/api/child-profiles"],
    enabled: !!user && !isLoading,
  });

  // Check for pending subscription after login
  useEffect(() => {
    if (user && !isLoading) {
      const pendingSubscription = sessionStorage.getItem('pendingSubscription');
      const selectedPlan = sessionStorage.getItem('selectedPlan');
      const skipActivityOnboarding = sessionStorage.getItem('skipActivityOnboarding');
      
      // Check for activity-based onboarding context
      const onboardingEmail = localStorage.getItem('onboarding_email');
      const childName = localStorage.getItem('child_name');
      const isActivityBasedOnboarding = onboardingEmail && childName;
      
      if (pendingSubscription) {
        // User came from pricing page to subscribe
        const subscription = JSON.parse(pendingSubscription);
        sessionStorage.removeItem('pendingSubscription');
        sessionStorage.removeItem('selectedPlan');
        sessionStorage.removeItem('skipActivityOnboarding');
        
        if (subscription.plan === 'explorer') {
          // Handle Explorer (free) plan
          apiRequest('POST', '/api/stripe/create-free-subscription', {
            billingCycle: 'monthly',
            childrenCount: subscription.children || 1,
            plan: 'explorer'
          }).then(() => {
            if (isActivityBasedOnboarding) {
              // Activity-based users go to child profile creation
              toast({
                title: "Amazing work! 🎉",
                description: `Welcome ${childName}! Let's complete your learning profile.`,
              });
              setTimeout(() => {
                setLocation('/child-profile-management?first=true&activity=true');
              }, 1500);
            } else {
              // Direct signups go to subscription onboarding
              toast({
                title: "Welcome to Explorer Plan! 🎉",
                description: "Your free account is active. Let's set up your profile!",
              });
              setTimeout(() => {
                setLocation('/onboarding/subscription');
              }, 1500);
            }
          }).catch((error) => {
            console.error('Error creating Explorer subscription:', error);
            if (isActivityBasedOnboarding) {
              toast({
                title: "Welcome!",
                description: "Let's complete your child's profile setup.",
              });
              setLocation('/child-profile-management?first=true&activity=true');
            } else {
              toast({
                title: "Welcome to Explorer Plan!",
                description: "Please complete your profile setup.",
              });
              setLocation('/onboarding/subscription');
            }
          });
        } else {
          // Redirect back to subscribe page for paid plans
          const childrenCount = subscription.children || 1;
          setLocation(`/subscribe?plan=${subscription.plan}&billing=${subscription.billing}&children=${childrenCount}`);
        }
      } else if (selectedPlan === 'explorer' && skipActivityOnboarding === 'true') {
        // Handle legacy free plan selection
        sessionStorage.removeItem('selectedPlan');
        sessionStorage.removeItem('skipActivityOnboarding');
        
        // Create free subscription and redirect appropriately
        apiRequest('POST', '/api/stripe/create-free-subscription', {
          billingCycle: 'monthly',
          childrenCount: 1,
          plan: 'explorer'
        }).then(() => {
          if (isActivityBasedOnboarding) {
            // Activity-based users go to child profile creation
            toast({
              title: "Fantastic! 🎉",
              description: `Great job ${childName}! Let's set up your learning journey.`,
            });
            setTimeout(() => {
              setLocation('/child-profile-management?first=true&activity=true');
            }, 1500);
          } else {
            // Direct signups go to subscription onboarding
            toast({
              title: "Welcome to Explorer Plan! 🎉",
              description: "Your free account is active. Let's set up your profile!",
            });
            setTimeout(() => {
              setLocation('/onboarding/subscription');
            }, 1500);
          }
        }).catch((error) => {
          console.error('Error creating Explorer subscription:', error);
          if (isActivityBasedOnboarding) {
            toast({
              title: "Welcome!",
              description: "Let's complete your child's profile setup.",
            });
            setLocation('/child-profile-management?first=true&activity=true');
          } else {
            toast({
              title: "Welcome to Explorer Plan!",
              description: "Please complete your profile setup.",
            });
            setLocation('/onboarding/subscription');
          }
        });
      } else {
        // For new users check if they have child profiles
        // Only check after any subscription logic is complete
        setTimeout(() => {
          if (!profilesLoading && childProfiles && Array.isArray(childProfiles) && childProfiles.length === 0) {
            if (isActivityBasedOnboarding) {
              // Activity-based users who somehow didn't go through subscription flow
              toast({
                title: `Welcome ${childName}! 🌟`,
                description: "Let's complete your learning profile setup!",
              });
              setLocation('/child-profile-management?first=true&activity=true');
            } else {
              // Regular new users
              toast({
                title: "Welcome! Let's get started 👋",
                description: "First, let's create your child's learning profile!",
              });
              setLocation('/child-profile-management?first=true');
            }
          }
        }, 500);
      }
    }
  }, [user, isLoading, setLocation, toast, childProfiles, profilesLoading]);

  const handleCustomizeCurriculum = () => {
    toast({
      title: "Curriculum Customization 🎯",
      description: "Opening curriculum settings to personalize Lyla's learning path...",
    });
    // TODO: Navigate to curriculum customization page
    // setLocation('/curriculum/customize');
  };

  const handlePlanDestination = () => {
    toast({
      title: "Travel Planning ✈️",
      description: "Let's explore educational opportunities in your next destination!",
    });
    // TODO: Navigate to destination planning page
    // setLocation('/travel/plan');
  };

  const handleFindFamilies = () => {
    toast({
      title: "Community Connect 👨‍👩‍👧‍👦",
      description: "Connecting you with worldschooling families in Bangkok, Thailand...",
    });
    // TODO: Navigate to community/families page
    // setLocation('/community/families');
  };

  const handleLocalOpportunities = () => {
    toast({
      title: "Local Learning 🌏",
      description: "Discovering amazing educational experiences in Bangkok!",
    });
    // TODO: Navigate to local opportunities page
    // setLocation('/travel/local-opportunities');
  };

  const structuredData = {
    ...createSoftwareApplicationSchema("Dashboard"),
    ...createOrganizationSchema()
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-purple"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SEOMeta
        title="Worldschooling Dashboard | Track Your Family's Learning Journey | Nomad Nurture Academy"
        description="Access your personalized worldschooling dashboard. Track progress, manage activities, and connect with traveling families. AI-powered nomad education at your fingertips."
        keywords="worldschooling dashboard, nomad education tracking, travel learning progress, worldschooling app, AI tutoring, family learning management"
        ogTitle="Your Worldschooling Learning Dashboard - Nomad Nurture Academy"
        ogDescription="Manage your family's worldschooling journey with AI-powered learning tracking, progress reports, and global community connections."
        structuredData={structuredData}
      />
      <div>
        <Header activeView={activeView} onViewChange={setActiveView} />

        {/* Welcome Section - Worldschooling Dashboard */}
        <section className="py-8 bg-gradient-to-r from-primary-purple to-primary-blue text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
              <div>
                <h1 className="font-nunito font-bold text-3xl lg:text-4xl mb-2" data-testid="text-welcome">
                  Welcome back to your worldschooling journey, {activeView === 'child' ? 'Lyla' : 'Demo'}! 
                </h1>
                <p className="text-lg lg:text-xl opacity-95 mb-2" data-testid="text-welcome-subtitle">
                  {activeView === 'parent' 
                    ? "Track your family's AI-powered nomad education progress and connect with traveling families worldwide"
                    : "Ready for another culturally-immersive learning adventure with your AI tutor?"
                  }
                </p>
                <div className="flex items-center space-x-4 text-sm opacity-90">
                  <div className="flex items-center space-x-1">
                    <Brain className="w-4 h-4" />
                    <span>AI-Powered Learning</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Globe className="w-4 h-4" />
                    <span>Cultural Immersion</span>
                  </div>
                  <div className="hidden sm:flex items-center space-x-1">
                    <Users className="w-4 h-4" />
                    <span>Global Community</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 md:mt-0 flex flex-col items-end space-y-2">
                <Badge className="bg-white/20 text-white hover:bg-white/30 text-sm px-3 py-1" data-testid="badge-current-location">
                  <MapPin className="w-4 h-4 mr-2" />
                  Bangkok, Thailand
                </Badge>
                <Badge className="bg-sunshine-yellow/20 text-sunshine-yellow border border-sunshine-yellow/30 text-xs px-2 py-1" data-testid="badge-worldschooling-status">
                  <Globe className="w-3 h-3 mr-1" />
                  Active Worldschooler
                </Badge>
              </div>
            </div>
          </div>
        </section>

        {/* Parent View */}
      {activeView === 'parent' && (
        <div>
          {/* Quick Stats */}
          <section className="py-8 relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <QuickStats />
            </div>
          </section>

          {/* Main Dashboard */}
          <section className="pb-16 relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Column - Progress and Activities */}
                <div className="lg:col-span-2 space-y-8">
                  <ProgressOverview />
                  <RecentActivities />
                </div>

                {/* Right Column - Sidebar */}
                <div className="space-y-6">
                  {/* Quick Actions */}
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="font-bold text-lg mb-4" data-testid="text-quick-actions">Quick Actions</h3>
                      <div className="space-y-3">
                        <Button 
                          onClick={() => setLocation('/child-profiles')}
                          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                          data-testid="button-manage-children"
                        >
                          <UserPlus className="mr-2 w-4 h-4" />
                          Manage Child Profiles
                        </Button>
                        <Button 
                          onClick={handleCustomizeCurriculum}
                          className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                          data-testid="button-customize-curriculum"
                        >
                          <Settings className="mr-2 w-4 h-4" />
                          Customize Curriculum
                        </Button>
                        <Button 
                          onClick={handlePlanDestination}
                          className="w-full bg-cyan-500 hover:bg-cyan-600 text-white"
                          data-testid="button-plan-destination"
                        >
                          <Plane className="mr-2 w-4 h-4" />
                          Plan Next Destination
                        </Button>
                        <Button 
                          onClick={handleFindFamilies}
                          className="w-full bg-green-500 hover:bg-green-600 text-white"
                          data-testid="button-find-families"
                        >
                          <Users className="mr-2 w-4 h-4" />
                          Find Local Families
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Current Location */}
                  <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
                    <CardContent className="p-6">
                      <h3 className="font-bold text-lg mb-4" data-testid="text-current-location">Current Location</h3>
                      <div className="flex items-center space-x-3 mb-4">
                        <MapPin className="w-5 h-5" />
                        <div>
                          <p className="font-medium" data-testid="text-location-name">Bangkok, Thailand</p>
                          <p className="text-sm opacity-75" data-testid="text-location-duration">Since March 15, 2024</p>
                        </div>
                      </div>
                      <Button 
                        onClick={handleLocalOpportunities}
                        className="bg-white text-blue-600 hover:bg-gray-100"
                        data-testid="button-local-opportunities"
                      >
                        View Local Learning Opportunities
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Community Highlights */}
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="font-bold text-lg mb-4" data-testid="text-community-highlights">Community Highlights</h3>
                      <div className="space-y-3">
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 bg-red-400 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-bold">M</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium" data-testid="text-highlight-activity">Maya shared a cultural activity</p>
                            <p className="text-xs text-gray-500" data-testid="text-highlight-detail">"Thai cooking class for kids!"</p>
                          </div>
                        </div>
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-bold">J</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium" data-testid="text-highlight-forum">Jake posted in Bangkok families</p>
                            <p className="text-xs text-gray-500" data-testid="text-highlight-forum-detail">"Looking for study buddies"</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </section>
        </div>
        )}

        {/* Child View */}
      {activeView === 'child' && (
        <div>
          {/* Learning Activities */}
          <section className="py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <LearningActivities child={{ age: 6, name: "Explorer" }} />
            </div>
          </section>

          {/* Achievement Passport */}
          <section className="py-8 bg-gradient-to-br from-mint-fresh/30 to-lavender/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <AchievementPassport />
            </div>
          </section>
        </div>
        )}

        <Footer />
      </div>
    </div>
  );
}
