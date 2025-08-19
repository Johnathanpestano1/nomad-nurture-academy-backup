import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import ForumCategories from "@/components/community/forum-categories";
import LocalEvents from "@/components/community/local-events";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Users, 
  MapPin, 
  Search,
  Plus,
  Globe,
  MessageCircle,
  Calendar
} from "lucide-react";

export default function Community() {
  const { user, isLoading: authLoading } = useAuth();
  const [activeView, setActiveView] = useState<'parent' | 'child'>('parent');
  const [activeTab, setActiveTab] = useState<'forums' | 'events' | 'families'>('forums');

  const { data: userLocation } = useQuery({
    queryKey: ["/api/user-location"],
    enabled: !!user,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-coral"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header activeView={activeView} onViewChange={setActiveView} />

      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-turquoise to-teal-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                <Users className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="font-nunito font-bold text-3xl lg:text-5xl mb-4" data-testid="text-community-title">
              Connect with Families
            </h1>
            <p className="text-xl opacity-90 mb-8" data-testid="text-community-subtitle">
              Join our global community of worldschooling families
            </p>
            
            {/* Community Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold mb-2" data-testid="text-stat-families">2,500+</div>
                <div className="text-sm opacity-75" data-testid="text-stat-families-label">Active Families</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-2" data-testid="text-stat-countries">45</div>
                <div className="text-sm opacity-75" data-testid="text-stat-countries-label">Countries</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-2" data-testid="text-stat-events">150+</div>
                <div className="text-sm opacity-75" data-testid="text-stat-events-label">Monthly Events</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tab Navigation */}
      <section className="py-8 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
            <div className="flex space-x-1 mb-4 md:mb-0">
              <Button
                variant={activeTab === 'forums' ? 'default' : 'ghost'}
                className={activeTab === 'forums' ? 'bg-coral hover:bg-red-600 text-white' : ''}
                onClick={() => setActiveTab('forums')}
                data-testid="tab-forums"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Forums
              </Button>
              <Button
                variant={activeTab === 'events' ? 'default' : 'ghost'}
                className={activeTab === 'events' ? 'bg-coral hover:bg-red-600 text-white' : ''}
                onClick={() => setActiveTab('events')}
                data-testid="tab-events"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Local Events
              </Button>
              <Button
                variant={activeTab === 'families' ? 'default' : 'ghost'}
                className={activeTab === 'families' ? 'bg-coral hover:bg-red-600 text-white' : ''}
                onClick={() => setActiveTab('families')}
                data-testid="tab-families"
              >
                <Globe className="w-4 h-4 mr-2" />
                Nearby Families
              </Button>
            </div>
            
            <div className="flex space-x-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input 
                  placeholder="Search community..." 
                  className="pl-10 w-64"
                  data-testid="input-community-search"
                />
              </div>
              <Button className="bg-coral hover:bg-red-600 text-white" data-testid="button-create-post">
                <Plus className="w-4 h-4 mr-2" />
                Create Post
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Current Location Banner */}
      {userLocation && (
        <section className="py-4 bg-sky/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center space-x-3 text-sky">
              <MapPin className="w-5 h-5" />
              <span className="font-medium" data-testid="text-location-banner">
                Currently in {userLocation.city}, {userLocation.country}
              </span>
              <Badge variant="secondary" data-testid="badge-local-families">
                8 families nearby
              </Badge>
            </div>
          </div>
        </section>
      )}

      {/* Tab Content */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeTab === 'forums' && <ForumCategories />}
          {activeTab === 'events' && <LocalEvents />}
          {activeTab === 'families' && (
            <div className="text-center">
              <Card className="max-w-2xl mx-auto">
                <CardContent className="p-8">
                  <Globe className="w-16 h-16 text-sky mx-auto mb-6" />
                  <h3 className="font-nunito font-bold text-2xl mb-4" data-testid="text-families-title">
                    Nearby Families
                  </h3>
                  <p className="text-gray-600 mb-6" data-testid="text-families-description">
                    Connect with worldschooling families in your current location
                  </p>
                  <Button className="bg-sky hover:bg-blue-600 text-white" data-testid="button-find-families">
                    <Users className="w-4 h-4 mr-2" />
                    Find Families Near You
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
