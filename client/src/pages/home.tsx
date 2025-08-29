import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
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
  Plane,
  UserPlus,
  BarChart3,
  MessageSquare
} from "lucide-react";

export default function Home() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [location, setLocation] = useLocation();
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

  const handleAIChat = () => {
    setLocation('/ai-chat');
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
      <div>
        <Header activeView={activeView} onViewChange={setActiveView} />

        {/* Welcome Section */}
        <section className="py-8 bg-gradient-to-r from-purple-600 to-purple-700 text-white relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
              <div>
                <h1 className="font-bold text-3xl lg:text-4xl mb-2" data-testid="text-welcome">
                  Welcome back, {activeView === 'child' ? 'Lyla' : 'Demo'}! 
                </h1>
                <p className="text-lg opacity-90" data-testid="text-welcome-subtitle">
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
                          onClick={() => setLocation('/comprehensive-analytics')}
                          className="w-full bg-violet-600 hover:bg-violet-700 text-white"
                          data-testid="button-comprehensive-analytics"
                        >
                          <BarChart3 className="mr-2 w-4 h-4" />
                          Comprehensive Analytics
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

                  {/* AI Learning Assistant */}
                  <Card className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
                    <CardContent className="p-6">
                      <h3 className="font-bold text-lg mb-4 flex items-center">
                        <MessageSquare className="w-5 h-5 mr-2" />
                        AI Learning Chat
                      </h3>
                      <p className="text-sm mb-4 opacity-90">
                        Get instant help with lessons, practice conversations, or explore new topics with our AI tutor.
                      </p>
                      <Button
                        onClick={handleAIChat}
                        className="bg-white text-purple-600 hover:bg-gray-100 w-full"
                        data-testid="button-ai-chat"
                      >
                        Start AI Chat Session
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
