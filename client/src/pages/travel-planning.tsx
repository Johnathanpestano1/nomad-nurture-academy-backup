import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import DestinationPlanner from "@/components/travel/destination-planner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Plane, 
  MapPin, 
  Search,
  GraduationCap,
  Users,
  Calendar,
  Star,
  Globe,
  Compass
} from "lucide-react";

export default function TravelPlanning() {
  const { user, isLoading: authLoading } = useAuth();
  const [activeView, setActiveView] = useState<'parent' | 'child'>('parent');

  const { data: destinations, isLoading: destinationsLoading } = useQuery({
    queryKey: ["/api/destinations/popular"],
  });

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

  const featuredDestinations = destinations || [
    {
      id: '1',
      name: 'Greece',
      country: 'Greece',
      description: 'Ancient history, mythology, and Mediterranean culture',
      learningModuleCount: 42,
      imageUrl: '',
      gradient: 'from-blue-500 to-purple-600',
      icon: '🏛️'
    },
    {
      id: '2',
      name: 'Costa Rica',
      country: 'Costa Rica', 
      description: 'Biodiversity, conservation, and sustainable living',
      learningModuleCount: 28,
      imageUrl: '',
      gradient: 'from-green-500 to-teal-600',
      icon: '🌳'
    },
    {
      id: '3',
      name: 'Japan',
      country: 'Japan',
      description: 'Technology, tradition, and innovation',
      learningModuleCount: 35,
      imageUrl: '',
      gradient: 'from-orange-500 to-red-600',
      icon: '⛩️'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header activeView={activeView} onViewChange={setActiveView} />

      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-sky to-blue-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                <Compass className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="font-nunito font-bold text-3xl lg:text-5xl mb-4" data-testid="text-travel-title">
              Travel & Learn
            </h1>
            <p className="text-xl opacity-90 mb-8" data-testid="text-travel-subtitle">
              Discover educational opportunities wherever you go
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input 
                  placeholder="Search destinations, cultures, or learning topics..." 
                  className="pl-12 py-4 text-lg bg-white/90 backdrop-blur-sm border-white/20 text-gray-800 placeholder:text-gray-500"
                  data-testid="input-destination-search"
                />
                <Button 
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-coral hover:bg-red-600"
                  data-testid="button-search-destinations"
                >
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Current Location & Next Destination */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Current Location */}
            <Card className="border-l-4 border-turquoise">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <MapPin className="w-6 h-6 text-turquoise" />
                  <h3 className="font-nunito font-bold text-xl" data-testid="text-current-location-title">
                    Current Location
                  </h3>
                </div>
                <div className="mb-4">
                  <p className="text-2xl font-bold text-gray-900" data-testid="text-current-location-name">
                    {userLocation?.city || 'Bangkok'}, {userLocation?.country || 'Thailand'}
                  </p>
                  <p className="text-gray-600" data-testid="text-current-location-duration">
                    Since March 15, 2024
                  </p>
                </div>
                <div className="flex items-center space-x-4 mb-4">
                  <Badge className="bg-turquoise hover:bg-turquoise text-white" data-testid="badge-local-modules">
                    <GraduationCap className="w-3 h-3 mr-1" />
                    23 modules available
                  </Badge>
                  <Badge className="bg-mint hover:bg-mint text-white" data-testid="badge-local-families">
                    <Users className="w-3 h-3 mr-1" />
                    8 families
                  </Badge>
                </div>
                <Button 
                  className="w-full bg-turquoise hover:bg-teal-600 text-white"
                  data-testid="button-explore-current"
                >
                  Explore Current Location
                </Button>
              </CardContent>
            </Card>

            {/* Plan Next Destination */}
            <Card className="border-l-4 border-coral">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <Plane className="w-6 h-6 text-coral" />
                  <h3 className="font-nunito font-bold text-xl" data-testid="text-next-destination-title">
                    Plan Next Destination
                  </h3>
                </div>
                <div className="mb-4">
                  <p className="text-lg text-gray-900 mb-2" data-testid="text-next-destination-description">
                    Where would you like to explore next?
                  </p>
                  <p className="text-gray-600 text-sm" data-testid="text-next-destination-help">
                    Get personalized recommendations based on your children's learning goals
                  </p>
                </div>
                <Button 
                  className="w-full bg-coral hover:bg-red-600 text-white"
                  data-testid="button-plan-next"
                >
                  <Compass className="w-4 h-4 mr-2" />
                  Start Planning
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-nunito font-bold text-3xl text-gray-900 mb-4" data-testid="text-how-it-works-title">
              Smart Travel Planning for Learning
            </h2>
            <p className="text-xl text-gray-600" data-testid="text-how-it-works-subtitle">
              Every destination becomes a classroom
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-coral rounded-full flex items-center justify-center mx-auto mb-6">
                <MapPin className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-step-1-title">
                Smart Destination Planning
              </h3>
              <p className="text-gray-600" data-testid="text-step-1-description">
                Get personalized learning opportunities based on your travel destinations
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-turquoise rounded-full flex items-center justify-center mx-auto mb-6">
                <GraduationCap className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-step-2-title">
                Cultural Learning Modules
              </h3>
              <p className="text-gray-600" data-testid="text-step-2-description">
                Access location-specific educational content and cultural experiences
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-sky rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-nunito font-bold text-xl mb-4" data-testid="text-step-3-title">
                Local Family Connections
              </h3>
              <p className="text-gray-600" data-testid="text-step-3-description">
                Connect with other worldschooling families at your destination
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-nunito font-bold text-3xl text-gray-900 mb-4" data-testid="text-featured-destinations-title">
              Popular Learning Destinations
            </h2>
            <p className="text-xl text-gray-600" data-testid="text-featured-destinations-subtitle">
              Explore these family-friendly destinations with rich educational opportunities
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {featuredDestinations.map((destination, index) => (
              <Card key={destination.id} className={`bg-gradient-to-r ${destination.gradient} text-white hover:shadow-xl transition-shadow cursor-pointer`}>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="text-3xl" data-testid={`destination-${index}-icon`}>
                      {destination.icon}
                    </div>
                    <h3 className="font-nunito font-bold text-xl" data-testid={`destination-${index}-name`}>
                      {destination.name}
                    </h3>
                  </div>
                  <p className="mb-4 opacity-90" data-testid={`destination-${index}-description`}>
                    {destination.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm opacity-75" data-testid={`destination-${index}-modules`}>
                      {destination.learningModuleCount} learning modules
                    </span>
                    <Button 
                      className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                      size="sm"
                      data-testid={`destination-${index}-explore`}
                    >
                      Explore
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Destination Planner Component */}
          <DestinationPlanner />
        </div>
      </section>

      <Footer />
    </div>
  );
}
