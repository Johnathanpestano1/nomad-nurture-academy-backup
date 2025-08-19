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
import { 
  Calendar,
  MapPin,
  Users,
  Settings,
  Plane
} from "lucide-react";

export default function Home() {
  const { user, isLoading } = useAuth();
  const [activeView, setActiveView] = useState<'parent' | 'child'>('parent');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-coral"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header activeView={activeView} onViewChange={setActiveView} />

      {/* Welcome Section */}
      <section className="py-8 bg-gradient-to-br from-coral to-pink-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <h1 className="font-nunito font-bold text-3xl lg:text-4xl mb-2" data-testid="text-welcome">
                Welcome back, {user?.firstName || 'Explorer'}! 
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
          <section className="py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <QuickStats />
            </div>
          </section>

          {/* Main Dashboard */}
          <section className="pb-16">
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
                          className="w-full bg-coral hover:bg-red-600 text-white"
                          data-testid="button-customize-curriculum"
                        >
                          <Settings className="mr-2 w-4 h-4" />
                          Customize Curriculum
                        </Button>
                        <Button 
                          className="w-full bg-sky hover:bg-blue-600 text-white"
                          data-testid="button-plan-destination"
                        >
                          <Plane className="mr-2 w-4 h-4" />
                          Plan Next Destination
                        </Button>
                        <Button 
                          className="w-full bg-turquoise hover:bg-teal-600 text-white"
                          data-testid="button-find-families"
                        >
                          <Users className="mr-2 w-4 h-4" />
                          Find Local Families
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Travel Planning Widget */}
                  <Card className="bg-gradient-to-r from-sky to-blue-500 text-white">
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
                        className="bg-white text-sky hover:bg-gray-100"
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
                          <div className="w-8 h-8 bg-coral rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-bold">M</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium" data-testid="text-highlight-activity">Maya shared a cultural activity</p>
                            <p className="text-xs text-gray-500" data-testid="text-highlight-detail">"Thai cooking class for kids!"</p>
                          </div>
                        </div>
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 bg-turquoise rounded-full flex items-center justify-center">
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
          <section className="py-8 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <AchievementPassport />
            </div>
          </section>
        </div>
      )}

      <Footer />
    </div>
  );
}
