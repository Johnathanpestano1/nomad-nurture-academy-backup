import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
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
import { useToast } from "@/hooks/use-toast";
import { 
  Calendar,
  MapPin,
  Users,
  Settings,
  Plane
} from "lucide-react";

export default function Home() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [activeView, setActiveView] = useState<'parent' | 'child'>('parent');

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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-purple"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender/20 via-mint-fresh/30 to-sky-blue/20 relative overflow-hidden">
      {/* Playful Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Floating geometric shapes */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-primary-purple/10 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-coral-pink/15 rounded-lg rotate-45 blur-lg animate-bounce delay-100"></div>
        <div className="absolute bottom-32 left-1/4 w-40 h-40 bg-ocean-teal/10 rounded-full blur-2xl animate-pulse delay-500"></div>
        <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-sunshine-yellow/15 rounded-xl rotate-12 blur-lg animate-bounce delay-700"></div>
        <div className="absolute top-1/3 left-1/2 w-20 h-20 bg-forest-green/12 rounded-full blur-lg animate-pulse delay-300"></div>
        
        {/* Subtle pattern overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse"></div>
      </div>
      <div className="relative z-10">
        <Header activeView={activeView} onViewChange={setActiveView} />

        {/* Welcome Section */}
        <section className="py-8 bg-gradient-to-br from-primary-purple to-primary-blue text-white relative">
          {/* Additional creative elements for welcome section */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <h1 className="font-nunito font-bold text-3xl lg:text-4xl mb-2" data-testid="text-welcome">
                Welcome back, {activeView === 'child' ? 'Lyla' : ((user as any)?.firstName || 'Explorer')}! 
              </h1>
              <p className="text-xl opacity-90" data-testid="text-welcome-subtitle">
                {activeView === 'parent' 
                  ? "Track your family's learning journey and connect with other worldschoolers"
                  : "Ready for another amazing learning adventure?"
                }
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <Badge className="bg-white/20 text-white hover:bg-white/30" data-testid="badge-current-location">
                <MapPin className="w-4 h-4 mr-2" />
                Bangkok, Thailand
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
                      <h3 className="font-nunito font-bold text-lg mb-4" data-testid="text-quick-actions">Quick Actions</h3>
                      <div className="space-y-3">
                        <Button 
                          onClick={handleCustomizeCurriculum}
                          className="w-full bg-primary-purple hover:bg-primary-blue text-white"
                          data-testid="button-customize-curriculum"
                        >
                          <Settings className="mr-2 w-4 h-4" />
                          Customize Curriculum
                        </Button>
                        <Button 
                          onClick={handlePlanDestination}
                          className="w-full bg-ocean-teal hover:bg-primary-blue text-white"
                          data-testid="button-plan-destination"
                        >
                          <Plane className="mr-2 w-4 h-4" />
                          Plan Next Destination
                        </Button>
                        <Button 
                          onClick={handleFindFamilies}
                          className="w-full bg-forest-green hover:bg-ocean-teal text-white"
                          data-testid="button-find-families"
                        >
                          <Users className="mr-2 w-4 h-4" />
                          Find Local Families
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Travel Planning Widget */}
                  <Card className="bg-gradient-to-r from-ocean-teal to-primary-blue text-white">
                    <CardContent className="p-6">
                      <h3 className="font-nunito font-bold text-lg mb-4" data-testid="text-current-location">Current Location</h3>
                      <div className="flex items-center space-x-3 mb-4">
                        <MapPin className="w-5 h-5" />
                        <div>
                          <p className="font-medium" data-testid="text-location-name">Bangkok, Thailand</p>
                          <p className="text-sm opacity-75" data-testid="text-location-duration">Since March 15, 2024</p>
                        </div>
                      </div>
                      <Button 
                        onClick={handleLocalOpportunities}
                        className="bg-white text-ocean-teal hover:bg-gray-100"
                        data-testid="button-local-opportunities"
                      >
                        View Local Learning Opportunities
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Community Highlights */}
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="font-nunito font-bold text-lg mb-4" data-testid="text-community-highlights">Community Highlights</h3>
                      <div className="space-y-3">
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 bg-coral-pink rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-bold">M</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium" data-testid="text-highlight-activity">Maya shared a cultural activity</p>
                            <p className="text-xs text-gray-500" data-testid="text-highlight-detail">"Thai cooking class for kids!"</p>
                          </div>
                        </div>
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 bg-ocean-teal rounded-full flex items-center justify-center">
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
              <LearningActivities />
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
