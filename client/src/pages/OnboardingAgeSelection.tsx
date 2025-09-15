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
      title: "Animal Safari Count",
      age: "Ages 2-4",
      icon: <div className="flex gap-1"><span className="text-2xl">🦁</span><span className="text-2xl">🐘</span><span className="text-2xl">🔢</span></div>,
      color: "from-pink-400 to-purple-400",
      badge: "Most Popular",
      badgeColor: "bg-gradient-to-r from-yellow-400 to-orange-500",
      xp: "+25 XP",
      rating: "4.9",
      successStat: "98% love the animals!",
      duration: "3 min",
      description: "Go on a fun safari adventure! Count adorable animals, learn their sounds, and discover simple numbers through playful stories with lions, elephants, and zebras.",
      features: [
        "Voice-guided safari counting",
        "Interactive animal sounds", 
        "Personalized learning with AI companion",
        "Celebration rewards and encouragement"
      ],
      sampleActivities: ["Animal Safari Count"]
    },
    {
      id: "junior_5_7",
      title: "African Pattern Explorer", 
      age: "Ages 5-7",
      icon: <div className="flex gap-1"><span className="text-2xl">🎨</span><span className="text-2xl">🌍</span><span className="text-2xl">🔺</span></div>,
      color: "from-blue-400 to-green-400",
      badge: "Editor's Choice",
      badgeColor: "bg-gradient-to-r from-purple-500 to-blue-500",
      xp: "+50 XP",
      rating: "4.8",
      successStat: "93% become artists!",
      duration: "5 min",
      description: "Discover amazing patterns from African cultures! Create geometric designs, learn traditional crafts, and explore the mathematics hidden in beautiful art.",
      features: [
        "African pattern mastery",
        "Cultural storytelling",
        "Creative pattern completion", 
        "International heritage discovery"
      ],
      sampleActivities: ["African Pattern Explorer"]
    },
    {
      id: "tween_8_12",
      title: "Climate Change Researcher",
      age: "Ages 8-12", 
      icon: <div className="flex gap-1"><span className="text-2xl">🔬</span><span className="text-2xl">🌍</span><span className="text-2xl">📊</span></div>,
      color: "from-orange-400 to-red-400",
      badge: "Just Added",
      badgeColor: "bg-gradient-to-r from-green-500 to-teal-500",
      xp: "+75 XP",
      rating: "4.7",
      successStat: "88% become activists!",
      duration: "6 min",
      description: "Analyze real climate data from around the world! Research temperature trends, fact-check environmental claims, and propose solutions to global challenges.",
      features: [
        "Real climate data analysis",
        "Scientific fact-checking",
        "Environmental solution design",
        "Global problem-solving projects"
      ],
      sampleActivities: ["Climate Change Researcher"]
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
              className="relative h-full flex flex-col"
            >
              {/* Badge */}
              <div className="absolute -top-3 -right-3 z-10">
                <div className={`${group.badgeColor} text-white px-3 py-1 rounded-full text-xs font-bold ${index === 0 ? 'animate-bounce' : ''}`}>
                  {group.badge}
                </div>
              </div>
              
              <Card 
                className={`h-full cursor-pointer transition-all hover:shadow-xl border-2 hover:border-purple-300 ${
                  selectedAge === group.id ? 'ring-2 ring-purple-500 border-purple-500' : 'border-gray-200'
                } flex flex-col`}
                onClick={() => handleAgeSelection(group.id)}
                data-testid={`card-age-${group.id}`}
              >
                {/* Activity Header with Gradient Background */}
                <div className={`h-48 bg-gradient-to-br ${group.color} rounded-t-lg flex flex-col items-center justify-center relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-all"></div>
                  <div className="text-white text-center relative z-10">
                    <div className="flex gap-1 justify-center mb-2">
                      {group.icon}
                    </div>
                    <p className="font-bold text-lg">{group.title}</p>
                    <div className="flex items-center justify-center gap-1 mt-2">
                      <span className="text-yellow-300">⚡</span>
                      <span className="text-xs">{group.xp}</span>
                    </div>
                  </div>
                </div>
                
                <CardContent className="pt-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <Badge className={`${group.color.includes('pink') ? 'bg-pink-100 text-pink-800' : group.color.includes('blue') ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'}`}>
                      {group.age}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-semibold">{group.rating}</span>
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <p className="text-sm text-gray-600 mb-4">
                      {group.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xs text-gray-500">⏱️ {group.duration}</span>
                    <span className="text-xs font-semibold text-green-600">{group.successStat}</span>
                  </div>

                  <Button 
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white text-sm sm:text-base py-2 sm:py-3 mt-4"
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

        {/* Social Proof & Insights */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-12 max-w-4xl mx-auto"
        >
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex -space-x-2">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 border-2 border-white flex items-center justify-center text-white font-bold text-xs">JM</div>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-green-400 border-2 border-white flex items-center justify-center text-white font-bold text-xs">AK</div>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-400 to-red-400 border-2 border-white flex items-center justify-center text-white font-bold text-xs">RS</div>
                  <div className="w-10 h-10 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-gray-600 font-bold text-xs">+12</div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">Join 15 families who started today!</p>
                  <p className="text-xs text-gray-600">Average completion: 94% of all activities</p>
                </div>
              </div>
              <div className="text-center md:text-right">
                <p className="text-xs text-gray-500 mb-1">After trying activities:</p>
                <p className="text-sm font-bold text-purple-600">📊 Get personalized learning insights!</p>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="font-semibold mb-2">Why Age-Specific Learning Matters</h3>
            <p className="text-gray-600 text-sm">
              Our curriculum is carefully designed by education experts to match developmental stages, 
              ensuring your child gets the perfect balance of challenge and achievement.
            </p>
          </div>
          
          <p className="text-sm text-gray-500 mt-4 text-center">
            Don't worry - you can adjust the age level anytime based on your child's progress
          </p>
        </motion.div>
      </div>
    </div>
  );
}