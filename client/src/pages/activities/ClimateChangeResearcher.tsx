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
    id: "arctic-1990",
    location: "Arctic Ocean",
    year: 1990,
    temperature: -2.8,
    trend: 'up',
    fact: "Arctic baseline temperature from 1990 for comparison",
    isReal: true
  },
  {
    id: "arctic-2010",
    location: "Arctic Ocean", 
    year: 2010,
    temperature: -1.9,
    trend: 'up',
    fact: "Arctic warming accelerated between 1990-2010",
    isReal: true
  },
  {
    id: "arctic-2023",
    location: "Arctic Ocean",
    year: 2023,
    temperature: -1.2,
    trend: 'up',
    fact: "Arctic sea ice extent reached near-record lows showing clear warming trend over 30+ years",
    isReal: true
  }
];

const researchChallenges: ResearchChallenge[] = [
  {
    id: "data-1",
    type: "data-analysis",
    title: "Temperature Trend Analysis",
    description: "Look at this Arctic temperature data from 1990 to 2023. What trend do you see over time?",
    data: climateDataSets.slice(0, 3), // Show multiple data points for better analysis
    options: ["Temperature is rising", "Temperature is falling", "Temperature is stable"],
    correct: "Temperature is rising",
    explanation: "The data shows Arctic temperatures have risen 1.6°C from 1990 to 2023, demonstrating clear climate change warming trends over time."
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
  const [skipCount, setSkipCount] = useState(0);
  const [isSkipping, setIsSkipping] = useState(false);
  const [showEmailCapture, setShowEmailCapture] = useState(false);
  const [parentEmail, setParentEmail] = useState('');
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);

  // Email validation function
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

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
        speakText(`Welcome back ${savedName}! I'm your dedicated climate research assistant! Ready to investigate more climate mysteries and analyze important scientific data? Here's how to be a great researcher: Look at the data carefully, read the evidence, and choose the best answer! If you need help, look for the colorful buttons: the BLUE button lets you hear the question again, the ORANGE button skips to a new challenge, and the YELLOW button gives you research hints. We have fascinating new challenges that will help us better understand and protect our planet!`);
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
    
    // Automatic question reading for ALL new challenges (including returning users)
    if (childName && soundEnabled) {
      setTimeout(() => {
        // Use the challenge parameter directly to avoid race conditions
        let fullQuestionText = `${childName}, here's your next climate research challenge: ${challenge.title}. ${challenge.description}`;
        
        // Add specific content based on challenge type
        if (challenge.type === 'fact-check' && challenge.claim) {
          fullQuestionText += ` The claim to verify is: ${challenge.claim}. Is this climate claim true or false?`;
        } else if (challenge.type === 'data-analysis' && challenge.data) {
          fullQuestionText += ` Look at the climate data carefully and analyze what it tells us about our planet.`;
        } else if (challenge.type === 'solution-design') {
          fullQuestionText += ` Think about the best solutions to help fight climate change.`;
        }
        
        // Add the multiple choice options with A, B, C format
        if (challenge.options && challenge.options.length > 0) {
          fullQuestionText += ` Your answer choices are: `;
          challenge.options.forEach((option, index) => {
            const letter = String.fromCharCode(65 + index); // A, B, C, D...
            fullQuestionText += `${letter}: ${option}. `;
          });
        }
        
        fullQuestionText += ` Look at all the evidence carefully and use your scientific thinking to find the right answer.`;
        
        speakText(fullQuestionText);
      }, 1500);
    }
  };

  const speakText = async (text: string) => {
    if (!soundEnabled || isSpeaking) return;
    
    try {
      setIsSpeaking(true);
      
      // Always show visual feedback immediately  
      toast({
        title: "🔊 Climate Assistant says:",
        description: text,
        duration: 5000,
      });
      
      // Try UK accent voice for consistent British pronunciation
      try {
        const response = await fetch('/api/voice/uk-voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            personality: 'encouraging',
            accent: 'british'
          })
        });
        
        if (response.ok && response.status !== 206) {
          const audioBuffer = await response.arrayBuffer();
          const audio = new Audio();
          audio.src = URL.createObjectURL(new Blob([audioBuffer], { type: 'audio/mpeg' }));
          
          // Store reference to current audio for pausing
          setCurrentAudio(audio);
          
          audio.onended = () => {
            setIsSpeaking(false);
            setCurrentAudio(null);
          };
          
          audio.onerror = () => {
            setIsSpeaking(false);
            setCurrentAudio(null);
          };
          
          await audio.play();
          return; // Successfully used OpenAI TTS
        } else if (response.status === 206) {
          // Server indicates browser fallback should be used
          console.log('OpenAI TTS unavailable, using browser voice');
          // Continue to browser fallback below
        }
      } catch (apiError) {
        console.log('OpenAI TTS unavailable, using browser voice');
      }
      
      // Fallback to browser-based speech
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.95;
        utterance.pitch = 1.0;
        utterance.volume = 0.8;
        
        // Use a professional voice if available
        const voices = speechSynthesis.getVoices();
        const professionalVoice = voices.find(voice => 
          voice.name.toLowerCase().includes('female') || 
          voice.name.toLowerCase().includes('woman') ||
          voice.name.toLowerCase().includes('aria') ||
          voice.name.toLowerCase().includes('eva')
        );
        if (professionalVoice) {
          utterance.voice = professionalVoice;
        }
        
        utterance.onend = () => {
          setIsSpeaking(false);
        };
        
        utterance.onerror = () => {
          setIsSpeaking(false);
        };
        
        speechSynthesis.speak(utterance);
      } else {
        setIsSpeaking(false);
      }
      
    } catch (error) {
      console.error('Speech error:', error);
      setIsSpeaking(false);
    }
  };

  const handleAnswerChoice = (choice: string) => {
    if (!currentChallenge) return;

    // Stop any current speech immediately when user answers
    if (isSpeaking) {
      if (currentAudio) {
        currentAudio.pause();
        setCurrentAudio(null);
      }
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    }

    const isCorrect = choice === currentChallenge.correct;
    
    if (isCorrect) {
      const newStars = stars + 1;
      const newCompletedChallenges = [...completedChallenges, currentChallenge.id];
      
      setScore(score + (currentLevel * 15));
      setStars(newStars);
      setShowCelebration(true);
      setShowExplanation(true);
      setQuestionHints(0);
      setCompletedChallenges(newCompletedChallenges);
      
      if (soundEnabled) {
        speakText(`Excellent research, ${childName}! ${currentChallenge.explanation} You're thinking like a real scientist!`);
      }
      
      toast({
        title: "🔬 Great Research!",
        description: `You analyzed the climate data correctly!`,
      });

      setTimeout(() => {
        setShowCelebration(false);
        setShowExplanation(false);
        if (newCompletedChallenges.length >= researchChallenges.length) {
          setGameCompleted(true);
        } else {
          generateChallenge();
          // Don't auto-read next question - let user control when to listen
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
      
      // Comprehensive automatic introduction with instructions
      setTimeout(() => {
        speakText(`Hello ${childName}! Welcome to the Climate Change Research Lab! I'm Onyx, your dedicated climate research assistant! In this important mission, you'll analyze real climate data, fact-check environmental claims, and propose solutions to protect our planet. Here's how to be a great researcher: Look at the data carefully, read the evidence, and choose the best answer based on science! If you need help, look for the colorful buttons: the BLUE button lets you hear the question again, the ORANGE button skips to a new challenge, and the YELLOW button gives you research hints. You'll be a real climate scientist! Are you ready to help save our Earth?`);
        
        // Then ask about first challenge after instructions
        setTimeout(() => {
          if (currentChallenge) {
            let fullQuestionText = `Let's start with your first research challenge! ${currentChallenge.description}`;
            
            // Add specific content based on challenge type
            if (currentChallenge.type === 'fact-check' && currentChallenge.claim) {
              fullQuestionText += ` The claim to verify is: ${currentChallenge.claim}. Is this climate claim true or false?`;
            } else if (currentChallenge.type === 'data-analysis' && currentChallenge.data) {
              fullQuestionText += ` Look at the climate data carefully and analyze what it tells us about our planet.`;
            } else if (currentChallenge.type === 'solution-design') {
              fullQuestionText += ` Think about the best solutions to help fight climate change.`;
            }
            
            // Add the multiple choice options with A, B, C format
            if (currentChallenge.options && currentChallenge.options.length > 0) {
              fullQuestionText += ` Your options are: `;
              currentChallenge.options.forEach((option, index) => {
                const letter = String.fromCharCode(65 + index); // A, B, C, D...
                fullQuestionText += `${letter}: ${option}. `;
              });
            }
            
            fullQuestionText += ` Look at all the evidence carefully and use your scientific thinking to find the right answer. What do you think?`;
            
            speakText(fullQuestionText);
          }
        }, 15000);
      }, 500);
    }
  };

  const readCurrentQuestion = () => {
    if (currentChallenge) {
      let fullQuestionText = `${childName}, here's your research challenge: ${currentChallenge.description}`;
      
      // Add specific content based on challenge type
      if (currentChallenge.type === 'fact-check' && currentChallenge.claim) {
        fullQuestionText += ` The claim to verify is: ${currentChallenge.claim}. Is this climate claim true or false?`;
      } else if (currentChallenge.type === 'data-analysis' && currentChallenge.data) {
        fullQuestionText += ` Look at the climate data carefully and analyze what it tells us about our planet.`;
      } else if (currentChallenge.type === 'solution-design') {
        fullQuestionText += ` Think about the best solutions to help fight climate change.`;
      }
      
      // Add the multiple choice options with A, B, C format
      if (currentChallenge.options && currentChallenge.options.length > 0) {
        fullQuestionText += ` Your options are: `;
        currentChallenge.options.forEach((option, index) => {
          const letter = String.fromCharCode(65 + index); // A, B, C, D...
          fullQuestionText += `${letter}: ${option}. `;
        });
      }
      
      fullQuestionText += ` Look at all the evidence carefully and use your scientific thinking to find the right answer.`;
      
      // Show visual feedback immediately
      toast({
        title: "🔬 Research Challenge",
        description: fullQuestionText,
        duration: 6000,
      });
      
      speakText(fullQuestionText);
    }
  };

  const giveHint = () => {
    if (currentChallenge) {
      const researchHints = {
        'data-analysis': [
          `${childName}, look at the temperature trends in the data. Do you see if temperatures are going up or down over time?`,
          `Think like a scientist, ${childName}. What story do these numbers tell about climate change?`,
          `Look carefully at the evidence, ${childName}. The data shows clear patterns about our planet's temperature.`
        ],
        'fact-check': [
          `${childName}, think about what you know about climate science. What does the evidence say about this claim?`,
          `Use your critical thinking, ${childName}. Does this statement match what scientists have observed?`,
          `Consider the scientific evidence, ${childName}. What do climate researchers tell us about this topic?`
        ],
        'solution-design': [
          `${childName}, think about solutions that could really help our planet. What actions make the biggest difference?`,
          `Consider practical solutions, ${childName}. What can people and governments do to fight climate change?`,
          `Think about effective climate action, ${childName}. Which solution would have the most positive impact?`
        ]
      };
      
      const hints = researchHints[currentChallenge.type] || researchHints['data-analysis'];
      const currentHint = Math.min(questionHints, hints.length - 1);
      
      // Show visual feedback immediately
      toast({
        title: "💡 Research Hint",
        description: hints[currentHint],
        duration: 4000,
      });
      
      speakText(hints[currentHint]);
      setQuestionHints(prev => prev + 1);
    }
  };

  const skipQuestion = () => {
    // Stop any current speech immediately when user skips
    if (isSpeaking) {
      if (currentAudio) {
        currentAudio.pause();
        setCurrentAudio(null);
      }
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    }

    const newSkipCount = skipCount + 1;
    setSkipCount(newSkipCount);
    
    // If user skips 3 times quickly, assume they want to skip to end
    if (newSkipCount >= 3) {
      setIsSkipping(true);
      setSoundEnabled(false); // Mute voice AI
      
      // Complete the activity immediately
      setCompletedChallenges(researchChallenges.map(c => c.id));
      setGameCompleted(true);
      setScore(researchChallenges.length * 10);
      setStars(researchChallenges.length);
      
      toast({
        title: "Activity Completed! 🎯",
        description: "Great! Let's move to the next step.",
        duration: 3000,
      });
      return;
    }
    
    if (currentChallenge && !isSkipping) {
      // Generate new challenge first
      generateChallenge();
      setQuestionHints(0);
      // Then speak (audio is optional)
      const name = childName || 'there';
      speakText(`That's okay ${name}! Let's try a different research challenge. Here's another climate mystery to solve!`);
    }
  };

  const goHome = () => {
    setLocation("/child-learning");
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
        {/* Table Header */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="text-lg font-semibold mb-3 text-gray-800">Climate Data Analysis Table</h4>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-100">
                  <th className="border border-gray-300 p-3 text-left font-semibold">Location</th>
                  <th className="border border-gray-300 p-3 text-left font-semibold">Year</th>
                  <th className="border border-gray-300 p-3 text-left font-semibold">Temperature</th>
                  <th className="border border-gray-300 p-3 text-left font-semibold">Trend</th>
                  <th className="border border-gray-300 p-3 text-left font-semibold">Key Facts</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, index) => (
                  <tr key={item.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="border border-gray-300 p-3 font-medium">{item.location}</td>
                    <td className="border border-gray-300 p-3">{item.year}</td>
                    <td className="border border-gray-300 p-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold">{item.temperature}°C</span>
                        {item.trend === 'up' && <TrendingUp className="w-4 h-4 text-red-500" />}
                        {item.trend === 'down' && <TrendingDown className="w-4 h-4 text-blue-500" />}
                      </div>
                    </td>
                    <td className="border border-gray-300 p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        item.trend === 'up' ? 'bg-red-100 text-red-700' :
                        item.trend === 'down' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {item.trend === 'up' ? '↗ Rising' : item.trend === 'down' ? '↘ Falling' : '→ Stable'}
                      </span>
                    </td>
                    <td className="border border-gray-300 p-3 text-sm">{item.fact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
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
              onClick={() => {
                if (isSpeaking || soundEnabled) {
                  // Stop any current speech and pause voice
                  if (currentAudio) {
                    currentAudio.pause();
                    setCurrentAudio(null);
                  }
                  if (window.speechSynthesis && window.speechSynthesis.speaking) {
                    window.speechSynthesis.cancel();
                  }
                  setIsSpeaking(false);
                }
                setSoundEnabled(!soundEnabled);
              }}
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
                
                {!showEmailCapture ? (
                  <>
                    <div className="bg-blue-50 p-4 rounded-lg mb-4">
                      <p className="text-blue-800 text-sm mb-3">
                        🎉 Amazing work! Ready to unlock more activities and track progress?
                      </p>
                      <Button 
                        onClick={() => setShowEmailCapture(true)}
                        className="bg-blue-500 hover:bg-blue-600 text-white w-full mb-2"
                      >
                        Get Full Access - Sign Up
                      </Button>
                    </div>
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
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center mb-4">
                      <h3 className="text-lg font-semibold text-blue-800 mb-2">
                        Unlock the Full Experience!
                      </h3>
                      <p className="text-blue-700 text-sm">
                        Enter your email to access all activities, track progress, and choose your subscription.
                      </p>
                    </div>
                    <div className="space-y-3">
                      <input
                        type="email"
                        placeholder="Enter parent's email address"
                        value={parentEmail}
                        onChange={(e) => setParentEmail(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        data-testid="parent-email-input"
                      />
                      <Button 
                        onClick={async () => {
                          if (isValidEmail(parentEmail)) {
                            // Store email and navigate to subscription
                            localStorage.setItem('parent_email', parentEmail);
                            
                            // Notify backend about email capture
                            try {
                              await fetch('/api/onboarding/track', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  event: 'email_captured',
                                  data: {
                                    email: parentEmail,
                                    activityContext: 'Climate Change Researcher',
                                    achievement: `${stars} stars earned`,
                                    sessionId: localStorage.getItem('session_id') || 'anonymous'
                                  }
                                })
                              });
                            } catch (error) {
                              console.error('Failed to track email capture:', error);
                            }
                            
                            toast({
                              title: "Email Saved! 📧",
                              description: "Redirecting to choose your plan...",
                              duration: 2000,
                            });
                            setTimeout(() => {
                              setLocation('/pricing');
                            }, 1500);
                          } else {
                            toast({
                              title: "Invalid Email",
                              description: "Please enter a valid email address (e.g., parent@example.com)",
                              variant: "destructive"
                            });
                          }
                        }}
                        disabled={!isValidEmail(parentEmail)}
                        className="bg-blue-500 hover:bg-blue-600 text-white w-full"
                      >
                        Continue to Choose Plan
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => setShowEmailCapture(false)}
                        className="w-full"
                      >
                        Back to Activities
                      </Button>
                    </div>
                  </div>
                )}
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

                    {/* Control Buttons - Color Coded for Children */}
                    <div className="flex justify-center gap-3 mb-6 flex-wrap">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={readCurrentQuestion}
                        disabled={isSpeaking}
                        className="flex items-center gap-2 bg-blue-100 hover:bg-blue-200 border-blue-300 text-blue-800 font-semibold px-4 py-2"
                        data-testid="button-read-question"
                      >
                        <Volume2 className="w-5 h-5" />
                        🔵 Listen Again
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={skipQuestion}
                        className="flex items-center gap-2 bg-orange-100 hover:bg-orange-200 border-orange-300 text-orange-800 font-semibold px-4 py-2"
                        data-testid="button-skip-question"
                      >
                        <SkipForward className="w-5 h-5" />
                        🟠 Skip Challenge
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={giveHint}
                        disabled={isSpeaking}
                        className="flex items-center gap-2 bg-yellow-100 hover:bg-yellow-200 border-yellow-300 text-yellow-800 font-semibold px-4 py-2"
                        data-testid="button-hint"
                      >
                        <Lightbulb className="w-5 h-5" />
                        🟡 Research Hint
                      </Button>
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
                          disabled={isSpeaking && false} // Allow clicking even during speech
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