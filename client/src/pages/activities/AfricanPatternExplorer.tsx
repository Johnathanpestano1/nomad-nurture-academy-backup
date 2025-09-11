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
  SkipForward,
  Lightbulb,
  Sparkles,
  Brush,
  BookOpen,
  Globe,
  Shuffle,
  Award,
  Map
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

interface Pattern {
  id: string;
  name: string;
  culture: string;
  country: string;
  region: string;
  colors: string[];
  shapes: string[];
  sequence: string[];
  description: string;
  difficulty: number;
  story: string;
  meaning: string;
  historicalContext: string;
  modernUse: string;
  funFact: string;
}

interface Challenge {
  id: string;
  type: 'completion' | 'cultural';
  pattern: Pattern;
  title: string;
  instruction: string;
  correct?: any;
  options?: any[];
  data?: any;
}

const africanPatterns: Pattern[] = [
  {
    id: "kente",
    name: "Kente Cloth",
    culture: "Akan",
    country: "Ghana",
    region: "West Africa",
    colors: ["#FFD700", "#FF4500", "#228B22", "#000000", "#FFFFFF"],
    shapes: ["▬", "◆", "▲", "■", "●"],
    sequence: ["▬", "◆", "▲", "▬", "◆", "▲", "■"],
    description: "Sacred royal cloth woven with golden threads, worn by kings and queens",
    difficulty: 1,
    story: "Long ago, two friends named Ota Karaban and Kwaku Ameyaw learned the art of weaving from Anansi the spider. They created the first Kente cloth so beautiful that the Ashanti king declared it fit only for royalty.",
    meaning: "Each color tells a story: Gold represents royalty and wealth, Green symbolizes growth and harvest, Red honors ancestors and sacrifice, Black represents spiritual strength.",
    historicalContext: "Kente has been woven for over 400 years, originally created in the village of Bonwire for Ashanti royalty.",
    modernUse: "Today, Kente is worn during graduations, weddings, and cultural celebrations worldwide, symbolizing African heritage and achievement.",
    funFact: "Each Kente pattern has a name and tells a specific story - there are over 300 different patterns!"
  },
  {
    id: "mudcloth",
    name: "Mudcloth (Bògòlanfini)",
    culture: "Bamana",
    country: "Mali",
    region: "West Africa",
    colors: ["#8B4513", "#DEB887", "#000000", "#FFFFFF", "#A0522D"],
    shapes: ["○", "✕", "△", "▢", "◊"],
    sequence: ["○", "✕", "△", "○", "✕", "△", "▢"],
    description: "Ancient textile painted with fermented mud, telling stories through symbols",
    difficulty: 2,
    story: "For centuries, Malian women have gathered clay from sacred river beds and leaves from special trees, creating natural paints that tell the history of their families and communities.",
    meaning: "Every symbol has meaning: Circles represent family unity, Crosses show the four directions of wisdom, Triangles symbolize mountains and strength.",
    historicalContext: "Mudcloth dates back to the 12th century and was traditionally worn by hunters for spiritual protection.",
    modernUse: "Fashion designers worldwide now incorporate mudcloth patterns, bringing ancient African artistry to modern runways.",
    funFact: "The mud used must ferment for a full year before it can create the deep brown color that makes mudcloth special!"
  },
  {
    id: "adinkra",
    name: "Adinkra Symbols",
    culture: "Akan",
    country: "Ghana",
    region: "West Africa", 
    colors: ["#000000", "#8B0000", "#DAA520", "#4B0082", "#FFFFFF"],
    shapes: ["✦", "⚡", "◈", "※", "⬢"],
    sequence: ["✦", "⚡", "◈", "✦", "⚡", "◈", "※"],
    description: "Sacred symbols stamped on cloth, each carrying deep wisdom and meaning",
    difficulty: 3,
    story: "Legend says that King Adinkra of Gyaman created these symbols to communicate wisdom without words. Each symbol became a lesson passed down through generations.",
    meaning: "✦ Gye Nyame means 'Except God' - God's supremacy, ⚡ Dwennimmen represents humility and strength, ◈ shows unity in diversity.",
    historicalContext: "Originally created in the early 1800s as a form of visual communication and spiritual guidance.",
    modernUse: "Adinkra symbols appear on everything from clothing to architecture, keeping ancient wisdom alive in modern Ghana.",
    funFact: "There are over 400 different Adinkra symbols, and new ones are still being created today!"
  },
  {
    id: "ndebele",
    name: "Ndebele Geometric Art",
    culture: "Ndebele",
    country: "South Africa",
    region: "Southern Africa",
    colors: ["#FF0000", "#0000FF", "#FFFF00", "#00FF00", "#FFFFFF", "#000000"],
    shapes: ["●", "▼", "◢", "◤", "▲"],
    sequence: ["●", "▼", "◢", "●", "▼", "◢", "◤"],
    description: "Bold geometric patterns painted on homes, celebrating family pride and status",
    difficulty: 2,
    story: "Ndebele women paint their homes with brilliant colors and geometric patterns to show their family's wealth, status, and artistic skill. Each design is unique to that family.",
    meaning: "Bright colors celebrate life and joy, Geometric shapes represent the connection between earth and sky, Patterns show family history and achievements.",
    historicalContext: "This art form emerged in the 1940s when Ndebele people were forced to move but kept their culture alive through house painting.",
    modernUse: "Ndebele patterns inspire modern African fashion and interior design, spreading across the continent and beyond.",
    funFact: "Ndebele women often paint their homes without measuring tools, creating perfect geometric patterns using only their eyes and steady hands!"
  },
  {
    id: "hausa",
    name: "Hausa Embroidery",
    culture: "Hausa", 
    country: "Nigeria",
    region: "West Africa",
    colors: ["#4169E1", "#FFD700", "#FFFFFF", "#000000", "#32CD32"],
    shapes: ["◉", "⬟", "◎", "⬢", "◈"],
    sequence: ["◉", "⬟", "◎", "◉", "⬟", "◎", "⬢"],
    description: "Intricate embroidered robes that take master craftsmen months to complete",
    difficulty: 3,
    story: "Master Hausa tailors spend years learning to embroider the elaborate patterns on traditional robes. Each stitch is placed with precision to create designs that shimmer like jewels.",
    meaning: "Complex patterns show the wearer's wisdom and success, Gold thread represents prosperity, Blue symbolizes peace and truth.",
    historicalContext: "Hausa embroidery has been perfected over 500 years, influenced by trans-Saharan trade and Islamic art.",
    modernUse: "These techniques are taught in art schools across Africa, preserving the tradition while inspiring new generations.",
    funFact: "A single traditional Hausa robe can contain over 50,000 individual stitches and take three months to complete!"
  },
  {
    id: "ethiopian",
    name: "Ethiopian Cross Patterns",
    culture: "Ethiopian Orthodox",
    country: "Ethiopia",
    region: "East Africa",
    colors: ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFD93D"],
    shapes: ["✚", "◆", "✛", "◇", "⬢"],
    sequence: ["✚", "◆", "✛", "✚", "◆", "✛", "◇"],
    description: "Ancient cross patterns woven into ceremonial textiles for over 1000 years",
    difficulty: 2,
    story: "Ethiopian weavers have created these sacred patterns since the time of ancient kingdoms, with each cross design blessed by priests and woven with prayers.",
    meaning: "The cross represents faith and protection, Four arms show the four gospels, Interwoven patterns symbolize the unity of heaven and earth.",
    historicalContext: "These patterns date back to the 4th century when Christianity first came to Ethiopia, making it one of the oldest Christian textile traditions.",
    modernUse: "Traditional weavers still create these patterns for religious ceremonies and cultural festivals throughout Ethiopia.",
    funFact: "Ethiopian cross patterns are unique in the world - no other culture has developed this specific style of sacred textile art!"
  },
  {
    id: "shweshwe",
    name: "Shweshwe Print",
    culture: "Xhosa",
    country: "South Africa", 
    region: "Southern Africa",
    colors: ["#000080", "#FFFFFF", "#8B0000", "#228B22", "#4B0082"],
    shapes: ["❋", "✽", "❈", "✼", "◉"],
    sequence: ["❋", "✽", "❈", "❋", "✽", "❈", "✼"],
    description: "Indigo fabric with intricate printed patterns, beloved across Southern Africa",
    difficulty: 2,
    story: "Originally brought from Germany, Shweshwe fabric was embraced by South African women who made it uniquely their own, creating new ways to wear and style it.",
    meaning: "Blue represents loyalty and truth, White patterns show purity and peace, Complex designs celebrate cultural adaptation and creativity.",
    historicalContext: "First introduced in the 1840s, Shweshwe became so popular it's now considered a traditional African fabric.",
    modernUse: "Fashion designers across Africa use Shweshwe in modern clothing, from traditional dresses to contemporary suits.",
    funFact: "Shweshwe fabric is still printed using the original copper rollers from over 100 years ago, making each piece a work of art!"
  },
  {
    id: "bambara",
    name: "Bambara Mud Symbols",
    culture: "Bambara",
    country: "Mali",
    region: "West Africa",
    colors: ["#8B4513", "#D2691E", "#F4A460", "#000000", "#CD853F"],
    shapes: ["⬢", "⬡", "◊", "⬠", "○"],
    sequence: ["⬢", "⬡", "◊", "⬢", "⬡", "◊", "⬠"],
    description: "Sacred symbols connecting people to nature and ancestral wisdom",
    difficulty: 3,
    story: "Bambara elders teach that each symbol holds the power to connect us to the natural world and the wisdom of our ancestors who lived in harmony with the earth.",
    meaning: "Hexagons represent the structure of nature, Circles show the cycle of seasons, Diamonds symbolize the four elements of life.",
    historicalContext: "These symbols have been used for over 800 years in religious ceremonies and to decorate sacred objects.",
    modernUse: "Contemporary African artists incorporate these symbols into paintings and sculptures, keeping ancient meanings alive.",
    funFact: "Bambara symbols are believed to have protective powers - many families still paint them on their homes for spiritual protection!"
  },
  {
    id: "yoruba", 
    name: "Yoruba Adire Patterns",
    culture: "Yoruba",
    country: "Nigeria",
    region: "West Africa",
    colors: ["#4169E1", "#87CEEB", "#FFFFFF", "#000080", "#1E90FF"],
    shapes: ["◐", "◑", "◒", "◓", "●"],
    sequence: ["◐", "◑", "◒", "◐", "◑", "◒", "◓"],
    description: "Indigo-dyed cloth with resist patterns, created by master textile artists",
    difficulty: 2,
    story: "Yoruba women artists use ancient techniques of tying, stitching, and wax-resist to create beautiful blue patterns that have made Nigerian textiles famous worldwide.",
    meaning: "Circles represent wholeness and community, Blue symbolizes wisdom and peace, Overlapping patterns show how all lives are connected.",
    historicalContext: "Adire techniques have been passed down through generations of Yoruba families for over 1000 years.",
    modernUse: "Adire is experiencing a renaissance, with young Nigerian designers creating modern fashion using traditional techniques.",
    funFact: "The indigo dye used in Adire comes from plants that must be fermented for weeks to create the perfect deep blue color!"
  },
  {
    id: "ashanti",
    name: "Ashanti Gold Weight Patterns", 
    culture: "Ashanti",
    country: "Ghana",
    region: "West Africa",
    colors: ["#FFD700", "#FF8C00", "#B8860B", "#000000", "#FFA500"],
    shapes: ["⚖", "⚡", "◈", "⬟", "◉"],
    sequence: ["⚖", "⚡", "◈", "⚖", "⚡", "◈", "⬟"],
    description: "Patterns inspired by brass weights used to measure gold in ancient markets",
    difficulty: 3,
    story: "Ashanti goldsmiths created tiny brass weights in beautiful patterns to measure gold dust in markets. Each weight was a work of art that ensured fair trade.",
    meaning: "Balance scales represent fairness and justice, Lightning shows divine power, Geometric patterns symbolize mathematical precision.",
    historicalContext: "These weights were used in the great gold trade from the 15th to 20th centuries, making the Ashanti kingdom wealthy and powerful.",
    modernUse: "Museums worldwide display Ashanti gold weights as masterpieces of African art and engineering.",
    funFact: "Some Ashanti gold weights are so small and detailed they can only be fully appreciated under a magnifying glass!"
  }
];

const challengeTypes = [
  {
    id: 'completion',
    name: 'Pattern Completion',
    icon: Target,
    description: 'Find the missing piece!'
  },
  {
    id: 'cultural',
    name: 'Cultural Connection',
    icon: Globe,
    description: 'Learn the meaning!'
  }
];

export default function AfricanPatternExplorer() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentLevel, setCurrentLevel] = useState(1);
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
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
  const [showEmailCapture, setShowEmailCapture] = useState(false);
  const [parentEmail, setParentEmail] = useState('');
  const [selectedChallengeType, setSelectedChallengeType] = useState<string | null>(null);
  const [showStory, setShowStory] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  const [storyNarrationTimeoutId, setStoryNarrationTimeoutId] = useState<NodeJS.Timeout | null>(null);
  const [celebrationTimeoutId, setCelebrationTimeoutId] = useState<NodeJS.Timeout | null>(null);
  const [hasReadCurrentQuestion, setHasReadCurrentQuestion] = useState(false);

  // Email validation function
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  useEffect(() => {
    if (!selectedChallengeType) {
      return;
    }
    generateChallenge();
  }, [currentLevel, selectedChallengeType]);

  useEffect(() => {
    const savedName = localStorage.getItem('child_name');
    const hasCompletedNameEntry = localStorage.getItem('completed_name_entry');
    
    if (savedName && hasCompletedNameEntry) {
      setChildName(savedName);
      setShowNameInput(false);
      setTimeout(() => {
        speakText(`Welcome back ${savedName}! I'm Nova, your cultural pattern guide! Today we're exploring the amazing world of African patterns. You can choose different types of challenges - from completing patterns to learning their beautiful stories. Ready to discover the art and culture behind these incredible designs?`);
      }, 1000);
    }
    
    // Cleanup on unmount to prevent lingering audio
    return () => {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentAudio]);

  const generateChallenge = () => {
    if (!selectedChallengeType) return;
    
    // Only use difficulty levels 1 and 2 for simplicity
    const maxDifficulty = currentLevel === 1 ? 1 : 2;
    const availablePatterns = africanPatterns.filter(p => 
      p.difficulty <= maxDifficulty && !completedPatterns.includes(`${p.id}-${selectedChallengeType}`)
    );
    
    // Check if user has completed both challenge types for the main pattern (simplified system)
    const hasCompletedCompletion = completedPatterns.some(p => p.includes('completion'));
    const hasCompletedCultural = completedPatterns.some(p => p.includes('cultural'));
    
    if (hasCompletedCompletion && hasCompletedCultural) {
      setGameCompleted(true);
      return;
    }
    
    if (availablePatterns.length === 0) {
      // If no available patterns, pick the main pattern (Kente Cloth)
      const mainPattern = africanPatterns.find(p => p.id === 'kente');
      if (mainPattern && !completedPatterns.includes(`${mainPattern.id}-${selectedChallengeType}`)) {
        // Use the main pattern for the selected challenge type
        const newChallenge = selectedChallengeType === 'completion' ? 
          generateCompletionChallenge(mainPattern) : 
          generateCulturalChallenge(mainPattern);
        setCurrentChallenge(newChallenge);
        setShowStory(false);
        if (childName && soundEnabled) {
          setTimeout(() => {
            readCurrentQuestion();
          }, 1500);
        }
        return;
      } else {
        setGameCompleted(true);
        return;
      }
    }

    const pattern = availablePatterns[Math.floor(Math.random() * availablePatterns.length)];
    let newChallenge: Challenge;

    switch (selectedChallengeType) {
      case 'completion':
        newChallenge = generateCompletionChallenge(pattern);
        break;
      case 'cultural':
        newChallenge = generateCulturalChallenge(pattern);
        break;
      default:
        newChallenge = generateCompletionChallenge(pattern);
    }
    
    setCurrentChallenge(newChallenge);
    setShowStory(false);
    
    if (childName && soundEnabled) {
      setTimeout(() => {
        readCurrentQuestion();
      }, 1500);
    }
  };

  const generateCompletionChallenge = (pattern: Pattern): Challenge => {
    const missingIndex = Math.floor(Math.random() * pattern.sequence.length);
    const correct = pattern.sequence[missingIndex];
    
    const allShapes = Array.from(new Set(africanPatterns.flatMap(p => p.shapes)));
    const wrongOptions = allShapes.filter(s => s !== correct).slice(0, 2);
    const options = [correct, ...wrongOptions].sort(() => Math.random() - 0.5);

    return {
      id: `${pattern.id}-completion-${Date.now()}`,
      type: 'completion',
      pattern,
      title: 'Complete the Pattern',
      instruction: `Look at this beautiful ${pattern.name} pattern from ${pattern.country}. What comes next?`,
      correct,
      options,
      data: { missingIndex }
    };
  };


  const generateCulturalChallenge = (pattern: Pattern): Challenge => {
    const meanings = [
      pattern.meaning,
      "This pattern is used only for decoration with no special meaning",
      "This pattern was invented recently and has no cultural significance"
    ];
    const options = meanings.sort(() => Math.random() - 0.5);
    
    return {
      id: `${pattern.id}-cultural-${Date.now()}`,
      type: 'cultural',
      pattern,
      title: 'Cultural Connection',
      instruction: `What does this ${pattern.name} pattern from ${pattern.country} represent in ${pattern.culture} culture?`,
      correct: pattern.meaning,
      options
    };
  };

  const generateStoryChallenge = (pattern: Pattern): Challenge => {
    const stories = [
      pattern.story,
      "This pattern was invented by a computer program last year",
      "This pattern comes from a different continent entirely"
    ];
    const options = stories.sort(() => Math.random() - 0.5);
    
    return {
      id: `${pattern.id}-story-${Date.now()}`,
      type: 'story',
      pattern,
      title: 'Pattern Story',
      instruction: `Learn about ${pattern.name} from ${pattern.country}! Which story is true?`,
      correct: pattern.story,
      options
    };
  };

  const generateColorChallenge = (pattern: Pattern): Challenge => {
    const correctColors = pattern.colors;
    const wrongColors1 = ["#FF69B4", "#00CED1", "#9370DB", "#FF1493"];
    const wrongColors2 = ["#000000", "#FFFFFF", "#808080", "#C0C0C0"];
    const allOptions = [correctColors, wrongColors1, wrongColors2];
    const options = allOptions.sort(() => Math.random() - 0.5);
    
    return {
      id: `${pattern.id}-color-${Date.now()}`,
      type: 'color',
      pattern,
      title: 'Color Challenge',
      instruction: `Which colors belong to traditional ${pattern.name} patterns from ${pattern.country}?`,
      correct: correctColors,
      options
    };
  };


  const speakText = async (text: string) => {
    if (!soundEnabled || isSpeaking) return;
    
    try {
      setIsSpeaking(true);
      
      toast({
        title: "🔊 Nova says:",
        description: text,
        duration: 5000,
      });
      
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
          return;
        } else if (response.status === 206) {
          console.log('OpenAI TTS unavailable, using browser voice');
        }
      } catch (apiError) {
        console.log('OpenAI TTS unavailable, using browser voice');
      }
      
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        utterance.volume = 0.8;
        
        const voices = speechSynthesis.getVoices();
        const energeticVoice = voices.find(voice => 
          voice.name.toLowerCase().includes('female') || 
          voice.name.toLowerCase().includes('woman')
        );
        if (energeticVoice) {
          utterance.voice = energeticVoice;
        }
        
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        
        speechSynthesis.speak(utterance);
      } else {
        setIsSpeaking(false);
      }
      
    } catch (error) {
      console.error('Speech error:', error);
      setIsSpeaking(false);
    }
  };

  const handleAnswer = (answer: any) => {
    if (!currentChallenge) return;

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

    const isCorrect = JSON.stringify(answer) === JSON.stringify(currentChallenge.correct);
    
    if (isCorrect) {
      setScore(prev => prev + (currentLevel * 15));
      setStars(prev => prev + 1);
      setShowCelebration(true);
      setQuestionHints(0);
      
      if (soundEnabled) {
        speakText(`Outstanding work, ${childName}! You've discovered the beauty of ${currentChallenge.pattern.name} from ${currentChallenge.pattern.country}. You're becoming a true cultural explorer! Let me tell you more about this amazing pattern.`);
      }
      
      toast({
        title: "🎨 Amazing Discovery!",
        description: `You mastered ${currentChallenge.pattern.name} from ${currentChallenge.pattern.country}!`,
      });

      setCompletedPatterns(prev => [...prev, `${currentChallenge.pattern.id}-${currentChallenge.type}`]);

      const celebrationTimeout = setTimeout(() => {
        setShowCelebration(false);
        setShowStory(true);
        setCelebrationTimeoutId(null);
        
        // Schedule complete story narration - avoid repeating title
        if (soundEnabled && currentChallenge) {
          const storyNarrationTimeout = setTimeout(() => {
            const storyContent = `Here's the amazing story: ${currentChallenge.pattern.story} ${currentChallenge.pattern.meaning} Historical context: ${currentChallenge.pattern.historicalContext} Fun fact: ${currentChallenge.pattern.funFact}`;
            speakText(storyContent);
            setStoryNarrationTimeoutId(null);
          }, 6000); // Extended delay to ensure success speech completes
          setStoryNarrationTimeoutId(storyNarrationTimeout);
        }
      }, 3000);
      setCelebrationTimeoutId(celebrationTimeout);
    } else {
      if (soundEnabled) {
        speakText(`Not quite right, ${childName}! Think about what makes ${currentChallenge.pattern.name} from ${currentChallenge.pattern.country} special. The ${currentChallenge.pattern.culture} people created this with deep meaning. Try again!`);
      }
      
      toast({
        title: "Keep exploring!",
        description: `Think about the culture and meaning behind ${currentChallenge.pattern.name}.`,
        variant: "destructive"
      });
    }
  };

  const handleNextChallenge = () => {
    // Stop any current speech when moving to next challenge
    if (isSpeaking) {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        setCurrentAudio(null);
      }
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    }
    
    // Clear any pending timeouts
    if (celebrationTimeoutId) {
      clearTimeout(celebrationTimeoutId);
      setCelebrationTimeoutId(null);
    }
    if (storyNarrationTimeoutId) {
      clearTimeout(storyNarrationTimeoutId);
      setStoryNarrationTimeoutId(null);
    }
    
    setShowStory(false);
    setSelectedChallengeType(null);
  };

  const handleNameSubmit = () => {
    if (childName.trim()) {
      localStorage.setItem('child_name', childName.trim());
      localStorage.setItem('completed_name_entry', 'true');
      setShowNameInput(false);
      
      speakText(`Hello ${childName}! I'm Nova, your cultural pattern guide! Welcome to the amazing world of African patterns. These beautiful designs come from many different countries across Africa - from Ghana to South Africa, from Mali to Ethiopia. Each pattern tells a special story and has deep meaning that has been passed down for hundreds of years. You'll discover how families use these patterns to share their history, wisdom, and creativity. Are you ready to explore and learn? Let's discover some incredible art together!`);
    }
  };

  const resetGame = () => {
    // Stop any current speech when resetting
    if (isSpeaking) {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        setCurrentAudio(null);
      }
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    }
    
    // Clear any pending timeouts
    if (celebrationTimeoutId) {
      clearTimeout(celebrationTimeoutId);
      setCelebrationTimeoutId(null);
    }
    if (storyNarrationTimeoutId) {
      clearTimeout(storyNarrationTimeoutId);
      setStoryNarrationTimeoutId(null);
    }
    
    setCurrentLevel(1);
    setScore(0);
    setStars(0);
    setGameCompleted(false);
    setCompletedPatterns([]);
    setCurrentChallenge(null);
    setSelectedChallengeType(null);
    setShowCelebration(false);
    setShowStory(false);
    setShowNameInput(true);
    setChildName('');
    setQuestionHints(0);
  };

  const goHome = () => {
    setLocation("/");
  };

  const readCurrentQuestion = () => {
    if (currentChallenge && !isSpeaking) {
      let questionText = currentChallenge.instruction;
      if (currentChallenge.type === 'cultural') {
        questionText = `${currentChallenge.instruction} Here are your choices: `;
        currentChallenge.options?.forEach((option, index) => {
          const letter = String.fromCharCode(65 + index); // A, B, C, etc.
          const optionText = typeof option === 'string' ? option : option.text;
          questionText += `${letter}. ${optionText}. `;
        });
      }
      speakText(questionText);
      setHasReadCurrentQuestion(true);
    }
  };

  const skipQuestion = () => {
    // Stop any current speech immediately
    if (isSpeaking) {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        setCurrentAudio(null);
      }
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    }
    
    // Clear any pending timeouts
    if (celebrationTimeoutId) {
      clearTimeout(celebrationTimeoutId);
      setCelebrationTimeoutId(null);
    }
    if (storyNarrationTimeoutId) {
      clearTimeout(storyNarrationTimeoutId);
      setStoryNarrationTimeoutId(null);
    }
    
    const newSkipCount = skipCount + 1;
    setSkipCount(newSkipCount);
    
    if (newSkipCount >= 3) {
      setCompletedPatterns(africanPatterns.map(p => `${p.id}-completion`));
      setGameCompleted(true);
      setScore(africanPatterns.length * 15);
      setStars(africanPatterns.length);
      
      toast({
        title: "Activity Completed! 🎯",
        description: "Great exploration! You've discovered African patterns.",
        duration: 3000,
      });
      return;
    }
    
    setSelectedChallengeType(null);
    setQuestionHints(0);
    // Don't speak when skipping - just move forward silently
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

  const renderChallengeTypeSelection = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <Card className="bg-gradient-to-r from-amber-50 to-orange-50">
        <CardContent className="p-8">
          <div className="text-center mb-6">
            <Sparkles className="w-12 h-12 text-amber-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-amber-800 mb-2">
              Choose Your Adventure, {childName}!
            </h2>
            <p className="text-amber-700">
              What would you like to explore today? Each challenge teaches you something different about African culture and art!
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {challengeTypes.map((type) => {
              const IconComponent = type.icon;
              return (
                <Button
                  key={type.id}
                  variant="outline"
                  className="h-24 flex flex-col gap-2 hover:bg-amber-100 border-amber-300"
                  onClick={() => setSelectedChallengeType(type.id)}
                  data-testid={`challenge-type-${type.id}`}
                >
                  <IconComponent className="w-6 h-6 text-amber-600" />
                  <div className="text-center">
                    <div className="font-semibold text-amber-800">{type.name}</div>
                    <div className="text-sm md:text-xs text-amber-600">{type.description}</div>
                  </div>
                </Button>
              );
            })}
          </div>
          
          <div className="flex justify-center mt-6">
            <Button
              variant="outline"
              onClick={() => setSelectedChallengeType(challengeTypes[Math.floor(Math.random() * challengeTypes.length)].id)}
              className="flex items-center gap-2 bg-purple-100 hover:bg-purple-200 border-purple-300 text-purple-800"
            >
              <Shuffle className="w-5 h-5 md:w-4 md:h-4" />
              Surprise Me!
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  const renderCurrentChallenge = () => {
    if (!currentChallenge) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto space-y-6"
      >
        <Card className="bg-gradient-to-r from-amber-50 to-orange-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <Map className="w-8 h-8 text-amber-600" />
              <div>
                <h2 className="text-xl font-bold text-amber-800">
                  {currentChallenge.pattern.name}
                </h2>
                <p className="text-amber-700">
                  {currentChallenge.pattern.culture} People • {currentChallenge.pattern.country}, {currentChallenge.pattern.region}
                </p>
                <p className="text-base md:text-sm text-amber-600 mt-1">
                  {currentChallenge.pattern.description}
                </p>
              </div>
            </div>
            
            <div className="flex gap-2 mb-4">
              {currentChallenge.pattern.colors.map((color, index) => (
                <div
                  key={index}
                  className="w-8 h-8 md:w-6 md:h-6 rounded-full border-2 border-white shadow-md"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-lg">
          <CardContent className="p-8">
            <div className="text-center mb-6">
              <div className="flex items-center justify-center gap-2 mb-4">
                {currentChallenge.type === 'completion' && <Target className="w-6 h-6 text-amber-600" />}
                {currentChallenge.type === 'cultural' && <Globe className="w-6 h-6 text-amber-600" />}
                {currentChallenge.type === 'story' && <BookOpen className="w-6 h-6 text-amber-600" />}
                {currentChallenge.type === 'color' && <Palette className="w-6 h-6 text-amber-600" />}
                <h3 className="text-lg font-semibold">{currentChallenge.title}</h3>
              </div>
              
              {currentChallenge.type === 'completion' && (
                <div>
                  {renderPattern(currentChallenge.pattern, currentChallenge.data.missingIndex)}
                  <p className="text-gray-600 mt-4 mb-6">{currentChallenge.instruction}</p>
                  <div className="flex gap-4 justify-center">
                    {currentChallenge.options?.map((option: string, index: number) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="lg"
                        className="w-16 h-16 text-2xl hover:bg-amber-100"
                        onClick={() => handleAnswer(option)}
                        data-testid={`option-${index}`}
                        style={{ 
                          color: currentChallenge.pattern.colors[currentChallenge.data.missingIndex % currentChallenge.pattern.colors.length],
                          borderColor: currentChallenge.pattern.colors[currentChallenge.data.missingIndex % currentChallenge.pattern.colors.length]
                        }}
                      >
                        {option}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {(currentChallenge.type === 'cultural' || currentChallenge.type === 'story') && (
                <div>
                  {renderPattern(currentChallenge.pattern)}
                  <p className="text-gray-600 mt-4 mb-6">{currentChallenge.instruction}</p>
                  <div className="space-y-3">
                    {currentChallenge.options?.map((option: string, index: number) => {
                      const letter = String.fromCharCode(65 + index); // A, B, C, etc.
                      return (
                        <Button
                          key={index}
                          variant="outline"
                          className="w-full p-4 text-left hover:bg-amber-50 min-h-[60px] justify-start"
                          onClick={() => handleAnswer(option)}
                          data-testid={`option-${index}`}
                        >
                          <div className="flex items-start gap-3 w-full">
                            <span className="font-bold text-lg text-primary-purple flex-shrink-0 mt-1">{letter}.</span>
                            <span className="text-sm md:text-base leading-relaxed text-left whitespace-normal break-words">{option}</span>
                          </div>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentChallenge.type === 'color' && (
                <div>
                  {renderPattern(currentChallenge.pattern)}
                  <p className="text-gray-600 mt-4 mb-6">{currentChallenge.instruction}</p>
                  <div className="space-y-4">
                    {currentChallenge.options?.map((colorSet: string[], index: number) => (
                      <Button
                        key={index}
                        variant="outline"
                        className="w-full p-4 hover:bg-amber-50"
                        onClick={() => handleAnswer(colorSet)}
                        data-testid={`color-option-${index}`}
                      >
                        <div className="flex gap-2 items-center justify-center">
                          {colorSet.map((color: string, colorIndex: number) => (
                            <div
                              key={colorIndex}
                              className="w-8 h-8 rounded-full border-2 border-gray-300"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-center gap-3 mt-6 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={readCurrentQuestion}
                disabled={isSpeaking}
                className="flex items-center gap-2 bg-blue-100 hover:bg-blue-200 border-blue-300 text-blue-800 font-semibold px-4 py-2"
              >
                <Volume2 className="w-5 h-5 md:w-4 md:h-4" />
                🔵 Listen Again
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={skipQuestion}
                className="flex items-center gap-2 bg-orange-100 hover:bg-orange-200 border-orange-300 text-orange-800 font-semibold px-4 py-2"
              >
                <SkipForward className="w-5 h-5 md:w-4 md:h-4" />
                🟠 Skip Challenge
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  const renderStorySection = () => {
    if (!showStory || !currentChallenge) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto mt-6"
      >
        <Card className="bg-gradient-to-r from-green-50 to-blue-50">
          <CardContent className="p-6">
            <div className="text-center mb-4">
              <Award className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <h3 className="text-xl font-bold text-green-800">
                🌍 The Story of {currentChallenge.pattern.name}
              </h3>
            </div>
            
            <div className="space-y-4 text-left">
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-800 mb-2">The Story:</h4>
                <p className="text-green-700 leading-relaxed">{currentChallenge.pattern.story}</p>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">Cultural Meaning:</h4>
                <p className="text-blue-700 leading-relaxed">{currentChallenge.pattern.meaning}</p>
              </div>
              
              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-2">Historical Context:</h4>
                <p className="text-purple-700 leading-relaxed">{currentChallenge.pattern.historicalContext}</p>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg">
                <h4 className="font-semibold text-yellow-800 mb-2">Fun Fact:</h4>
                <p className="text-yellow-700 leading-relaxed">{currentChallenge.pattern.funFact}</p>
              </div>
            </div>
            
            <div className="text-center mt-6">
              <Button
                onClick={handleNextChallenge}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2"
              >
                <Sparkles className="w-5 h-5 md:w-4 md:h-4 mr-2" />
                Explore Another Pattern!
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-100 via-orange-50 to-red-100">
      <div className="bg-white/80 backdrop-blur-sm border-b border-amber-200 p-4">
        <div className="container mx-auto flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={goHome}
            className="flex items-center gap-2"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 md:w-4 md:h-4" />
            Back
          </Button>
          
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="bg-amber-100 text-amber-800">
              Ages 5-7 • Level {currentLevel}
            </Badge>
            <div className="flex items-center gap-2">
              <Star className="w-6 h-6 md:w-5 md:h-5 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold">{stars}</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="w-6 h-6 md:w-5 md:h-5 fill-red-400 text-red-400" />
              <span className="font-semibold">{score}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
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
                setSoundEnabled(!soundEnabled);
              }}
              data-testid="button-sound-toggle"
            >
              {soundEnabled ? <Volume2 className="w-5 h-5 md:w-4 md:h-4" /> : <VolumeX className="w-5 h-5 md:w-4 md:h-4" />}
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
                  African Pattern Explorer
                </h2>
                <p className="text-amber-700">
                  Discover the amazing stories behind beautiful African patterns! What's your name, young explorer?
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
                  Start Cultural Adventure!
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
                <div className="text-6xl">🏆</div>
                <h2 className="text-2xl font-bold text-green-800">
                  Cultural Explorer Master!
                </h2>
                <p className="text-green-700">
                  Outstanding work, {childName}! You've discovered the beauty and meaning of African patterns from across the continent. You earned {stars} stars and {score} points learning about real cultures and their amazing art!
                </p>
                
                {!showEmailCapture ? (
                  <>
                    <div className="bg-orange-50 p-4 rounded-lg mb-4">
                      <p className="text-orange-800 text-base md:text-sm mb-3">
                        🎉 Amazing cultural exploration! Ready to discover more from around the world?
                      </p>
                      <Button 
                        onClick={() => setShowEmailCapture(true)}
                        className="bg-orange-500 hover:bg-orange-600 text-white w-full mb-2"
                      >
                        Unlock Full Cultural Journey
                      </Button>
                    </div>
                    <div className="flex gap-2 justify-center">
                      <Button onClick={resetGame} className="bg-orange-500 hover:bg-orange-600">
                        <RotateCcw className="w-5 h-5 md:w-4 md:h-4 mr-2" />
                        Explore Again
                      </Button>
                      <Button variant="outline" onClick={goHome}>
                        <Home className="w-5 h-5 md:w-4 md:h-4 mr-2" />
                        More Adventures
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center mb-4">
                      <h3 className="text-lg font-semibold text-orange-800 mb-2">
                        Unlock the Full Cultural Experience!
                      </h3>
                      <p className="text-orange-700 text-base md:text-sm">
                        Enter your email to access all cultural activities, track learning progress, and choose your educational subscription.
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
                            localStorage.setItem('parent_email', parentEmail);
                            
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
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <h1 className="text-4xl font-bold mb-4 text-amber-800">
                🎨 African Pattern Explorer 🌍
              </h1>
              <p className="text-lg text-amber-700 mb-4">
                Discover the amazing stories, meanings, and cultures behind beautiful African patterns from across the continent!
              </p>
              <Progress value={(() => {
                // Simplified progress: Just 2 total activities (completion + cultural for Kente Cloth pattern)
                const totalActivities = 2; // Pattern Completion + Cultural Connection
                return completedPatterns.length > 0 ? (completedPatterns.length / totalActivities) * 100 : 0;
              })()} className="w-full max-w-md mx-auto" />
            </motion.div>

            {!selectedChallengeType && renderChallengeTypeSelection()}
            {selectedChallengeType && !showStory && renderCurrentChallenge()}
            {showStory && renderStorySection()}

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