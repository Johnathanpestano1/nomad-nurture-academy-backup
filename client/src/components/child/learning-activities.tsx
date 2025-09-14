import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Apple,
  BookOpen, 
  Microscope, 
  Globe, 
  Palette, 
  MessageCircle,
  Star,
  Clock,
  Target,
  PlayCircle,
  Hand,
  TreePine,
  Brush,
  MapPin,
  Utensils
} from "lucide-react";
import { getAgeBandFromAge, AGE_BAND_DISPLAY, AGE_BAND_DESCRIPTIONS } from "@shared/constants";

interface CurriculumModule {
  id: string;
  ageBand: string;
  subject: string;
  title: string;
  summary: string;
  standardsTags: string[];
  culturalTags: string[];
  difficulty: number;
  offlinePack: boolean;
  version: string;
  activities?: Activity[];
}

interface Activity {
  id: string;
  moduleId: string;
  slug: string;
  kind: string;
  durationMin: number;
  content: {
    title: string;
    description: string;
    instructions: string[];
    materials: string[];
  };
  media: {
    images: string[];
    audio: string[];
  };
  learningObjectives: string[];
  nutritionFocus: boolean;
  culturalContext: string;
}

const subjectIcons = {
  nutrition: Apple,
  math: Target,
  science: Microscope,
  language: MessageCircle,
  'social-emotional': Globe,
  creative: Palette,
  literacy: BookOpen
};

const kindIcons = {
  hands_on: Hand,
  outdoor: TreePine,
  creative: Brush,
  reading: BookOpen,
  quiz: Target,
  recipe: Utensils,
  game: PlayCircle
};

interface LearningActivitiesProps {
  child?: {
    age: number;
    name?: string;
  };
}

export default function LearningActivities({ child }: LearningActivitiesProps) {
  const [selectedModule, setSelectedModule] = useState<CurriculumModule | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [, setLocation] = useLocation();

  // Map activity slugs to available activity routes
  const getActivityRoute = (activity: Activity) => {
    // Map known activity slugs to existing routes
    const activityRouteMap: Record<string, string> = {
      'climate-change-researcher': '/activities/climate-change-researcher',
      'animal-safari-count': '/activities/animal-safari-count',
      'african-pattern-explorer': '/activities/african-pattern-explorer',
      // Add more mappings as activities are created
    };
    
    // Use direct mapping if available, otherwise use the first available route as fallback
    return activityRouteMap[activity.slug] || '/activities/animal-safari-count';
  };

  const handleStartActivity = (activity: Activity) => {
    const route = getActivityRoute(activity);
    console.log('Starting activity:', activity.content.title, 'Route:', route);
    setLocation(route);
  };

  // Get age band based on child's age
  const ageBand = child ? getAgeBandFromAge(child.age) : 'toddler_2_4';
  const journeyTitle = AGE_BAND_DISPLAY[ageBand];
  const journeyDescription = AGE_BAND_DESCRIPTIONS[ageBand];

  const { data: modules, isLoading } = useQuery<CurriculumModule[]>({
    queryKey: ["/api/curriculum/modules", ageBand],
    queryFn: async () => {
      const response = await fetch(`/api/curriculum-modules/${ageBand}`);
      if (!response.ok) throw new Error("Failed to fetch modules");
      return response.json();
    }
  });

  const { data: moduleDetails } = useQuery<CurriculumModule>({
    queryKey: ["/api/curriculum/modules", selectedModule?.id],
    queryFn: async () => {
      const response = await fetch(`/api/curriculum/modules/${selectedModule?.id}`);
      if (!response.ok) throw new Error("Failed to fetch module details");
      return response.json();
    },
    enabled: !!selectedModule
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-coral"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Learning Path Progress */}
      <Card className="mb-8 bg-gradient-to-br from-primary-purple to-coral-pink text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-nunito font-bold text-xl text-white drop-shadow-lg" data-testid="text-journey-title">
              {journeyTitle}
            </h3>
            <div className="flex items-center space-x-2">
              <div className="flex space-x-1">
                {[1, 2, 3].map((star) => (
                  <Star key={star} className="w-4 h-4 fill-current" />
                ))}
                {[4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 text-white/50" />
                ))}
              </div>
              <span className="text-sm font-semibold text-white drop-shadow-sm" data-testid="text-current-level">Beginner Explorer</span>
            </div>
          </div>
          
          {/* Progress Path */}
          <div className="flex items-center space-x-4 overflow-x-auto pb-4">
            <div className="flex-shrink-0 text-center">
              <div className="w-16 h-16 bg-mint rounded-full flex items-center justify-center mb-2 shadow-lg">
                <Apple className="w-8 h-8 text-white" />
              </div>
              <p className="text-sm font-semibold text-white drop-shadow-sm" data-testid="text-path-nutrition">Nutrition Fun</p>
            </div>
            <div className="w-8 h-1 bg-white/30 rounded-full"></div>
            <div className="flex-shrink-0 text-center">
              <div className="w-16 h-16 bg-white/30 rounded-full flex items-center justify-center mb-2">
                <MessageCircle className="w-8 h-8 text-white/50" />
              </div>
              <p className="text-sm font-semibold text-white/90 drop-shadow-sm" data-testid="text-path-language">Language Play</p>
            </div>
            <div className="w-8 h-1 bg-white/30 rounded-full"></div>
            <div className="flex-shrink-0 text-center">
              <div className="w-16 h-16 bg-white/30 rounded-full flex items-center justify-center mb-2">
                <Microscope className="w-8 h-8 text-white/50" />
              </div>
              <p className="text-sm font-semibold text-white/90 drop-shadow-sm" data-testid="text-path-science">Science Discover</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Curriculum Modules Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules?.map((module) => {
          const SubjectIcon = subjectIcons[module.subject as keyof typeof subjectIcons] || BookOpen;
          
          return (
            <Dialog key={module.id}>
              <DialogTrigger asChild>
                <Card 
                  className="hover:shadow-xl transition-shadow cursor-pointer relative group"
                  onClick={() => setSelectedModule(module)}
                  data-testid={`module-${module.subject}`}
                >
                  {module.subject === 'nutrition' && (
                    <div className="absolute -top-3 -right-3 bg-coral text-white px-3 py-1 rounded-full text-xs font-bold z-10">
                      NEW!
                    </div>
                  )}
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary-purple to-coral-pink rounded-xl flex items-center justify-center shadow-lg">
                        <SubjectIcon className="text-white w-6 h-6" />
                      </div>
                      <div className="flex flex-col items-end space-y-1">
                        <Badge className="bg-primary-purple hover:bg-primary-purple text-white font-semibold" data-testid={`${module.subject}-difficulty`}>
                          Level {module.difficulty}
                        </Badge>
                        {module.offlinePack && (
                          <Badge variant="outline" className="text-xs">
                            📦 Offline
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <h3 className="font-nunito font-bold text-lg mb-2 text-gray-900" data-testid={`${module.subject}-title`}>
                      {module.title}
                    </h3>
                    <p className="text-gray-800 mb-4 text-sm line-clamp-2 font-medium" data-testid={`${module.subject}-description`}>
                      {module.summary}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          {module.culturalTags.slice(0, 2).map((tag, index) => (
                            <span key={index} className="text-xs px-2 py-1 bg-gray-200 text-gray-800 rounded-full font-medium">
                              {tag.replace('-', ' ')}
                            </span>
                          ))}
                        </div>
                      </div>
                      <Button 
                        className="bg-coral hover:bg-coral/90 text-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Use activities directly from the module data
                          if (module.activities && module.activities.length > 0) {
                            handleStartActivity(module.activities[0]);
                          } else {
                            // Fallback based on module subject
                            const fallbackRoutes: Record<string, string> = {
                              'mathematics': '/activities/animal-safari-count',
                              'math': '/activities/animal-safari-count',
                              'science': '/activities/climate-change-researcher',
                              'creative-arts': '/activities/african-pattern-explorer',
                              'nutrition': '/activities/animal-safari-count',
                              'literacy': '/activities/animal-safari-count'
                            };
                            const route = fallbackRoutes[module.subject] || '/activities/animal-safari-count';
                            setLocation(route);
                          }
                        }}
                        data-testid={`${module.subject}-button`}
                      >
                        <PlayCircle className="w-4 h-4 mr-2" />
                        Start Now!
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </DialogTrigger>
              
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-ocean-teal to-forest-green rounded-xl flex items-center justify-center shadow-lg">
                      <SubjectIcon className="text-white w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="font-nunito font-bold text-xl" data-testid={`modal-${module.subject}-title`}>
                        {module.title}
                      </h2>
                      <p className="text-sm text-gray-600 font-normal">
                        {module.summary}
                      </p>
                    </div>
                  </DialogTitle>
                </DialogHeader>
                
                <div className="mt-6">
                  <h3 className="font-nunito font-bold text-lg mb-4" data-testid="text-activities-available">
                    Learning Activities
                  </h3>
                  
                  {moduleDetails?.activities && moduleDetails.activities.length > 0 ? (
                    <div className="grid gap-4">
                      {moduleDetails.activities.map((activity) => {
                        const KindIcon = kindIcons[activity.kind as keyof typeof kindIcons] || PlayCircle;
                        
                        return (
                          <Card key={activity.id} className="hover:bg-gray-50 transition-colors">
                            <CardContent className="p-4">
                              <div className="flex items-start space-x-4">
                                <div className="w-10 h-10 bg-mint/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <KindIcon className="w-5 h-5 text-mint" />
                                </div>
                                
                                <div className="flex-1">
                                  <div className="flex items-start justify-between mb-2">
                                    <h4 className="font-nunito font-bold text-md" data-testid={`activity-${activity.slug}-title`}>
                                      {activity.content.title}
                                    </h4>
                                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                                      <Clock className="w-4 h-4" />
                                      <span data-testid={`activity-${activity.slug}-duration`}>
                                        {activity.durationMin} min
                                      </span>
                                    </div>
                                  </div>
                                  
                                  <p className="text-gray-600 text-sm mb-3" data-testid={`activity-${activity.slug}-description`}>
                                    {activity.content.description}
                                  </p>
                                  
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                      <Badge variant="outline" className="text-xs">
                                        {activity.kind.replace('_', ' ')}
                                      </Badge>
                                      {activity.nutritionFocus && (
                                        <Badge className="bg-green-100 text-green-800 text-xs">
                                          🥗 Nutrition Focus
                                        </Badge>
                                      )}
                                      {activity.culturalContext && (
                                        <Badge className="bg-blue-100 text-blue-800 text-xs">
                                          🌍 Cultural
                                        </Badge>
                                      )}
                                    </div>
                                    
                                    <Button 
                                      size="sm" 
                                      className="bg-coral hover:bg-coral/90 text-white"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleStartActivity(activity);
                                      }}
                                      data-testid={`activity-${activity.slug}-start-button`}
                                    >
                                      Start Activity
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <PlayCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>Loading amazing activities...</p>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          );
        })}
      </div>

      {!modules || modules.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="font-nunito font-bold text-lg text-gray-600 mb-2">
            Coming Soon!
          </h3>
          <p className="text-gray-500">
            Exciting learning adventures are being prepared for you.
          </p>
        </div>
      )}
    </div>
  );
}