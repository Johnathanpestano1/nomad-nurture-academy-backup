import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Globe, 
  Utensils, 
  DollarSign,
  Users,
  BookOpen,
  Clock,
  Trophy,
  ChevronRight,
  Leaf,
  Heart,
  TrendingUp
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";

interface Child {
  id: string;
  name: string;
  age: number;
}

interface ElectiveModule {
  key: string;
  title: string;
  icon: string;
  shortDescription: string;
  learningGoals: string[];
  weekCount: number;
  activityCount: number;
}

const electiveIcons = {
  ElectiveClimate: Globe,
  ElectiveNutrition: Utensils,
  ElectiveFinance: DollarSign
};

const electiveColors = {
  ElectiveClimate: "bg-green-500 hover:bg-green-600",
  ElectiveNutrition: "bg-orange-500 hover:bg-orange-600", 
  ElectiveFinance: "bg-blue-500 hover:bg-blue-600"
};

const electiveDescriptions = {
  ElectiveClimate: "Environmental stewardship and climate action",
  ElectiveNutrition: "Healthy eating and food science exploration",
  ElectiveFinance: "Money skills and economic thinking"
};

export default function ElectivesHub() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedChildId, setSelectedChildId] = useState<string>("");
  const [selectedChildAge, setSelectedChildAge] = useState<number>(0);

  // Fetch children
  const { data: children = [], isLoading: childrenLoading } = useQuery<Child[]>({
    queryKey: ["/api/children"],
  });

  // Fetch electives based on selected child's age
  const { data: electivesData, isLoading: electivesLoading } = useQuery<{ electives: ElectiveModule[] }>({
    queryKey: ["/api/electives", { age: selectedChildAge }],
    enabled: selectedChildAge > 0,
  });

  const electives = electivesData?.electives || [];

  const handleChildSelect = (childId: string) => {
    setSelectedChildId(childId);
    const child = children.find(c => c.id === childId);
    if (child) {
      setSelectedChildAge(child.age);
    }
  };

  const handleModuleSelect = (moduleKey: string) => {
    if (selectedChildId) {
      setLocation(`/electives/${moduleKey}?childId=${selectedChildId}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-foreground" data-testid="text-electives-title">
            Elective Learning Modules
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Explore specialized learning paths designed to develop real-world skills and knowledge through hands-on, globally-inspired activities.
          </p>
        </div>

        {/* Child Selection */}
        <Card data-testid="card-child-selection">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Select Child
            </CardTitle>
            <CardDescription>
              Choose which child will be exploring elective modules
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {children.map((child) => (
                <Button
                  key={child.id}
                  variant={selectedChildId === child.id ? "default" : "outline"}
                  onClick={() => handleChildSelect(child.id)}
                  className="flex items-center gap-2"
                  data-testid={`button-child-${child.name.toLowerCase()}`}
                >
                  {child.name} (Age {child.age})
                </Button>
              ))}
            </div>
            
            {children.length === 0 && !childrenLoading && (
              <Alert>
                <AlertDescription>
                  No children found. Please add a child profile first to access elective modules.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Electives Grid */}
        {selectedChildId && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-foreground">
                Available for Age {selectedChildAge}
              </h2>
              <p className="text-muted-foreground mt-2">
                Each module contains {electives[0]?.weekCount || 52} weeks of age-appropriate activities
              </p>
            </div>

            {electivesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Card key={index} className="animate-pulse">
                    <CardHeader className="space-y-4">
                      <div className="w-12 h-12 bg-muted rounded-lg"></div>
                      <div className="space-y-2">
                        <div className="h-6 bg-muted rounded w-3/4"></div>
                        <div className="h-4 bg-muted rounded w-full"></div>
                        <div className="h-4 bg-muted rounded w-2/3"></div>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {electives.map((elective) => {
                  const IconComponent = electiveIcons[elective.key as keyof typeof electiveIcons];
                  const colorClass = electiveColors[elective.key as keyof typeof electiveColors];
                  const description = electiveDescriptions[elective.key as keyof typeof electiveDescriptions];
                  
                  return (
                    <Card 
                      key={elective.key} 
                      className="relative overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer group"
                      onClick={() => handleModuleSelect(elective.key)}
                      data-testid={`card-elective-${elective.key.toLowerCase()}`}
                    >
                      <CardHeader className="pb-4">
                        <div className="flex items-start justify-between">
                          <div className={`p-3 rounded-lg ${colorClass} text-white mb-4 group-hover:scale-105 transition-transform`}>
                            {IconComponent && <IconComponent className="w-6 h-6" />}
                          </div>
                          <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                        </div>
                        
                        <CardTitle className="text-xl group-hover:text-primary transition-colors">
                          {elective.title}
                        </CardTitle>
                        <CardDescription className="text-sm">
                          {description}
                        </CardDescription>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {elective.shortDescription}
                        </p>
                        
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <BookOpen className="w-4 h-4" />
                            <span>{elective.weekCount} weeks</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Trophy className="w-4 h-4" />
                            <span>{elective.activityCount} activities</span>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium text-foreground">Learning Goals:</h4>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            {elective.learningGoals.slice(0, 3).map((goal, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                                <span>{goal}</span>
                              </li>
                            ))}
                          </ul>
                          {elective.learningGoals.length > 3 && (
                            <p className="text-sm text-muted-foreground italic">
                              +{elective.learningGoals.length - 3} more goals...
                            </p>
                          )}
                        </div>
                        
                        <Button 
                          className={`w-full ${colorClass} text-white border-0`}
                          data-testid={`button-start-${elective.key.toLowerCase()}`}
                        >
                          Start Learning Journey
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Benefits Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mb-4">
                <Leaf className="w-6 h-6 text-green-600" />
              </div>
              <CardTitle className="text-lg">Real-World Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Build practical skills that children will use throughout their lives, from environmental awareness to financial literacy.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center mb-4">
                <Heart className="w-6 h-6 text-orange-600" />
              </div>
              <CardTitle className="text-lg">Holistic Development</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Integrates seamlessly with core subjects while fostering critical thinking and global citizenship.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle className="text-lg">Progressive Learning</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Age-appropriate content that grows with your child, building complexity and depth over time.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}