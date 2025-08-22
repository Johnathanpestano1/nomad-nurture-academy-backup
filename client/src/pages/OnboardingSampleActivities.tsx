import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, ArrowRight, CheckCircle2, Star, Trophy, 
  PlayCircle, RefreshCw, Sparkles, Timer, Volume2 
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

  // Helper function for text-to-speech with female voice
  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0; // Slightly faster for more energy
    utterance.pitch = 1.3; // Higher pitch for more upbeat feel
    utterance.volume = 0.9;
    
    // Try to use a female voice
    const voices = speechSynthesis.getVoices();
    const femaleVoice = voices.find(voice => 
      voice.name.toLowerCase().includes('female') ||
      voice.name.toLowerCase().includes('woman') ||
      voice.name.toLowerCase().includes('zira') ||
      voice.name.toLowerCase().includes('susan') ||
      voice.name.toLowerCase().includes('samantha') ||
      voice.name.toLowerCase().includes('helena') ||
      voice.name.toLowerCase().includes('catherine')
    ) || voices.find(voice => voice.lang.startsWith('en') && voice.localService);
    
    if (femaleVoice) {
      utterance.voice = femaleVoice;
    }
    
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  };

  // Sample activities data based on age band - more visual, less reading
  const sampleActivitiesData = {
    toddler_2_4: [
      {
        id: "counting_safari",
        title: "Animal Safari Count 🦁",
        type: "counting_game",
        content: {
          instruction: "How many animals do you see?",
          audioPrompt: "Let's count the animals together! Tap each animal as we count!",
          animals: ["🦁", "🐘", "🦒", "🦓", "🐆"],
          question: "Tap the right number!",
          correctAnswer: 5
        }
      },
      {
        id: "color_garden",
        title: "Rainbow Garden 🌈",
        type: "color_matching",
        content: {
          instruction: "Match the flowers to their colors!",
          audioPrompt: "Can you find the red flower? The yellow flower? Let's match them!",
          items: [
            { flower: "🌹", color: "Red", colorCode: "#ef4444" },
            { flower: "🌻", color: "Yellow", colorCode: "#eab308" },
            { flower: "🌺", color: "Pink", colorCode: "#ec4899" }
          ]
        }
      },
      {
        id: "shape_builder",
        title: "Shape Explorer 🔵",
        type: "shape_recognition",
        content: {
          instruction: "Find all the circles!",
          audioPrompt: "Circles are round like balls! Can you find all the circles?",
          shapes: ["⭕", "⬜", "⭕", "🔺", "⭕"],
          targetShape: "circle"
        }
      }
    ],
    junior_5_7: [
      {
        id: "thai_market_math",
        title: "Market Adventure 🥭",
        type: "visual_math",
        content: {
          instruction: "Help buy fruits at the market!",
          audioPrompt: "We need 3 mangoes and 2 coconuts. How much money do we need?",
          scenario: "🥭🥭🥭 = 60 baht\n🥥🥥 = 30 baht",
          visual: {
            mangoes: { emoji: "🥭", count: 3, price: 20 },
            coconuts: { emoji: "🥥", count: 2, price: 15 }
          },
          question: "Total cost?",
          correctAnswer: 90,
          culturalNote: "In Thailand, markets are colorful and fun!"
        }
      },
      {
        id: "african_patterns",
        title: "Pattern Adventure 🎨",
        type: "pattern_game",
        content: {
          instruction: "Complete the pattern!",
          audioPrompt: "Look at the pattern. What comes next?",
          pattern: ["🔵", "🟡", "🔴", "🔵", "🟡", "❓"],
          options: ["🔴", "🔵", "🟡", "🟢"],
          correctAnswer: "🔴",
          culturalNote: "Patterns tell stories in African art!"
        }
      },
      {
        id: "healthy_foods",
        title: "Food Explorer 🍎",
        type: "visual_sorting",
        content: {
          instruction: "Which foods give you energy?",
          audioPrompt: "Healthy foods help you grow strong! Can you find all the healthy foods?",
          items: [
            { emoji: "🍎", name: "Apple", healthy: true },
            { emoji: "🍕", name: "Pizza", healthy: false },
            { emoji: "🥕", name: "Carrot", healthy: true },
            { emoji: "🍪", name: "Cookie", healthy: false },
            { emoji: "🥦", name: "Broccoli", healthy: true },
            { emoji: "🍭", name: "Candy", healthy: false }
          ],
          correctAnswer: 3
        }
      }
    ],
    tween_8_12: [
      {
        id: "fact_checker",
        title: "Fact Detective 🔍",
        type: "critical_thinking",
        content: {
          instruction: "Is this fact true or false?",
          audioPrompt: "Time to be a detective! Listen carefully to this claim and think about whether it's really true or false. Use the hints to help you!",
          claim: "The Great Wall of China is visible from space with the naked eye.",
          hints: [
            "Think: How wide is the wall?",
            "What else would be visible if this were true?",
            "NASA has answered this question!"
          ],
          correctAnswer: false,
          explanation: "NASA confirms this is a myth!"
        }
      },
      {
        id: "climate_data",
        title: "Climate Researcher 🌍",
        type: "data_analysis",
        content: {
          instruction: "What does this graph show?",
          visualData: {
            title: "Sea Level Rise",
            points: [
              { year: "1900", level: 0, bar: "▪" },
              { year: "1950", level: 50, bar: "▪▪▪" },
              { year: "2000", level: 150, bar: "▪▪▪▪▪▪" },
              { year: "2020", level: 210, bar: "▪▪▪▪▪▪▪▪" }
            ]
          },
          question: "What trend do you see?",
          options: [
            "Rising faster over time",
            "Staying the same",
            "Going down"
          ],
          correctAnswer: "Rising faster over time"
        }
      },
      {
        id: "entrepreneur",
        title: "Young Innovator 💡",
        type: "problem_solving",
        content: {
          instruction: "Design a solution!",
          problem: "Nomad kids need to learn without internet.",
          considerations: [
            "📱 Works offline",
            "🎒 Easy to carry",
            "🎮 Fun to use"
          ],
          evaluate: "Think about: Is it practical? Affordable? Helpful?"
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

    // Speak introduction based on age
    if (ageBand === "toddler_2_4") {
      speak("Let's play some fun games together!");
    } else if (ageBand === "junior_5_7") {
      speak("Ready for some exciting activities?");
    } else if (ageBand === "tween_8_12") {
      speak("Welcome, young scholar! Get ready for some amazing challenges that will test your thinking skills!");
    }

    return () => {
      clearInterval(interval);
      speechSynthesis.cancel();
    };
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
    
    // Calculate score
    if (activity.content.correctAnswer !== undefined) {
      updatedActivities[currentActivityIndex].score = 
        response === activity.content.correctAnswer ? 100 : 50;
    } else {
      updatedActivities[currentActivityIndex].score = 100;
    }
    
    setActivities(updatedActivities);

    // Speak encouragement
    if (response === activity.content.correctAnswer) {
      speak("Great job! You got it right!");
    } else if (activity.content.correctAnswer !== undefined) {
      speak("Good try! Let's do the next one!");
    }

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
      speak("Amazing work! You finished all the activities!");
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
    console.log('Rendering activity:', activity.type, activity);
    switch (activity.type) {
      case "counting_game":
        return (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-2xl font-bold mb-2">{activity.content.instruction}</p>
              <Button
                variant="outline"
                onClick={() => speak(activity.content.audioPrompt)}
                className="gap-2"
                data-testid="button-listen"
              >
                <Volume2 className="w-4 h-4" />
                Listen to Instructions
              </Button>
            </div>
            
            <div className="flex justify-center gap-4 text-5xl py-8">
              {activity.content.animals.map((animal: string, i: number) => (
                <motion.button
                  key={i}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  whileTap={{ scale: 0.8 }}
                  onClick={() => speak(`${i + 1}`)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  data-testid={`button-animal-${i}`}
                >
                  {animal}
                </motion.button>
              ))}
            </div>
            
            <p className="text-xl font-semibold text-center">{activity.content.question}</p>
            <div className="flex justify-center gap-3">
              {[3, 4, 5, 6].map(num => (
                <Button
                  key={num}
                  onClick={() => handleActivityResponse(num)}
                  variant="outline"
                  size="lg"
                  className="text-2xl w-16 h-16"
                  data-testid={`button-answer-${num}`}
                >
                  {num}
                </Button>
              ))}
            </div>
          </div>
        );

      case "color_matching":
        return (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-2xl font-bold mb-2">{activity.content.instruction}</p>
              <Button
                variant="outline"
                onClick={() => speak(activity.content.audioPrompt)}
                className="gap-2"
                data-testid="button-listen-colors"
              >
                <Volume2 className="w-4 h-4" />
                Listen
              </Button>
            </div>
            
            <div className="grid grid-cols-3 gap-4 p-4">
              {activity.content.items.map((item: any, i: number) => (
                <motion.div
                  key={i}
                  className="text-center p-4 rounded-lg bg-white border-2 border-gray-200"
                  whileHover={{ scale: 1.05 }}
                >
                  <span className="text-6xl block mb-3">{item.flower}</span>
                  <div className="flex flex-col gap-2">
                    {['Red', 'Yellow', 'Pink'].map(color => (
                      <Button
                        key={color}
                        onClick={() => {
                          if (color === item.color) {
                            speak(`Yes! This is ${color}!`);
                            toast({
                              title: "Perfect! 🌟",
                              description: `Yes, this is ${color}!`
                            });
                            const current = responses[activity.id] || [];
                            current.push(item.flower);
                            setResponses({ ...responses, [activity.id]: current });
                            if (current.length === activity.content.items.length) {
                              handleActivityResponse("completed");
                            }
                          } else {
                            speak(`Try again! This flower is ${item.color}`);
                            toast({
                              title: "Try again!",
                              description: `This flower is ${item.color}`,
                              variant: "destructive"
                            });
                          }
                        }}
                        variant="outline"
                        className="w-full"
                        style={{
                          backgroundColor: color === 'Red' ? '#fef2f2' : 
                                         color === 'Yellow' ? '#fefce8' : '#fce7f3',
                          borderColor: color === 'Red' ? '#ef4444' : 
                                      color === 'Yellow' ? '#eab308' : '#ec4899'
                        }}
                        data-testid={`button-color-${item.flower}-${color}`}
                      >
                        <span className="w-4 h-4 rounded-full inline-block mr-2"
                          style={{
                            backgroundColor: color === 'Red' ? '#ef4444' : 
                                           color === 'Yellow' ? '#eab308' : '#ec4899'
                          }}
                        />
                        {color}
                      </Button>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        );

      case "shape_recognition":
        return (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-2xl font-bold mb-2">{activity.content.instruction}</p>
              <Button
                variant="outline"
                onClick={() => speak(activity.content.audioPrompt)}
                className="gap-2"
                data-testid="button-listen-shapes"
              >
                <Volume2 className="w-4 h-4" />
                Listen
              </Button>
            </div>
            
            <div className="flex justify-center gap-4 py-8">
              {activity.content.shapes.map((shape: string, i: number) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    if (shape === "⭕") {
                      speak("Yes! That's a circle!");
                      toast({
                        title: "Yes! That's a circle! 🎉",
                        description: "Great job finding the circle!"
                      });
                      const current = responses[activity.id] || [];
                      if (!current.includes(i)) {
                        current.push(i);
                        setResponses({ ...responses, [activity.id]: current });
                        const circleCount = activity.content.shapes.filter((s: string) => s === "⭕").length;
                        if (current.length === circleCount) {
                          handleActivityResponse(circleCount);
                        }
                      }
                    } else {
                      const shapeNames: any = {
                        "⬜": "square",
                        "🔺": "triangle"
                      };
                      speak(`That's a ${shapeNames[shape] || 'shape'}, not a circle`);
                      toast({
                        title: "Not quite!",
                        description: `That's a ${shapeNames[shape] || 'shape'}, not a circle`,
                        variant: "destructive"
                      });
                    }
                  }}
                  className="text-6xl p-4 rounded-lg border-2 border-gray-200 hover:border-blue-400 transition-all"
                  data-testid={`button-shape-${i}`}
                >
                  {shape}
                </motion.button>
              ))}
            </div>
            <div className="text-center text-gray-500">
              <p className="text-lg">Found: {(responses[activity.id] || []).length} / {activity.content.shapes.filter((s: string) => s === "⭕").length} circles</p>
            </div>
          </div>
        );

      case "visual_math":
        return (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-xl font-bold mb-2">{activity.content.instruction}</p>
              <Button
                variant="outline"
                onClick={() => speak(activity.content.audioPrompt)}
                className="gap-2"
                data-testid="button-listen-math"
              >
                <Volume2 className="w-4 h-4" />
                Listen
              </Button>
            </div>
            
            <Card className="bg-orange-50">
              <CardContent className="pt-4">
                <div className="text-3xl text-center space-y-2">
                  <div>{activity.content.visual.mangoes.emoji.repeat(activity.content.visual.mangoes.count)} = {activity.content.visual.mangoes.count * activity.content.visual.mangoes.price} baht</div>
                  <div className="text-xl">+</div>
                  <div>{activity.content.visual.coconuts.emoji.repeat(activity.content.visual.coconuts.count)} = {activity.content.visual.coconuts.count * activity.content.visual.coconuts.price} baht</div>
                  <div className="border-t-2 border-orange-300 pt-2 mt-2">= ?</div>
                </div>
              </CardContent>
            </Card>
            
            <p className="text-lg font-semibold text-center">{activity.content.question}</p>
            <div className="flex justify-center gap-2">
              {[60, 75, 90, 100].map(num => (
                <Button
                  key={num}
                  onClick={() => handleActivityResponse(num)}
                  variant="outline"
                  size="lg"
                  className="text-xl"
                  data-testid={`button-answer-${num}`}
                >
                  {num} 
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
            <div className="text-center">
              <p className="text-xl font-bold mb-2">{activity.content.instruction}</p>
              <Button
                variant="outline"
                onClick={() => speak(activity.content.audioPrompt)}
                className="gap-2"
                data-testid="button-listen-pattern"
              >
                <Volume2 className="w-4 h-4" />
                Listen
              </Button>
            </div>
            
            <div className="flex justify-center gap-2 text-4xl py-6 bg-gray-100 rounded-lg">
              {activity.content.pattern.map((item: string, i: number) => (
                <motion.span 
                  key={i} 
                  className={item === "❓" ? "animate-pulse" : ""}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  {item}
                </motion.span>
              ))}
            </div>
            
            <p className="text-lg font-semibold text-center">What comes next?</p>
            <div className="flex justify-center gap-3">
              {activity.content.options.map((option: string) => (
                <Button
                  key={option}
                  onClick={() => handleActivityResponse(option)}
                  variant="outline"
                  size="lg"
                  className="text-3xl w-20 h-20"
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

      case "visual_sorting":
        return (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-xl font-bold mb-2">{activity.content.instruction}</p>
              <Button
                variant="outline"
                onClick={() => speak(activity.content.audioPrompt)}
                className="gap-2"
                data-testid="button-listen-foods"
              >
                <Volume2 className="w-4 h-4" />
                Listen to Hint
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 p-4">
              {activity.content.items.map((item: any, i: number) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const correctCount = activity.content.items.filter((it: any) => it.healthy).length;
                    if (item.healthy) {
                      speak(`Great choice! ${item.name} is healthy!`);
                      toast({
                        title: "Great choice! 🎉",
                        description: `${item.name} is healthy!`,
                      });
                      const current = responses[activity.id] || [];
                      if (!current.includes(item.emoji)) {
                        current.push(item.emoji);
                        setResponses({ ...responses, [activity.id]: current });
                        if (current.length === correctCount) {
                          handleActivityResponse(correctCount);
                        }
                      }
                    } else {
                      speak(`${item.name} is a treat, not everyday food!`);
                      toast({
                        title: "Try again! 🤔",
                        description: `${item.name} is a treat, not everyday food!`,
                        variant: "destructive"
                      });
                    }
                  }}
                  className={`
                    relative p-6 rounded-lg border-2 transition-all
                    ${item.healthy ? 'border-green-300 bg-green-50 shadow-lg shadow-green-300/50' : 'border-gray-200 bg-white'}
                    hover:border-blue-400
                  `}
                  data-testid={`button-food-${item.emoji}`}
                >
                  <span className="text-5xl mb-2 block">{item.emoji}</span>
                  <span className="text-sm font-medium">{item.name}</span>
                  {item.healthy && (
                    <motion.div
                      className="absolute inset-0 rounded-lg border-4 border-green-400 opacity-30"
                      animate={{ 
                        scale: [1, 1.05, 1],
                        opacity: [0.3, 0.5, 0.3]
                      }}
                      transition={{ 
                        duration: 2,
                        repeat: Infinity
                      }}
                    />
                  )}
                </motion.button>
              ))}
            </div>
            <p className="text-center text-sm text-gray-500">
              💡 Tap all the healthy foods!
            </p>
          </div>
        );

      case "critical_thinking":
        return (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-xl font-bold mb-2">{activity.content.instruction}</p>
              <Button
                variant="outline"
                onClick={() => speak(activity.content.audioPrompt || `${activity.content.instruction} ${activity.content.claim}`)}
                className="gap-2"
                data-testid="button-listen-claim"
              >
                <Volume2 className="w-4 h-4" />
                Listen to Question
              </Button>
            </div>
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

      case "data_analysis":
        return (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-xl font-bold mb-2">{activity.content.instruction}</p>
              <Button
                variant="outline"
                onClick={() => speak(`${activity.content.instruction} Look at this data about ${activity.content.visualData.title}. ${activity.content.question}`)}
                className="gap-2"
                data-testid="button-listen-data"
              >
                <Volume2 className="w-4 h-4" />
                Listen to Question
              </Button>
            </div>
            <Card className="bg-blue-50">
              <CardContent className="pt-4">
                <p className="font-semibold mb-4">{activity.content.visualData.title}</p>
                <div className="space-y-2">
                  {activity.content.visualData.points.map((point: any, i: number) => (
                    <div key={i} className="flex items-center gap-4">
                      <span className="w-12 text-sm">{point.year}</span>
                      <span className="text-blue-600">{point.bar}</span>
                      <span className="text-xs text-gray-600">+{point.level}mm</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <p className="font-semibold">{activity.content.question}</p>
            <div className="flex flex-col gap-2">
              {activity.content.options.map((option: string) => (
                <Button
                  key={option}
                  onClick={() => handleActivityResponse(option)}
                  variant="outline"
                  className="text-left justify-start"
                  data-testid={`button-option-${option}`}
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>
        );

      case "problem_solving":
        return (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-xl font-bold mb-2">{activity.content.instruction}</p>
              <Button
                variant="outline"
                onClick={() => speak(`${activity.content.instruction} ${activity.content.problem}`)}
                className="gap-2"
                data-testid="button-listen-problem"
              >
                <Volume2 className="w-4 h-4" />
                Listen to Challenge
              </Button>
            </div>
            
            {activity.content.problem && (
              <Card className="bg-gray-50">
                <CardContent className="pt-4">
                  <p className="font-semibold mb-2">💡 Challenge:</p>
                  <p className="text-lg mb-4">{activity.content.problem}</p>
                  {activity.content.considerations && (
                    <div className="space-y-2">
                      <p className="font-semibold text-sm">Think about:</p>
                      <div className="grid grid-cols-1 gap-2">
                        {activity.content.considerations.map((item: string, i: number) => (
                          <div key={i} className="flex items-center p-2 bg-white rounded border">
                            <span className="text-sm">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {activity.content.evaluate && (
                    <p className="text-sm text-gray-600 mt-4 italic">{activity.content.evaluate}</p>
                  )}
                </CardContent>
              </Card>
            )}
            
            <div className="space-y-3">
              <Button
                onClick={() => handleActivityResponse("completed")}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                size="lg"
                data-testid="button-complete"
              >
                I've thought about it! 💭
              </Button>
              <p className="text-center text-sm text-gray-500">
                🎯 Great ideas come from thinking creatively!
              </p>
            </div>
          </div>
        );

      default:
        // For any activity type that doesn't have a specific case
        console.error('Unknown activity type:', activity.type);
        return (
          <div className="space-y-4">
            <p className="text-lg font-bold text-red-600">Activity not properly configured</p>
            <p className="text-sm">Type: {activity.type}</p>
            <p className="text-sm">ID: {activity.id}</p>
            <Button
              onClick={() => handleActivityResponse("skipped")}
              className="w-full"
              data-testid="button-skip-broken"
            >
              Skip This Activity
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
                <p className="text-gray-600">Great Job!</p>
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