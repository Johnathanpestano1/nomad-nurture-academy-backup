import React, { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { 
  Heart, 
  Brain, 
  Palette, 
  Microscope, 
  TreePine, 
  Globe, 
  Sparkles, 
  Crown,
  Lock,
  Smile,
  Volume2,
  Play,
  Pause,
  VolumeX
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AIPersonality } from '@/types/chat';

interface AIPersonalitySelectorProps {
  selectedPersonality?: AIPersonality | null;
  onPersonalityChange: (personality: AIPersonality | null) => void;
  userTier: string;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}

const personalities: AIPersonality[] = [
  {
    id: 'friendly_tutor',
    name: 'Friendly Tutor',
    description: 'Warm, encouraging tutor who celebrates every success and makes learning feel like an adventure',
    icon: '🌟',
    color: 'bg-yellow-500',
    requiredTier: 'explorer',
    traits: ['Encouraging', 'Patient', 'Celebratory', 'Supportive']
  },
  {
    id: 'wise_mentor',
    name: 'Wise Mentor',
    description: 'Patient mentor who asks thought-provoking questions and guides discovery',
    icon: '🧙‍♂️',
    color: 'bg-purple-500',
    requiredTier: 'global_citizen',
    traits: ['Thoughtful', 'Guiding', 'Philosophical', 'Wise']
  },
  {
    id: 'playful_companion',
    name: 'Playful Companion',
    description: 'Enthusiastic companion who turns everything into games and fun activities',
    icon: '🎈',
    color: 'bg-pink-500',
    requiredTier: 'global_citizen',
    traits: ['Playful', 'Creative', 'Energetic', 'Fun']
  },
  {
    id: 'curious_explorer',
    name: 'Curious Explorer',
    description: 'Endlessly curious explorer who investigates the world alongside you',
    icon: '🔍',
    color: 'bg-blue-500',
    requiredTier: 'academic_excellence',
    traits: ['Curious', 'Investigative', 'Wonder-filled', 'Adventurous']
  },
  {
    id: 'creative_artist',
    name: 'Creative Artist',
    description: 'Creative soul who sees learning through art, stories, and imagination',
    icon: '🎨',
    color: 'bg-indigo-500',
    requiredTier: 'academic_excellence',
    traits: ['Artistic', 'Imaginative', 'Expressive', 'Creative']
  },
  {
    id: 'science_detective',
    name: 'Science Detective',
    description: 'Scientific detective who approaches problems methodically with experiments',
    icon: '🔬',
    color: 'bg-green-500',
    requiredTier: 'educational_pioneer',
    traits: ['Methodical', 'Analytical', 'Experimental', 'Logical']
  },
  {
    id: 'cultural_ambassador',
    name: 'Cultural Ambassador',
    description: 'Well-traveled ambassador who connects learning to global perspectives',
    icon: '🌍',
    color: 'bg-teal-500',
    requiredTier: 'educational_pioneer',
    traits: ['Cultural', 'Global', 'Diverse', 'Worldly']
  },
  {
    id: 'nature_guide',
    name: 'Nature Guide',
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

const PersonalityCard: React.FC<{
  personality: AIPersonality;
  selected: boolean;
  available: boolean;
  onClick: () => void;
  onPlayVoiceDemo?: (personality: AIPersonality) => void;
}> = ({ personality, selected, available, onClick, onPlayVoiceDemo }) => {
  const tierInfo = tierConfig[personality.requiredTier as keyof typeof tierConfig];
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);

  const handleVoiceDemo = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!available || !onPlayVoiceDemo) return;
    
    setIsPlayingDemo(true);
    onPlayVoiceDemo(personality);
    
    // Simulate voice demo duration
    setTimeout(() => {
      setIsPlayingDemo(false);
    }, 3000);
  }, [available, onPlayVoiceDemo, personality]);

  return (
    <motion.div
      whileHover={available ? { scale: 1.02 } : {}}
      whileTap={available ? { scale: 0.98 } : {}}
      className={`
        relative p-4 rounded-lg border-2 cursor-pointer transition-all
        ${selected 
          ? 'border-blue-500 bg-blue-50' 
          : available 
            ? 'border-gray-200 hover:border-gray-300 bg-white'
            : 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed'
        }
      `}
      onClick={available ? onClick : undefined}
    >
      {!available && (
        <div className="absolute top-2 right-2">
          <Lock className="w-4 h-4 text-gray-400" />
        </div>
      )}

      <div className="flex items-start gap-3">
        <div className="text-2xl">{personality.icon}</div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h4 className={`font-semibold text-sm ${available ? 'text-gray-900' : 'text-gray-500'}`}>
              {personality.name}
            </h4>
            {selected && (
              <Badge variant="default" className="text-xs">
                Active
              </Badge>
            )}
          </div>
          
          <p className={`text-xs mb-3 ${available ? 'text-gray-600' : 'text-gray-400'}`}>
            {personality.description}
          </p>
          
          <div className="flex flex-wrap gap-1 mb-3">
            {personality.traits.slice(0, 3).map(trait => (
              <Badge 
                key={trait} 
                variant="secondary" 
                className={`text-xs ${available ? '' : 'opacity-50'}`}
              >
                {trait}
              </Badge>
            ))}
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              {tierInfo.icon && <tierInfo.icon className={`w-3 h-3 ${tierInfo.color}`} />}
              <span className={`text-xs ${tierInfo.color} font-medium`}>
                {tierInfo.name} {!available && '(Upgrade Required)'}
              </span>
            </div>
            
            {/* Voice Demo Button */}
            {available && onPlayVoiceDemo && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleVoiceDemo}
                className="h-6 w-6 p-0 hover:bg-blue-100"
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
                  <Play className="w-3 h-3 text-gray-500 hover:text-blue-600" />
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const AIPersonalitySelector: React.FC<AIPersonalitySelectorProps> = ({
  selectedPersonality,
  onPersonalityChange,
  userTier,
  disabled = false,
  compact = false,
  className
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const userTierIndex = tierOrder.indexOf(userTier);
  const availablePersonalities = personalities.filter(p => {
    const requiredTierIndex = tierOrder.indexOf(p.requiredTier);
    return requiredTierIndex <= userTierIndex;
  });

  const handlePersonalitySelect = (personality: AIPersonality) => {
    const requiredTierIndex = tierOrder.indexOf(personality.requiredTier);
    if (requiredTierIndex <= userTierIndex) {
      onPersonalityChange(personality);
      setIsOpen(false);
    }
  };

  const handleClearSelection = () => {
    onPersonalityChange(null);
    setIsOpen(false);
  };

  if (compact) {
    return (
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            className={className}
          >
            <Smile className="w-3 h-3 mr-1" />
            {selectedPersonality ? selectedPersonality.name : 'Choose AI'}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="end">
          <PersonalitySelectorContent
            personalities={personalities}
            availablePersonalities={availablePersonalities}
            selectedPersonality={selectedPersonality}
            onPersonalitySelect={handlePersonalitySelect}
            onClearSelection={handleClearSelection}
            userTier={userTier}
            onPlayVoiceDemo={(personality) => console.log('Playing voice demo for:', personality.name)}
          />
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-500" />
            AI Personality
          </h3>
          {selectedPersonality && (
            <Button
              variant="ghost" 
              size="sm"
              onClick={handleClearSelection}
              className="text-xs"
            >
              Clear
            </Button>
          )}
        </div>

        <PersonalitySelectorContent
          personalities={personalities}
          availablePersonalities={availablePersonalities}
          selectedPersonality={selectedPersonality}
          onPersonalitySelect={handlePersonalitySelect}
          onClearSelection={handleClearSelection}
          userTier={userTier}
          onPlayVoiceDemo={(personality) => console.log('Playing voice demo for:', personality.name)}
        />
      </CardContent>
    </Card>
  );
};

const PersonalitySelectorContent: React.FC<{
  personalities: AIPersonality[];
  availablePersonalities: AIPersonality[];
  selectedPersonality?: AIPersonality | null;
  onPersonalitySelect: (personality: AIPersonality) => void;
  onClearSelection: () => void;
  userTier: string;
  onPlayVoiceDemo?: (personality: AIPersonality) => void;
}> = ({
  personalities,
  availablePersonalities,
  selectedPersonality,
  onPersonalitySelect,
  onClearSelection,
  userTier,
  onPlayVoiceDemo
}) => {
  const userTierIndex = tierOrder.indexOf(userTier);

  // Voice demo messages for each personality
  const voiceDemoMessages = {
    friendly_tutor: "Hi there! I'm so excited to learn with you today! 🌟",
    wise_mentor: "Greetings, young scholar. What mysteries shall we explore together?",
    playful_companion: "Hey buddy! Want to turn learning into the most fun game ever? 🎈",
    curious_explorer: "Fascinating! There's so much to discover. What catches your curiosity? 🔍",
    creative_artist: "Welcome to our creative space! Let's paint the world with imagination! 🎨",
    science_detective: "Excellent! Let's investigate this mystery using the scientific method. 🔬",
    cultural_ambassador: "Hello, global citizen! Ready to explore cultures around the world? 🌍",
    nature_guide: "Welcome to nature's classroom! The earth has so many secrets to share. 🌿"
  };

  const playVoiceDemo = useCallback((personality: AIPersonality) => {
    if (!onPlayVoiceDemo) return;
    
    const message = voiceDemoMessages[personality.id as keyof typeof voiceDemoMessages] || 
                   "Hello! I'm your AI learning companion.";
    
    // Use Speech Synthesis API if available
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(message);
      
      // Configure voice based on personality
      const voices = speechSynthesis.getVoices();
      let selectedVoice = voices.find(voice => voice.lang.includes('en'));
      
      // Try to match personality with voice characteristics
      switch (personality.id) {
        case 'friendly_tutor':
          selectedVoice = voices.find(voice => 
            voice.name.includes('Female') || voice.name.includes('Samantha')
          ) || selectedVoice;
          utterance.pitch = 1.2;
          utterance.rate = 1.0;
          break;
        case 'wise_mentor':
          selectedVoice = voices.find(voice => 
            voice.name.includes('Male') || voice.name.includes('Daniel')
          ) || selectedVoice;
          utterance.pitch = 0.8;
          utterance.rate = 0.9;
          break;
        case 'playful_companion':
          utterance.pitch = 1.3;
          utterance.rate = 1.1;
          break;
        default:
          utterance.pitch = 1.0;
          utterance.rate = 1.0;
      }
      
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      
      speechSynthesis.cancel(); // Stop any current speech
      speechSynthesis.speak(utterance);
    }
    
    onPlayVoiceDemo(personality);
  }, [onPlayVoiceDemo]);
  
  if (availablePersonalities.length === 0) {
    return (
      <div className="text-center py-6">
        <Lock className="w-8 h-8 text-gray-400 mx-auto mb-3" />
        <p className="text-sm text-gray-600 mb-2">AI Personalities Locked</p>
        <p className="text-xs text-gray-500 mb-4">
          Upgrade to Global Citizen or higher to unlock AI personalities
        </p>
        <Button size="sm" variant="outline">
          <Crown className="w-3 h-3 mr-1" />
          View Upgrade Options
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Default option */}
      <PersonalityCard
        personality={{
          id: 'default',
          name: 'Standard AI',
          description: 'Helpful and educational AI assistant',
          icon: '🤖',
          color: 'bg-gray-500',
          requiredTier: 'explorer',
          traits: ['Helpful', 'Clear', 'Educational']
        }}
        selected={!selectedPersonality}
        available={true}
        onClick={onClearSelection}
        onPlayVoiceDemo={playVoiceDemo}
      />

      {/* Available personalities */}
      {personalities.map(personality => {
        const requiredTierIndex = tierOrder.indexOf(personality.requiredTier);
        const available = requiredTierIndex <= userTierIndex;
        
        return (
          <PersonalityCard
            key={personality.id}
            personality={personality}
            selected={selectedPersonality?.id === personality.id}
            available={available}
            onClick={() => onPersonalitySelect(personality)}
            onPlayVoiceDemo={playVoiceDemo}
          />
        );
      })}

      {/* Upgrade prompt for unavailable personalities */}
      {personalities.some(p => tierOrder.indexOf(p.requiredTier) > userTierIndex) && (
        <div className="mt-6 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
          <div className="flex items-center gap-2 mb-2">
            <Crown className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-medium text-purple-700">
              Unlock More Personalities
            </span>
          </div>
          <p className="text-xs text-purple-600 mb-3">
            Upgrade to access {personalities.filter(p => tierOrder.indexOf(p.requiredTier) > userTierIndex).length} more AI personalities with unique teaching styles.
          </p>
          <Button size="sm" className="bg-gradient-to-r from-purple-500 to-blue-500">
            View Upgrade Options
          </Button>
        </div>
      )}
    </div>
  );
};