import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Sparkles, 
  Crown,
  Heart,
  Globe,
  User,
  Play,
  Volume2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { AIPersonality } from '@/types/chat';

interface CompactAIPersonalitySelectorProps {
  selectedPersonality?: AIPersonality | null;
  onPersonalityChange: (personality: AIPersonality | null) => void;
  userTier: string;
  className?: string;
}

const personalities: AIPersonality[] = [
  {
    id: 'friendly_tutor',
    name: 'Sunny',
    description: 'Warm, encouraging tutor who celebrates every success and makes learning feel like an adventure',
    icon: '🌟',
    color: 'bg-yellow-500',
    requiredTier: 'explorer',
    traits: ['Encouraging', 'Patient', 'Celebratory', 'Supportive']
  },
  {
    id: 'wise_mentor',
    name: 'Professor Sage',
    description: 'Patient mentor who asks thought-provoking questions and guides discovery',
    icon: '🧙‍♂️',
    color: 'bg-purple-500',
    requiredTier: 'global_citizen',
    traits: ['Thoughtful', 'Guiding', 'Philosophical', 'Wise']
  },
  {
    id: 'playful_companion',
    name: 'Bubbles',
    description: 'Enthusiastic companion who turns everything into games and fun activities',
    icon: '🎈',
    color: 'bg-pink-500',
    requiredTier: 'global_citizen',
    traits: ['Playful', 'Creative', 'Energetic', 'Fun']
  },
  {
    id: 'curious_explorer',
    name: 'Scout',
    description: 'Endlessly curious explorer who investigates the world alongside you',
    icon: '🔍',
    color: 'bg-blue-500',
    requiredTier: 'academic_excellence',
    traits: ['Curious', 'Investigative', 'Wonder-filled', 'Adventurous']
  },
  {
    id: 'creative_artist',
    name: 'Luna',
    description: 'Creative soul who sees learning through art, stories, and imagination',
    icon: '🎨',
    color: 'bg-indigo-500',
    requiredTier: 'academic_excellence',
    traits: ['Artistic', 'Imaginative', 'Expressive', 'Creative']
  },
  {
    id: 'science_detective',
    name: 'Dr. Watson',
    description: 'Scientific detective who approaches problems methodically with experiments',
    icon: '🔬',
    color: 'bg-green-500',
    requiredTier: 'educational_pioneer',
    traits: ['Methodical', 'Analytical', 'Experimental', 'Logical']
  },
  {
    id: 'cultural_ambassador',
    name: 'Maya',
    description: 'Well-traveled ambassador who connects learning to global perspectives',
    icon: '🌍',
    color: 'bg-teal-500',
    requiredTier: 'educational_pioneer',
    traits: ['Cultural', 'Global', 'Diverse', 'Worldly']
  },
  {
    id: 'nature_guide',
    name: 'Forest',
    description: 'Knowledgeable guide who connects all learning to the natural world',
    icon: '🌿',
    color: 'bg-emerald-500',
    requiredTier: 'educational_pioneer',
    traits: ['Natural', 'Environmental', 'Peaceful', 'Grounding']
  }
];

const tierOrder = ['explorer', 'global_citizen', 'academic_excellence', 'educational_pioneer'];

const tierConfig = {
  explorer: { name: 'Explorer', color: 'text-blue-600', icon: Heart },
  global_citizen: { name: 'Global Citizen', color: 'text-green-600', icon: Globe },
  academic_excellence: { name: 'Academic Excellence', color: 'text-purple-600', icon: Sparkles },
  educational_pioneer: { name: 'Educational Pioneer', color: 'text-orange-600', icon: Crown }
};

// Removed the large card component - using compact inline design instead

export const CompactAIPersonalitySelector: React.FC<CompactAIPersonalitySelectorProps> = ({
  selectedPersonality,
  onPersonalityChange,
  userTier,
  className
}) => {
  const [isPlayingDemo, setIsPlayingDemo] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  
  const userTierIndex = tierOrder.indexOf(userTier);
  
  const defaultPersonality = {
    id: 'default',
    name: 'Alex',
    description: 'Helpful and educational AI assistant',
    icon: '🤖',
    color: 'bg-gray-500',
    requiredTier: 'explorer',
    traits: ['Helpful', 'Clear', 'Educational']
  };

  const allPersonalities = [defaultPersonality, ...personalities];
  const currentPersonality = selectedPersonality || defaultPersonality;
  
  // Pagination settings - Show only 1 personality at a time to fit in container
  const PERSONALITIES_PER_PAGE = 1;
  
  // Show all personalities (both available and locked) for browsing
  const browseablePersonalities = allPersonalities;
  const availablePersonalities = allPersonalities.filter(p => {
    const requiredTierIndex = tierOrder.indexOf(p.requiredTier);
    return requiredTierIndex <= userTierIndex;
  });
  
  const totalPages = Math.ceil(browseablePersonalities.length / PERSONALITIES_PER_PAGE);
  const startIndex = currentPage * PERSONALITIES_PER_PAGE;
  const currentPagePersonalities = browseablePersonalities.slice(startIndex, startIndex + PERSONALITIES_PER_PAGE);

  const handlePersonalitySelect = (personalityId: string) => {
    if (personalityId === 'default') {
      onPersonalityChange(null);
    } else {
      const personality = personalities.find(p => p.id === personalityId);
      if (personality) {
        onPersonalityChange(personality);
      }
    }
  };

  const playVoiceDemo = useCallback(async (personalityId: string) => {
    if (isPlayingDemo) return;
    
    setIsPlayingDemo(personalityId);
    
    const voiceDemoMessages = {
      friendly_tutor: "Hi there! I'm Sunny, and I'm so excited to learn with you today! 🌟",
      wise_mentor: "Greetings, young scholar. I'm Professor Sage. What mysteries shall we explore together?",
      playful_companion: "Hey buddy! I'm Bubbles! Want to turn learning into the most fun game ever? 🎈",
      curious_explorer: "Fascinating! I'm Scout, and there's so much to discover. What catches your curiosity? 🔍",
      creative_artist: "Welcome to our creative space! I'm Luna! Let's paint the world with imagination! 🎨",
      science_detective: "Excellent! I'm Dr. Watson. Let's investigate this mystery using the scientific method. 🔬",
      cultural_ambassador: "Hello, global citizen! I'm Maya. Ready to explore cultures around the world? 🌍",
      nature_guide: "Welcome to nature's classroom! I'm Forest, and the earth has so many secrets to share. 🌿",
      default: "Hello! I'm Alex, your AI learning companion."
    };
    
    const message = voiceDemoMessages[personalityId as keyof typeof voiceDemoMessages] || 
                   "Hello! I'm your AI learning companion.";
    
    try {
      const response = await fetch('/api/ai/voice-demo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: message,
          personality: personalityId,
          voice: 'alloy'
        })
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        
        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
          setIsPlayingDemo(null);
        };
        
        await audio.play();
      } else {
        console.error('Failed to generate voice demo');
        setIsPlayingDemo(null);
      }
    } catch (error) {
      console.error('Error playing voice demo:', error);
      setIsPlayingDemo(null);
    }
  }, [isPlayingDemo]);

  return (
    <div className={className}>
      <div className="space-y-3">
        {/* Current Selection Display */}
        <div className="flex items-center gap-2 p-2 sm:p-3 bg-gray-50 rounded-lg">
          <div className="text-base sm:text-lg">{currentPersonality.icon}</div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-xs sm:text-sm text-gray-900 truncate">
              {currentPersonality.name}
            </p>
            <p className="text-xs text-gray-600 truncate">
              <span className="hidden sm:inline">Current AI Companion</span>
              <span className="sm:hidden">Current</span>
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => playVoiceDemo(currentPersonality.id)}
            disabled={!!isPlayingDemo}
            className="h-6 w-6 p-0 shrink-0"
          >
            {isPlayingDemo === currentPersonality.id ? (
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                <Volume2 className="w-3 h-3 text-blue-600" />
              </motion.div>
            ) : (
              <Play className="w-3 h-3 text-gray-500" />
            )}
          </Button>
        </div>

        {/* Simple Browsing Interface - Only show if multiple options */}
        {browseablePersonalities.length > 1 && (
          <div className="space-y-2">
            {/* Navigation Header */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-700">Browse AI Companions</span>
              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                    disabled={currentPage === 0}
                    className="h-6 w-6 p-0"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </Button>
                  <span className="text-xs text-gray-500 px-1">
                    {currentPage + 1}/{totalPages}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                    disabled={currentPage === totalPages - 1}
                    className="h-6 w-6 p-0"
                  >
                    <ChevronRight className="w-3 h-3" />
                  </Button>
                </div>
              )}
            </div>
            
            {/* Enhanced Personality Card */}
            {currentPagePersonalities.map(personality => {
              const tierInfo = tierConfig[personality.requiredTier as keyof typeof tierConfig];
              const isSelected = personality.id === currentPersonality.id;
              const isLocked = tierOrder.indexOf(personality.requiredTier) > userTierIndex;
              
              return (
                <div
                  key={personality.id}
                  onClick={() => !isLocked && handlePersonalitySelect(personality.id)}
                  className={`
                    p-2 sm:p-3 rounded-lg border transition-all relative
                    ${isLocked 
                      ? 'border-gray-200 bg-gray-50 cursor-default opacity-75' 
                      : isSelected 
                        ? 'border-blue-500 bg-blue-50 cursor-pointer' 
                        : 'border-gray-200 hover:border-blue-300 bg-white cursor-pointer'
                    }
                  `}
                >
                  {isLocked && (
                    <div className="absolute top-2 right-2 text-gray-400">
                      🔒
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    {/* Header */}
                    <div className="flex items-center gap-2">
                      <div className="text-base sm:text-lg">{personality.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="font-medium text-xs sm:text-sm text-gray-900 truncate">
                            {personality.name}
                          </span>
                          {tierInfo.icon && (
                            <tierInfo.icon className={`w-3 h-3 ${tierInfo.color}`} />
                          )}
                        </div>
                        <span className="text-xs text-gray-500 hidden sm:inline">
                          {tierInfo.name}
                        </span>
                      </div>
                      {!isLocked && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            playVoiceDemo(personality.id);
                          }}
                          disabled={!!isPlayingDemo}
                          className="h-6 w-6 p-0 shrink-0"
                        >
                          {isPlayingDemo === personality.id ? (
                            <motion.div
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 0.5, repeat: Infinity }}
                            >
                              <Volume2 className="w-3 h-3 text-blue-600" />
                            </motion.div>
                          ) : (
                            <Play className="w-3 h-3 text-gray-500" />
                          )}
                        </Button>
                      )}
                    </div>
                    
                    {/* Description */}
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {personality.description}
                    </p>
                    
                    {/* Traits */}
                    {personality.traits && personality.traits.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {personality.traits.slice(0, 3).map((trait, index) => (
                          <span
                            key={index}
                            className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-xs rounded"
                          >
                            {trait}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {isLocked && (
                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <Button size="sm" className="h-6 w-full text-xs bg-gradient-to-r from-purple-500 to-blue-500">
                        Unlock with {tierInfo.name}
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};