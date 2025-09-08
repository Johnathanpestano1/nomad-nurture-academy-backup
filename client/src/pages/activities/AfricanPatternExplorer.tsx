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
  Palette,
  Target,
  Play,
  SkipForward,
  Lightbulb
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

interface Pattern {
  id: string;
  name: string;
  culture: string;
  colors: string[];
  shapes: string[];
  sequence: string[];
  description: string;
  difficulty: number;
}

interface PatternChallenge {
  id: string;
  pattern: Pattern;
  missing: number;
  options: string[];
  correct: string;
}

const africanPatterns: Pattern[] = [
  {
    id: "kente",
    name: "Kente Cloth",
    culture: "Ghanaian",
    colors: ["#FFD700", "#FF4500", "#228B22", "#000000"],
    shapes: ["▬", "◆", "▲", "■"],
    sequence: ["▬", "◆", "▬", "◆", "▬"],
    description: "Royal cloth with geometric patterns representing wisdom and strength",
    difficulty: 1
  },
  {
    id: "mudcloth",
    name: "Mudcloth",
    culture: "Malian", 
    colors: ["#8B4513", "#DEB887", "#000000", "#FFFFFF"],
    shapes: ["○", "✕", "△", "▢"],
    sequence: ["○", "✕", "△", "○", "✕", "△"],
    description: "Traditional fabric painted with mud and natural dyes",
    difficulty: 2
  },
  {
    id: "adinkra",
    name: "Adinkra Symbols",
    culture: "Akan",
    colors: ["#000000", "#8B0000", "#DAA520"],
    shapes: ["✦", "⚡", "◈", "※"],
    sequence: ["✦", "⚡", "◈", "✦", "⚡", "◈"],
    description: "Symbols representing concepts and wisdom of West African culture",
    difficulty: 3
  }
];

export default function AfricanPatternExplorer() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentLevel, setCurrentLevel] = useState(1);
  const [currentChallenge, setCurrentChallenge] = useState<PatternChallenge | null>(null);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [completedPatterns, setCompletedPatterns] = useState<string[]>([]);
  const [childName, setChildName] = useState('');
  const [showNameInput, setShowNameInput] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [questionHints, setQuestionHints] = useState(0);
  const [skipCount, setSkipCount] = useState(0);
  const [isSkipping, setIsSkipping] = useState(false);
  const [showEmailCapture, setShowEmailCapture] = useState(false);
  const [parentEmail, setParentEmail] = useState('');

  // Email validation function
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };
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
        speakText(`Welcome back ${savedName}! I'm Nova, your energetic pattern explorer! Ready to discover more fascinating African patterns? Here's how to play: Look at the colorful patterns and find which shape is missing! If you need help, look for the colorful buttons: the BLUE button lets you hear the question again, the ORANGE button skips to a new pattern, and the YELLOW button gives you a helpful hint. We have amazing new designs to discover from different cultures. Let's dive into the world of beautiful patterns together!`);
      }, 1000);
    }
    // For new users or first time accessing activities, always show name input
  }, []);

  const generateChallenge = () => {
    const availablePatterns = africanPatterns.filter(p => 
      p.difficulty <= currentLevel && !completedPatterns.includes(p.id)
    );
    
    if (availablePatterns.length === 0) {
      if (currentLevel >= 3) {
        setGameCompleted(true);
        return;
      } else {
        setCurrentLevel(prev => prev + 1);
        setCompletedPatterns([]);
        return;
      }
    }

    const pattern = availablePatterns[Math.floor(Math.random() * availablePatterns.length)];
    const missingIndex = Math.floor(Math.random() * pattern.sequence.length);
    const correct = pattern.sequence[missingIndex];
    
    // Generate options including the correct answer
    const allShapes = Array.from(new Set(africanPatterns.flatMap(p => p.shapes)));
    const wrongOptions = allShapes.filter(s => s !== correct).slice(0, 2);
    const options = [correct, ...wrongOptions].sort(() => Math.random() - 0.5);

    const newChallenge = {
      id: `${pattern.id}-${Date.now()}`,
      pattern,
      missing: missingIndex,
      options,
      correct
    };
    
    setCurrentChallenge(newChallenge);
    
    // Automatic question reading for ALL new challenges (including returning users)
    if (childName && soundEnabled) {
      setTimeout(() => {
        // Use the newChallenge parameter directly to avoid race conditions
        let fullQuestionText = `${childName}, here's your next pattern challenge! This is a beautiful ${newChallenge.pattern.name} pattern from ${newChallenge.pattern.culture} culture. Look carefully at the sequence and tell me: what comes next in this amazing pattern?`;
        
        // Add the multiple choice options with A, B, C format
        if (newChallenge.options && newChallenge.options.length > 0) {
          fullQuestionText += ` Your options are: `;
          newChallenge.options.forEach((option, index) => {
            const letter = String.fromCharCode(65 + index); // A, B, C, D...
            fullQuestionText += `${letter}: ${option}. `;
          });
        }
        
        fullQuestionText += ` What do you think comes next?`;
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
        title: "🔊 Nova says:",
        description: text,
        duration: 5000,
      });
      
      // Try OpenAI TTS first for high-quality voice
      try {
        const response = await fetch('/api/voice/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            ageGroup: '5-7',
            personality: 'energetic',
            speed: 0.9,
            voice: 'nova'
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
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        utterance.volume = 0.8;
        
        // Use a child-friendly voice if available
        const voices = speechSynthesis.getVoices();
        const energeticVoice = voices.find(voice => 
          voice.name.toLowerCase().includes('female') || 
          voice.name.toLowerCase().includes('woman') ||
          voice.name.toLowerCase().includes('zira') ||
          voice.name.toLowerCase().includes('hazel')
        );
        if (energeticVoice) {
          utterance.voice = energeticVoice;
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

  const handlePatternChoice = (choice: string) => {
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
      setScore(score + (currentLevel * 10));
      setStars(stars + 1);
      setShowCelebration(true);
      setQuestionHints(0);
      
      if (soundEnabled) {
        speakText(`Excellent work, ${childName}! You completed the ${currentChallenge.pattern.name} pattern from ${currentChallenge.pattern.culture} culture! You're becoming a pattern master!`);
      }
      
      toast({
        title: "🎨 Perfect Pattern!",
        description: `You mastered the ${currentChallenge.pattern.name} from ${currentChallenge.pattern.culture} culture!`,
      });

      setCompletedPatterns(prev => [...prev, currentChallenge.pattern.id]);

      setTimeout(() => {
        setShowCelebration(false);
        generateChallenge();
        // Auto-start reading the next question
        setTimeout(() => {
          if (soundEnabled) {
            readCurrentQuestion();
          }
        }, 1000);
      }, 3000);
    } else {
      if (soundEnabled) {
        speakText(`Try again, ${childName}! Look at the pattern carefully and find what comes next. You can do it!`);
      }
      
      toast({
        title: "Keep trying!",
        description: "Look at the pattern sequence and try to find what comes next.",
        variant: "destructive"
      });
    }
  };

  const resetGame = () => {
    setCurrentLevel(1);
    setScore(0);
    setStars(0);
    setGameCompleted(false);
    setCompletedPatterns([]);
    setCurrentChallenge(null);
    setShowCelebration(false);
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
        title: `Hello ${childName}! 🎨`,
        description: "Welcome to African Pattern Explorer! Let's discover amazing designs together!",
        duration: 4000,
      });
      
      // Comprehensive automatic introduction with instructions
      setTimeout(() => {
        speakText(`Hello ${childName}! Welcome to the African Pattern Explorer! I'm Nova, your energetic pattern detective! In this exciting adventure, you'll discover the beautiful patterns from African cultures and learn about their special meanings. Here's how to play: Look at the colorful patterns and find which shape is missing! Each pattern tells a story and has been used for hundreds of years! If you need help, look for the colorful buttons: the BLUE button lets you hear the question again, the ORANGE button skips to a new pattern, and the YELLOW button gives you a helpful hint. Are you ready to become a pattern detective and explore amazing African designs?`);
        
        // Then ask about first pattern after instructions
        setTimeout(() => {
          if (currentChallenge) {
            let fullQuestionText = `Let's start with your first pattern! This is a ${currentChallenge.pattern.name} pattern from ${currentChallenge.pattern.culture} culture. Look carefully at the sequence and tell me: what shape comes next in this beautiful pattern?`;
            
            // Add the multiple choice options with A, B, C format
            if (currentChallenge.options && currentChallenge.options.length > 0) {
              fullQuestionText += ` Your options are: `;
              currentChallenge.options.forEach((option, index) => {
                const letter = String.fromCharCode(65 + index); // A, B, C, D...
                fullQuestionText += `${letter}: ${option}. `;
              });
            }
            
            fullQuestionText += ` What do you think comes next?`;
            speakText(fullQuestionText);
          }
        }, 15000);
      }, 500);
    }
  };

  const readCurrentQuestion = () => {
    if (currentChallenge) {
      let fullQuestionText = `${childName}, look at this ${currentChallenge.pattern.name} pattern from ${currentChallenge.pattern.culture} culture. What comes next in the sequence?`;
      
      // Add the multiple choice options with A, B, C format
      if (currentChallenge.options && currentChallenge.options.length > 0) {
        fullQuestionText += ` Your options are: `;
        currentChallenge.options.forEach((option, index) => {
          const letter = String.fromCharCode(65 + index); // A, B, C, D...
          fullQuestionText += `${letter}: ${option}. `;
        });
      }
      
      fullQuestionText += ` What do you think comes next?`;
      
      // Show visual feedback immediately
      toast({
        title: `${currentChallenge.pattern.name} Pattern`,
        description: fullQuestionText,
        duration: 5000,
      });
      
      speakText(fullQuestionText);
      setQuestionHints(prev => prev + 1);
    }
  };

  const skipQuestion = () => {
    const newSkipCount = skipCount + 1;
    setSkipCount(newSkipCount);
    
    // If user skips 3 times quickly, assume they want to skip to end
    if (newSkipCount >= 3) {
      setIsSkipping(true);
      setSoundEnabled(false); // Mute voice AI
      
      // Complete the activity immediately
      setCompletedPatterns(africanPatterns.map(p => p.id));
      setGameCompleted(true);
      setScore(africanPatterns.length * 10);
      setStars(africanPatterns.length);
      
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
      speakText(`That's okay ${name}! Let's try a new pattern. Here's another beautiful design to explore!`);
    }
  };

  const goHome = () => {
    setLocation("/");
  };

  const renderPattern = (pattern: Pattern, hiddenIndex?: number) => {
    return (
      <div className="flex items-center justify-center gap-2 flex-wrap">
        {pattern.sequence.map((shape, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className={`w-12 h-12 flex items-center justify-center text-2xl font-bold rounded-lg border-2 ${
              hiddenIndex === index 
                ? 'bg-gray-200 border-dashed border-gray-400' 
                : 'bg-white border-gray-300'
            }`}
            style={hiddenIndex === index ? {} : { 
              color: pattern.colors[index % pattern.colors.length],
              borderColor: pattern.colors[index % pattern.colors.length]
            }}
          >
            {hiddenIndex === index ? '?' : shape}
          </motion.div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-100 via-orange-50 to-red-100">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-amber-200 p-4">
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
            <Badge variant="secondary" className="bg-amber-100 text-amber-800">
              Ages 5-7 • Level {currentLevel}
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
            <Card className="p-8 bg-gradient-to-br from-amber-200 to-orange-200">
              <CardContent className="space-y-6">
                <div className="text-6xl">🎨</div>
                <h2 className="text-2xl font-bold text-amber-800">
                  Welcome to Pattern Explorer!
                </h2>
                <p className="text-amber-700">
                  What's your name, young artist?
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
                  className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-3 text-lg"
                  data-testid="button-start-explorer"
                >
                  Start My Pattern Adventure!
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
            <Card className="p-8 bg-gradient-to-br from-yellow-200 to-orange-200">
              <CardContent className="space-y-6">
                <div className="text-6xl">🎨</div>
                <h2 className="text-2xl font-bold text-orange-800">
                  Pattern Master!
                </h2>
                <p className="text-orange-700">
                  You've mastered African cultural patterns! You earned {stars} stars and {score} points!
                </p>
                
                {!showEmailCapture ? (
                  <>
                    <div className="bg-orange-50 p-4 rounded-lg mb-4">
                      <p className="text-orange-800 text-sm mb-3">
                        🎉 Fantastic exploration! Ready to unlock more cultural adventures?
                      </p>
                      <Button 
                        onClick={() => setShowEmailCapture(true)}
                        className="bg-orange-500 hover:bg-orange-600 text-white w-full mb-2"
                      >
                        Get Full Access - Sign Up
                      </Button>
                    </div>
                    <div className="flex gap-2 justify-center">
                      <Button onClick={resetGame} className="bg-orange-500 hover:bg-orange-600">
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Explore Again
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
                      <h3 className="text-lg font-semibold text-orange-800 mb-2">
                        Unlock the Full Experience!
                      </h3>
                      <p className="text-orange-700 text-sm">
                        Enter your email to access all activities, track progress, and choose your subscription.
                      </p>
                    </div>
                    <div className="space-y-3">
                      <input
                        type="email"
                        placeholder="Enter parent's email address"
                        value={parentEmail}
                        onChange={(e) => setParentEmail(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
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
                                  data: { email: parentEmail, activity: 'african-pattern-explorer' }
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
                        className="bg-orange-500 hover:bg-orange-600 text-white w-full"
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
              <h1 className="text-4xl font-bold mb-4 text-amber-800">
                🎨 African Pattern Explorer 🌍
              </h1>
              <p className="text-lg text-amber-700 mb-4">
                Discover the beauty of African patterns! Find the missing piece to complete each design.
              </p>
              <Progress value={(stars / 9) * 100} className="w-full max-w-md mx-auto" />
            </motion.div>

            {currentChallenge && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto space-y-6"
              >
                {/* Pattern Information */}
                <Card className="bg-gradient-to-r from-amber-50 to-orange-50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <Palette className="w-8 h-8 text-amber-600" />
                      <div>
                        <h2 className="text-xl font-bold text-amber-800">
                          {currentChallenge.pattern.name}
                        </h2>
                        <p className="text-amber-700">
                          {currentChallenge.pattern.culture} • {currentChallenge.pattern.description}
                        </p>
                      </div>
                    </div>
                    
                    {/* Color Palette */}
                    <div className="flex gap-2 mb-4">
                      {currentChallenge.pattern.colors.map((color, index) => (
                        <div
                          key={index}
                          className="w-6 h-6 rounded-full border-2 border-white shadow-md"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Pattern Challenge */}
                <Card className="bg-white shadow-lg">
                  <CardContent className="p-8">
                    <div className="text-center mb-6">
                      <div className="flex items-center justify-center gap-2 mb-4">
                        <Target className="w-6 h-6 text-amber-600" />
                        <h3 className="text-lg font-semibold">Complete the Pattern</h3>
                      </div>
                      
                      {renderPattern(currentChallenge.pattern, currentChallenge.missing)}
                    </div>

                    <div className="text-center">
                      <p className="text-gray-600 mb-4">What comes next in this pattern?</p>
                      
                      {/* Control Buttons - Color Coded for Children */}
                      <div className="flex justify-center gap-3 mb-4 flex-wrap">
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
                          🟠 Skip Pattern
                        </Button>
                        {questionHints > 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={readCurrentQuestion}
                            disabled={isSpeaking}
                            className="flex items-center gap-2 bg-yellow-100 hover:bg-yellow-200 border-yellow-300 text-yellow-800 font-semibold px-4 py-2"
                            data-testid="button-hint"
                          >
                            <Lightbulb className="w-5 h-5" />
                            🟡 Get Hint
                          </Button>
                        )}
                      </div>
                      
                      <div className="flex gap-4 justify-center">
                        {currentChallenge.options.map((option, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="lg"
                            className="w-16 h-16 text-2xl hover:bg-amber-100"
                            onClick={() => handlePatternChoice(option)}
                            data-testid={`option-${index}`}
                            style={{ 
                              color: currentChallenge.pattern.colors[currentChallenge.missing % currentChallenge.pattern.colors.length],
                              borderColor: currentChallenge.pattern.colors[currentChallenge.missing % currentChallenge.pattern.colors.length]
                            }}
                          >
                            {option}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Cultural Learning */}
                <Card className="bg-gradient-to-r from-green-50 to-blue-50">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-2 text-green-800">
                      🌍 Cultural Connection
                    </h3>
                    <p className="text-green-700">
                      {currentChallenge.pattern.description}
                    </p>
                  </CardContent>
                </Card>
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
                  <div className="text-8xl">🎨</div>
                  <div className="text-8xl">⭐</div>
                  <div className="text-8xl">🌟</div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
}