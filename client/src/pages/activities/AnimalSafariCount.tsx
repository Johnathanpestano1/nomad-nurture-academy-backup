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
  Play,
  SkipForward,
  Lightbulb
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

interface Animal {
  id: string;
  name: string;
  emoji: string;
  sound: string;
  count: number;
  habitat: string;
  completed?: boolean;
}

const safariAnimals: Animal[] = [
  { id: "lion", name: "Lion", emoji: "🦁", sound: "Roar!", count: 0, habitat: "Savanna" },
  { id: "elephant", name: "Elephant", emoji: "🐘", sound: "Trumpet!", count: 0, habitat: "Plains" },
  { id: "zebra", name: "Zebra", emoji: "🦓", sound: "Neigh!", count: 0, habitat: "Grasslands" },
  { id: "giraffe", name: "Giraffe", emoji: "🦒", sound: "Hum!", count: 0, habitat: "Acacia Trees" },
  { id: "monkey", name: "Monkey", emoji: "🐵", sound: "Ooh ooh!", count: 0, habitat: "Trees" }
];

export default function AnimalSafariCount() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentLevel, setCurrentLevel] = useState(1);
  const [animals, setAnimals] = useState(safariAnimals);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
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
    // Initialize animals with random counts for current level
    const newAnimals = safariAnimals.map(animal => ({
      ...animal,
      count: Math.floor(Math.random() * Math.min(currentLevel + 2, 5)) + 1
    }));
    setAnimals(newAnimals);
    
    // Initialize speech synthesis voices
    if ('speechSynthesis' in window) {
      speechSynthesis.getVoices();
      // Ensure voices are loaded
      speechSynthesis.onvoiceschanged = () => {
        speechSynthesis.getVoices();
      };
    }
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
        speakText(`Welcome back ${savedName}! I'm your UK safari assistant! Ready for another amazing Animal Safari Count adventure? Here's how to play: Click any animal to hear their sound and see how many there are. Then click the number buttons to count them! If you need help, look for the colorful buttons: the BLUE button with the circle lets you hear the question again, the ORANGE button skips to a new animal, and the YELLOW button gives you a helpful hint. Pick any animal and let's start counting together!`);
      }, 1000);
    }
    // For new users or first time accessing activities, always show name input
  }, []);

  const handleAnimalClick = (animal: Animal) => {
    // Find the correct animal with updated count from state
    const currentAnimal = animals.find(a => a.id === animal.id) || animal;
    setSelectedAnimal(currentAnimal);
    setQuestionHints(0);
    
    // Show immediate visual feedback
    toast({
      title: `${currentAnimal.emoji} ${currentAnimal.name} selected!`,
      description: `Hi ${childName || 'friend'}, how many ${currentAnimal.name}s can you count?`,
      duration: 4000,
    });
    
    // Automatic and swift audio response when animal is selected
    setTimeout(() => {
      speakText(`You chose the ${currentAnimal.name}! Hi ${childName || 'friend'}, how many ${currentAnimal.name}s can you count?`);
    }, 100);
  };

  const speakText = async (text: string) => {
    if (!soundEnabled || isSpeaking) return;
    
    try {
      setIsSpeaking(true);
      
      // Always show visual feedback immediately
      toast({
        title: "🔊 UK Assistant says:",
        description: text,
        duration: 5000,
      });
      
      // Try OpenAI TTS first for high-quality voice
      try {
        const response = await fetch('/api/voice/uk-voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            personality: 'playful',
            accent: 'british'
          })
        });
        
        if (response.ok) {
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
        utterance.rate = 0.8;
        utterance.pitch = 1.2;
        utterance.volume = 0.8;
        
        // Use a child-friendly voice if available
        const voices = speechSynthesis.getVoices();
        const femaleVoice = voices.find(voice => 
          voice.name.toLowerCase().includes('female') || 
          voice.name.toLowerCase().includes('woman') ||
          voice.name.toLowerCase().includes('karen') ||
          voice.name.toLowerCase().includes('alice')
        );
        if (femaleVoice) {
          utterance.voice = femaleVoice;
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

  const handleCountAttempt = (guessedCount: number) => {
    if (!selectedAnimal) return;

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

    const isCorrect = guessedCount === selectedAnimal.count;
    
    if (isCorrect) {
      setScore(score + 10);
      setStars(stars + 1);
      setShowCelebration(true);
      
      const encouragingMessages = [
        `Excellent ${childName || 'friend'}! There are ${selectedAnimal.count} ${selectedAnimal.name}s! You're such a smart counter!`,
        `Amazing work ${childName || 'friend'}! You found all ${selectedAnimal.count} ${selectedAnimal.name}s! Keep going!`,
        `Fantastic ${childName || 'friend'}! You counted ${selectedAnimal.count} ${selectedAnimal.name}s perfectly! You're getting better!`
      ];
      const randomMessage = encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)];
      
      speakText(randomMessage);
      
      toast({
        title: "🎉 Perfect Count!",
        description: `Amazing! You found all ${selectedAnimal.count} ${selectedAnimal.name}s!`,
      });

      // Mark animal as completed
      setAnimals(prev => prev.map(a => 
        a.id === selectedAnimal.id ? { ...a, completed: true } : a
      ));

      setTimeout(() => {
        setShowCelebration(false);
        setSelectedAnimal(null);
        
        // Check if all animals are completed after this one
        const completedAnimals = animals.filter(a => a.completed).length + 1; // +1 for current completion
        
        if (completedAnimals >= animals.length) { // Complete all animals
          setTimeout(() => handleLevelComplete(), 1000);
        }
      }, 2000);
    } else {
      const encouragingMessages = [
        `Not quite ${childName || 'friend'}! Look again and count the ${selectedAnimal.name}s one by one. You can do it!`,
        `Try again ${childName || 'friend'}! Count each ${selectedAnimal.name} slowly. Point at each one!`,
        `Good try ${childName || 'friend'}! Look carefully at all the ${selectedAnimal.name}s and count again!`
      ];
      const randomMessage = encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)];
      
      speakText(randomMessage);
      
      toast({
        title: "Keep trying!",
        description: `Look carefully and count each ${selectedAnimal.name} one by one!`,
        variant: "destructive"
      });
    }
  };

  const handleLevelComplete = () => {
    if (currentLevel >= 3) {
      setGameCompleted(true);
      if (soundEnabled) {
        speakText("Amazing! You've completed the Safari Count adventure! You're a counting champion!");
      }
    } else {
      setCurrentLevel(prev => prev + 1);
      // Reset animals with new counts for next level
      const newAnimals = safariAnimals.map(animal => ({
        ...animal,
        count: Math.floor(Math.random() * Math.min(currentLevel + 3, 5)) + 1,
        completed: false
      }));
      setAnimals(newAnimals);
      
      if (soundEnabled) {
        speakText(`Level ${currentLevel + 1} unlocked! Let's find more safari animals with new counting challenges!`);
      }
      
      // Auto-introduce the new level animals
      setTimeout(() => {
        if (soundEnabled && newAnimals.length > 0) {
          const animalNames = newAnimals.map(a => `${a.count} ${a.name}s`).join(', ');
          speakText(`Welcome to Level ${currentLevel + 1}! On this safari adventure, find and count: ${animalNames}. Click on each animal to start counting!`);
        }
      }, 2000);
    }
  };

  const resetGame = () => {
    setCurrentLevel(1);
    setScore(0);
    setStars(0);
    setGameCompleted(false);
    setSelectedAnimal(null);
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
        title: `Hello ${childName}! 🦁`,
        description: "Welcome to Animal Safari Count! Let's start our safari adventure!",
        duration: 4000,
      });
      
      // Comprehensive automatic introduction and first question  
      setTimeout(() => {
        speakText(`Hello ${childName}! Welcome to the Animal Safari Count adventure! I'm your UK safari assistant! In this fun game, you'll count adorable safari animals and learn their amazing sounds. Here's how to play: Click any animal to hear their sound and see how many there are. Then click the number buttons to count them! If you need help, look for the colorful buttons: the BLUE button with the circle lets you hear the question again, the ORANGE button skips to a new animal, and the YELLOW button gives you a helpful hint. I see lots of beautiful animals here! Let's start by clicking on any animal you'd like to count. Which one catches your eye first?`);
        
        // Then automatically ask about first animal after instructions
        setTimeout(() => {
          speakText(`${childName}, I see some amazing animals waiting for you! Try clicking on any animal to start counting. Which safari animal would you like to meet first?`);
        }, 15000);
      }, 500);
    }
  };

  const readCurrentQuestion = () => {
    if (selectedAnimal) {
      let questionText = `${childName}, how many ${selectedAnimal.name}s can you count? Look at all the ${selectedAnimal.name}s and count them one by one! Your number choices are: `;
      
      // Add the counting options in A, B, C format
      const maxCount = Math.max(...animals.map(a => a.count)) + 2;
      for (let i = 1; i <= Math.min(maxCount, 5); i++) {
        const letter = String.fromCharCode(64 + i); // A, B, C, D, E
        questionText += `${letter}: ${i} ${selectedAnimal.name}s. `;
      }
      
      questionText += ` Count carefully and choose the right number!`;
      
      // Show visual feedback immediately
      toast({
        title: selectedAnimal.sound,
        description: questionText,
        duration: 6000,
      });
      
      speakText(questionText);
    }
  };

  const giveHint = () => {
    if (selectedAnimal) {
      const hints = [
        `Look carefully ${childName}! I can see one big ${selectedAnimal.name} and some smaller ones. Count them all together!`,
        `Try pointing at each ${selectedAnimal.name} with your finger, ${childName}! Start with the big one, then count the little ones!`,
        `Great job trying, ${childName}! Count slowly: one... two... three... How many ${selectedAnimal.name}s do you see in total?`,
        `You're doing amazing ${childName}! Look at the big ${selectedAnimal.name} first, then count all the smaller ${selectedAnimal.name}s underneath!`
      ];
      
      const currentHint = Math.min(questionHints, hints.length - 1);
      
      // Show visual feedback immediately
      toast({
        title: "💡 Helpful Hint!",
        description: hints[currentHint],
        duration: 5000,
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
      const completedAnimals = animals.map(a => ({ ...a, completed: true }));
      setAnimals(completedAnimals);
      setGameCompleted(true);
      setScore(animals.length * 10);
      setStars(animals.length);
      
      toast({
        title: "Activity Completed! 🎯",
        description: "Great! Let's move to the next step.",
        duration: 3000,
      });
      return;
    }
    
    if (selectedAnimal && !isSkipping) {
      // Reset selection first
      setSelectedAnimal(null);
      setQuestionHints(0);
      // Then speak (audio is optional)
      const name = childName || 'there';
      speakText(`That's okay ${name}! Let's try a different animal. Click on another one!`);
    }
  };

  const goHome = () => {
    setLocation("/child-learning");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-100 via-yellow-50 to-green-100">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-orange-200 p-4">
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
            <Badge variant="secondary" className="bg-orange-100 text-orange-800">
              Ages 2-4 • Level {currentLevel}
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
            <Card className="p-8 bg-gradient-to-br from-yellow-200 to-orange-200">
              <CardContent className="space-y-6">
                <div className="text-6xl">🦁</div>
                <h2 className="text-2xl font-bold text-orange-800">
                  Welcome to Safari Count!
                </h2>
                <p className="text-orange-700">
                  What's your name, little explorer?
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
                  className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 text-lg"
                  data-testid="button-start-safari"
                >
                  Start My Safari Adventure!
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
                <div className="text-6xl">🏆</div>
                <h2 className="text-2xl font-bold text-orange-800">
                  Safari Champion!
                </h2>
                <p className="text-orange-700">
                  You've mastered counting safari animals! You earned {stars} stars and {score} points!
                </p>
                
                {!showEmailCapture ? (
                  <>
                    <div className="bg-yellow-50 p-4 rounded-lg mb-4">
                      <p className="text-yellow-800 text-sm mb-3">
                        🎉 Amazing counting skills! Ready to unlock more fun learning adventures?
                      </p>
                      <Button 
                        onClick={() => setShowEmailCapture(true)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white w-full mb-2"
                      >
                        Get Full Access - Sign Up
                      </Button>
                    </div>
                    <div className="flex gap-2 justify-center">
                      <Button onClick={resetGame} className="bg-orange-500 hover:bg-orange-600">
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Play Again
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
                                  data: {
                                    email: parentEmail,
                                    activityContext: 'Animal Safari Count',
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
              <h1 className="text-4xl font-bold mb-4 text-orange-800">
                🦁 Animal Safari Count 🐘
              </h1>
              <p className="text-lg text-orange-700 mb-4">
                Click on each animal to hear their sound, then count how many you see!
              </p>
              <Progress value={(stars / 15) * 100} className="w-full max-w-md mx-auto" />
            </motion.div>

            {/* Animals Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
              {animals.map((animal, index) => (
                <motion.div
                  key={animal.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card 
                    className={`cursor-pointer transition-all hover:scale-105 ${
                      selectedAnimal?.id === animal.id 
                        ? 'ring-4 ring-orange-400 bg-orange-50' 
                        : 'hover:shadow-lg'
                    } ${animal.completed ? 'opacity-50' : ''}`}
                    onClick={() => !(animal.completed) && handleAnimalClick(animal)}
                    data-testid={`animal-${animal.id}`}
                  >
                    <CardContent className="p-4 text-center">
                      <div className="text-4xl mb-2">{animal.emoji}</div>
                      {/* Show multiple animals for counting */}
                      <div className="flex flex-wrap justify-center gap-1 mb-2">
                        {Array.from({ length: animal.count - 1 }, (_, i) => (
                          <span key={i} className="text-2xl opacity-80">
                            {animal.emoji}
                          </span>
                        ))}
                      </div>
                      <h3 className="font-semibold text-sm">{animal.name}</h3>
                      <p className="text-xs text-gray-500">{animal.habitat}</p>
                      {animal.completed && (
                        <div className="text-green-500 text-xl mt-2">✓</div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Counting Interface */}
            {selectedAnimal && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md mx-auto"
              >
                <Card className="p-6 bg-gradient-to-br from-yellow-100 to-orange-100">
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-6xl mb-2">{selectedAnimal.emoji}</div>
                      <h3 className="text-xl font-bold text-orange-800">
                        How many {selectedAnimal.name}s do you see?
                      </h3>
                    </div>
                    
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
                        🟠 Skip Animal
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
                        🟡 Get Hint
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-5 gap-2">
                      {[1, 2, 3, 4, 5].map(num => (
                        <Button
                          key={num}
                          variant="outline"
                          size="lg"
                          className="aspect-square text-xl font-bold hover:bg-orange-200"
                          onClick={() => handleCountAttempt(num)}
                          data-testid={`count-${num}`}
                        >
                          {num}
                        </Button>
                      ))}
                    </div>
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
                  <div className="text-8xl">🎉</div>
                  <div className="text-8xl">⭐</div>
                  <div className="text-8xl">🎊</div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
}