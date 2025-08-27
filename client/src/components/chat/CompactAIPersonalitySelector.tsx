import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Sparkles, 
  Crown,
  Heart,
  Globe,
  User,
  Play,
  Volume2,
  CheckCircle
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

const CompactPersonalityCard: React.FC<{
  personality: AIPersonality | { id: string; name: string; description: string; icon: string; color: string; requiredTier: string; traits: string[] };
  selected: boolean;
  available: boolean;
  onClick: () => void;
  onPlayVoiceDemo?: (personality: AIPersonality | any) => void;
  userTier: string;
}> = ({ personality, selected, available, onClick, onPlayVoiceDemo, userTier }) => {
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const tierInfo = tierConfig[personality.requiredTier as keyof typeof tierConfig];

  const handleVoiceDemo = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!available || !onPlayVoiceDemo) return;
    
    setIsPlayingDemo(true);
    onPlayVoiceDemo(personality);
    
    setTimeout(() => {
      setIsPlayingDemo(false);
    }, 3000);
  }, [available, onPlayVoiceDemo, personality]);

  return (
    <motion.div
      whileHover={available ? { scale: 1.02 } : {}}
      whileTap={available ? { scale: 0.98 } : {}}
      className={`
        relative p-4 rounded-xl border-2 cursor-pointer transition-all group
        ${selected 
          ? 'border-blue-500 bg-blue-50 shadow-lg' 
          : available 
            ? 'border-gray-200 hover:border-blue-300 bg-white hover:shadow-md'
            : 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed'
        }
      `}
      onClick={available ? onClick : undefined}
    >
      {/* Selection indicator */}
      {selected && (
        <div className="absolute top-2 right-2">
          <CheckCircle className="w-5 h-5 text-blue-500" />
        </div>
      )}

      {/* Personality Icon */}
      <div className="flex flex-col items-center text-center space-y-3">
        <div className="text-4xl">{personality.icon}</div>
        
        <div>
          <h3 className="font-semibold text-sm text-gray-900 mb-1">
            {personality.name}
          </h3>
          <p className="text-xs text-gray-600 mb-3 line-clamp-2">
            {personality.description}
          </p>
        </div>

        {/* Traits */}
        <div className="flex flex-wrap gap-1 justify-center">
          {personality.traits?.slice(0, 2).map((trait) => (
            <Badge key={trait} variant="secondary" className="text-xs px-2 py-0.5">
              {trait}
            </Badge>
          ))}
        </div>

        {/* Voice Demo and Tier Info */}
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-1">
            {tierInfo.icon && <tierInfo.icon className={`w-3 h-3 ${tierInfo.color}`} />}
            <span className={`text-xs ${tierInfo.color} font-medium`}>
              {tierInfo.name}
            </span>
          </div>
          
          {/* Voice Demo Button */}
          {available && onPlayVoiceDemo && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleVoiceDemo}
              className="h-7 w-7 p-0 hover:bg-blue-100 opacity-0 group-hover:opacity-100 transition-opacity"
              disabled={isPlayingDemo}
            >
              {isPlayingDemo ? (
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

        {!available && (
          <div className="text-xs text-gray-500 mt-2">
            Upgrade Required
          </div>
        )}
      </div>
    </motion.div>
  );
};

export const CompactAIPersonalitySelector: React.FC<CompactAIPersonalitySelectorProps> = ({
  selectedPersonality,
  onPersonalityChange,
  userTier,
  className
}) => {
  const [isOpen, setIsOpen] = useState(false);
  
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

  const currentPersonality = selectedPersonality || defaultPersonality;

  const handlePersonalitySelect = (personality: AIPersonality | typeof defaultPersonality) => {
    if (personality.id === 'default') {
      onPersonalityChange(null);
    } else {
      onPersonalityChange(personality as AIPersonality);
    }
    setIsOpen(false);
  };

  const playVoiceDemo = useCallback(async (personality: AIPersonality | typeof defaultPersonality) => {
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
    
    const message = voiceDemoMessages[personality.id as keyof typeof voiceDemoMessages] || 
                   "Hello! I'm your AI learning companion.";
    
    try {
      const response = await fetch('/api/ai/voice-demo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: message,
          personality: personality.id,
          voice: 'alloy'
        })
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        
        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
        };
        
        await audio.play();
      } else {
        console.error('Failed to generate voice demo');
      }
    } catch (error) {
      console.error('Error playing voice demo:', error);
    }
  }, []);

  return (
    <div className={className}>
      {/* Current Selection Display */}
      <div className="mb-4">
        <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
          <div className="text-2xl">{currentPersonality.icon}</div>
          <div className="flex-1">
            <p className="font-medium text-sm text-gray-900">
              {currentPersonality.name}
            </p>
            <p className="text-xs text-gray-600">
              {currentPersonality.description}
            </p>
          </div>
        </div>
      </div>

      {/* Change Personality Button */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full">
            <User className="w-4 h-4 mr-2" />
            Choose AI Companion
          </Button>
        </DialogTrigger>
        
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Choose Your AI Learning Companion
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {/* Default Option */}
            <CompactPersonalityCard
              personality={defaultPersonality}
              selected={!selectedPersonality}
              available={true}
              onClick={() => handlePersonalitySelect(defaultPersonality)}
              onPlayVoiceDemo={playVoiceDemo}
              userTier={userTier}
            />
            
            {/* All Personalities */}
            {personalities.map(personality => {
              const requiredTierIndex = tierOrder.indexOf(personality.requiredTier);
              const available = requiredTierIndex <= userTierIndex;
              
              return (
                <CompactPersonalityCard
                  key={personality.id}
                  personality={personality}
                  selected={selectedPersonality?.id === personality.id}
                  available={available}
                  onClick={() => handlePersonalitySelect(personality)}
                  onPlayVoiceDemo={playVoiceDemo}
                  userTier={userTier}
                />
              );
            })}
          </div>

          {/* Upgrade Prompt */}
          {personalities.some(p => tierOrder.indexOf(p.requiredTier) > userTierIndex) && (
            <div className="mt-8 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-5 h-5 text-purple-600" />
                <span className="font-medium text-purple-700">
                  Unlock More AI Personalities
                </span>
              </div>
              <p className="text-sm text-purple-600 mb-4">
                Upgrade to access {personalities.filter(p => tierOrder.indexOf(p.requiredTier) > userTierIndex).length} more AI personalities with unique teaching styles and advanced features.
              </p>
              <Button className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600">
                <Crown className="w-4 h-4 mr-2" />
                View Upgrade Options
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};