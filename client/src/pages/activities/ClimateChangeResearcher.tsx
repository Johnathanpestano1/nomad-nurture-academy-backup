import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowLeft, 
  Star, 
  Heart, 
  Volume2, 
  VolumeX,
  RotateCcw,
  Home,
  TrendingUp,
  TrendingDown,
  Search,
  CheckCircle,
  XCircle,
  Play,
  SkipForward,
  Lightbulb
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import VoiceInteractionWidget from "@/components/voice/VoiceInteractionWidget";
import { Input } from "@/components/ui/input";

interface ClimateData {
  id: string;
  location: string;
  year: number;
  temperature: number;
  trend: 'up' | 'down' | 'stable';
  fact: string;
  isReal: boolean;
}

interface ResearchChallenge {
  id: string;
  type: 'data-analysis' | 'fact-check' | 'solution-design';
  title: string;
  description: string;
  data?: ClimateData[];
  claim?: string;
  options: string[];
  correct: string;
  explanation: string;
}

const climateDataSets: ClimateData[] = [
  {
    id: "arctic-1",
    location: "Arctic Ocean",
    year: 2023,
    temperature: -1.2,
    trend: 'up',
    fact: "Arctic sea ice extent reached near-record lows in 2023",
    isReal: true
  },
  {
    id: "sahara-1", 
    location: "Sahara Desert",
    year: 2023,
    temperature: 48.5,
    trend: 'up',
    fact: "The Sahara Desert is experiencing more frequent extreme heat events",
    isReal: true
  },
  {
    id: "antarctic-1",
    location: "Antarctica",
    year: 2023,
    temperature: -15.3,
    trend: 'up',
    fact: "Antarctica's ice sheets are melting faster than previously predicted",
    isReal: true
  }
];

const researchChallenges: ResearchChallenge[] = [
  {
    id: "data-1",
    type: "data-analysis",
    title: "Temperature Trend Analysis",
    description: "Look at this climate data from the Arctic. What trend do you see?",
    data: [climateDataSets[0]],
    options: ["Temperature is rising", "Temperature is falling", "Temperature is stable"],
    correct: "Temperature is rising",
    explanation: "Arctic temperatures have been rising due to climate change, causing ice to melt."
  },
  {
    id: "fact-1",
    type: "fact-check",
    title: "Climate Fact Check",
    description: "Is this climate claim true or false?",
    claim: "Polar bears are losing their habitat due to melting sea ice",
    options: ["True", "False"],
    correct: "True", 
    explanation: "This is true. Polar bears depend on sea ice for hunting, and climate change is reducing their habitat."
  },
  {
    id: "solution-1",
    type: "solution-design",
    title: "Climate Solutions",
    description: "What's the best way to reduce carbon emissions from transportation?",
    options: ["Use more electric vehicles", "Build more roads", "Use more gasoline"],
    correct: "Use more electric vehicles",
    explanation: "Electric vehicles produce fewer emissions than gasoline cars, especially when powered by renewable energy."
  }
];

export default function ClimateChangeResearcher() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentLevel, setCurrentLevel] = useState(1);
  const [currentChallenge, setCurrentChallenge] = useState<ResearchChallenge | null>(null);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [childName, setChildName] = useState('');
  const [showNameInput, setShowNameInput] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [questionHints, setQuestionHints] = useState(0);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    generateChallenge();
  }, [currentLevel]);

  useEffect(() => {
    // Check for saved child name on component mount
    const savedName = localStorage.getItem('child_name');
    const hasCompletedNameEntry = localStorage.getItem('completed_name_entry');
    
    // Only skip name input if user has previously completed name entry AND has saved name
    if (savedName && hasCompletedNameEntry) {
      setChildName(savedName);
      setShowNameInput(false);
      // Give immediate welcome when returning with saved name
      setTimeout(() => {
        speakText(`Welcome back ${savedName}! I'm so excited to continue our climate research together! Ready to investigate more climate mysteries and analyze important scientific data? We have fascinating new challenges that will help us better understand and protect our planet!`);
      }, 1000);
    }
    // For new users or first time accessing activities, always show name input
  }, []);

  const generateChallenge = () => {
    const availableChallenges = researchChallenges.filter(c => 
      !completedChallenges.includes(c.id)
    );
    
    if (availableChallenges.length === 0) {
      setGameCompleted(true);
      return;
    }

    const challenge = availableChallenges[Math.floor(Math.random() * availableChallenges.length)];
    setCurrentChallenge(challenge);
    setShowExplanation(false);
    
    // Automatic question reading for new challenges
    if (!showNameInput && childName) {
      setTimeout(() => {
        speakText(`${childName}, here's an important climate research challenge! ${challenge.description} Look at all the evidence carefully and use your scientific thinking to find the right answer. What do you think?`);
      }, 500);
    }
  };

  const speakText = async (text: string) => {
    if (!soundEnabled || isSpeaking) return;
    
    // Stop any current audio
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    
    try {
      setIsSpeaking(true);
      const response = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          ageGroup: '8-12',
          personality: 'encouraging',
          speed: 0.95,
          voice: 'onyx'
        })
      });
      
      if (response.ok) {
        const audioBuffer = await response.arrayBuffer();
        const audio = new Audio();
        audio.src = URL.createObjectURL(new Blob([audioBuffer], { type: 'audio/mpeg' }));
        
        setCurrentAudio(audio);
        
        audio.onended = () => {
          setIsSpeaking(false);
          setCurrentAudio(null);
        };
        
        await audio.play();
      } else {
        console.log('TTS service unavailable');
        // Fallback: Show visual message when TTS fails
        toast({
          title: "🔊 Mya says:",
          description: text,
          duration: 4000,
        });
        setIsSpeaking(false);
      }
    } catch (error) {
      console.error('TTS error:', error);
      // Fallback: Show visual message when TTS fails
      toast({
        title: "🔊 Mya says:",
        description: text,
        duration: 4000,
      });
      setIsSpeaking(false);
    }
  };

  const handleAnswerChoice = (choice: string) => {
    if (!currentChallenge) return;

    const isCorrect = choice === currentChallenge.correct;
    
    if (isCorrect) {
      setScore(score + (currentLevel * 15));
      setStars(stars + 1);
      setShowCelebration(true);
      setShowExplanation(true);
      setQuestionHints(0);
      
      if (soundEnabled) {
        speakText(`Excellent research, ${childName}! ${currentChallenge.explanation} You're thinking like a real scientist!`);
      }
      
      toast({
        title: "🔬 Great Research!",
        description: `You analyzed the climate data correctly!`,
      });

      setCompletedChallenges(prev => [...prev, currentChallenge.id]);

      setTimeout(() => {
        setShowCelebration(false);
        if (completedChallenges.length + 1 >= researchChallenges.length) {
          setGameCompleted(true);
        } else {
          generateChallenge();
        }
      }, 4000);
    } else {
      if (soundEnabled) {
        speakText(`That's not quite right, ${childName}. Think about the evidence and try again. Scientists learn from every attempt!`);
      }
      
      toast({
        title: "Keep investigating!",
        description: "Look at the evidence more carefully and try again.",
        variant: "destructive"
      });
    }
  };

  const resetGame = () => {
    setCurrentLevel(1);
    setScore(0);
    setStars(0);
    setGameCompleted(false);
    setCompletedChallenges([]);
    setCurrentChallenge(null);
    setShowCelebration(false);
    setShowExplanation(false);
    setShowNameInput(true);
    setChildName('');
    setQuestionHints(0);
  };

  const handleNameSubmit = () => {
    if (childName.trim()) {
      // Save name and completion status to localStorage for future sessions
      localStorage.setItem('child_name', childName.trim());
      localStorage.setItem('completed_name_entry', 'true');
      setShowNameInput(false);
      
      // Show immediate welcome message
      toast({
        title: `Hello ${childName}! 🔬`,
        description: "Welcome to Climate Research Lab! Let's save our planet together!",
        duration: 4000,
      });
      
      // Comprehensive automatic introduction
      setTimeout(() => {
        speakText(`Hello ${childName}! Welcome to the Climate Change Researcher lab! I'm Mya, your AI research assistant. In this important mission, you'll analyze real climate data from around the world, check scientific facts, and help find solutions to protect our beautiful planet. Are you ready to become a climate scientist and help save the Earth?`);
      }, 500);
    }
  };

  const readCurrentQuestion = () => {
    if (currentChallenge) {
      const hints = [
        `${childName}, ${currentChallenge.description} Look at the evidence carefully and choose your answer.`,
        `Think like a scientist, ${childName}. What does the data tell you? Analyze it step by step.`,
        `Use your critical thinking skills, ${childName}. Consider all the evidence before making your conclusion.`
      ];
      
      const currentHint = Math.min(questionHints, hints.length - 1);
      
      // Show visual feedback immediately
      toast({
        title: "🔬 Research Challenge",
        description: hints[currentHint],
        duration: 3000,
      });
      
      speakText(hints[currentHint]);
      setQuestionHints(prev => prev + 1);
    }
  };

  const skipQuestion = () => {
    if (currentChallenge) {
      // Generate new challenge first
      generateChallenge();
      setQuestionHints(0);
      // Then speak (audio is optional)
      const name = childName || 'there';
      speakText(`That's okay ${name}! Let's try a different research challenge. Here's another climate mystery to solve!`);
    }
  };

  const goHome = () => {
    setLocation("/");
  };

  const getChallengeIcon = (type: string) => {
    switch (type) {
      case 'data-analysis':
        return <TrendingUp className="w-6 h-6" />;
      case 'fact-check':
        return <Search className="w-6 h-6" />;
      case 'solution-design':
        return <CheckCircle className="w-6 h-6" />;
      default:
        return <Star className="w-6 h-6" />;
    }
  };

  const renderDataVisualization = (data: ClimateData[]) => {
    return (
      <div className="space-y-4">
        {data.map((item, index) => (
          <Card key={item.id} className="bg-blue-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">{item.location}</h4>
                  <p className="text-sm text-gray-600">{item.year}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold">{item.temperature}°C</span>
                  {item.trend === 'up' && <TrendingUp className="w-5 h-5 text-red-500" />}
                  {item.trend === 'down' && <TrendingDown className="w-5 h-5 text-blue-500" />}
                </div>
              </div>
              <p className="text-sm mt-2 text-gray-700">{item.fact}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-green-50 to-emerald-100">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-blue-200 p-4">
        <div className="container mx-auto flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={goHome}
            className="flex items-center gap-2"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              Ages 8-12 • Level {currentLevel}
            </Badge>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold">{stars}</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 fill-red-400 text-red-400" />
              <span className="font-semibold">{score}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSoundEnabled(!soundEnabled)}
              data-testid="button-sound-toggle"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {showNameInput ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-md mx-auto"
          >
            <Card className="p-8 bg-gradient-to-br from-blue-200 to-green-200">
              <CardContent className="space-y-6">
                <div className="text-6xl">🔬</div>
                <h2 className="text-2xl font-bold text-blue-800">
                  Welcome to Climate Research!
                </h2>
                <p className="text-blue-700">
                  What's your name, future scientist?
                </p>
                <Input
                  type="text"
                  placeholder="Enter your name"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleNameSubmit()}
                  className="text-center text-lg"
                  data-testid="input-child-name"
                />
                <Button 
                  onClick={handleNameSubmit}
                  disabled={!childName.trim()}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 text-lg"
                  data-testid="button-start-researcher"
                >
                  Start My Research Journey!
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : gameCompleted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-md mx-auto"
          >
            <Card className="p-8 bg-gradient-to-br from-green-200 to-blue-200">
              <CardContent className="space-y-6">
                <div className="text-6xl">🔬</div>
                <h2 className="text-2xl font-bold text-green-800">
                  Climate Researcher!
                </h2>
                <p className="text-green-700">
                  You've mastered climate research! You earned {stars} stars and {score} points! You're ready to help solve climate challenges!
                </p>
                <div className="flex gap-2 justify-center">
                  <Button onClick={resetGame} className="bg-green-500 hover:bg-green-600">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Research Again
                  </Button>
                  <Button variant="outline" onClick={goHome}>
                    <Home className="w-4 h-4 mr-2" />
                    More Activities
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <>
            {/* Game Instructions */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <h1 className="text-4xl font-bold mb-4 text-blue-800">
                🔬 Climate Change Researcher 🌍
              </h1>
              <p className="text-lg text-blue-700 mb-4">
                Analyze real climate data, fact-check claims, and propose solutions to global challenges!
              </p>
              <Progress value={(stars / researchChallenges.length) * 100} className="w-full max-w-md mx-auto" />
            </motion.div>

            {currentChallenge && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto space-y-6"
              >
                {/* Challenge Header */}
                <Card className="bg-gradient-to-r from-blue-50 to-green-50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      {getChallengeIcon(currentChallenge.type)}
                      <div>
                        <h2 className="text-xl font-bold text-blue-800">
                          {currentChallenge.title}
                        </h2>
                        <p className="text-blue-700">
                          {currentChallenge.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Challenge Content */}
                <Card className="bg-white shadow-lg">
                  <CardContent className="p-8">
                    {/* Data Visualization for data-analysis type */}
                    {currentChallenge.type === 'data-analysis' && currentChallenge.data && (
                      <div className="mb-6">
                        <h3 className="text-lg font-semibold mb-4 text-gray-800">Climate Data</h3>
                        {renderDataVisualization(currentChallenge.data)}
                      </div>
                    )}

                    {/* Claim for fact-check type */}
                    {currentChallenge.type === 'fact-check' && currentChallenge.claim && (
                      <div className="mb-6 p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-400">
                        <h3 className="text-lg font-semibold mb-2 text-gray-800">Claim to Verify:</h3>
                        <p className="text-gray-700 italic">"{currentChallenge.claim}"</p>
                      </div>
                    )}

                    {/* Control Buttons */}
                    <div className="flex justify-center gap-2 mb-6">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={readCurrentQuestion}
                        disabled={isSpeaking}
                        className="flex items-center gap-1 bg-blue-50 hover:bg-blue-100"
                        data-testid="button-read-question"
                      >
                        <Play className="w-4 h-4" />
                        Listen to Question
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={skipQuestion}
                        className="flex items-center gap-1 bg-gray-50 hover:bg-gray-100"
                        data-testid="button-skip-question"
                      >
                        <SkipForward className="w-4 h-4" />
                        Skip Challenge
                      </Button>
                      {questionHints > 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={readCurrentQuestion}
                          disabled={isSpeaking}
                          className="flex items-center gap-1 bg-yellow-50 hover:bg-yellow-100"
                          data-testid="button-hint"
                        >
                          <Lightbulb className="w-4 h-4" />
                          Research Hint
                        </Button>
                      )}
                    </div>

                    {/* Answer Options */}
                    <div className="space-y-3">
                      {currentChallenge.options.map((option, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="lg"
                          className="w-full text-left justify-start p-4 hover:bg-blue-50"
                          onClick={() => handleAnswerChoice(option)}
                          data-testid={`option-${index}`}
                        >
                          <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-800 text-sm font-semibold flex items-center justify-center mr-3">
                            {String.fromCharCode(65 + index)}
                          </span>
                          {option}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Explanation */}
                {showExplanation && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-3">
                          <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                          <div>
                            <h3 className="text-lg font-semibold mb-2 text-green-800">
                              Research Explanation
                            </h3>
                            <p className="text-green-700">
                              {currentChallenge.explanation}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Voice Interaction Widget */}
            <div className="fixed bottom-4 right-4 z-40">
              <VoiceInteractionWidget
                ageGroup="8-12"
                tier="free"
                context="Climate Change Researcher"
                country="Global"
                expectedWords={["climate", "temperature", "data", "research", "analysis", "true", "false", "evidence"]}
              />
            </div>

            {/* Celebration Animation */}
            <AnimatePresence>
              {showCelebration && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  className="fixed inset-0 flex items-center justify-center pointer-events-none z-50"
                >
                  <div className="text-8xl">🔬</div>
                  <div className="text-8xl">⭐</div>
                  <div className="text-8xl">🌍</div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
}