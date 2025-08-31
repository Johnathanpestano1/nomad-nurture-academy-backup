import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, ArrowRight, CheckCircle2, Star, Trophy, 
  PlayCircle, RefreshCw, Sparkles, Timer, Volume2,
  Zap, Globe, Clock, MapPin, Award, TrendingUp, Heart,
  Mic, MicOff, VolumeX
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import VoiceInteractionWidget from "@/components/voice/VoiceInteractionWidget";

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
  
  // Helper function to convert ageBand to ageGroup
  const getAgeGroup = (ageBand: string | undefined): "2-4" | "5-7" | "8-12" => {
    if (ageBand === 'toddler_2_4') return '2-4';
    if (ageBand === 'junior_5_7') return '5-7';
    return '8-12';
  };
  const { toast } = useToast();
  const [currentActivityIndex, setCurrentActivityIndex] = useState(0);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [responses, setResponses] = useState<any>({});
  const [showResults, setShowResults] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);
  const [totalXP, setTotalXP] = useState(0);
  const [streak, setStreak] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [questionClickCounts, setQuestionClickCounts] = useState<Record<string, number>>({});
  const sessionId = localStorage.getItem("onboarding_session");
  const audioRef = useRef<HTMLAudioElement>(null);

  // Advanced OpenAI text-to-speech function
  const speak = async (text: string, style: 'instruction' | 'encouragement' | 'celebration' | 'question' = 'instruction') => {
    if (!voiceEnabled) return;
    
    try {
      const ageGroup = getAgeGroup(ageBand);
      
      const response = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voice: 'shimmer', // Playful voice for free tier
          rate: 1.0,
          ageGroup,
          personality: 'playful',
          style: style === 'instruction' ? 'lesson' : style
        })
      });

      if (response.ok) {
        const audioBuffer = await response.arrayBuffer();
        if (audioRef.current) {
          audioRef.current.src = URL.createObjectURL(new Blob([audioBuffer], { type: 'audio/mpeg' }));
          await audioRef.current.play();
        }
      } else {
        console.error('OpenAI TTS failed:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('OpenAI TTS request failed:', error);
      // No fallback - only use OpenAI voice for consistent quality
    }
  };
  
  // Voice input for interactive responses
  const handleVoiceTranscript = (transcript: string) => {
    setVoiceTranscript(transcript);
    const activity = activities[currentActivityIndex];
    
    // Process voice responses for different activity types
    if (activity?.type === 'passport_game' || activity?.type === 'passport_easy') {
      const currentCountryIndex = responses[activity.id]?.countryIndex || 0;
      const country = activity.content.countries[currentCountryIndex];
      
      if (country) {
        const greetingNormalized = country.greeting.toLowerCase().replace(/[!.]/g, '');
        const transcriptNormalized = transcript.toLowerCase().replace(/[!.]/g, '');
        
        if (transcriptNormalized.includes(greetingNormalized)) {
          // Success message for greeting
          const successMessage = `Fantastic! You said ${country.greeting} perfectly! You've earned your ${country.name} passport stamp!`;
          
          speak(successMessage, 'celebration');
          
          // Auto-advance to next country with engaging transition
          setTimeout(() => {
            const newIndex = currentCountryIndex + 1;
            if (newIndex >= activity.content.countries.length) {
              speak(`Amazing work, world traveler! You've collected all your passport stamps. You're now ready for your next adventure!`, 'celebration');
              setTimeout(() => {
                handleActivityResponse({ 
                  correct: true,
                  allStampsCollected: true,
                  voiceUsed: true
                });
              }, 3000);
            } else {
              const nextCountry = activity.content.countries[newIndex];
              // Model the greeting first, then ask user to try
              setTimeout(() => {
                const modelMessage = `Now let's visit ${nextCountry.name}! Listen carefully to how they say hello: ${nextCountry.greeting}. Can you try saying ${nextCountry.greeting} just like me?`;
                speak(modelMessage, 'instruction');
              }, 1000);
              
              // Clear previous transcript when moving to new country
              setVoiceTranscript("");
              
              setResponses({
                ...responses,
                [activity.id]: { countryIndex: newIndex }
              });
            }
          }, 2500);
        } else {
          // Handle incorrect or unclear pronunciation
          const ageGroup = getAgeGroup(ageBand);
          const encouragementMessages = {
            '2-4': [
              `Good try! Let me say it for you again: ${country.greeting}. Now you try saying ${country.greeting}!`,
              `Almost there! Listen carefully: ${country.greeting}. Can you say ${country.greeting} like me?`,
              `Nice effort! Let's practice together: ${country.greeting}. Your turn to say ${country.greeting}!`
            ],
            '5-7': [
              `Good attempt! Let me model the pronunciation: ${country.greeting}. Try to match my pronunciation of ${country.greeting}.`,
              `Almost got it! Listen to how I say it: ${country.greeting}. Now practice saying ${country.greeting} clearly.`,
              `Keep trying! Here's how it sounds: ${country.greeting}. Focus on saying ${country.greeting} just like that.`
            ],
            '8-12': [
              `Good effort! Listen to the correct pronunciation: ${country.greeting}. Practice enunciating ${country.greeting} clearly.`,
              `Close! Pay attention to the pronunciation: ${country.greeting}. Try to replicate the exact sounds of ${country.greeting}.`,
              `Keep practicing! Here's the proper pronunciation: ${country.greeting}. Focus on accuracy when saying ${country.greeting}.`
            ]
          };
          
          const messages = encouragementMessages[ageGroup as keyof typeof encouragementMessages];
          const randomMessage = messages[Math.floor(Math.random() * messages.length)];
          speak(randomMessage, 'encouragement');
        }
      }
    }
  };

  const getCountryTransition = (country: any, ageBandGroup: string) => {
    const transitions = {
      'Japan': {
        '2-4': `Now let's visit Japan! Japan has beautiful cherry blossoms and yummy sushi! Japanese people say "Konnichiwa" to say hello! Listen: Konnichiwa. Can you say "Konnichiwa" like a Japanese friend?`,
        '5-7': `Welcome to Japan, the land of the rising sun! Japan is famous for cherry blossoms, sushi, and amazing technology! Japanese people greet each other by saying "Konnichiwa". Listen carefully: Konnichiwa. Now try saying "Konnichiwa"!`,
        '8-12': `Our adventure takes us to Japan, an island nation known for its rich culture and advanced technology! The traditional Japanese greeting is "Konnichiwa". Listen to the pronunciation: Konnichiwa. Practice saying "Konnichiwa" clearly!`
      },
      'Thailand': {
        '2-4': `Now let's visit Thailand, the land of smiles! In Thailand, people eat yummy mangoes and say "Sawadee" to be friendly! Try saying "Sawadee" - that's how you say hello there!`,
        '5-7': `Next stop: Thailand, the amazing Land of Smiles! Did you know Thailand has beautiful temples and delicious street food? When you visit Thailand, you greet people by saying "Sawadee"! Can you say "Sawadee" like a real Thai friend?`,
        '8-12': `Our journey continues to Thailand, known as the Land of Smiles! Thailand is famous for its ancient temples, floating markets, and incredible cuisine. The traditional Thai greeting is "Sawadee" - let's practice saying it properly!`
      },
      'France': {
        '2-4': `Now we're flying to France! France has a big tall tower called the Eiffel Tower and yummy croissants! French people say "Bonjour" to say hello. Can you say "Bonjour" like a French friend?`,
        '5-7': `Welcome to France, the land of croissants and the magnificent Eiffel Tower! Fun fact: the Eiffel Tower actually grows 6 inches taller in summer because metal expands in heat! In France, people greet each other with "Bonjour". Try saying "Bonjour"!`,
        '8-12': `Bonjour! We've arrived in France, home to the iconic Eiffel Tower, world-famous cuisine, and rich cultural heritage! Here's a fascinating fact: the Eiffel Tower grows 6 inches in summer due to thermal expansion! French people say "Bonjour" as their greeting. Practice saying "Bonjour"!`
      },
      'Mexico': {
        '2-4': `Let's visit Mexico! Mexico has colorful decorations and spicy food! Mexican people say "Hola" to say hi. Can you say "Hola" like a Mexican friend?`,
        '5-7': `¡Vamos a México! We're heading to Mexico, a country with vibrant colors, delicious tacos, and amazing music! Did you know Mexico has over 60 different languages? The most common greeting is "Hola". Say "Hola" to make Mexican friends!`,
        '8-12': `¡Bienvenidos a México! Welcome to Mexico, a nation rich in ancient civilizations, diverse languages, and incredible biodiversity! Mexico is home to over 60 indigenous languages, making it one of the most linguistically diverse countries. The universal greeting is "Hola". Let's practice "Hola"!`
      },
      'China': {
        '2-4': `Now we're going to China! China has giant pandas and beautiful gardens! Chinese people say "Ni hao" to say hello. Can you say "Ni hao" like a Chinese friend?`,
        '5-7': `Next destination: China, home to giant pandas, the Great Wall, and incredible inventions! China has the largest population in the world - that means the most people live there! Chinese people greet each other by saying "Ni hao". Try saying "Ni hao"!`,
        '8-12': `Our adventure takes us to China, a country with an ancient civilization spanning over 4,000 years! China has the world's largest population and gave us inventions like paper, gunpowder, and the compass! The Mandarin greeting is "Ni hao". Practice saying "Ni hao"!`
      },
      'Brazil': {
        '2-4': `Let's visit Brazil! Brazil has colorful parties and plays soccer! Brazilian people say "Olá" to say hello! Listen: Olá. Can you say "Olá" like a Brazilian friend?`,
        '5-7': `¡Vamos ao Brasil! We're heading to Brazil, famous for soccer, carnival, and the Amazon rainforest! Brazilian people greet each other with "Olá". Listen: Olá. Say "Olá" to make Brazilian friends!`,
        '8-12': `Welcome to Brazil, the largest country in South America! Brazil is home to the Amazon rainforest and has won the World Cup 5 times! The Portuguese greeting is "Olá". Listen carefully: Olá. Let's practice "Olá"!`
      },
      'Kenya': {
        '2-4': `Now let's go to Kenya! Kenya has amazing animals like lions and elephants! Kenyan people say "Jambo" to say hello! Listen: Jambo. Can you say "Jambo" like a Kenyan friend?`,
        '5-7': `Welcome to Kenya, home to incredible wildlife and safaris! Kenya has lions, elephants, and giraffes roaming free! Kenyan people greet each other with "Jambo". Listen: Jambo. Try saying "Jambo" like a real safari guide!`,
        '8-12': `Our adventure takes us to Kenya, a country famous for its wildlife conservation and the Great Migration! The Swahili greeting is "Jambo". Listen to the pronunciation: Jambo. Practice saying "Jambo" clearly!`
      },
      'Egypt': {
        '2-4': `Let's explore Egypt! Egypt has huge pyramids built by people long, long ago! Egyptian people say "Marhaba" to say hello. Listen: Marhaba. Can you say "Marhaba" like an Egyptian friend?`,
        '5-7': `Final stop: Egypt, land of the incredible pyramids and mysterious pharaohs! Those amazing pyramids were built 4,500 years ago - that's before your great-great-great grandparents were even born! In Egypt, people say "Marhaba" to greet each other. Listen: Marhaba. Say "Marhaba"!`,
        '8-12': `Our final destination is Egypt, home to one of the world's oldest civilizations and the magnificent pyramids of Giza! These architectural marvels were constructed 4,500 years ago and remain one of the Seven Wonders of the Ancient World! The Arabic greeting in Egypt is "Marhaba". Listen: Marhaba. Let's practice "Marhaba"!`
      }
    };

    const ageGroupKey = getAgeGroup(ageBandGroup);
    const countryTransitions = transitions[country.name as keyof typeof transitions];
    return countryTransitions?.[ageGroupKey as '2-4' | '5-7' | '8-12'] || `Now let's visit ${country.name}! People there say "${country.greeting}" to greet each other. Listen: ${country.greeting}. Now try saying "${country.greeting}"!`;
  };

  const getAlternativeExplanation = (activityType: string, country: any, clickCount: number, ageGroup: string) => {
    const explanations = {
      'passport_game': {
        '2-4': [
          `Let's play a fun greeting game! When you visit ${country.name}, you say "${country.greeting}" like this... ${country.greeting}... Try saying it with me!`,
          `Imagine you're going on a magical trip to ${country.name}! The people there say hello by saying "${country.greeting}"! Can you be a friendly traveler and say hello back?`,
          `${country.name} has a special way to say hi! It sounds like "${country.greeting}"! Let's pretend we're visiting and practice saying hello together!`
        ],
        '5-7': [
          `In ${country.name}, people greet each other by saying "${country.greeting}"! Listen carefully... ${country.greeting}... Now you try! Say it just like that!`,
          `You're exploring ${country.name} as a young adventurer! When you meet new friends there, you say "${country.greeting}" to be polite. Can you practice saying it?`,
          `Different countries have different ways to say hello! In ${country.name}, they say "${country.greeting}"! Try repeating it slowly and clearly.`
        ],
        '8-12': [
          `As a global scholar, you're learning how people communicate in ${country.name}. Their greeting is "${country.greeting}". Practice the pronunciation carefully!`,
          `Cultural communication is important! In ${country.name}, the traditional greeting is "${country.greeting}". Try to say it with the correct pronunciation.`,
          `Language learning tip: In ${country.name}, "${country.greeting}" is how you say hello. Focus on the sounds and try to mimic them exactly.`
        ]
      },
      'passport_easy': {
        '2-4': [
          `Let's say hello to ${country.name}! They say "${country.greeting}"! Can you say it too? ${country.greeting}!`,
          `Wow! ${country.name} is so fun! When we visit, we say "${country.greeting}" to make friends! Try saying it!`,
          `${country.name} friends say "${country.greeting}" when they meet! Let's be friendly and say it together!`
        ]
      }
    };

    const activityExplanations = explanations[activityType as keyof typeof explanations];
    if (!activityExplanations) return "Let me help you understand this activity better!";
    
    const ageExplanations = activityExplanations[ageGroup as keyof typeof activityExplanations] || 
                            activityExplanations['5-7' as keyof typeof activityExplanations] || 
                            activityExplanations['2-4' as keyof typeof activityExplanations] || 
                            [];
    return ageExplanations[Math.min(clickCount - 1, ageExplanations.length - 1)] || ageExplanations[0] || "Let me help you understand this activity better!";
  };

  const handleQuestionClick = (activityId: string, activityType: string, country: any, defaultText: string) => {
    const currentCount = (questionClickCounts[activityId] || 0) + 1;
    setQuestionClickCounts(prev => ({ ...prev, [activityId]: currentCount }));

    if (currentCount === 1) {
      // First click - use default explanation
      speak(defaultText);
    } else {
      // Subsequent clicks - use alternative explanations
      const ageGroup = getAgeGroup(ageBand);
      const alternativeText = getAlternativeExplanation(activityType, country, currentCount, ageGroup);
      
      if (alternativeText) {
        speak(alternativeText);
      } else {
        // Fallback to encouraging message
        speak(`Let's try one more time! Listen carefully and repeat after me: ${country.greeting}`);
      }
    }
  };

  // Gamified activities data
  const sampleActivitiesData = {
    toddler_2_4: [
      {
        id: "passport_stamps_easy",
        title: "🛂 Passport Adventure",
        type: "passport_easy",
        content: {
          instruction: "Collect stamps from 3 magical countries!",
          audioPrompt: "Hello little explorer! Let's go on a magical trip around the world! We'll visit 3 amazing countries and learn how to say hello to new friends. When you hear the greeting, try saying it back to me! Ready for your adventure?",
          xpReward: 50,
          countries: [
            { 
              name: "Japan", 
              greeting: "Konnichiwa!",
              funFact: "In Japan, children take off their shoes when they go inside!",
              celebration: "Wonderful! You said Konnichiwa perfectly! Japanese children are very polite and respectful!"
            },
            { 
              name: "Brazil", 
              greeting: "Olá!",
              funFact: "In Brazil, kids play soccer on the beach!",
              celebration: "Wonderful! You said Olá perfectly! Brazilian children love to play and laugh!"
            },
            { 
              name: "Kenya", 
              greeting: "Jambo!",
              funFact: "In Kenya, children can see real lions on safari!",
              celebration: "Perfect! You said Jambo like a real safari guide!"
            }
          ]
        }
      },
      {
        id: "world_colors",
        title: "🌈 World of Colors",
        type: "color_match",
        content: {
          instruction: "Match flag colors!",
          audioPrompt: "Different countries have beautiful flag colors. Can you match them?",
          xpReward: 40,
          items: [
            { country: "Italy", colors: ["Green", "White", "Red"] },
            { country: "Sweden", colors: ["Blue", "Yellow"] },
            { country: "Japan", colors: ["White", "Red"] }
          ]
        }
      },
      {
        id: "animal_homes",
        title: "🏠 Animal World Tour",
        type: "habitat_match",
        content: {
          instruction: "Where do animals live?",
          audioPrompt: "Help animals find their homes around the world!",
          xpReward: 35,
          animals: [
            { emoji: "🐧", home: "Antarctica ❄️", correct: true },
            { emoji: "🐪", home: "Desert 🏜️", correct: true },
            { emoji: "🐠", home: "Ocean 🌊", correct: true }
          ]
        }
      }
    ],
    junior_5_7: [
      {
        id: "passport_stamps",
        title: "🛂✈️ Passport Stamps Challenge", 
        type: "passport_game",
        content: {
          instruction: "Collect 5 passport stamps by greeting locals!",
          audioPrompt: "Welcome aboard, young traveler! You're about to fly to 5 incredible countries around the world! At each stop, you'll learn how local children say hello and discover amazing facts. Practice each greeting with me to earn your passport stamp. Ready for takeoff?",
          xpReward: 50,
          countries: [
            { 
              name: "Thailand", 
              greeting: "Sawadee",
              pronunciation: "sah-wah-dee",
              funFact: "Thailand is called the 'Land of Smiles' because people smile so much!",
              challenge: "Thai children put their hands together like praying when saying hello. Try it!",
              culture: "Thai kids love eating mango with sticky rice for dessert!"
            },
            { 
              name: "France", 
              greeting: "Bonjour",
              pronunciation: "bon-zhoor",
              funFact: "The Eiffel Tower grows 6 inches taller in summer because metal expands!",
              challenge: "French people say 'Bonjour' to everyone when entering a shop!",
              culture: "French children get a 2-hour lunch break at school!"
            },
            { 
              name: "Mexico", 
              greeting: "Hola",
              pronunciation: "oh-lah",
              funFact: "Mexico invented chocolate! The Mayans made the first chocolate drinks!",
              challenge: "Mexican families often hug when greeting each other!",
              culture: "Mexican kids celebrate with piñatas at birthday parties!"
            },
            { 
              name: "China", 
              greeting: "Ni hao",
              pronunciation: "nee-how",
              funFact: "The Great Wall is so long, it would take 18 months to walk it all!",
              challenge: "Chinese people nod slightly when greeting instead of shaking hands!",
              culture: "Chinese children get red envelopes with money for New Year!"
            },
            { 
              name: "Egypt", 
              greeting: "Marhaba",
              pronunciation: "mar-ha-ba",
              funFact: "Ancient Egyptians invented toothpaste 5,000 years ago!",
              challenge: "Egyptians often touch their heart after greeting to show sincerity!",
              culture: "Egyptian kids learn to write Arabic from right to left!"
            }
          ]
        }
      },
      {
        id: "culture_detective_jr",
        title: "🕵️🌎 Culture Detective",
        type: "culture_mystery",
        content: {
          instruction: "Solve cultural mysteries using clues!",
          audioPrompt: "Detective! We have mysterious clues from around the world! Can you use your detective skills to figure out which country each mystery is about? Listen carefully to each clue!",
          xpReward: 100,
          mysteries: [
            {
              country: "Italy",
              clues: [
                "🍕 This country invented pizza",
                "🏛️ It has a leaning tower that doesn't fall",
                "🚣 People travel in boats called gondolas in one city",
                "🍨 They make the best gelato ice cream!"
              ],
              hint: "This boot-shaped country is famous for pasta!",
              celebration: "Bravissimo! You discovered Italy!"
            },
            {
              country: "Japan",
              clues: [
                "🌸 Cherry blossoms bloom in spring",
                "🍣 Sushi was invented here",
                "🚅 They have the fastest trains called bullet trains",
                "🤖 They make amazing robots!"
              ],
              hint: "This island country is where the sun rises first!",
              celebration: "Sugoi! You found Japan!"
            },
            {
              country: "Brazil",
              clues: [
                "🌴 The Amazon rainforest is here",
                "⚽ They've won the World Cup 5 times",
                "🎊 They have the biggest carnival party",
                "🦜 Colorful parrots live in the jungle"
              ],
              hint: "This is the biggest country in South America!",
              celebration: "Parabéns! You discovered Brazil!"
            }
          ]
        }
      },
      {
        id: "world_explorer",
        title: "🌏🗿 World Explorer Challenge",
        type: "landmark_match",
        content: {
          instruction: "Match famous landmarks to their countries!",
          audioPrompt: "Welcome explorer! Let's discover famous landmarks around the world! Can you match each amazing place to its country? I'll give you fun facts and hints to help you!",
          xpReward: 45,
          landmarks: [
            {
              name: "Statue of Liberty",
              emoji: "🗽",
              country: "USA",
              fact: "It was a gift from France and holds a torch for freedom!",
              hint: "This statue welcomes people to New York!",
              celebration: "Awesome! The Statue of Liberty welcomes millions to America!"
            },
            {
              name: "Big Ben",
              emoji: "🕐",
              country: "England",
              fact: "It's actually the name of the bell, not the clock tower!",
              hint: "This famous clock is in London!",
              celebration: "Brilliant! Big Ben chimes every hour in London!"
            },
            {
              name: "Sydney Opera House",
              emoji: "🎭",
              country: "Australia",
              fact: "It looks like sailing ships and took 14 years to build!",
              hint: "This building is shaped like sails by the ocean!",
              celebration: "Fantastic! The Opera House is Australia's most famous building!"
            }
          ]
        }
      }
    ],
    tween_8_12: [
      {
        id: "timezone_race",
        title: "⏰🌍 Time Zone Race",
        type: "timezone_challenge",
        content: {
          instruction: "Help nomad families coordinate meetings across time zones!",
          audioPrompt: "Welcome to Time Zone Race! Digital nomad families around the world need your help scheduling video calls. You'll need to calculate time differences quickly. Remember, when it's daytime in one place, it might be nighttime somewhere else! Beat the clock to earn bonus points!",
          xpReward: 75,
          challenges: [
            {
              scenario: "A family in Bali (UTC+8) wants to call grandparents in New York (UTC-5) at 9 AM Bali time.",
              question: "What time is it in New York?",
              options: ["8 PM previous day", "10 PM same day", "6 AM same day", "4 PM same day"],
              answer: "8 PM previous day",
              explanation: "Bali is 13 hours ahead of New York. When it's 9 AM in Bali, it's still yesterday evening in New York!",
              bonus: 25
            },
            {
              scenario: "London (UTC+0) team schedules a 3 PM meeting with Tokyo (UTC+9) colleagues.",
              question: "What time is it in Tokyo?",
              options: ["6 AM next day", "12 AM midnight", "6 PM same day", "9 PM same day"],
              answer: "12 AM midnight",
              explanation: "Tokyo is 9 hours ahead of London. When it's 3 PM in London, it's already midnight in Tokyo!",
              bonus: 30
            },
            {
              scenario: "A Sydney (UTC+11) student has online class with a teacher in Los Angeles (UTC-8) at 4 PM Sydney time.",
              question: "What time is it in Los Angeles?",
              options: ["9 PM previous day", "11 PM previous day", "1 AM same day", "7 AM same day"],
              answer: "9 PM previous day",
              explanation: "Sydney is 19 hours ahead of LA. When it's 4 PM in Sydney, it's still 9 PM the previous day in LA!",
              bonus: 35
            }
          ]
        }
      },
      {
        id: "culture_detective",
        title: "🕵️🌎 Culture Detective",
        type: "culture_mystery",
        content: {
          instruction: "Solve cultural mysteries using clues!",
          audioPrompt: "Detective, we need your expertise! Use these mysterious clues about food, landmarks, animals, and traditions to identify secret countries. Each clue brings you closer to solving the mystery. Think carefully and use your world knowledge!",
          xpReward: 100,
          mysteries: [
            {
              clues: [
                "🗻 Home to Mount Everest, world's tallest mountain",
                "🏮 Colorful prayer flags flutter in the wind",
                "🐼 Shares a border with China (panda country)",
                "☸️ Most people practice Buddhism and Hinduism",
                "🏔️ The flag is the only non-rectangular country flag"
              ],
              answer: "Nepal",
              options: ["Nepal", "Tibet", "Bhutan", "India"],
              badge: "Mountain Detective",
              celebration: "Excellent deduction! You've identified Nepal, the roof of the world!",
              points: 35
            },
            {
              clues: [
                "🌊 The only country that's also a continent",
                "🦘 Kangaroos and koalas live nowhere else",
                "🏄 Famous for surfing and beaches",
                "☀️ Christmas happens during summer",
                "🌊 Home to the Great Barrier Reef"
              ],
              answer: "Australia",
              options: ["Australia", "New Zealand", "Indonesia", "Philippines"],
              badge: "Continent Detective",
              celebration: "Brilliant work! You've discovered Australia, the land down under!",
              points: 40
            },
            {
              clues: [
                "🌋 Active volcanoes and northern lights",
                "🐴 Vikings came from here originally",
                "♻️ Almost all electricity comes from renewable sources",
                "🧖 Famous for hot springs and geysers",
                "📚 More books are published per person than anywhere else"
              ],
              answer: "Iceland",
              options: ["Iceland", "Norway", "Greenland", "Finland"],
              badge: "Nordic Detective",
              celebration: "Amazing detective work! You've uncovered Iceland, land of fire and ice!",
              points: 45
            }
          ]
        }
      },
      {
        id: "budget_boss",
        title: "💰📊 Budget Boss",
        type: "budget_planning",
        content: {
          instruction: "Plan nomad family budgets!",
          audioPrompt: "Help families budget wisely in different countries!",
          xpReward: 80,
          scenarios: [
            {
              country: "Portugal",
              budget: "€3000/month",
              costs: "Housing: €1200, Food: €600, Transport: €200",
              question: "Can they afford €200 surf lessons?",
              answer: "Yes",
              tip: "Portugal offers great value!"
            }
          ]
        }
      }
    ]
  };

  useEffect(() => {
    const activitySet = sampleActivitiesData[ageBand as keyof typeof sampleActivitiesData] || [];
    setActivities(activitySet.map(a => ({ ...a, completed: false })));

    const startTime = Date.now();
    const interval = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    // Welcome and tutorial messages
    setTimeout(() => {
      if (ageBand === "toddler_2_4") {
        speak("Hello there, little explorer! Welcome to your magical learning adventure. I'm Mya, your friendly AI guide, and I'm so excited to travel the world with you today. Here's how the magic blue button works: just click the blue button once and start talking to me. I'll listen and automatically stop when you're done speaking. It's that easy! Are you ready for an amazing journey?", 'instruction');
      } else if (ageBand === "junior_5_7") {
        speak("Hey there, young adventurer! Welcome to Nomad Nurture Academy. I'm Mya, your AI learning companion, and we're about to embark on an incredible journey around the world. Here's how our smart voice chat works: simply click the blue microphone button once and start speaking to me. I'll automatically detect when you finish talking and stop listening. No need to click again! You can also click the bright orange 'Hear the question' button anytime you need me to repeat something. Ready to explore?", 'instruction');
      } else if (ageBand === "tween_8_12") {
        speak("Greetings, global scholar! Welcome to your advanced learning experience at Nomad Nurture Academy. I'm Mya, your AI learning assistant, designed to guide you through interactive educational adventures. Here's how to use the intelligent voice interface: click the blue microphone icon once to begin speaking. The system will automatically detect when you've finished and stop recording, making interaction seamless. You can request clarification by clicking the bright orange 'Hear the question' button whenever needed, and remember that I'm here to support your learning journey every step of the way. Let's begin your world exploration!", 'instruction');
      }
    }, 1000);

    // Activity-specific instructions  
    setTimeout(() => {
      if (activitySet[0]?.type === 'passport_game' || activitySet[0]?.type === 'passport_easy') {
        if (ageBand === "toddler_2_4") {
          speak("We're starting with the Passport Adventure! You'll visit different countries and learn how to say hello in their language. Click the blue voice button to practice saying the greetings with me, or click the green 'I Practiced It!' button when you're ready to get your stamp. If you need help, just click the blue voice button and I'll help you. You can also click the bright orange 'Hear the question' button if you want me to repeat anything.", 'instruction');
        } else if (ageBand === "junior_5_7") {
          speak("First up: the Passport Challenge! You'll travel to 5 amazing countries and learn their traditional greetings. Click the blue voice icon to practice speaking with me, and I'll tell you if you got it right. Some countries have a green 'Get Stamp' button, while others have counting challenges where you pick the correct number. Remember, you can always click the bright orange 'Hear the question' button if you need me to repeat anything.", 'instruction');
        } else if (ageBand === "tween_8_12") {
          speak("Your first challenge is the Passport Collection activity! You'll study 5 different countries, learn their cultural greetings, and practice pronunciation. Use the voice interaction feature by clicking the blue microphone to practice speaking with me. I'll provide feedback on your pronunciation and cultural context. Complete each country's challenge - either by clicking the green stamp button or answering the counting question - to earn your passport stamp.", 'instruction');
        }
      } else if (activitySet[0]) {
        speak(activitySet[0].content.audioPrompt, 'instruction');
      }
    }, 8000);

    return () => {
      clearInterval(interval);
      // Only using OpenAI voice - no browser TTS to cancel
    };
  }, [ageBand]);

  // Sync voice AI when activity changes (including when user skips)
  useEffect(() => {
    if (activities.length === 0 || currentActivityIndex === 0) return; // Skip initial load and first activity
    
    const currentActivity = activities[currentActivityIndex];
    if (!currentActivity) return;

    // Add delay to allow UI to update, then trigger appropriate voice prompt
    setTimeout(() => {
      switch (currentActivity.type) {
        case 'color_match':
          const colorIndex = responses[currentActivity.id]?.colorIndex || 0;
          const colorData = currentActivity.content.items[colorIndex];
          if (colorData) {
            speak(`Do you see these colors in the ${colorData.country} flag? ${colorData.colors.join(', ')}. When you've found all the colors, tap on the 'Yes, I See These Colors!' button!`, 'instruction');
          }
          break;
        case 'habitat_match':
          const animalIndex = responses[currentActivity.id]?.animalIndex || 0;
          const animalData = currentActivity.content.animals[animalIndex];
          if (animalData) {
            speak(`Where does this animal live? Look at the animal and choose its home!`, 'instruction');
          }
          break;
        case 'culture_mystery':
          const mysteryIndex = responses[currentActivity.id]?.mysteryIndex || 0;
          const mysteryData = currentActivity.content.mysteries[mysteryIndex];
          if (mysteryData) {
            speak(`Time for a mystery! I'll give you clues about a country. Use the clues to solve the mystery! Click 'Next Clue' to reveal more hints, or click 'Hear the question' if you need me to repeat anything.`, 'instruction');
          }
          break;
        case 'market_math':
          const marketIndex = responses[currentActivity.id]?.marketIndex || 0;
          const marketData = currentActivity.content.markets[marketIndex];
          if (marketData) {
            speak(`Shopping in ${marketData.country}! Add up these prices: ${marketData.prices} ${marketData.currency}. What's the total?`, 'instruction');
          }
          break;
        case 'pattern_flags':
          const patternIndex = responses[currentActivity.id]?.patternIndex || 0;
          const patternData = currentActivity.content.patterns[patternIndex];
          if (patternData) {
            speak(`Complete the flag pattern! Look at the sequence and figure out what comes next. Use the hint to help you!`, 'instruction');
          }
          break;
        case 'budget_planning':
          const scenarioIndex = responses[currentActivity.id]?.scenarioIndex || 0;
          const scenarioData = currentActivity.content.scenarios[scenarioIndex];
          if (scenarioData) {
            speak(`They have ${scenarioData.budget} in ${scenarioData.country}. Their costs are: ${scenarioData.costs}. ${scenarioData.question}`, 'instruction');
          }
          break;
        case 'passport_game':
        case 'passport_easy':
          const countryIndex = responses[currentActivity.id]?.countryIndex || 0;
          const countryData = currentActivity.content.countries[countryIndex];
          if (countryData) {
            speak(`Now let's visit ${countryData.name}! Listen carefully to how they say hello: ${countryData.greeting}. Can you try saying ${countryData.greeting} just like me?`, 'instruction');
          }
          break;
        default:
          // Fallback to activity's audio prompt
          if (currentActivity.content.audioPrompt) {
            speak(currentActivity.content.audioPrompt, 'instruction');
          }
      }
    }, 500); // Short delay to let UI update
  }, [currentActivityIndex, activities]);

  const handleActivityResponse = (response: any) => {
    const activity = activities[currentActivityIndex];
    
    setResponses({
      ...responses,
      [activity.id]: response
    });

    const updatedActivities = [...activities];
    updatedActivities[currentActivityIndex].completed = true;
    
    // Calculate XP based on activity
    const xpEarned = activity.content.xpReward || 50;
    updatedActivities[currentActivityIndex].score = xpEarned;
    setTotalXP(totalXP + xpEarned);
    
    // Update streak with enhanced voice feedback
    if (response.correct) {
      setStreak(streak + 1);
      const encouragements = [
        "Fantastic! You're on fire! 🔥",
        "Amazing work! Keep it up! ⭐",
        "Incredible! You're a natural explorer! 🌟",
        "Outstanding! That was perfect! 🎉"
      ];
      const randomEncouragement = encouragements[Math.floor(Math.random() * encouragements.length)];
      speak(randomEncouragement, 'celebration');
    } else {
      const supportive = [
        "Great effort! Every explorer learns by trying!",
        "Nice try! Let's discover the next adventure!",
        "Good thinking! You're getting stronger every step!"
      ];
      const randomSupport = supportive[Math.floor(Math.random() * supportive.length)];
      speak(randomSupport, 'encouragement');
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
          timeSpent,
          xpEarned
        }
      })
    }).catch(console.error);

    if (currentActivityIndex < activities.length - 1) {
      setTimeout(() => {
        // Clear transcript when moving to new activity
        setVoiceTranscript("");
        setCurrentActivityIndex(currentActivityIndex + 1);
      }, 1500);
      
      toast({
        title: `⚡ +${xpEarned} XP!`,
        description: "Moving to next adventure...",
      });
    } else {
      setShowResults(true);
      speak("Amazing explorer! You completed all challenges. You're ready for incredible learning adventures!", 'celebration');
    }
  };

  const handleContinue = () => {
    fetch("/api/onboarding/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        currentStep: "email_capture",
        completedActivities: activities.map(a => a.id),
        responses,
        totalXP
      })
    }).catch(console.error);

    setLocation("/onboarding/email-capture");
  };

  const renderActivity = (activity: Activity) => {
    const activityData = activity.content;
    
    switch (activity.type) {
      case "passport_easy":
      case "passport_game":
        const currentCountryIndex = responses[activity.id]?.countryIndex || 0;
        const country = activityData.countries[currentCountryIndex];
        
        if (!country) {
          return (
            <div className="text-center py-8">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold">All stamps collected!</h3>
            </div>
          );
        }
        
        return (
          <div className="space-y-4">
            {/* Enhanced Header with Voice Controls */}
            <div className="flex justify-between items-center bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg p-3">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  <span className="font-bold">{totalXP} XP</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setVoiceEnabled(!voiceEnabled)}
                  className={`gap-2 ${voiceEnabled ? 'bg-green-50' : 'bg-red-50'}`}
                >
                  {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  {voiceEnabled ? 'Voice On' : 'Voice Off'}
                </Button>
              </div>
              <div className="flex gap-1">
                {activityData.countries.map((_: any, i: number) => (
                  <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all ${
                    i < currentCountryIndex ? 'bg-green-500 text-white scale-110' : 
                    i === currentCountryIndex ? 'bg-blue-500 text-white animate-pulse' : 'bg-gray-200'
                  }`}>
                    {i < currentCountryIndex ? '✓' : i + 1}
                  </div>
                ))}
              </div>
            </div>

            <Card className="bg-gradient-to-br from-blue-50 to-purple-50">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl mx-auto mb-3">
                      🌍
                    </div>
                    <h3 className="text-2xl font-bold">{country.name}</h3>
                    <Badge className="bg-blue-100 text-blue-800 mt-2">
                      🗺️ Country #{currentCountryIndex + 1}
                    </Badge>
                  </div>
                  
                  <div className="bg-white rounded-lg p-4 border-2 border-dashed border-blue-300 mb-4">
                    <p className="text-lg mb-2">
                      Try saying: <span className="font-bold text-blue-600 text-xl">{country.greeting}</span>
                    </p>
                    {country.pronunciation && (
                      <p className="text-sm text-gray-500 mb-3">Pronunciation: ({country.pronunciation})</p>
                    )}
                    
                    {/* Voice Interaction for Advanced Experience */}
                    {voiceEnabled && (
                      <div className="mt-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                        <VoiceInteractionWidget
                          key={`${currentActivityIndex}-${currentCountryIndex}`}
                          ageGroup={getAgeGroup(ageBand)}
                          onTranscript={handleVoiceTranscript}
                          tier="free"
                          expectedWords={[country.greeting]}
                          context={`Learning greeting from ${country.name}`}
                          country={country.name}
                        />
                      </div>
                    )}
                  </div>
                  
                  {country.funFact && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                      <Badge className="bg-yellow-100 text-yellow-800 mb-2">
                        💡 Fun Fact
                      </Badge>
                      <p className="text-sm text-yellow-800">{country.funFact}</p>
                    </div>
                  )}
                </div>

                {country.items && (
                  <div className="mt-6 bg-white rounded-lg p-4">
                    <p className="text-3xl text-center mb-4">{country.items}</p>
                    <p className="text-lg font-semibold text-center">{country.question}</p>
                    <div className="flex justify-center gap-3 mt-4">
                      {[country.answer - 1, country.answer, country.answer + 1].map(num => (
                        <Button
                          key={num}
                          onClick={() => {
                            const isCorrect = num === country.answer;
                            if (isCorrect) {
                              speak(`Excellent! Welcome to ${country.name}!`);
                              toast({
                                title: "🎉 Stamp Collected!",
                                description: `${country.name} stamp earned!`
                              });
                            }
                            
                            // Auto-advance after each country completion
                            setTimeout(() => {
                              const newIndex = currentCountryIndex + 1;
                              if (newIndex >= activityData.countries.length) {
                                handleActivityResponse({ 
                                  correct: isCorrect,
                                  allStampsCollected: true 
                                });
                              } else {
                                setResponses({
                                  ...responses,
                                  [activity.id]: { countryIndex: newIndex }
                                });
                              }
                            }, 2000);
                          }}
                          size="lg"
                          className="text-2xl w-20 h-20"
                          data-testid={`button-answer-${num}`}
                        >
                          {num}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {country.funFact && (
                  <Badge className="bg-purple-100 text-purple-800 mt-4">
                    💡 {country.funFact}
                  </Badge>
                )}
                
                {/* Button to continue for junior version without counting */}
                {!country.items && (
                  <div className="mt-6">
                    <Button
                      onClick={() => {
                        speak(`Great job saying ${country.greeting}!`);
                        toast({
                          title: "🎉 Stamp Collected!",
                          description: `${country.name} stamp earned!`
                        });
                        
                        // Auto-advance after practice completion
                        setTimeout(() => {
                          const newIndex = currentCountryIndex + 1;
                          if (newIndex >= activityData.countries.length) {
                            handleActivityResponse({ 
                              correct: true,
                              allStampsCollected: true 
                            });
                          } else {
                            setResponses({
                              ...responses,
                              [activity.id]: { countryIndex: newIndex }
                            });
                          }
                        }, 2000);
                      }}
                      size="lg"
                      className="w-full bg-green-500 hover:bg-green-600 text-white"
                      data-testid="button-practiced"
                    >
                      <CheckCircle2 className="w-5 h-5 mr-2" />
                      I Practiced It! Get Stamp
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Button
              onClick={() => {
                const defaultText = country.question 
                  ? `Welcome to ${country.name}! Say ${country.greeting}! ${country.question}`
                  : `Welcome to ${country.name}! Say ${country.greeting}!`;
                handleQuestionClick(activity.id, activity.type, country, defaultText);
              }}
              className="gap-2 bg-orange-500 hover:bg-orange-600 text-white border-orange-500"
              data-testid="button-listen"
            >
              <Volume2 className="w-4 h-4" />
              Hear the question
            </Button>
          </div>
        );

      case "timezone_challenge":
        const challengeIndex = responses[activity.id]?.challengeIndex || 0;
        const challenge = activityData.challenges[challengeIndex];
        
        if (!challenge) {
          return (
            <div className="text-center py-8">
              <Award className="w-16 h-16 text-purple-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold">Time Zone Master!</h3>
              <p className="text-lg">Total XP: {totalXP}</p>
            </div>
          );
        }
        
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-gradient-to-r from-purple-100 to-blue-100 rounded-lg p-3">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <Zap className="w-4 h-4 text-yellow-500" />
                  <span className="font-bold">{totalXP} XP</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span className="font-bold">{streak}x Streak</span>
                </div>
              </div>
              <Badge className="bg-purple-100 text-purple-800">
                Challenge {challengeIndex + 1} / {activityData.challenges.length}
              </Badge>
            </div>

            <Card>
              <CardContent className="pt-6">
                <p className="text-lg mb-3">{challenge.scenario}</p>
                <p className="text-xl font-bold text-purple-600 mb-6">{challenge.question}</p>
                
                <div className="grid grid-cols-2 gap-3">
                  {challenge.options.map((option: string, i: number) => (
                    <Button
                      key={i}
                      onClick={() => {
                        const isCorrect = option === challenge.answer;
                        if (isCorrect) {
                          const points = challenge.bonus * (streak + 1);
                          setTotalXP(totalXP + points);
                          setStreak(streak + 1);
                          speak("Perfect! You're a time zone expert!");
                          toast({
                            title: `⚡ +${points} XP!`,
                            description: `Streak bonus: ${streak + 1}x`
                          });
                        } else {
                          setStreak(0);
                          speak("Think about the time difference.");
                        }
                        
                        // Auto-advance after each timezone challenge
                        setTimeout(() => {
                          const newIndex = challengeIndex + 1;
                          if (newIndex >= activityData.challenges.length) {
                            handleActivityResponse({ correct: isCorrect });
                          } else {
                            setResponses({
                              ...responses,
                              [activity.id]: { challengeIndex: newIndex }
                            });
                          }
                        }, 2000);
                      }}
                      variant="outline"
                      className="p-4 hover:bg-purple-50"
                      data-testid={`button-option-${i}`}
                    >
                      {option}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Button
              onClick={() => speak(`${challenge.scenario} ${challenge.question}`)}
              className="gap-2 bg-orange-500 hover:bg-orange-600 text-white border-orange-500"
              data-testid="button-hear-timezone"
            >
              <Volume2 className="w-4 h-4" />
              Hear the question
            </Button>
          </div>
        );

      case "culture_mystery":
        const mysteryIndex = responses[activity.id]?.mysteryIndex || 0;
        const clueIndex = responses[activity.id]?.clueIndex || 0;
        const mystery = activityData.mysteries[mysteryIndex];
        
        if (!mystery) {
          return (
            <div className="text-center py-8">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold">Master Detective!</h3>
              <p className="text-lg">All mysteries solved!</p>
            </div>
          );
        }
        
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-500" />
                <span className="font-bold">{totalXP} XP</span>
              </div>
              <Badge className="bg-green-100 text-green-800">
                Mystery #{mysteryIndex + 1}
              </Badge>
            </div>

            <Card className="bg-gradient-to-br from-green-50 to-blue-50">
              <CardContent className="pt-6">
                <h3 className="text-xl font-bold mb-4 text-center">🕵️ Mystery Country</h3>
                
                <div className="space-y-3 mb-6">
                  {mystery.clues.slice(0, clueIndex + 1).map((clue: string, i: number) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.3 }}
                      className="bg-white rounded-lg p-3 flex items-start gap-2"
                    >
                      <span className="text-lg font-bold text-green-600">#{i + 1}</span>
                      <span className="text-gray-700">{clue}</span>
                    </motion.div>
                  ))}
                </div>

                {clueIndex < mystery.clues.length - 1 ? (
                  <Button
                    onClick={() => {
                      const nextClue = mystery.clues[clueIndex + 1];
                      speak(`Here's clue number ${clueIndex + 2}: ${nextClue}. Use all the clues to solve the mystery!`);
                      setResponses({
                        ...responses,
                        [activity.id]: { 
                          mysteryIndex,
                          clueIndex: clueIndex + 1 
                        }
                      });
                    }}
                    className="w-full bg-blue-500 hover:bg-blue-600"
                    data-testid="button-next-clue"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    Reveal Next Clue
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-center font-bold text-lg">Which country is it?</p>
                    <div className="grid grid-cols-2 gap-3">
                      {mystery.options.map((option: string) => (
                        <Button
                          key={option}
                          onClick={() => {
                            const isCorrect = option === mystery.answer;
                            if (isCorrect) {
                              speak(`Brilliant detective work! You found ${option}! Great job solving the mystery!`);
                              toast({
                                title: "🎉 Mystery Solved!",
                                description: `+${mystery.points} XP earned!`
                              });
                            } else {
                              speak(`Not quite. Look at all the clues again and think about which country they describe.`);
                              toast({
                                title: "Keep investigating!",
                                description: "Review the clues and try again.",
                                variant: "destructive"
                              });
                            }
                            
                            // Auto-advance after mystery solving
                            setTimeout(() => {
                              const newIndex = mysteryIndex + 1;
                              if (newIndex >= activityData.mysteries.length) {
                                handleActivityResponse({ correct: isCorrect });
                              } else {
                                setResponses({
                                  ...responses,
                                  [activity.id]: { 
                                    mysteryIndex: newIndex,
                                    clueIndex: 0
                                  }
                                });
                              }
                            }, 2000);
                          }}
                          variant="outline"
                          className="hover:bg-green-50"
                          data-testid={`button-country-${option}`}
                        >
                          {option}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            <Button
              onClick={() => {
                const cluesText = mystery.clues.slice(0, clueIndex + 1).join('. ');
                speak(`Here are your clues: ${cluesText}. Which country is it?`);
              }}
              className="gap-2 bg-orange-500 hover:bg-orange-600 text-white border-orange-500"
              data-testid="button-hear-clues"
            >
              <Volume2 className="w-4 h-4" />
              Hear the question
            </Button>
          </div>
        );

      case "color_match":
        const colorIndex = responses[activity.id]?.colorIndex || 0;
        const colorItem = activityData.items[colorIndex];
        
        if (!colorItem) {
          return (
            <div className="text-center py-8">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold">All colors matched!</h3>
            </div>
          );
        }
        
        return (
          <div className="space-y-4">
            <Card className="bg-gradient-to-br from-yellow-50 to-orange-50">
              <CardContent className="pt-6 text-center">
                <h3 className="text-2xl font-bold mb-4">{colorItem.country}</h3>
                <p className="text-lg mb-4">Do you see these colors in the flag?</p>
                <div className="flex justify-center gap-3 mb-6">
                  {colorItem.colors.map((color: string) => {
                    const colorClasses = {
                      'Green': 'bg-green-500 text-white',
                      'White': 'bg-gray-100 text-black border-2 border-gray-400',
                      'Red': 'bg-red-500 text-white',
                      'Blue': 'bg-blue-500 text-white',
                      'Yellow': 'bg-yellow-400 text-black',
                      'Orange': 'bg-orange-500 text-white',
                      'Purple': 'bg-purple-500 text-white',
                      'Black': 'bg-black text-white'
                    };
                    return (
                      <div key={color} className="flex flex-col items-center gap-1">
                        <div className={`w-16 h-16 rounded-lg border-2 border-gray-300 ${colorClasses[color as keyof typeof colorClasses] || 'bg-gray-300'}`}></div>
                        <Badge className="bg-gray-800 text-white text-sm px-2 py-1">
                          {color}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
                <Button
                  onClick={() => {
                    speak(`Perfect! You found all the colors in the ${colorItem.country} flag! Great job!`);
                    toast({
                      title: "🌈 Colors Matched!",
                      description: "Moving to next flag!"
                    });
                    // Auto-advance after color matching
                    setTimeout(() => {
                      const newIndex = colorIndex + 1;
                      if (newIndex >= activityData.items.length) {
                        handleActivityResponse({ correct: true });
                      } else {
                        setResponses({
                          ...responses,
                          [activity.id]: { colorIndex: newIndex }
                        });
                      }
                    }, 2000);
                  }}
                  size="lg"
                  className="w-full bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500 text-white hover:opacity-90"
                  data-testid="button-match-colors"
                >
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Yes, I See These Colors!
                </Button>
              </CardContent>
            </Card>
            <Button
              onClick={() => speak(`Do you see these colors in the ${colorItem.country} flag? ${colorItem.colors.join(', ')}. When you've found all the colors, tap on the 'Yes, I See These Colors!' button!`)}
              className="gap-2 bg-orange-500 hover:bg-orange-600 text-white border-orange-500"
              data-testid="button-hear-colors"
            >
              <Volume2 className="w-4 h-4" />
              Hear the question
            </Button>
          </div>
        );
        
      case "habitat_match":
        const animalIndex = responses[activity.id]?.animalIndex || 0;
        const animal = activityData.animals[animalIndex];
        
        if (!animal) {
          return (
            <div className="text-center py-8">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold">All animals found homes!</h3>
            </div>
          );
        }
        
        return (
          <div className="space-y-4">
            <Card className="bg-gradient-to-br from-green-50 to-blue-50">
              <CardContent className="pt-6 text-center">
                <span className="text-6xl">{animal.emoji}</span>
                <p className="text-xl font-bold mt-4 mb-6">Where does this animal live?</p>
                <div className="grid grid-cols-2 gap-3">
                  {["Ocean 🌊", "Desert 🏜️", "Antarctica ❄️", "Forest 🌲"].map(habitat => (
                    <Button
                      key={habitat}
                      onClick={() => {
                        if (habitat === animal.home) {
                          speak(`Excellent! That's exactly where this animal lives! You're a nature expert!`);
                          toast({
                            title: "🎆 Correct!",
                            description: `The animal lives in ${habitat}!`
                          });
                          // Auto-advance after habitat matching
                          setTimeout(() => {
                            const newIndex = animalIndex + 1;
                            if (newIndex >= activityData.animals.length) {
                              handleActivityResponse({ correct: true });
                            } else {
                              setResponses({
                                ...responses,
                                [activity.id]: { animalIndex: newIndex }
                              });
                            }
                          }, 2000);
                        } else {
                          speak("Hmm, not quite! Think about what environment this animal needs to survive. Try again!");
                          toast({
                            title: "Not quite!",
                            description: "Think about where this animal might live!",
                            variant: "destructive"
                          });
                        }
                      }}
                      variant="outline"
                      className="p-4 text-lg hover:bg-blue-50"
                      data-testid={`button-habitat-${habitat}`}
                    >
                      {habitat}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Button
              onClick={() => speak(`Where does this animal live? Your choices are: Ocean, Desert, Antarctica, or Forest.`)}
              className="gap-2 bg-orange-500 hover:bg-orange-600 text-white border-orange-500"
              data-testid="button-hear-animal"
            >
              <Volume2 className="w-4 h-4" />
              Hear the question
            </Button>
          </div>
        );
        
      case "market_math":
        const marketIndex = responses[activity.id]?.marketIndex || 0;
        const market = activityData.markets[marketIndex];
        
        if (!market) {
          return (
            <div className="text-center py-8">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold">Market Math Master!</h3>
            </div>
          );
        }
        
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                <span className="font-bold">{totalXP} XP</span>
              </div>
              <Badge className="bg-orange-100 text-orange-800">
                Market {marketIndex + 1} / {activityData.markets.length}
              </Badge>
            </div>
            
            <Card className="bg-gradient-to-br from-orange-50 to-red-50">
              <CardContent className="pt-6">
                <h3 className="text-xl font-bold mb-2">Shopping in {market.country}</h3>
                <p className="text-3xl text-center my-4">{market.items}</p>
                <p className="text-lg text-center mb-2">{market.prices} {market.currency}</p>
                <p className="text-xl font-bold text-center mb-4">Total = ?</p>
                <div className="flex justify-center gap-3">
                  {[market.answer - 10, market.answer, market.answer + 15].map(num => (
                    <Button
                      key={num}
                      onClick={() => {
                        const isCorrect = num === market.answer;
                        if (isCorrect) {
                          speak(`Perfect calculation! You added ${market.prices} and got ${num} ${market.currency}! You're a math wizard!`);
                          toast({
                            title: "✅ Correct!",
                            description: `${num} ${market.currency} is right!`
                          });
                          // Auto-advance after correct math calculation
                          setTimeout(() => {
                            const newIndex = marketIndex + 1;
                            if (newIndex >= activityData.markets.length) {
                              handleActivityResponse({ correct: true });
                            } else {
                              setResponses({
                                ...responses,
                                [activity.id]: { marketIndex: newIndex }
                              });
                            }
                          }, 2000);
                        } else {
                          speak(`Not quite! Try adding ${market.prices} step by step. What do you get?`);
                          toast({
                            title: "Not quite!",
                            description: "Add up all the prices!",
                            variant: "destructive"
                          });
                        }
                      }}
                      size="lg"
                      className="text-xl px-6"
                      data-testid={`button-total-${num}`}
                    >
                      {num}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Button
              onClick={() => speak(`Shopping in ${market.country}! Add up these prices: ${market.prices} ${market.currency}. What's the total?`)}
              className="gap-2 bg-orange-500 hover:bg-orange-600 text-white border-orange-500"
              data-testid="button-hear-math"
            >
              <Volume2 className="w-4 h-4" />
              Hear the question
            </Button>
          </div>
        );
        
      case "pattern_flags":
        const patternIndex = responses[activity.id]?.patternIndex || 0;
        const pattern = activityData.patterns[patternIndex];
        
        if (!pattern) {
          return (
            <div className="text-center py-8">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold">Pattern Master!</h3>
            </div>
          );
        }
        
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                <span className="font-bold">{totalXP} XP</span>
              </div>
              <Badge className="bg-purple-100 text-purple-800">
                Pattern {patternIndex + 1} / {activityData.patterns.length}
              </Badge>
            </div>
            
            <Card className="bg-gradient-to-br from-purple-50 to-pink-50">
              <CardContent className="pt-6">
                <p className="text-lg font-bold mb-4 text-center">Complete the flag pattern:</p>
                <div className="flex justify-center gap-2 mb-4">
                  {pattern.sequence.map((item: string, i: number) => (
                    <div key={i} className="w-12 h-12 flex items-center justify-center bg-white rounded border-2 border-gray-300 text-2xl">
                      {item}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-500 text-center mb-4">Hint: {pattern.hint}</p>
                <div className="flex justify-center gap-3">
                  {["⚪", "🔴", "🍁", "⭐"].map(symbol => (
                    <Button
                      key={symbol}
                      onClick={() => {
                        const isCorrect = symbol === pattern.answer;
                        if (isCorrect) {
                          speak(`Perfect pattern matching! You found that ${symbol} comes next in the pattern! Great logical thinking!`);
                          toast({
                            title: "🎯 Correct!",
                            description: "You found the pattern!"
                          });
                          // Auto-advance after pattern completion
                          setTimeout(() => {
                            const newIndex = patternIndex + 1;
                            if (newIndex >= activityData.patterns.length) {
                              handleActivityResponse({ correct: true });
                            } else {
                              setResponses({
                                ...responses,
                                [activity.id]: { patternIndex: newIndex }
                              });
                            }
                          }, 2000);
                        } else {
                          speak(`Look at the pattern again! ${pattern.hint}. What symbol comes next?`);
                          toast({
                            title: "Try again!",
                            description: pattern.hint,
                            variant: "destructive"
                          });
                        }
                      }}
                      variant="outline"
                      className="text-2xl w-16 h-16 hover:bg-purple-50"
                      data-testid={`button-pattern-${symbol}`}
                    >
                      {symbol}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Button
              onClick={() => speak(`Complete the flag pattern: ${pattern.sequence.slice(0, -1).join(', ')}. What comes next?`)}
              className="gap-2 bg-orange-500 hover:bg-orange-600 text-white border-orange-500"
              data-testid="button-hear-pattern"
            >
              <Volume2 className="w-4 h-4" />
              Hear the question
            </Button>
          </div>
        );
        
      case "budget_planning":
        const scenarioIndex = responses[activity.id]?.scenarioIndex || 0;
        const scenario = activityData.scenarios[scenarioIndex];
        
        if (!scenario) {
          return (
            <div className="text-center py-8">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold">Budget Boss!</h3>
            </div>
          );
        }
        
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                <span className="font-bold">{totalXP} XP</span>
              </div>
            </div>
            
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="pt-6">
                <h3 className="text-xl font-bold mb-2">{scenario.country} Budget</h3>
                <p className="text-lg mb-2">Monthly: {scenario.budget}</p>
                <p className="text-md mb-4">{scenario.costs}</p>
                <p className="text-xl font-bold text-center mb-6">{scenario.question}</p>
                <div className="grid grid-cols-2 gap-3">
                  {["Yes", "No"].map(answer => (
                    <Button
                      key={answer}
                      onClick={() => {
                        const isCorrect = answer === scenario.answer;
                        if (isCorrect) {
                          speak(`Excellent budgeting! You're right that they ${answer.toLowerCase()} afford it. ${scenario.tip}`);
                          toast({
                            title: "💰 Budget Master!",
                            description: scenario.tip
                          });
                          // Auto-advance after budget decision
                          setTimeout(() => {
                            const newIndex = scenarioIndex + 1;
                            if (newIndex >= activityData.scenarios.length) {
                              handleActivityResponse({ correct: true });
                            } else {
                              setResponses({
                                ...responses,
                                [activity.id]: { scenarioIndex: newIndex }
                              });
                            }
                          }, 2000);
                        } else {
                          speak(`Think about it: they have ${scenario.budget} and spend on ${scenario.costs}. How much is left for extras?`);
                          toast({
                            title: "Try again!",
                            description: "Check the math carefully!",
                            variant: "destructive"
                          });
                        }
                      }}
                      size="lg"
                      variant={answer === "Yes" ? "default" : "outline"}
                      className={answer === "Yes" ? "bg-green-500 hover:bg-green-600" : ""}
                      data-testid={`button-budget-${answer}`}
                    >
                      {answer}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Button
              onClick={() => speak(`They have ${scenario.budget} in ${scenario.country}. Their costs are: ${scenario.costs}. ${scenario.question}`)}
              className="gap-2 bg-orange-500 hover:bg-orange-600 text-white border-orange-500"
              data-testid="button-hear-budget"
            >
              <Volume2 className="w-4 h-4" />
              Hear the question
            </Button>
          </div>
        );

      case "landmark_match":
        const currentLandmarkIndex = responses[activity.id]?.landmarkIndex || 0;
        const landmark = activityData.landmarks[currentLandmarkIndex];
        
        if (!landmark) {
          return (
            <div className="text-center py-8">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold">Landmark Master!</h3>
            </div>
          );
        }
        
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                <span className="font-bold">{totalXP} XP</span>
              </div>
              <Badge className="bg-blue-100 text-blue-800">
                Landmark {currentLandmarkIndex + 1} / {activityData.landmarks.length}
              </Badge>
            </div>
            
            <Card className="bg-gradient-to-br from-blue-50 to-green-50">
              <CardContent className="pt-6">
                <div className="text-center mb-4">
                  <div className="text-6xl mb-4">{landmark.emoji}</div>
                  <h3 className="text-2xl font-bold">{landmark.name}</h3>
                  <p className="text-lg text-gray-600 mt-2">{landmark.fact}</p>
                  <p className="text-sm text-blue-600 mt-2 italic">Hint: {landmark.hint}</p>
                </div>
                
                <div className="space-y-2">
                  <p className="text-lg font-semibold">Which country is this landmark in?</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['USA', 'England', 'Australia', 'France'].map((country) => (
                      <Button
                        key={country}
                        onClick={() => {
                          if (country === landmark.country) {
                            speak(landmark.celebration, 'celebration');
                            toast({
                              title: "Correct! 🎉",
                              description: landmark.celebration,
                              duration: 3000,
                            });
                            
                            setTimeout(() => {
                              const newIndex = currentLandmarkIndex + 1;
                              if (newIndex >= activityData.landmarks.length) {
                                handleActivityResponse({ correct: true });
                              } else {
                                setResponses({
                                  ...responses,
                                  [activity.id]: { landmarkIndex: newIndex }
                                });
                              }
                            }, 2000);
                          } else {
                            speak(`Not quite! ${landmark.hint}`, 'question');
                            toast({
                              title: "Try again!",
                              description: landmark.hint,
                              variant: "destructive"
                            });
                          }
                        }}
                        className="h-12 text-lg"
                        variant="outline"
                        data-testid={`button-landmark-${country}`}
                      >
                        {country}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Button
              onClick={() => speak(`This is ${landmark.name}. ${landmark.fact} ${landmark.hint}`)}
              className="gap-2 bg-blue-500 hover:bg-blue-600 text-white"
              data-testid="button-hear-landmark"
            >
              <Volume2 className="w-4 h-4" />
              Hear about this landmark
            </Button>
          </div>
        );
        
      default:
        return (
          <div className="text-center py-8">
            <p className="text-gray-500">Activity type not implemented: {activity.type}</p>
          </div>
        );
    }
  };

  if (showResults) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-purple-50 p-4">
        <div className="container mx-auto max-w-2xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl p-8 text-center"
          >
            <Trophy className="w-24 h-24 text-yellow-500 mx-auto mb-6" />
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Amazing Explorer!
            </h1>
            
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-blue-50 rounded-lg p-4">
                <Zap className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <p className="text-2xl font-bold">{totalXP}</p>
                <p className="text-sm text-gray-600">Total XP</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <p className="text-2xl font-bold">{activities.length}</p>
                <p className="text-sm text-gray-600">Completed</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <Timer className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <p className="text-2xl font-bold">{Math.floor(timeSpent / 60)}:{(timeSpent % 60).toString().padStart(2, '0')}</p>
                <p className="text-sm text-gray-600">Time</p>
              </div>
            </div>

            <p className="text-lg text-gray-600 mb-8">
              You've unlocked amazing adventures! Ready to continue your learning journey?
            </p>

            <div className="space-y-4">
              <Button 
                onClick={handleContinue}
                size="lg"
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                data-testid="button-continue"
              >
                Continue to Get Your Rewards
                <Sparkles className="ml-2 w-5 h-5" />
              </Button>
              
              <Button 
                onClick={() => setLocation("/onboarding/age-selection")}
                variant="outline"
                size="lg"
                className="w-full"
                data-testid="button-try-different"
              >
                Try Different Activities
                <RefreshCw className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  const currentActivity = activities[currentActivityIndex];
  if (!currentActivity) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-purple-50 p-4">
      {/* Hidden audio element for OpenAI TTS */}
      <audio ref={audioRef} style={{ display: 'none' }} />
      
      <div className="container mx-auto max-w-2xl">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">
              Activity {currentActivityIndex + 1} of {activities.length}
            </span>
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-600">
                {Math.floor(timeSpent / 60)}:{(timeSpent % 60).toString().padStart(2, '0')}
              </span>
            </div>
          </div>
          <Progress value={(currentActivityIndex / activities.length) * 100} className="h-3" />
        </div>

        {/* Activity Card */}
        <motion.div
          key={currentActivityIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="shadow-xl">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
              <CardTitle className="text-2xl flex items-center justify-between">
                <span>{currentActivity.title}</span>
                <Badge className="bg-white/20 text-white border-white/30">
                  {currentActivity.content.xpReward} XP
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {renderActivity(currentActivity)}
            </CardContent>
          </Card>
        </motion.div>

        {/* Skip Button */}
        <div className="mt-6 text-center">
          <Button
            variant="ghost"
            onClick={() => {
              if (currentActivityIndex < activities.length - 1) {
                setCurrentActivityIndex(currentActivityIndex + 1);
              } else {
                setShowResults(true);
              }
            }}
            className="text-gray-500"
            data-testid="button-skip"
          >
            Skip this activity
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}