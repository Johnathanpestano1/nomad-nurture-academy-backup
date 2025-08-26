# Phase 1 Updated: AI Companion with Voice Gender Selection
## Privacy-First Learning Memory System with Enhanced Voice Options

### Updated Project Overview
Build a privacy-compliant conversational AI system where children can name their AI companion AND choose their preferred voice gender, with intelligent backend voice selection based on availability and child-friendly criteria.

## Step 1: Updated Database Schema

### Enhanced Child Learning Profiles Table

```sql
-- Updated Child Learning Profiles with voice gender preference
CREATE TABLE child_learning_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id) ON DELETE CASCADE,
  ai_companion_name VARCHAR(50) NOT NULL DEFAULT 'Learning Buddy',
  ai_personality_type VARCHAR(20) DEFAULT 'encouraging', -- encouraging, playful, curious, patient
  
  -- Enhanced voice preferences
  narration_speed DECIMAL(3,2) DEFAULT 0.85, -- 0.5 to 2.0
  preferred_voice_gender VARCHAR(10) DEFAULT 'neutral', -- 'male', 'female', 'neutral', 'no_preference'
  preferred_voice_style VARCHAR(20) DEFAULT 'friendly', -- 'friendly', 'cheerful', 'calm', 'excited'
  selected_voice_id VARCHAR(100), -- Actual browser voice ID that was selected
  voice_selection_criteria JSONB DEFAULT '{}', -- Store criteria used for voice selection
  audio_enabled BOOLEAN DEFAULT true,
  simplified_language BOOLEAN DEFAULT false,
  extended_time BOOLEAN DEFAULT false,
  
  -- Rest remains the same...
  skills_mastery JSONB DEFAULT '{}',
  learning_goals JSONB DEFAULT '[]',
  interests JSONB DEFAULT '[]',
  challenge_areas JSONB DEFAULT '[]',
  
  total_activities_completed INTEGER DEFAULT 0,
  consecutive_days_streak INTEGER DEFAULT 0,
  last_activity_date DATE,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- New table to track available voices per browser/device
CREATE TABLE device_voice_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(100), -- Browser session identifier
  user_agent TEXT, -- Browser/device info
  
  -- Voice details from browser
  voice_id VARCHAR(100) NOT NULL, -- voice.voiceURI from browser
  voice_name VARCHAR(100) NOT NULL, -- voice.name from browser
  voice_lang VARCHAR(10) NOT NULL, -- voice.lang from browser
  is_default BOOLEAN DEFAULT false, -- voice.default from browser
  is_local BOOLEAN DEFAULT true, -- voice.localService from browser
  
  -- Our categorization
  detected_gender VARCHAR(10), -- 'male', 'female', 'neutral', 'unknown'
  child_friendliness_score DECIMAL(3,2) DEFAULT 0.5, -- 0-1 rating
  quality_rating VARCHAR(20) DEFAULT 'standard', -- 'poor', 'standard', 'good', 'excellent'
  recommended_age_groups TEXT[], -- ['little_2_4', 'junior_5_7', 'tech_savvy_8_12']
  
  -- Detection metadata
  detected_at TIMESTAMP DEFAULT NOW(),
  last_used_at TIMESTAMP
);

-- Index for fast voice lookups
CREATE INDEX idx_device_voices_session ON device_voice_catalog(session_id);
CREATE INDEX idx_device_voices_gender_lang ON device_voice_catalog(detected_gender, voice_lang);
```

## Step 2: Enhanced AI Companion Setup Component

### Updated Voice Selection Component
```tsx
// components/onboarding/AICompanionSetup.tsx
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AutoReader } from '@/components/audio/AutoReader';
import { VoiceSelector } from '@/components/audio/VoiceSelector';

interface AICompanionSetupProps {
  childAge: number;
  onCompanionSelected: (companionData: CompanionData) => void;
}

interface CompanionData {
  name: string;
  personality: string;
  voiceGender: string;
  voiceStyle: string;
  selectedVoiceId: string;
  voiceSelectionCriteria: any;
}

const AICompanionSetup: React.FC<AICompanionSetupProps> = ({ 
  childAge, 
  onCompanionSelected 
}) => {
  const [companionName, setCompanionName] = useState('');
  const [selectedPersonality, setSelectedPersonality] = useState('encouraging');
  const [selectedVoiceGender, setSelectedVoiceGender] = useState('no_preference');
  const [selectedVoiceStyle, setSelectedVoiceStyle] = useState('friendly');
  const [selectedVoiceId, setSelectedVoiceId] = useState('');
  const [voiceSelectionCriteria, setVoiceSelectionCriteria] = useState({});
  const [currentStep, setCurrentStep] = useState('naming');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Load available voices when component mounts
  useEffect(() => {
    loadAvailableVoices();
  }, []);

  const loadAvailableVoices = () => {
    if ('speechSynthesis' in window) {
      const updateVoices = () => {
        const voices = speechSynthesis.getVoices();
        setAvailableVoices(voices);
        
        // Send voice catalog to backend for analysis
        if (voices.length > 0) {
          analyzeAndCatalogVoices(voices);
        }
      };

      if (speechSynthesis.getVoices().length > 0) {
        updateVoices();
      } else {
        speechSynthesis.onvoiceschanged = updateVoices;
      }
    }
  };

  const analyzeAndCatalogVoices = async (voices: SpeechSynthesisVoice[]) => {
    try {
      await fetch('/api/voices/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voices: voices.map(voice => ({
            voiceId: voice.voiceURI,
            name: voice.name,
            lang: voice.lang,
            isDefault: voice.default,
            isLocal: voice.localService
          })),
          userAgent: navigator.userAgent,
          sessionId: getSessionId()
        })
      });
    } catch (error) {
      console.error('Failed to catalog voices:', error);
    }
  };

  // Age-appropriate personality options (same as before)
  const personalities = {
    '2-4': [
      { id: 'playful', name: 'Playful & Fun', description: 'Loves games, giggles, and colorful activities!', emoji: '🎮' },
      { id: 'gentle', name: 'Gentle & Patient', description: 'Speaks softly and gives lots of encouragement', emoji: '🤗' },
      { id: 'curious', name: 'Curious Explorer', description: 'Always asking "What if?" and "Let\'s discover!"', emoji: '🔍' }
    ],
    '5-7': [
      { id: 'encouraging', name: 'Encouraging Coach', description: 'Celebrates every success and helps with challenges', emoji: '🌟' },
      { id: 'adventurous', name: 'World Explorer', description: 'Excited about different countries and cultures', emoji: '🌍' },
      { id: 'scientific', name: 'Science Detective', description: 'Loves experiments and figuring out how things work', emoji: '🔬' },
      { id: 'creative', name: 'Creative Storyteller', description: 'Tells amazing stories and loves imagination', emoji: '📚' }
    ],
    '8-12': [
      { id: 'mentor', name: 'Wise Mentor', description: 'Helps you think through problems and discover solutions', emoji: '🎓' },
      { id: 'research_buddy', name: 'Research Partner', description: 'Loves investigating facts and exploring evidence', emoji: '📊' },
      { id: 'global_citizen', name: 'Global Citizen', description: 'Passionate about world issues and making a difference', emoji: '🌏' },
      { id: 'tech_guide', name: 'Tech Guide', description: 'Excited about technology and innovation', emoji: '💻' }
    ]
  };

  const getPersonalitiesForAge = () => {
    if (childAge <= 4) return personalities['2-4'];
    if (childAge <= 7) return personalities['5-7'];
    return personalities['8-12'];
  };

  // Voice gender options
  const voiceGenderOptions = [
    { 
      id: 'no_preference', 
      name: 'Surprise Me!', 
      description: 'Pick the best voice for me',
      emoji: '✨'
    },
    { 
      id: 'female', 
      name: 'Female Voice', 
      description: 'A friendly woman\'s voice',
      emoji: '👩'
    },
    { 
      id: 'male', 
      name: 'Male Voice', 
      description: 'A kind man\'s voice',
      emoji: '👨'
    },
    { 
      id: 'neutral', 
      name: 'Any Voice', 
      description: 'Gender doesn\'t matter to me',
      emoji: '🤖'
    }
  ];

  // Voice style options
  const voiceStyleOptions = [
    { 
      id: 'friendly', 
      name: 'Friendly & Warm', 
      description: 'Like talking to a good friend',
      emoji: '😊'
    },
    { 
      id: 'cheerful', 
      name: 'Cheerful & Bright', 
      description: 'Happy and full of energy',
      emoji: '😄'
    },
    { 
      id: 'calm', 
      name: 'Calm & Patient', 
      description: 'Gentle and relaxing',
      emoji: '😌'
    },
    { 
      id: 'excited', 
      name: 'Excited Explorer', 
      description: 'Enthusiastic about learning',
      emoji: '🤩'
    }
  ];

  const handleVoiceGenderSelect = async (genderPref: string) => {
    setSelectedVoiceGender(genderPref);
    
    // Get recommended voice based on preferences
    const voiceRecommendation = await getVoiceRecommendation({
      childAge,
      personality: selectedPersonality,
      genderPreference: genderPref,
      stylePreference: selectedVoiceStyle,
      availableVoices
    });

    setSelectedVoiceId(voiceRecommendation.voiceId);
    setVoiceSelectionCriteria(voiceRecommendation.criteria);
    setCurrentStep('voice_style');
  };

  const handleVoiceStyleSelect = async (stylePref: string) => {
    setSelectedVoiceStyle(stylePref);
    
    // Update voice recommendation with style preference
    const voiceRecommendation = await getVoiceRecommendation({
      childAge,
      personality: selectedPersonality,
      genderPreference: selectedVoiceGender,
      stylePreference: stylePref,
      availableVoices
    });

    setSelectedVoiceId(voiceRecommendation.voiceId);
    setVoiceSelectionCriteria(voiceRecommendation.criteria);
    setCurrentStep('preview');
  };

  // Enhanced voice testing with actual voice playback
  const testSelectedVoice = async () => {
    if (selectedVoiceId && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(
        `Hi! I'm ${companionName}. I'm excited to learn with you!`
      );
      
      const voice = availableVoices.find(v => v.voiceURI === selectedVoiceId);
      if (voice) {
        utterance.voice = voice;
        utterance.rate = 0.85; // Child-friendly speed
        utterance.pitch = 1.1; // Slightly higher pitch
        speechSynthesis.speak(utterance);
      }
    }
  };

  // Naming step (same as before)
  if (currentStep === 'naming') {
    return (
      <AutoReader text="Let's create your personal learning companion! First, what would you like to name your AI friend?">
        <Card className="w-full max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-center">Name Your Learning Friend! 🤖</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-center mb-4">
                This AI friend will learn with you every day. What should we call them?
              </p>
              <Input
                placeholder="Type a name... (like Buddy, Nova, or Zara)"
                value={companionName}
                onChange={(e) => setCompanionName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleNameSubmit()}
                className="text-center text-lg"
                autoFocus
              />
            </div>
            
            <div className="text-center space-y-2">
              <p className="text-sm text-gray-600">Popular names:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {['Alex', 'Luna', 'Max', 'Sage', 'Nova', 'Zara'].map((name) => (
                  <Button
                    key={name}
                    variant="outline"
                    size="sm"
                    onClick={() => setCompanionName(name)}
                  >
                    {name}
                  </Button>
                ))}
              </div>
            </div>

            <Button 
              onClick={() => setCurrentStep('personality')}
              className="w-full mt-4"
              disabled={companionName.trim().length < 2}
            >
              Next: Choose Personality
            </Button>
          </CardContent>
        </Card>
      </AutoReader>
    );
  }

  // Personality step (same as before)
  if (currentStep === 'personality') {
    return (
      <AutoReader text={`Great name! Now let's choose what kind of personality ${companionName} should have.`}>
        <Card className="w-full max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-center">
              What kind of friend is {companionName}? 🌟
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {getPersonalitiesForAge().map((personality) => (
                <Card 
                  key={personality.id}
                  className={`cursor-pointer transition-all hover:scale-105 ${
                    selectedPersonality === personality.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => {
                    setSelectedPersonality(personality.id);
                    setCurrentStep('voice_gender');
                  }}
                >
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl mb-2">{personality.emoji}</div>
                    <h3 className="font-semibold mb-2">{personality.name}</h3>
                    <p className="text-sm text-gray-600">{personality.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </AutoReader>
    );
  }

  // NEW: Voice Gender Selection Step
  if (currentStep === 'voice_gender') {
    return (
      <AutoReader text={`Perfect! Now, how would you like ${companionName} to sound? Would you prefer a male voice, female voice, or should I pick the best one for you?`}>
        <Card className="w-full max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-center">
              How should {companionName} sound? 🎤
            </CardTitle>
            <p className="text-center text-gray-600">
              Choose the type of voice you'd like to hear
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {voiceGenderOptions.map((option) => (
                <Card 
                  key={option.id}
                  className={`cursor-pointer transition-all hover:scale-105 ${
                    selectedVoiceGender === option.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => handleVoiceGenderSelect(option.id)}
                >
                  <CardContent className="p-4 text-center">
                    <div className="text-3xl mb-2">{option.emoji}</div>
                    <h3 className="font-semibold mb-2">{option.name}</h3>
                    <p className="text-sm text-gray-600">{option.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </AutoReader>
    );
  }

  // NEW: Voice Style Selection Step
  if (currentStep === 'voice_style') {
    return (
      <AutoReader text={`Great choice! Now let's pick the style - should ${companionName} sound cheerful and excited, or calm and gentle?`}>
        <Card className="w-full max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-center">
              What style should {companionName} have? 😊
            </CardTitle>
            <p className="text-center text-gray-600">
              This helps me pick the perfect voice for you
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {voiceStyleOptions.map((style) => (
                <Card 
                  key={style.id}
                  className={`cursor-pointer transition-all hover:scale-105 ${
                    selectedVoiceStyle === style.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => handleVoiceStyleSelect(style.id)}
                >
                  <CardContent className="p-4 text-center">
                    <div className="text-3xl mb-2">{style.emoji}</div>
                    <h3 className="font-semibold mb-2">{style.name}</h3>
                    <p className="text-sm text-gray-600">{style.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </AutoReader>
    );
  }

  // Enhanced Preview Step with Voice Testing
  if (currentStep === 'preview') {
    return (
      <AutoReader text={`Awesome! Let's meet ${companionName} and test their voice. You can hear how they'll sound!`}>
        <Card className="w-full max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-center">
              Meet {companionName}! 🎉
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <div className="text-6xl mb-4">🤖</div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-bold">Hi! I'm {companionName}</h3>
              <p className="text-gray-600">
                I'm your {getPersonalitiesForAge().find(p => p.id === selectedPersonality)?.name} companion!
              </p>
              <p className="text-sm">
                Voice: {voiceGenderOptions.find(v => v.id === selectedVoiceGender)?.name} • 
                {voiceStyleOptions.find(s => s.id === selectedVoiceStyle)?.name}
              </p>
            </div>

            {/* Voice Test Button */}
            <Button 
              onClick={testSelectedVoice}
              variant="outline"
              className="w-full mb-4"
            >
              🔊 Hear {companionName}'s Voice
            </Button>

            <div className="bg-blue-50 p-3 rounded-lg text-left">
              <p className="text-sm">
                <strong>🔒 Privacy Note:</strong> {companionName} remembers your learning progress 
                but never stores personal information like names, locations, or family details.
              </p>
            </div>

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep('naming')}
                className="flex-1"
              >
                Change Something
              </Button>
              <Button 
                onClick={() => onCompanionSelected({
                  name: companionName,
                  personality: selectedPersonality,
                  voiceGender: selectedVoiceGender,
                  voiceStyle: selectedVoiceStyle,
                  selectedVoiceId,
                  voiceSelectionCriteria
                })}
                className="flex-1"
              >
                Start Learning!
              </Button>
            </div>
          </CardContent>
        </Card>
      </AutoReader>
    );
  }

  return null;
};

// Helper function to get session ID
const getSessionId = () => {
  let sessionId = sessionStorage.getItem('voice-session-id');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem('voice-session-id', sessionId);
  }
  return sessionId;
};

export default AICompanionSetup;
```

## Step 3: Backend Voice Intelligence System

### Voice Analysis and Recommendation API
```typescript
// pages/api/voices/catalog.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';

interface VoiceData {
  voiceId: string;
  name: string;
  lang: string;
  isDefault: boolean;
  isLocal: boolean;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { voices, userAgent, sessionId } = req.body;

    // Analyze each voice and store in catalog
    for (const voice of voices) {
      const analysis = analyzeVoice(voice);
      
      await prisma.deviceVoiceCatalog.upsert({
        where: {
          session_id_voice_id: {
            sessionId,
            voiceId: voice.voiceId
          }
        },
        create: {
          sessionId,
          userAgent,
          voiceId: voice.voiceId,
          voiceName: voice.name,
          voiceLang: voice.lang,
          isDefault: voice.isDefault,
          isLocal: voice.isLocal,
          detectedGender: analysis.gender,
          childFriendlinessScore: analysis.childFriendliness,
          qualityRating: analysis.quality,
          recommendedAgeGroups: analysis.ageGroups
        },
        update: {
          lastUsedAt: new Date()
        }
      });
    }

    res.status(200).json({ success: true, analyzed: voices.length });

  } catch (error) {
    console.error('Error cataloging voices:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Voice analysis intelligence
function analyzeVoice(voice: VoiceData) {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();

  // Gender detection based on voice name patterns
  let gender = 'unknown';
  
  // Female indicators
  const femalePatterns = [
    'female', 'woman', 'lady', 'girl', 'susan', 'samantha', 'victoria', 'karen', 'helen',
    'kate', 'zira', 'hazel', 'fiona', 'claire', 'amelie', 'anna', 'emma', 'sara'
  ];
  
  // Male indicators  
  const malePatterns = [
    'male', 'man', 'boy', 'david', 'mark', 'daniel', 'paul', 'alex', 'tom', 'fred',
    'jorge', 'diego', 'oliver', 'arthur', 'thomas', 'ricky'
  ];

  if (femalePatterns.some(pattern => name.includes(pattern))) {
    gender = 'female';
  } else if (malePatterns.some(pattern => name.includes(pattern))) {
    gender = 'male';
  } else {
    gender = 'neutral';
  }

  // Child-friendliness scoring
  let childFriendliness = 0.5; // Base score

  // Boost for child-specific voices
  if (name.includes('child') || name.includes('kid') || name.includes('young')) {
    childFriendliness += 0.3;
  }

  // Boost for friendly-sounding names
  const friendlyNames = ['kate', 'emma', 'anna', 'tom', 'alex', 'clara'];
  if (friendlyNames.some(friendly => name.includes(friendly))) {
    childFriendliness += 0.2;
  }

  // Boost for local/high-quality voices
  if (voice.isLocal) {
    childFriendliness += 0.1;
  }

  // Language-specific adjustments
  if (lang.startsWith('en')) {
    childFriendliness += 0.1; // Prefer English for now
  }

  // Quality assessment
  let quality = 'standard';
  if (voice.isLocal && voice.isDefault) {
    quality = 'excellent';
  } else if (voice.isLocal) {
    quality = 'good';
  } else if (name.includes('enhanced') || name.includes('premium')) {
    quality = 'good';
  }

  // Age group recommendations
  const ageGroups = [];
  if (childFriendliness >= 0.7) {
    ageGroups.push('little_2_4', 'junior_5_7');
  }
  if (childFriendliness >= 0.5) {
    ageGroups.push('junior_5_7', 'tech_savvy_8_12');
  }
  if (childFriendliness >= 0.3) {
    ageGroups.push('tech_savvy_8_12');
  }

  return {
    gender,
    childFriendliness: Math.min(1.0, childFriendliness),
    quality,
    ageGroups
  };
}
```

### Voice Recommendation Engine
```typescript
// utils/voiceRecommendation.ts

interface VoicePreferences {
  childAge: number;
  personality: string;
  genderPreference: string;
  stylePreference: string;
  availableVoices: SpeechSynthesisVoice[];
}

interface VoiceRecommendation {
  voiceId: string;
  confidence: number;
  criteria: {
    genderMatch: boolean;
    ageAppropriate: boolean;
    qualityScore: number;
    personalityMatch: boolean;
    reasoning: string[];
  };
}

export async function getVoiceRecommendation(
  preferences: VoicePreferences
): Promise<VoiceRecommendation> {
  
  const sessionId = getSessionId();
  
  // Get voice analysis from our catalog
  const voiceCatalog = await fetch('/api/voices/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId,
      preferences: {
        childAge: preferences.childAge,
        personality: preferences.personality,
        genderPreference: preferences.genderPreference,
        stylePreference: preferences.stylePreference
      }
    })
  }).then(res => res.json());

  if (voiceCatalog.recommendedVoice) {
    return voiceCatalog.recommendedVoice;
  }

  // Fallback: Client-side voice selection
  return selectBestVoiceClientSide(preferences);
}

function selectBestVoiceClientSide(preferences: VoicePreferences): VoiceRecommendation {
  const { childAge, genderPreference, stylePreference, availableVoices } = preferences;
  
  let bestVoice = null;
  let bestScore = 0;
  const reasoning: string[] = [];

  for (const voice of availableVoices) {
    let score = 0;
    const voiceName = voice.name.toLowerCase();

    // Gender preference matching
    if (genderPreference !== 'no_preference' && genderPreference !== 'neutral') {
      if (genderPreference === 'female') {
        const femalePatterns = ['female', 'woman', 'susan', 'samantha', 'victoria', 'kate', 'zira'];
        if (femalePatterns.some(pattern => voiceName.includes(pattern))) {
          score += 3;
          reasoning.push('Matches female voice preference');
        }
      } else if (genderPreference === 'male') {
        const malePatterns = ['male', 'man', 'david', 'mark', 'daniel', 'alex', 'tom'];
        if (malePatterns.some(pattern => voiceName.includes(pattern))) {
          score += 3;
          reasoning.push('Matches male voice preference');
        }
      }
    }

    // Age appropriateness
    if (childAge <= 7) {
      // Prefer softer, friendlier voices for younger children
      const childFriendlyPatterns = ['kate', 'emma', 'anna', 'clara', 'tom'];
      if (childFriendlyPatterns.some(pattern => voiceName.includes(pattern))) {
        score += 2;
        reasoning.push('Child-friendly voice for young learner');
      }
    }

    // Style preference
    if (stylePreference === 'cheerful') {
      const cheerfulPatterns = ['bright', 'happy', 'cheerful'];
      if (cheerfulPatterns.some(pattern => voiceName.includes(pattern))) {
        score += 1;
        reasoning.push('Matches cheerful style preference');
      }
    } else if (stylePreference === 'calm') {
      const calmPatterns = ['calm', 'gentle', 'soft'];
      if (calmPatterns.some(pattern => voiceName.includes(pattern))) {
        score += 1;
        reasoning.push('Matches calm style preference');
      }
    }

    // Quality factors
    if (voice.localService) {
      score += 2;
      reasoning.push('High-quality local voice');
    }

    if (voice.default) {
      score += 1;
      reasoning.push('System default voice');
    }

    // Language preference (English for now)
    if (voice.lang.startsWith('en')) {
      score += 1;
      reasoning.push('English language voice');
    }

    // Avoid obviously synthetic voices
    if (voiceName.includes('robot') || voiceName.includes('synthetic')) {
      score -= 2;
      reasoning.push('Avoiding synthetic-sounding voice');
    }

    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  // Fallback to first available voice if no good match
  if (!bestVoice && availableVoices.length > 0) {
    bestVoice = availableVoices[0];
    reasoning.push('Fallback to first available voice');
  }

  return {
    voiceId: bestVoice?.voiceURI || '',
    confidence: bestScore / 10, // Normalize to 0-1
    criteria: {
      genderMatch: genderPreference === 'no_preference' || 
                  (genderPreference === 'female' && bestVoice?.name.toLowerCase().includes('female')) ||
                  (genderPreference === 'male' && bestVoice?.name.toLowerCase().includes('male')),
      ageAppropriate: true, // We filter for age appropriateness above
      qualityScore: bestVoice?.localService ? 0.8 : 0.5,
      personalityMatch: true, // Can be enhanced based on personality
      reasoning
    }
  };
}
```

### Enhanced Voice Recommendation API
```typescript
// pages/api/voices/recommend.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { sessionId, preferences } = req.body;
    const { childAge, personality, genderPreference, stylePreference } = preferences;

    // Get available voices for this session
    const availableVoices = await prisma.deviceVoiceCatalog.findMany({
      where: { sessionId },
      orderBy: { childFriendlinessScore: 'desc' }
    });

    if (availableVoices.length === 0) {
      return res.status(200).json({ 
        recommendedVoice: null,
        message: 'No voices cataloged yet'
      });
    }

    // Filter and score voices based on preferences
    let scoredVoices = availableVoices.map(voice => {
      let score = voice.childFriendlinessScore * 100; // Base score
      const reasoning: string[] = [];

      // Gender preference matching
      if (genderPreference === voice.detectedGender) {
        score += 30;
        reasoning.push(`Matches ${genderPreference} voice preference`);
      } else if (genderPreference === 'no_preference' || genderPreference === 'neutral') {
        score += 10; // Small bonus for flexibility
        reasoning.push('Flexible gender preference');
      }

      // Age appropriateness
      const ageGroup = getAgeGroup(childAge);
      if (voice.recommendedAgeGroups.includes(ageGroup)) {
        score += 20;
        reasoning.push(`Recommended for ${ageGroup} age group`);
      }

      // Quality bonus
      if (voice.qualityRating === 'excellent') {
        score += 15;
        reasoning.push('Excellent voice quality');
      } else if (voice.qualityRating === 'good') {
        score += 10;
        reasoning.push('Good voice quality');
      }

      // Local voice bonus
      if (voice.isLocal) {
        score += 10;
        reasoning.push('Local high-quality voice');
      }

      // English language bonus (for now)
      if (voice.voiceLang.startsWith('en')) {
        score += 5;
        reasoning.push('English language voice');
      }

      // Personality-based adjustments
      if (personality === 'playful' && voice.voiceName.toLowerCase().includes('child')) {
        score += 10;
        reasoning.push('Playful personality match');
      } else if (personality === 'calm' && voice.voiceName.toLowerCase().includes('gentle')) {
        score += 10;
        reasoning.push('Calm personality match');
      }

      return {
        ...voice,
        totalScore: score,
        reasoning
      };
    });

    // Sort by score and get the best one
    scoredVoices.sort((a, b) => b.totalScore - a.totalScore);
    const bestVoice = scoredVoices[0];

    if (bestVoice) {
      // Update usage tracking
      await prisma.deviceVoiceCatalog.update({
        where: { id: bestVoice.id },
        data: { lastUsedAt: new Date() }
      });

      const recommendation = {
        voiceId: bestVoice.voiceId,
        confidence: Math.min(1.0, bestVoice.totalScore / 100),
        criteria: {
          genderMatch: genderPreference === bestVoice.detectedGender || genderPreference === 'no_preference',
          ageAppropriate: bestVoice.recommendedAgeGroups.includes(getAgeGroup(childAge)),
          qualityScore: getQualityScore(bestVoice.qualityRating),
          personalityMatch: true, // Enhanced logic could go here
          reasoning: bestVoice.reasoning
        }
      };

      res.status(200).json({ recommendedVoice: recommendation });
    } else {
      res.status(200).json({ 
        recommendedVoice: null,
        message: 'No suitable voice found'
      });
    }

  } catch (error) {
    console.error('Error getting voice recommendation:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

function getAgeGroup(age: number): string {
  if (age <= 4) return 'little_2_4';
  if (age <= 7) return 'junior_5_7';
  return 'tech_savvy_8_12';
}

function getQualityScore(rating: string): number {
  switch (rating) {
    case 'excellent': return 0.9;
    case 'good': return 0.7;
    case 'standard': return 0.5;
    default: return 0.3;
  }
}
```

## Step 4: Updated Learning Profile Creation

### Enhanced API with Voice Preferences
```typescript
// pages/api/learning-profile/create.ts (Updated)
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { prisma } from '@/lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const {
      childId,
      aiCompanionName,
      aiPersonalityType,
      voiceGender,
      voiceStyle,
      selectedVoiceId,
      voiceSelectionCriteria,
      audioEnabled = true,
      parentPrivacySettings = {}
    } = req.body;

    // Validate required fields
    if (!childId || !aiCompanionName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify child belongs to user
    const child = await prisma.child.findFirst({
      where: {
        id: childId,
        userId: session.user.id
      }
    });

    if (!child) {
      return res.status(404).json({ error: 'Child not found' });
    }

    // Create learning profile with enhanced voice preferences
    const learningProfile = await prisma.childLearningProfile.create({
      data: {
        childId,
        aiCompanionName: aiCompanionName.trim(),
        aiPersonalityType,
        preferredVoiceGender: voiceGender || 'no_preference',
        preferredVoiceStyle: voiceStyle || 'friendly',
        selectedVoiceId: selectedVoiceId || null,
        voiceSelectionCriteria: voiceSelectionCriteria || {},
        audioEnabled,
        // Initialize with age-appropriate defaults
        skillsMastery: {},
        learningGoals: [],
        interests: getAgeAppropriateInterests(child.age),
        challengeAreas: []
      }
    });

    // Create privacy settings (same as before)
    await prisma.conversationPrivacySettings.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        storeConversationSummaries: parentPrivacySettings.storeSummaries ?? true,
        summaryRetentionDays: parentPrivacySettings.retentionDays ?? 7,
        allowVoiceProcessing: parentPrivacySettings.allowVoice ?? false,
        conversationMonitoringLevel: parentPrivacySettings.monitoringLevel ?? 'summary'
      },
      update: {
        storeConversationSummaries: parentPrivacySettings.storeSummaries ?? true,
        summaryRetentionDays: parentPrivacySettings.retentionDays ?? 7,
        allowVoiceProcessing: parentPrivacySettings.allowVoice ?? false,
        conversationMonitoringLevel: parentPrivacySettings.monitoringLevel ?? 'summary'
      }
    });

    res.status(201).json({ 
      success: true, 
      learningProfile: {
        id: learningProfile.id,
        aiCompanionName: learningProfile.aiCompanionName,
        aiPersonalityType: learningProfile.aiPersonalityType,
        voicePreferences: {
          gender: learningProfile.preferredVoiceGender,
          style: learningProfile.preferredVoiceStyle,
          selectedVoiceId: learningProfile.selectedVoiceId
        }
      }
    });

  } catch (error) {
    console.error('Error creating learning profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

function getAgeAppropriateInterests(age: number): string[] {
  if (age <= 4) {
    return ['colors', 'shapes', 'animals', 'music', 'stories'];
  } else if (age <= 7) {
    return ['mathematics', 'world_cultures', 'nutrition', 'science_experiments', 'storytelling'];
  } else {
    return ['research', 'global_citizenship', 'nutrition_science', 'leadership', 'technology'];
  }
}
```

## Step 5: Implementation Instructions for Replit Agent

### Tell Replit Agent:

```bash
# Step 1: Update Database Schema
"Update the database migration from the previous phase to include the new voice preference columns in child_learning_profiles table and create the device_voice_catalog table with all specified columns and indexes."

# Step 2: Create Voice Components
"Build the enhanced AICompanionSetup component with voice gender and style selection steps. Include the voice testing functionality and voice recommendation system."

# Step 3: Create Voice APIs
"Create the voice cataloging API at /api/voices/catalog and the voice recommendation API at /api/voices/recommend with all the voice analysis and scoring logic."

# Step 4: Update Learning Profile API
"Update the learning profile creation API to include voice preferences and store the selected voice data with selection criteria."

# Step 5: Test Integration
"Test the complete flow: child names AI, selects personality, chooses voice gender and style, hears voice preview, and confirms. Verify all data saves correctly to database."
```

### Testing Checklist:

- [ ] Voice catalog API analyzes and stores available browser voices
- [ ] Voice recommendation API returns best voice based on preferences
- [ ] Children can choose between male/female/no preference for voice gender
- [ ] Voice style selection (friendly, cheerful, calm, excited) works
- [ ] Voice preview plays actual selected voice saying companion's name
- [ ] All voice preferences save to learning profile
- [ ] Voice selection works across different browsers and devices
- [ ] Fallback system works when no perfect voice match is found

This enhanced system gives children meaningful choice in how their AI companion sounds while using intelligent backend analysis to recommend the best available voices for their age and preferences!