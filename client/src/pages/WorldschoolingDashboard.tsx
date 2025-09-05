import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, 
  BookOpen, 
  Trophy, 
  Camera, 
  Wifi, 
  WifiOff, 
  Globe, 
  Star,
  Clock,
  Users,
  Target,
  Download
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";

interface WorldschoolingActivity {
  id: string;
  title: string;
  description: string;
  age: number;
  subject: string;
  destination: string;
  duration: number;
  difficulty: number;
  points: number;
  isOfflineCapable: boolean;
  materials: string[];
  culturalThemes: string[];
  week: number;
}

interface ChildProgress {
  childId: string;
  childName: string;
  age: number;
  currentDestination: string;
  completedActivities: number;
  totalPoints: number;
  currentStreak: number;
  achievements: string[];
}

export default function WorldschoolingDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [selectedChild, setSelectedChild] = useState<string | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<string>("Thailand");

  // Mock data for demonstration - will be replaced with real API calls
  const mockChildren: ChildProgress[] = [
    {
      childId: "child-1",
      childName: "Emma", 
      age: 7,
      currentDestination: "Thailand",
      completedActivities: 12,
      totalPoints: 340,
      currentStreak: 5,
      achievements: ["Market Explorer", "Cultural Connection", "Geography Expert"]
    },
    {
      childId: "child-2",
      childName: "Liam",
      age: 10, 
      currentDestination: "Portugal",
      completedActivities: 18,
      totalPoints: 520,
      currentStreak: 8,
      achievements: ["Coastal Explorer", "Portuguese Adventurer", "Ecosystem Scientist"]
    }
  ];

  const mockActivities: WorldschoolingActivity[] = [
    {
      id: "thai-market-math",
      title: "Thai Market Math Adventures",
      description: "Explore a local Thai market to learn counting, money, and basic math concepts using real-world shopping scenarios.",
      age: 7,
      subject: "Math",
      destination: "Thailand", 
      duration: 60,
      difficulty: 2,
      points: 25,
      isOfflineCapable: true,
      materials: ["Notebook", "Local currency", "Camera"],
      culturalThemes: ["Thai markets", "Number system", "Bargaining culture"],
      week: 1
    },
    {
      id: "portugal-coastline", 
      title: "Portuguese Coastal Erosion Investigation",
      description: "Study the dramatic coastline of Portugal to understand erosion, wave action, and coastal geography.",
      age: 10,
      subject: "Geography",
      destination: "Portugal",
      duration: 120,
      difficulty: 3, 
      points: 30,
      isOfflineCapable: true,
      materials: ["Field notebook", "Measuring tape", "Collection bags"],
      culturalThemes: ["Maritime history", "Fishing traditions", "Coastal changes"],
      week: 2
    }
  ];

  const destinations = ["Thailand", "Portugal", "Mexico", "Bali", "Spain", "Costa Rica", "Colombia", "Malaysia", "Greece", "Japan"];

  const selectedChildData = selectedChild ? mockChildren.find(c => c.childId === selectedChild) : mockChildren[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            🌍 Worldschooling Adventure Hub
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Learn, explore, and grow while traveling the world
          </p>
        </div>

        {/* Child Selector */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-3">
            {mockChildren.map((child) => (
              <Button
                key={child.childId}
                variant={selectedChild === child.childId ? "default" : "outline"}
                onClick={() => setSelectedChild(child.childId)}
                className="flex items-center gap-2"
                data-testid={`button-select-child-${child.childId}`}
              >
                <Users className="h-4 w-4" />
                {child.childName} ({child.age}y)
              </Button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="activities" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="activities" data-testid="tab-activities">
              <BookOpen className="h-4 w-4 mr-2" />
              Activities
            </TabsTrigger>
            <TabsTrigger value="progress" data-testid="tab-progress">
              <Trophy className="h-4 w-4 mr-2" />
              Progress
            </TabsTrigger>
            <TabsTrigger value="destinations" data-testid="tab-destinations">
              <MapPin className="h-4 w-4 mr-2" />
              Destinations
            </TabsTrigger>
            <TabsTrigger value="offline" data-testid="tab-offline">
              <Download className="h-4 w-4 mr-2" />
              Offline Packs
            </TabsTrigger>
          </TabsList>

          {/* Activities Tab */}
          <TabsContent value="activities" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Available Activities</h2>
              <div className="flex items-center gap-4">
                <select 
                  value={selectedDestination} 
                  onChange={(e) => setSelectedDestination(e.target.value)}
                  className="px-3 py-2 border rounded-lg bg-white dark:bg-gray-800"
                  data-testid="select-destination"
                >
                  {destinations.map(dest => (
                    <option key={dest} value={dest}>{dest}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockActivities
                .filter(activity => activity.destination === selectedDestination)
                .map((activity) => (
                <Card key={activity.id} className="hover:shadow-lg transition-shadow" data-testid={`card-activity-${activity.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{activity.title}</CardTitle>
                        <CardDescription className="text-sm line-clamp-2">
                          {activity.description}
                        </CardDescription>
                      </div>
                      {activity.isOfflineCapable && (
                        <WifiOff className="h-5 w-5 text-green-600 ml-2 flex-shrink-0" />
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge variant="secondary" data-testid={`badge-subject-${activity.subject}`}>
                        {activity.subject}
                      </Badge>
                      <Badge variant="outline">
                        <Clock className="h-3 w-3 mr-1" />
                        {activity.duration}min
                      </Badge>
                      <Badge variant="outline">
                        <Star className="h-3 w-3 mr-1" />
                        {activity.points} pts
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Difficulty: {Array(activity.difficulty).fill("⭐").join("")}
                      </span>
                      <Badge variant="outline">
                        <MapPin className="h-3 w-3 mr-1" />
                        {activity.destination}
                      </Badge>
                    </div>

                    <div className="mb-4">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Materials needed:</p>
                      <div className="flex flex-wrap gap-1">
                        {activity.materials.slice(0, 3).map((material, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {material}
                          </Badge>
                        ))}
                        {activity.materials.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{activity.materials.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    <Button className="w-full" data-testid={`button-start-activity-${activity.id}`}>
                      Start Adventure
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            {selectedChildData && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card data-testid="card-total-activities">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-blue-600" />
                        Activities Completed
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-blue-600">
                        {selectedChildData.completedActivities}
                      </div>
                      <Progress value={(selectedChildData.completedActivities / 50) * 100} className="mt-2" />
                      <p className="text-xs text-gray-600 mt-1">of 50 this month</p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-total-points">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Star className="h-5 w-5 text-yellow-600" />
                        Adventure Points
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-yellow-600">
                        {selectedChildData.totalPoints}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">Total earned</p>
                    </CardContent>
                  </Card>

                  <Card data-testid="card-current-streak">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-purple-600" />
                        Learning Streak
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-purple-600">
                        {selectedChildData.currentStreak} days
                      </div>
                      <p className="text-sm text-gray-600 mt-1">Keep it going! 🔥</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Achievements */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Trophy className="h-5 w-5" />
                      Recent Achievements
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-3">
                      {selectedChildData.achievements.map((achievement, idx) => (
                        <Badge key={idx} variant="default" className="text-sm px-3 py-2">
                          🏆 {achievement}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* Destinations Tab */}
          <TabsContent value="destinations" className="space-y-6">
            <h2 className="text-2xl font-semibold">Top Worldschooling Destinations</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {destinations.map((destination) => (
                <Card key={destination} className="cursor-pointer hover:shadow-md transition-shadow" data-testid={`card-destination-${destination}`}>
                  <CardContent className="p-4 text-center">
                    <Globe className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                    <h3 className="font-medium">{destination}</h3>
                    <p className="text-xs text-gray-600 mt-1">
                      {Math.floor(Math.random() * 20) + 5} activities
                    </p>
                    <Button size="sm" variant="outline" className="mt-2 w-full">
                      Explore
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Offline Packs Tab */}
          <TabsContent value="offline" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Offline Content Packs</h2>
              <Badge variant="outline" className="bg-green-50">
                <WifiOff className="h-3 w-3 mr-1" />
                30-day offline capability
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card data-testid="card-offline-pack-thailand">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Thailand Math Adventures (Ages 5-7)
                    <Badge variant="secondary">45MB</Badge>
                  </CardTitle>
                  <CardDescription>
                    Complete math curriculum adapted for Thailand with 16 activities
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span>Thai markets, Buddhist temples, Traditional crafts</span>
                    </div>
                    <Progress value={95} />
                    <p className="text-xs text-gray-600">95% offline capable</p>
                    <Button className="w-full" data-testid="button-download-thailand-pack">
                      <Download className="h-4 w-4 mr-2" />
                      Download Pack
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-offline-pack-bali">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Bali Ecosystem Science (Ages 8-10)
                    <Badge variant="secondary">78MB</Badge>
                  </CardTitle>
                  <CardDescription>
                    Comprehensive science activities exploring Balinese ecosystems
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span>Rice terraces, Hindu ceremonies, Island ecosystems</span>
                    </div>
                    <Progress value={90} />
                    <p className="text-xs text-gray-600">90% offline capable</p>
                    <Button className="w-full" data-testid="button-download-bali-pack">
                      <Download className="h-4 w-4 mr-2" />
                      Download Pack
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}