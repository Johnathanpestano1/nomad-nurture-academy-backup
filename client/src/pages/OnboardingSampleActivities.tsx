import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, ArrowRight, CheckCircle2, Star, Trophy, 
  PlayCircle, RefreshCw, Sparkles, Timer 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Activity {
  id: string;
  title: string;
  type: string;
  content: any;
  completed: boolean;
  score?: number;
}

export default function OnboardingSampleActivities() {
  const { ageBand } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentActivityIndex, setCurrentActivityIndex] = useState(0);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [responses, setResponses] = useState<any>({});
  const [showResults, setShowResults] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);
  const sessionId = localStorage.getItem("onboarding_session");

  // Sample activities data based on age band
  const sampleActivitiesData = {
    toddler_2_4: [
      {
        id: "counting_safari",
        title: "Animal Safari Count",
        type: "counting_game",
        content: {
          instruction: "Count the animals in the safari!",
          animals: ["🦁", "🐘", "🦒", "🦓", "🐆"],
          question: "How many animals do you see?",
          correctAnswer: 5
        }
      },
      {
        id: "color_garden",
        title: "Color Magic Garden",
        type: "color_matching",
        content: {
          instruction: "Match the flowers to their colors!",
          items: [
            { flower: "🌹", color: "Red" },
            { flower: "🌻", color: "Yellow" },
            { flower: "🌺", color: "Pink" }
          ]
        }
      },
      {
        id: "shape_builder",
        title: "Shape Builder",
        type: "shape_recognition",
        content: {
          instruction: "Find all the circles!",
          shapes: ["⭕", "⬜", "⭕", "🔺", "⭕"],
          targetShape: "circle"
        }
      }
    ],
    junior_5_7: [
      {
        id: "thai_market_math",
        title: "Thai Market Math Adventure",
        type: "math_game",
        content: {
          instruction: "You're at a Thai market! Help calculate the total cost.",
          scenario: "You want to buy 3 mangoes (20 baht each) and 2 coconuts (15 baht each).",
          question: "How much money do you need?",
          hint: "Remember: 3 × 20 = ? and 2 × 15 = ?",
          correctAnswer: 90,
          culturalNote: "In Thailand, bargaining at markets is common and fun!"
        }
      },
      {
        id: "african_patterns",
        title: "African Kente Pattern Explorer",
        type: "pattern_game",
        content: {
          instruction: "Complete the Kente cloth pattern!",
          pattern: ["🟦", "🟨", "🟥", "🟦", "🟨", "?"],
          options: ["🟥", "🟦", "🟨", "🟩"],
          correctAnswer: "🟥",
          culturalNote: "Kente cloth from Ghana tells stories through patterns and colors!"
        }
      },
      {
        id: "nutrition_detective",
        title: "Nutrition Label Detective",
        type: "reading_comprehension",
        content: {
          instruction: "Read the nutrition label and answer the question!",
          label: {
            product: "Tropical Fruit Snack",
            servingSize: "1 pack (50g)",
            calories: 120,
            sugar: "15g",
            vitamins: ["Vitamin C: 60%", "Vitamin A: 20%"]
          },
          question: "Is this snack high in Vitamin C?",
          options: ["Yes", "No"],
          correctAnswer: "Yes"
        }
      }
    ],
    tween_8_12: [
      {
        id: "fact_checker",
        title: "Global Fact Detective",
        type: "critical_thinking",
        content: {
          instruction: "Research and verify this claim!",
          claim: "The Great Wall of China is visible from space with the naked eye.",
          hints: [
            "Consider: How wide is the wall?",
            "Think about: What else would be visible if this were true?",
            "Research tip: Check NASA's official statements"
          ],
          correctAnswer: false,
          explanation: "NASA confirms this is a myth. The wall is too narrow to see from space without aid."
        }
      },
      {
        id: "climate_researcher",
        title: "Climate Change Researcher",
        type: "research_project",
        content: {
          instruction: "Analyze this data about sea levels",
          data: {
            "1900": "0 mm",
            "1950": "+50 mm",
            "2000": "+150 mm",
            "2020": "+210 mm"
          },
          question: "What trend do you observe?",
          options: [
            "Sea levels are rising faster over time",
            "Sea levels are stable",
            "Sea levels are falling"
          ],
          correctAnswer: "Sea levels are rising faster over time"
        }
      },
      {
        id: "entrepreneur_challenge",
        title: "Young Entrepreneur Challenge",
        type: "problem_solving",
        content: {
          instruction: "Design a solution for nomad families!",
          problem: "Nomad families need a way to keep kids learning while traveling without internet.",
          considerations: [
            "Must work offline",
            "Should be portable",
            "Needs to be engaging"
          ],
          evaluate: "Think about feasibility, cost, and impact"
        }
      }
    ]
  };

  useEffect(() => {
    // Load activities based on age band
    const activitySet = sampleActivitiesData[ageBand as keyof typeof sampleActivitiesData] || [];
    setActivities(activitySet.map(a => ({ ...a, completed: false })));

    // Start timer
    const startTime = Date.now();
    const interval = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [ageBand]);

  const handleActivityResponse = (response: any) => {
    const activity = activities[currentActivityIndex];
    
    // Save response
    setResponses({
      ...responses,
      [activity.id]: response
    });

    // Mark as completed
    const updatedActivities = [...activities];
    updatedActivities[currentActivityIndex].completed = true;
    
    // Calculate score (simplified)
    if (activity.content.correctAnswer !== undefined) {
      updatedActivities[currentActivityIndex].score = 
        response === activity.content.correctAnswer ? 100 : 50;
    } else {
      updatedActivities[currentActivityIndex].score = 100;
    }
    
    setActivities(updatedActivities);

    // Track activity completion
    fetch("/api/onboarding/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        event: "activity_completed",
        data: {
          activityId: activity.id,
          response,
          timeSpent: timeSpent,
          score: updatedActivities[currentActivityIndex].score
        }
      })
    }).catch(console.error);

    // Move to next activity or show results
    if (currentActivityIndex < activities.length - 1) {
      setTimeout(() => {
        setCurrentActivityIndex(currentActivityIndex + 1);
      }, 1500);
      
      toast({
        title: "Great job! 🎉",
        description: "Moving to the next activity...",
      });
    } else {
      setShowResults(true);
    }
  };

  const handleContinue = () => {
    // Save completed activities to session
    fetch("/api/onboarding/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        currentStep: "email_capture",
        completedActivities: activities.map(a => a.id),
        responses,
        totalScore: activities.reduce((sum, a) => sum + (a.score || 0), 0) / activities.length
      })
    }).catch(console.error);

    setLocation("/onboarding/email-capture");
  };

  const renderActivity = (activity: Activity) => {
    switch (activity.type) {
      case "counting_game":
        return (
          <div className="space-y-4">
            <p className="text-lg">{activity.content.instruction}</p>
            <div className="flex justify-center gap-4 text-4xl py-8">
              {activity.content.animals.map((animal: string, i: number) => (
                <motion.span
                  key={i}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  {animal}
                </motion.span>
              ))}
            </div>
            <p className="font-semibold">{activity.content.question}</p>
            <div className="flex justify-center gap-2">
              {[3, 4, 5, 6].map(num => (
                <Button
                  key={num}
                  onClick={() => handleActivityResponse(num)}
                  variant="outline"
                  size="lg"
                  data-testid={`button-answer-${num}`}
                >
                  {num}
                </Button>
              ))}
            </div>
          </div>
        );

      case "math_game":
        return (
          <div className="space-y-4">
            <p className="text-lg">{activity.content.instruction}</p>
            <Card className="bg-orange-50">
              <CardContent className="pt-4">
                <p className="text-lg">{activity.content.scenario}</p>
              </CardContent>
            </Card>
            <p className="text-sm text-gray-600 italic">{activity.content.hint}</p>
            <p className="font-semibold">{activity.content.question}</p>
            <div className="flex justify-center gap-2">
              {[60, 75, 90, 100].map(num => (
                <Button
                  key={num}
                  onClick={() => handleActivityResponse(num)}
                  variant="outline"
                  size="lg"
                  data-testid={`button-answer-${num}`}
                >
                  {num} baht
                </Button>
              ))}
            </div>
            <Badge className="bg-blue-100 text-blue-800">
              💡 {activity.content.culturalNote}
            </Badge>
          </div>
        );

      case "pattern_game":
        return (
          <div className="space-y-4">
            <p className="text-lg">{activity.content.instruction}</p>
            <div className="flex justify-center gap-2 text-3xl py-4 bg-gray-100 rounded-lg">
              {activity.content.pattern.map((item: string, i: number) => (
                <span key={i} className={item === "?" ? "animate-pulse" : ""}>
                  {item}
                </span>
              ))}
            </div>
            <p className="font-semibold">What comes next?</p>
            <div className="flex justify-center gap-3">
              {activity.content.options.map((option: string) => (
                <Button
                  key={option}
                  onClick={() => handleActivityResponse(option)}
                  variant="outline"
                  size="lg"
                  className="text-2xl"
                  data-testid={`button-pattern-${option}`}
                >
                  {option}
                </Button>
              ))}
            </div>
            <Badge className="bg-purple-100 text-purple-800">
              💡 {activity.content.culturalNote}
            </Badge>
          </div>
        );

      case "critical_thinking":
        return (
          <div className="space-y-4">
            <p className="text-lg">{activity.content.instruction}</p>
            <Card className="bg-yellow-50">
              <CardContent className="pt-4">
                <p className="text-lg font-medium">{activity.content.claim}</p>
              </CardContent>
            </Card>
            <div className="space-y-2">
              {activity.content.hints.map((hint: string, i: number) => (
                <p key={i} className="text-sm text-gray-600">• {hint}</p>
              ))}
            </div>
            <p className="font-semibold">Is this claim true or false?</p>
            <div className="flex justify-center gap-4">
              <Button
                onClick={() => handleActivityResponse(true)}
                variant="outline"
                size="lg"
                className="px-8"
                data-testid="button-true"
              >
                True
              </Button>
              <Button
                onClick={() => handleActivityResponse(false)}
                variant="outline"
                size="lg"
                className="px-8"
                data-testid="button-false"
              >
                False
              </Button>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-4">
            <p className="text-lg">{activity.content.instruction}</p>
            <Button
              onClick={() => handleActivityResponse("completed")}
              className="w-full"
              data-testid="button-complete"
            >
              Complete Activity
            </Button>
          </div>
        );
    }
  };

  if (showResults) {
    const totalScore = activities.reduce((sum, a) => sum + (a.score || 0), 0) / activities.length;
    
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center px-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl w-full"
        >
          <Card className="shadow-xl">
            <CardHeader className="text-center">
              <div className="mx-auto w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-4">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <CardTitle className="text-3xl">Amazing Work! 🎉</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <p className="text-6xl font-bold text-green-600 mb-2">{Math.round(totalScore)}%</p>
                <p className="text-gray-600">Overall Score</p>
              </div>

              <div className="space-y-3">
                {activities.map((activity, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <CheckCircle2 className="w-5 h-5 text-green-500 mr-3" />
                      <span>{activity.title}</span>
                    </div>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, j) => (
                        <Star
                          key={j}
                          className={`w-4 h-4 ${
                            j < Math.floor((activity.score || 0) / 20)
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Time spent:</span> {Math.floor(timeSpent / 60)}m {timeSpent % 60}s
                </p>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handleContinue}
                  className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white"
                  size="lg"
                  data-testid="button-continue"
                >
                  Continue Your Journey
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <p className="text-center text-sm text-gray-500">
                  Next: Create your free account to save progress
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  const currentActivity = activities[currentActivityIndex];
  if (!currentActivity) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => setLocation(`/onboarding/age-selection`)}
            className="mb-4"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <Badge className="bg-blue-100 text-blue-800">
                <PlayCircle className="w-4 h-4 mr-1" />
                Activity {currentActivityIndex + 1} of {activities.length}
              </Badge>
              <div className="flex items-center text-sm text-gray-600">
                <Timer className="w-4 h-4 mr-1" />
                {Math.floor(timeSpent / 60)}:{(timeSpent % 60).toString().padStart(2, '0')}
              </div>
            </div>
            
            <Progress 
              value={(currentActivityIndex + 1) / activities.length * 100} 
              className="h-2 mb-6"
            />
          </div>
        </div>

        {/* Activity Card */}
        <motion.div
          key={currentActivityIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="max-w-3xl mx-auto"
        >
          <Card className="shadow-xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl">{currentActivity.title}</CardTitle>
                {currentActivity.completed && (
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <AnimatePresence mode="wait">
                {renderActivity(currentActivity)}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>

        {/* Skip Option */}
        <div className="text-center mt-6">
          <Button
            variant="ghost"
            onClick={() => handleActivityResponse("skipped")}
            className="text-gray-500"
            data-testid="button-skip"
          >
            Skip this activity
          </Button>
        </div>
      </div>
    </div>
  );
}