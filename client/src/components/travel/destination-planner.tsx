import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  MapPin, 
  Search,
  Globe,
  GraduationCap,
  Users,
  Calendar,
  Star,
  Plane,
  Heart,
  BookOpen,
  Camera
} from "lucide-react";

export default function DestinationPlanner() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedContinent, setSelectedContinent] = useState("all");

  const { data: destinations, isLoading } = useQuery({
    queryKey: ["/api/destinations"],
  });

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-3 gap-6">
        {Array.from({ length: 6 }, (_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-40 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const allDestinations = destinations || [
    {
      id: '1',
      name: 'Greece',
      country: 'Greece',
      continent: 'Europe',
      description: 'Ancient history, mythology, and Mediterranean culture',
      learningModuleCount: 42,
      isPopular: true,
      imageUrl: '',
      highlights: ['Ancient History', 'Mediterranean Culture', 'Island Hopping'],
      bestForAges: '6-12',
      familyRating: 4.8,
      avgStayDuration: '3 weeks'
    },
    {
      id: '2',
      name: 'Costa Rica',
      country: 'Costa Rica',
      continent: 'North America',
      description: 'Biodiversity, conservation, and sustainable living',
      learningModuleCount: 28,
      isPopular: true,
      imageUrl: '',
      highlights: ['Wildlife Conservation', 'Rainforest Ecology', 'Sustainable Living'],
      bestForAges: '4-10',
      familyRating: 4.9,
      avgStayDuration: '4 weeks'
    },
    {
      id: '3',
      name: 'Japan',
      country: 'Japan', 
      continent: 'Asia',
      description: 'Technology, tradition, and innovation',
      learningModuleCount: 35,
      isPopular: true,
      imageUrl: '',
      highlights: ['Technology & Innovation', 'Traditional Arts', 'Cultural Immersion'],
      bestForAges: '7-12',
      familyRating: 4.7,
      avgStayDuration: '5 weeks'
    },
    {
      id: '4',
      name: 'Morocco',
      country: 'Morocco',
      continent: 'Africa',
      description: 'Islamic culture, desert landscapes, and ancient medinas',
      learningModuleCount: 31,
      isPopular: false,
      imageUrl: '',
      highlights: ['Islamic Architecture', 'Desert Ecology', 'Traditional Crafts'],
      bestForAges: '8-12',
      familyRating: 4.5,
      avgStayDuration: '3 weeks'
    },
    {
      id: '5',
      name: 'New Zealand',
      country: 'New Zealand',
      continent: 'Oceania',
      description: 'Natural wonders, Maori culture, and outdoor adventures',
      learningModuleCount: 25,
      isPopular: false,
      imageUrl: '',
      highlights: ['Maori Culture', 'Geology & Geography', 'Conservation'],
      bestForAges: '5-12',
      familyRating: 4.8,
      avgStayDuration: '6 weeks'
    },
    {
      id: '6',
      name: 'Peru',
      country: 'Peru',
      continent: 'South America',
      description: 'Ancient civilizations, Andes mountains, and biodiversity',
      learningModuleCount: 33,
      isPopular: false,
      imageUrl: '',
      highlights: ['Ancient Civilizations', 'Mountain Ecosystems', 'Indigenous Cultures'],
      bestForAges: '9-12',
      familyRating: 4.6,
      avgStayDuration: '4 weeks'
    }
  ];

  const continents = [
    { id: 'all', name: 'All Destinations', count: allDestinations.length },
    { id: 'Asia', name: 'Asia', count: allDestinations.filter(d => d.continent === 'Asia').length },
    { id: 'Europe', name: 'Europe', count: allDestinations.filter(d => d.continent === 'Europe').length },
    { id: 'North America', name: 'North America', count: allDestinations.filter(d => d.continent === 'North America').length },
    { id: 'South America', name: 'South America', count: allDestinations.filter(d => d.continent === 'South America').length },
    { id: 'Africa', name: 'Africa', count: allDestinations.filter(d => d.continent === 'Africa').length },
    { id: 'Oceania', name: 'Oceania', count: allDestinations.filter(d => d.continent === 'Oceania').length }
  ];

  const filteredDestinations = allDestinations.filter(destination => {
    const matchesSearch = destination.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         destination.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesContinent = selectedContinent === 'all' || destination.continent === selectedContinent;
    return matchesSearch && matchesContinent;
  });

  return (
    <div>
      <div className="text-center mb-12">
        <h3 className="font-nunito font-bold text-2xl mb-4" data-testid="text-planner-title">
          Destination Planner
        </h3>
        <p className="text-gray-600 mb-6" data-testid="text-planner-subtitle">
          Find your next learning adventure based on your educational goals
        </p>
        
        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 max-w-4xl mx-auto mb-8">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search destinations or learning topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-destinations"
            />
          </div>
        </div>
        
        {/* Continent Filters */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {continents.map((continent) => (
            <Button
              key={continent.id}
              variant={selectedContinent === continent.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedContinent(continent.id)}
              className={selectedContinent === continent.id ? "bg-coral hover:bg-red-600 text-white" : ""}
              data-testid={`continent-${continent.id}`}
            >
              <Globe className="w-3 h-3 mr-1" />
              {continent.name} ({continent.count})
            </Button>
          ))}
        </div>
      </div>

      {/* Destinations Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDestinations.map((destination, index) => (
          <Card key={destination.id} className="hover:shadow-xl transition-shadow cursor-pointer group">
            <CardContent className="p-0">
              {/* Image Placeholder */}
              <div className="h-48 bg-gradient-to-br from-sky to-blue-500 flex items-center justify-center text-white relative overflow-hidden">
                <div className="text-center">
                  <MapPin className="w-12 h-12 mb-2 mx-auto" />
                  <p className="font-nunito font-bold text-lg" data-testid={`destination-${index}-name`}>
                    {destination.name}
                  </p>
                </div>
                {destination.isPopular && (
                  <Badge className="absolute top-3 right-3 bg-sunshine-yellow text-orange-800 hover:bg-sunshine-yellow font-semibold" data-testid={`destination-${index}-popular`}>
                    <Star className="w-3 h-3 mr-1" />
                    Popular
                  </Badge>
                )}
              </div>
              
              {/* Content */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-nunito font-bold text-lg" data-testid={`destination-${index}-country`}>
                    {destination.country}
                  </h4>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-sunshine-yellow fill-current" />
                    <span className="text-sm font-medium" data-testid={`destination-${index}-rating`}>
                      {destination.familyRating}
                    </span>
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-4" data-testid={`destination-${index}-description`}>
                  {destination.description}
                </p>
                
                {/* Highlights */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {destination.highlights.map((highlight, hIndex) => (
                    <Badge 
                      key={hIndex} 
                      variant="secondary" 
                      className="text-xs"
                      data-testid={`destination-${index}-highlight-${hIndex}`}
                    >
                      {highlight}
                    </Badge>
                  ))}
                </div>
                
                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <GraduationCap className="w-4 h-4" />
                    <span data-testid={`destination-${index}-modules`}>
                      {destination.learningModuleCount} modules
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4" />
                    <span data-testid={`destination-${index}-ages`}>
                      Ages {destination.bestForAges}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span data-testid={`destination-${index}-duration`}>
                      {destination.avgStayDuration}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Heart className="w-4 h-4" />
                    <span data-testid={`destination-${index}-family-rating`}>
                      Family-friendly
                    </span>
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex space-x-2">
                  <Button 
                    className="flex-1 bg-coral hover:bg-red-600 text-white"
                    size="sm"
                    data-testid={`destination-${index}-plan`}
                  >
                    <Plane className="w-3 h-3 mr-1" />
                    Plan Trip
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    data-testid={`destination-${index}-preview`}
                  >
                    <BookOpen className="w-3 h-3 mr-1" />
                    Preview
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDestinations.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h4 className="font-nunito font-bold text-lg mb-2" data-testid="text-no-destinations">
              No destinations found
            </h4>
            <p className="text-gray-600 mb-6" data-testid="text-no-destinations-description">
              Try adjusting your search or exploring different continents
            </p>
            <Button 
              onClick={() => {
                setSearchQuery("");
                setSelectedContinent("all");
              }}
              className="bg-coral hover:bg-red-600 text-white"
              data-testid="button-clear-filters"
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Planning Tools */}
      <div className="mt-12 grid md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-coral to-pink-500 text-white">
          <CardContent className="p-6 text-center">
            <Calendar className="w-12 h-12 mx-auto mb-4" />
            <h4 className="font-nunito font-bold text-lg mb-2" data-testid="text-tool-itinerary">
              Trip Itinerary Builder
            </h4>
            <p className="text-sm opacity-90 mb-4" data-testid="text-tool-itinerary-desc">
              Create detailed learning itineraries with educational activities
            </p>
            <Button 
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              data-testid="button-build-itinerary"
            >
              Build Itinerary
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-turquoise to-teal-500 text-white">
          <CardContent className="p-6 text-center">
            <Users className="w-12 h-12 mx-auto mb-4" />
            <h4 className="font-nunito font-bold text-lg mb-2" data-testid="text-tool-families">
              Connect with Families
            </h4>
            <p className="text-sm opacity-90 mb-4" data-testid="text-tool-families-desc">
              Find other worldschooling families at your destination
            </p>
            <Button 
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              data-testid="button-connect-families"
            >
              Find Families
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-sky to-blue-500 text-white">
          <CardContent className="p-6 text-center">
            <BookOpen className="w-12 h-12 mx-auto mb-4" />
            <h4 className="font-nunito font-bold text-lg mb-2" data-testid="text-tool-resources">
              Travel Resources
            </h4>
            <p className="text-sm opacity-90 mb-4" data-testid="text-tool-resources-desc">
              Access guides, tips, and educational resources for your destination
            </p>
            <Button 
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              data-testid="button-view-resources"
            >
              View Resources
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
