import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Baby, Users, GraduationCap, ArrowLeft, ArrowRight, Star, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function OnboardingAgeSelection() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedAge, setSelectedAge] = useState<string>("");
  const sessionId = localStorage.getItem("onboarding_session");

  const ageGroups = [
    {
      id: "toddler_2_4",
      title: "Toddler Explorer",
      age: "Ages 2-4",
      icon: <Baby className="w-8 h-8" />,
      color: "from-pink-400 to-purple-400",
      description: "Interactive learning through safari adventures, voice play, and hands-on counting",
      features: [
        "Voice-guided safari counting",
        "Interactive animal sounds",
        "Personalized learning with AI companion",
        "Celebration rewards and encouragement"
      ],
      sampleActivities: ["Animal Safari Count", "World Passport Game", "Color Discovery Journey"]
    },
    {
      id: "junior_5_7",
      title: "Junior Adventurer", 
      age: "Ages 5-7",
      icon: <Users className="w-8 h-8" />,
      color: "from-blue-400 to-green-400",
      description: "Cultural exploration through African patterns, global traditions, and creative expression",
      features: [
        "African pattern mastery",
        "Cultural storytelling",
        "Creative pattern completion",
        "International heritage discovery"
      ],
      sampleActivities: ["African Pattern Explorer", "Global Culture Quest", "Market Math Adventures"]
    },
    {
      id: "tween_8_12",
      title: "Global Scholar",
      age: "Ages 8-12", 
      icon: <GraduationCap className="w-8 h-8" />,
      color: "from-orange-400 to-red-400",
      description: "Research-based learning with climate science, data analysis, and solution design",
      features: [
        "Real climate data analysis",
        "Scientific fact-checking",
        "Environmental solution design",
        "Global problem-solving projects"
      ],
      sampleActivities: ["Climate Change Researcher", "Global Solutions Lab", "Young Scientist Program"]
    }
  ];

  const handleAgeSelection = async (ageId: string) => {
    setSelectedAge(ageId);
    
    // Track age selection
    try {
      await fetch("/api/onboarding/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          event: "age_selected",
          data: { ageBand: ageId },
          timestamp: new Date().toISOString()
        })
      });

      // Save to onboarding progress
      await fetch("/api/onboarding/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          currentStep: "sample_activities",
          selectedAgeBand: ageId
        })
      });
    } catch (error) {
      console.error("Error tracking age selection:", error);
    }

    // Navigate to sample activities for this age group
    setLocation(`/onboarding/sample-activities/${ageId}`);
  };

  const handleBack = () => {
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            onClick={handleBack}
            className="mb-4"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <div className="text-center max-w-3xl mx-auto">
            <Badge className="mb-4 bg-purple-100 text-purple-800">
              <Sparkles className="w-4 h-4 mr-1" />
              Step 1 of 3 - Choose Age Group
            </Badge>
            
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Who's Ready to Learn?
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-600 px-4">
              Select your child's age group to unlock personalized activities designed just for them
            </p>
          </div>
        </motion.div>

        {/* Age Selection Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 max-w-6xl mx-auto px-2">
          {ageGroups.map((group, index) => (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card 
                className={`h-full cursor-pointer transition-all hover:shadow-xl border-2 hover:border-purple-300 ${
                  selectedAge === group.id ? 'ring-2 ring-purple-500 border-purple-500' : 'border-gray-200'
                }`}
                onClick={() => handleAgeSelection(group.id)}
                data-testid={`card-age-${group.id}`}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-4 mb-3">
                    <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-lg bg-gradient-to-br ${group.color} flex items-center justify-center text-white flex-shrink-0`}>
                      {group.icon}
                    </div>
                    <div>
                      <CardTitle className="text-xl sm:text-2xl leading-tight">{group.title}</CardTitle>
                      <CardDescription className="text-base sm:text-lg font-semibold text-gray-700">
                        {group.age}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <p className="text-gray-600 mb-4 text-sm sm:text-base leading-relaxed">{group.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    {group.features.map((feature, i) => (
                      <div key={i} className="flex items-start">
                        <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500 mr-2 mt-1 flex-shrink-0" />
                        <span className="text-xs sm:text-sm text-gray-700 leading-relaxed">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-3 mb-4">
                    <p className="text-xs font-semibold text-gray-500 mb-2">SAMPLE ACTIVITIES:</p>
                    <div className="space-y-1">
                      {group.sampleActivities.map((activity, i) => (
                        <Badge key={i} variant="secondary" className="text-xs mr-1 mb-1 inline-block">
                          {activity}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Button 
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white text-sm sm:text-base py-2 sm:py-3"
                    data-testid={`button-select-${group.id}`}
                  >
                    <span className="hidden sm:inline">Select {group.title}</span>
                    <span className="sm:hidden">Select</span>
                    <ArrowRight className="ml-2 w-3 h-3 sm:w-4 sm:h-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Trust Indicators */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-center mt-12 max-w-3xl mx-auto"
        >
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="font-semibold mb-2">Why Age-Specific Learning Matters</h3>
            <p className="text-gray-600 text-sm">
              Our curriculum is carefully designed by education experts to match developmental stages, 
              ensuring your child gets the perfect balance of challenge and achievement.
            </p>
          </div>
          
          <p className="text-sm text-gray-500 mt-4">
            Don't worry - you can adjust the age level anytime based on your child's progress
          </p>
        </motion.div>
      </div>
    </div>
  );
}