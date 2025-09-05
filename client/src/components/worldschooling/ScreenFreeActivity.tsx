import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { 
  Leaf, 
  Camera, 
  Clock, 
  Users, 
  MapPin,
  CheckCircle2,
  Star,
  BookOpen,
  PenTool
} from "lucide-react";

interface ScreenFreeActivityProps {
  activity: {
    id: string;
    title: string;
    age: number;
    subject: string;
    materials: string[];
    instructions: string[];
    duration: number;
    destination: string;
    indoorOutdoor: "indoor" | "outdoor" | "both";
    groupSize: "individual" | "pair" | "group";
    learningOutcomes: string[];
    extensionActivities: string[];
  };
  onComplete?: (evidence: { reflection: string; photos: string[]; completed: boolean }) => void;
}

export default function ScreenFreeActivity({ activity, onComplete }: ScreenFreeActivityProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [evidence, setEvidence] = useState({
    reflection: "",
    photos: [] as string[],
    completed: false
  });

  const handleStepComplete = () => {
    if (currentStep < activity.instructions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setCompleted(true);
      setEvidence(prev => ({ ...prev, completed: true }));
    }
  };

  const handleActivityComplete = () => {
    if (onComplete) {
      onComplete(evidence);
    }
  };

  const getActivityIcon = () => {
    if (activity.subject.toLowerCase().includes('art')) return <PenTool className="h-6 w-6" />;
    if (activity.subject.toLowerCase().includes('science')) return <Leaf className="h-6 w-6" />;
    if (activity.subject.toLowerCase().includes('social')) return <Users className="h-6 w-6" />;
    return <BookOpen className="h-6 w-6" />;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header Card */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
                {getActivityIcon()}
              </div>
              <div>
                <CardTitle className="text-2xl text-green-800 dark:text-green-200">
                  {activity.title}
                </CardTitle>
                <CardDescription className="text-green-600 dark:text-green-300 mt-1">
                  Screen-free {activity.subject} activity • Age {activity.age}+
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
              <Leaf className="h-3 w-3 mr-1" />
              Screen-Free
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Activity Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Activity Content */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="instructions" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="instructions" data-testid="tab-instructions">
                <BookOpen className="h-4 w-4 mr-2" />
                Instructions
              </TabsTrigger>
              <TabsTrigger value="materials" data-testid="tab-materials">
                <Star className="h-4 w-4 mr-2" />
                Materials
              </TabsTrigger>
              <TabsTrigger value="extension" data-testid="tab-extension">
                <PenTool className="h-4 w-4 mr-2" />
                Extension
              </TabsTrigger>
            </TabsList>

            <TabsContent value="instructions" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Step-by-Step Instructions
                    <Badge variant="outline">
                      Step {currentStep + 1} of {activity.instructions.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {activity.instructions.map((instruction, index) => (
                    <div 
                      key={index} 
                      className={`flex items-start gap-3 p-4 rounded-lg transition-all ${
                        index === currentStep 
                          ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800' 
                          : index < currentStep 
                          ? 'bg-green-50 dark:bg-green-900/20 opacity-75' 
                          : 'bg-gray-50 dark:bg-gray-900/50 opacity-50'
                      }`}
                      data-testid={`instruction-step-${index}`}
                    >
                      <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium ${
                        index < currentStep 
                          ? 'bg-green-500 text-white' 
                          : index === currentStep 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-300 text-gray-600'
                      }`}>
                        {index < currentStep ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                      </div>
                      <p className="flex-1 text-sm leading-relaxed">{instruction}</p>
                    </div>
                  ))}
                  
                  {!completed && (
                    <Button 
                      onClick={handleStepComplete}
                      className="w-full mt-4"
                      data-testid="button-complete-step"
                    >
                      {currentStep < activity.instructions.length - 1 ? 'Complete Step' : 'Finish Activity'}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="materials" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Materials Needed</CardTitle>
                  <CardDescription>
                    Gather these items before starting your activity
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    {activity.materials.map((material, index) => (
                      <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <span className="text-sm">{material}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="extension" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Extension Activities</CardTitle>
                  <CardDescription>
                    Continue learning with these additional ideas
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {activity.extensionActivities.map((extension, index) => (
                      <div key={index} className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                        <span className="text-sm">{extension}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Activity Sidebar */}
        <div className="space-y-6">
          {/* Activity Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Activity Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-600" />
                <span className="text-sm">{activity.duration} minutes</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-600" />
                <span className="text-sm capitalize">{activity.groupSize}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-600" />
                <span className="text-sm capitalize">{activity.indoorOutdoor}</span>
              </div>
            </CardContent>
          </Card>

          {/* Learning Outcomes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Learning Outcomes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {activity.learningOutcomes.map((outcome, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Star className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{outcome}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Evidence Collection */}
          {completed && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Document Your Learning</CardTitle>
                <CardDescription>
                  Share your experience and evidence
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    What did you learn? How did it go?
                  </label>
                  <Textarea
                    placeholder="Describe your experience, what you discovered, and what you found interesting..."
                    value={evidence.reflection}
                    onChange={(e) => setEvidence(prev => ({ ...prev, reflection: e.target.value }))}
                    className="min-h-[100px]"
                    data-testid="textarea-reflection"
                  />
                </div>
                
                <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <Camera className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-blue-800 dark:text-blue-200">
                    Take photos of your creations or discoveries with your parent
                  </span>
                </div>

                <Button 
                  onClick={handleActivityComplete}
                  className="w-full"
                  data-testid="button-submit-evidence"
                >
                  Submit Evidence & Complete Activity
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}