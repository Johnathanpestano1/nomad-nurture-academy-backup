import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import QuickStats from "@/components/parent/quick-stats";
import ProgressOverview from "@/components/parent/progress-overview";
import RecentActivities from "@/components/parent/recent-activities";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Settings,
  Plane,
  Users,
  MapPin,
  Calendar,
  Download,
  BarChart3
} from "lucide-react";

export default function ParentDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const [activeView, setActiveView] = useState<'parent' | 'child'>('parent');

  const { data: childProfiles, isLoading: profilesLoading } = useQuery({
    queryKey: ["/api/child-profiles"],
    enabled: !!user,
  });

  const { data: userLocation } = useQuery({
    queryKey: ["/api/user-location"],
    enabled: !!user,
  });

  if (authLoading || profilesLoading) {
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
              <h1 className="font-nunito font-bold text-3xl lg:text-4xl mb-2" data-testid="text-dashboard-welcome">
                Parent Dashboard
              </h1>
              <p className="text-xl opacity-90" data-testid="text-dashboard-subtitle">
                Track progress, customize learning, and connect with other families
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <Badge className="bg-white/20 text-white hover:bg-white/30" data-testid="badge-current-location">
                <MapPin className="w-4 h-4 mr-2" />
                {userLocation?.city || 'Bangkok'}, {userLocation?.country || 'Thailand'}
              </Badge>
            </div>
          </div>
        </div>
      </section>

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
              
              {/* Analytics Summary */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-nunito font-bold text-xl" data-testid="text-analytics-title">
                      Analytics Summary
                    </h3>
                    <Button 
                      variant="outline" 
                      size="sm"
                      data-testid="button-view-detailed-analytics"
                    >
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Detailed Analytics
                    </Button>
                  </div>
                  
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="text-center p-4 bg-blue-50 rounded-xl">
                      <div className="text-2xl font-bold text-blue-600" data-testid="text-weekly-hours">
                        12.5h
                      </div>
                      <div className="text-sm text-blue-700" data-testid="text-weekly-hours-label">
                        This Week
                      </div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-xl">
                      <div className="text-2xl font-bold text-green-600" data-testid="text-completion-rate">
                        94%
                      </div>
                      <div className="text-sm text-green-700" data-testid="text-completion-rate-label">
                        Completion Rate
                      </div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-xl">
                      <div className="text-2xl font-bold text-purple-600" data-testid="text-avg-score">
                        87
                      </div>
                      <div className="text-sm text-purple-700" data-testid="text-avg-score-label">
                        Average Score
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Sidebar */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-nunito font-bold text-lg mb-4" data-testid="text-quick-actions">
                    Quick Actions
                  </h3>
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
                    <Button 
                      className="w-full bg-mint hover:bg-green-600 text-white"
                      data-testid="button-export-reports"
                    >
                      <Download className="mr-2 w-4 h-4" />
                      Export Reports
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Current Location */}
              <Card className="bg-gradient-to-r from-sky to-blue-500 text-white">
                <CardContent className="p-6">
                  <h3 className="font-nunito font-bold text-lg mb-4" data-testid="text-current-location">
                    Current Location
                  </h3>
                  <div className="flex items-center space-x-3 mb-4">
                    <MapPin className="w-5 h-5" />
                    <div>
                      <p className="font-medium" data-testid="text-location-name">
                        {userLocation?.city || 'Bangkok'}, {userLocation?.country || 'Thailand'}
                      </p>
                      <p className="text-sm opacity-75" data-testid="text-location-duration">
                        Since March 15, 2024
                      </p>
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
                  <h3 className="font-nunito font-bold text-lg mb-4" data-testid="text-community-highlights">
                    Community Highlights
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-coral rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-bold">M</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium" data-testid="text-highlight-activity">
                          Maya shared a cultural activity
                        </p>
                        <p className="text-xs text-gray-500" data-testid="text-highlight-detail">
                          "Thai cooking class for kids!"
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-turquoise rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-bold">J</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium" data-testid="text-highlight-forum">
                          Jake posted in Bangkok families
                        </p>
                        <p className="text-xs text-gray-500" data-testid="text-highlight-forum-detail">
                          "Looking for study buddies"
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Upcoming Events */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-nunito font-bold text-lg mb-4" data-testid="text-upcoming-events">
                    Upcoming Events
                  </h3>
                  <div className="space-y-4">
                    <div className="border-l-4 border-coral pl-4">
                      <h4 className="font-medium" data-testid="text-event-meetup">Bangkok Worldschooler Meetup</h4>
                      <p className="text-sm text-gray-600" data-testid="text-event-meetup-time">Tomorrow, 10:00 AM</p>
                      <p className="text-sm text-gray-500" data-testid="text-event-meetup-location">Lumpini Park</p>
                    </div>
                    <div className="border-l-4 border-turquoise pl-4">
                      <h4 className="font-medium" data-testid="text-event-workshop">Thai Culture Workshop</h4>
                      <p className="text-sm text-gray-600" data-testid="text-event-workshop-time">Friday, 2:00 PM</p>
                      <p className="text-sm text-gray-500" data-testid="text-event-workshop-location">Jim Thompson House</p>
                    </div>
                    <div className="border-l-4 border-sky pl-4">
                      <h4 className="font-medium" data-testid="text-event-museum">Science Museum Visit</h4>
                      <p className="text-sm text-gray-600" data-testid="text-event-museum-time">Saturday, 9:00 AM</p>
                      <p className="text-sm text-gray-500" data-testid="text-event-museum-location">National Science Museum</p>
                    </div>
                  </div>
                  <Button 
                    className="w-full mt-4 bg-gray-100 text-gray-700 hover:bg-gray-200"
                    data-testid="button-view-all-events"
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    View All Events
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
