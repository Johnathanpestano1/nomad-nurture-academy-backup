import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import VoiceInteractionWidget from "@/components/voice/VoiceInteractionWidget";
import { 
  Sparkles, 
  Trophy, 
  BookOpen, 
  Brain, 
  MessageCircle,
  CheckCircle,
  RotateCcw,
  ArrowRight
} from "lucide-react";

interface VoiceLearningSessionProps {
  childProfile: {
    id: string;
    name: string;
    ageGroup: '2-4' | '5-7' | '8-12';
    preferences?: {
      voicePersonality?: string;
      favoriteSubjects?: string[];
    };
  };
  tier: 'free' | 'explorer' | 'global_citizen';
  subject: string;
  topic: string;
}

interface LearningStep {
  id: string;
  type: 'instruction' | 'question' | 'practice' | 'celebration';
  content: string;
  expectedResponse?: string;
  hints?: string[];
  voiceStyle?: 'lesson' | 'question' | 'encouragement' | 'celebration';
}

export default function VoiceLearningSession({ 
  childProfile, 
  tier, 
  subject, 
  topic 
}: VoiceLearningSessionProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [sessionData, setSessionData] = useState({
    startTime: new Date(),
    interactions: 0,
    correctAnswers: 0,
    encouragementGiven: 0
  });

  const generateLearningSteps = (ageGroup: string, subject: string, topic: string): LearningStep[] => {
    const steps: LearningStep[] = [];
    
    // Welcome step
    steps.push({
      id: 'welcome',
      type: 'instruction',
      content: getWelcomeMessage(ageGroup, childProfile.name, topic),
      voiceStyle: 'lesson'
    });

    // Learning content based on age group and topic
    if (ageGroup === '2-4') {
      steps.push(
        {
          id: 'teach-concept',
          type: 'instruction',
          content: `Let's learn about ${topic}! ${getSimpleExplanation(topic)}`,
          voiceStyle: 'lesson'
        },
        {
          id: 'practice-1',
          type: 'question',
          content: `Can you tell me one thing you learned about ${topic}?`,
          voiceStyle: 'question',
          hints: ['Think about what we just talked about!', 'You can do it!']
        }
      );
    } else if (ageGroup === '5-7') {
      steps.push(
        {
          id: 'teach-concept',
          type: 'instruction',
          content: `Today we're exploring ${topic}! ${getMediumExplanation(topic)}`,
          voiceStyle: 'lesson'
        },
        {
          id: 'practice-1',
          type: 'question',
          content: `Now, can you explain ${topic} in your own words?`,
          voiceStyle: 'question',
          hints: ['Use the words we just learned!', 'Take your time to think.']
        },
        {
          id: 'practice-2',
          type: 'question',
          content: `Great! Can you give me an example of ${topic}?`,
          voiceStyle: 'question'
        }
      );
    } else {
      steps.push(
        {
          id: 'teach-concept',
          type: 'instruction',
          content: `Let's dive into ${topic}! ${getAdvancedExplanation(topic)}`,
          voiceStyle: 'lesson'
        },
        {
          id: 'practice-1',
          type: 'question',
          content: `How do you think ${topic} connects to what we learned yesterday?`,
          voiceStyle: 'question'
        },
        {
          id: 'practice-2',
          type: 'question',
          content: `Can you think of a real-world application of ${topic}?`,
          voiceStyle: 'question'
        },
        {
          id: 'reflection',
          type: 'question',
          content: `What questions do you have about ${topic}?`,
          voiceStyle: 'question'
        }
      );
    }

    // Celebration step
    steps.push({
      id: 'celebration',
      type: 'celebration',
      content: `Amazing work, ${childProfile.name}! You've learned so much about ${topic} today!`,
      voiceStyle: 'celebration'
    });

    return steps;
  };

  // Age-appropriate learning steps
  const learningSteps: LearningStep[] = generateLearningSteps(childProfile.ageGroup, subject, topic);

  useEffect(() => {
    // Auto-start with a welcome message
    speakCurrentStep();
  }, []);

  useEffect(() => {
    setProgress((currentStep / learningSteps.length) * 100);
  }, [currentStep]);

  const getWelcomeMessage = (ageGroup: string, name: string, topic: string) => {
    const welcomes = {
      '2-4': `Hi ${name}! Ready to learn about ${topic}? This is going to be so much fun!`,
      '5-7': `Hello ${name}! Today we're going to explore ${topic} together. Are you excited?`,
      '8-12': `Hey ${name}! Let's dive into ${topic}. I think you're going to find this really interesting!`
    };
    return welcomes[ageGroup as keyof typeof welcomes];
  };

  const getSimpleExplanation = (topic: string) => {
    const explanations: Record<string, string> = {
      'Colors': 'Colors are everywhere! Red like an apple, blue like the sky, yellow like the sun!',
      'Animals': 'Animals are living creatures! Dogs say woof, cats say meow, and birds sing beautiful songs!',
      'Numbers': 'Numbers help us count! One apple, two cookies, three blocks to play with!',
      'Math': 'Math is about numbers and counting! We can add and take away to solve puzzles!',
      'Science': 'Science is about discovering how things work! Like why flowers grow and why it rains!'
    };
    return explanations[topic] || `${topic} is something wonderful to learn about!`;
  };

  const getMediumExplanation = (topic: string) => {
    const explanations: Record<string, string> = {
      'Math': 'Math helps us solve problems and understand patterns in the world around us!',
      'Science': 'Science is how we explore and understand our amazing world through observation and experiments!',
      'Geography': 'Geography teaches us about different places, people, and cultures around our planet!',
      'Reading': 'Reading opens doors to incredible stories and helps us learn about anything we can imagine!'
    };
    return explanations[topic] || `${topic} is an exciting subject that will help you grow and learn!`;
  };

  const getAdvancedExplanation = (topic: string) => {
    const explanations: Record<string, string> = {
      'Math': 'Mathematics is the language of patterns, logic, and problem-solving that helps us understand the universe.',
      'Science': 'Science is our systematic way of understanding the natural world through observation, hypothesis, and experimentation.',
      'Geography': 'Geography examines the complex relationships between places, people, environments, and cultures across our planet.',
      'History': 'History helps us understand how past events shape our present world and inform our future decisions.'
    };
    return explanations[topic] || `${topic} is a fascinating field of study that will expand your understanding of the world.`;
  };

  const speakCurrentStep = async () => {
    const step = learningSteps[currentStep];
    if (!step) return;

    // Use voice widget to speak the current step
    const voiceWidget = document.querySelector('[data-testid="voice-interaction-widget"]') as any;
    if (voiceWidget?.speakText) {
      await voiceWidget.speakText(step.content);
    }
  };

  const handleTranscript = (transcript: string) => {
    const step = learningSteps[currentStep];
    setResponses(prev => [...prev, transcript]);
    setSessionData(prev => ({ 
      ...prev, 
      interactions: prev.interactions + 1 
    }));

    // Process the response
    if (step.type === 'question') {
      processAnswer(transcript, step);
    } else {
      // For instruction steps, just acknowledge
      toast({
        title: "Great listening! 👂",
        description: "I heard you! Let's continue learning.",
      });
    }
  };

  const processAnswer = (answer: string, step: LearningStep) => {
    // Simple processing - in real implementation, use AI to evaluate
    const isGoodAnswer = answer.length > 5; // Basic validation
    
    if (isGoodAnswer) {
      setSessionData(prev => ({ 
        ...prev, 
        correctAnswers: prev.correctAnswers + 1 
      }));
      
      const encouragement = getEncouragement(childProfile.ageGroup);
      toast({
        title: encouragement.title,
        description: encouragement.message,
      });
      
      setTimeout(() => nextStep(), 2000);
    } else {
      // Provide hint or encouragement
      const hint = step.hints?.[0] || "Take your time and try again!";
      toast({
        title: "Let's try again! 💪",
        description: hint,
        variant: "default"
      });
    }
  };

  const getEncouragement = (ageGroup: string) => {
    const encouragements = {
      '2-4': [
        { title: "Yay! 🎉", message: "You're doing great!" },
        { title: "Wonderful! ⭐", message: "Keep going!" },
        { title: "Amazing! 🌟", message: "You're so smart!" }
      ],
      '5-7': [
        { title: "Excellent! 🎯", message: "That's a fantastic answer!" },
        { title: "Brilliant! 💡", message: "You're really thinking hard!" },
        { title: "Outstanding! 🏆", message: "Keep up the great work!" }
      ],
      '8-12': [
        { title: "Impressive! 👍", message: "Your thinking is really developing!" },
        { title: "Well done! 🎊", message: "That shows great understanding!" },
        { title: "Excellent work! ⭐", message: "You're making great progress!" }
      ]
    };
    
    const ageGroup_encouragements = encouragements[ageGroup as keyof typeof encouragements];
    return ageGroup_encouragements[Math.floor(Math.random() * ageGroup_encouragements.length)];
  };

  const nextStep = () => {
    if (currentStep < learningSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
      setTimeout(() => speakCurrentStep(), 1000);
    } else {
      completeSession();
    }
  };

  const previousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      setTimeout(() => speakCurrentStep(), 1000);
    }
  };

  const completeSession = () => {
    const sessionLength = (new Date().getTime() - sessionData.startTime.getTime()) / 1000 / 60;
    
    toast({
      title: "🎊 Session Complete!",
      description: `Amazing learning session! You answered ${sessionData.correctAnswers} questions correctly in ${Math.round(sessionLength)} minutes.`,
    });

    // Log session completion for analytics
    if (tier !== 'free') {
      logSessionCompletion(sessionLength);
    }
  };

  const logSessionCompletion = async (sessionLength: number) => {
    try {
      await fetch('/api/voice/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'session_complete',
          data: {
            childId: childProfile.id,
            subject,
            topic,
            sessionLength,
            interactions: sessionData.interactions,
            correctAnswers: sessionData.correctAnswers,
            ageGroup: childProfile.ageGroup
          },
          timestamp: new Date().toISOString(),
          tier
        })
      });
    } catch (error) {
      console.error('Failed to log session completion:', error);
    }
  };

  const currentStepData = learningSteps[currentStep];

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="voice-learning-session">
      {/* Progress Header */}
      <Card className="bg-gradient-to-r from-purple-100 to-blue-100">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                {subject}: {topic}
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                Learning with {childProfile.name} • Step {currentStep + 1} of {learningSteps.length}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-white">
                <Brain className="w-3 h-3 mr-1" />
                Age {childProfile.ageGroup}
              </Badge>
              {tier !== 'free' && (
                <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                  <Sparkles className="w-3 h-3 mr-1" />
                  {tier === 'explorer' ? 'Explorer' : 'Global Citizen'}
                </Badge>
              )}
            </div>
          </div>
          <Progress value={progress} className="mt-3" />
        </CardHeader>
      </Card>

      {/* Main Learning Content */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Voice Interaction */}
        <div data-testid="voice-interaction-widget">
          <VoiceInteractionWidget
            ageGroup={childProfile.ageGroup}
            onTranscript={handleTranscript}
            tier={tier}
            childId={childProfile.id}
          />
        </div>

        {/* Learning Content */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              {currentStepData?.type === 'instruction' && <BookOpen className="w-5 h-5 text-blue-500" />}
              {currentStepData?.type === 'question' && <MessageCircle className="w-5 h-5 text-green-500" />}
              {currentStepData?.type === 'celebration' && <Trophy className="w-5 h-5 text-yellow-500" />}
              {currentStepData?.type === 'practice' && <Brain className="w-5 h-5 text-purple-500" />}
              
              {currentStepData?.type === 'instruction' && 'Learning'}
              {currentStepData?.type === 'question' && 'Your Turn'}
              {currentStepData?.type === 'celebration' && 'Celebration'}
              {currentStepData?.type === 'practice' && 'Practice'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-lg leading-relaxed" data-testid="learning-content">
                {currentStepData?.content}
              </p>
              
              {currentStepData?.type === 'question' && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-blue-700 font-medium mb-2">💭 Think about it:</p>
                  <p className="text-sm text-blue-600">
                    Use the microphone to tell me your answer. Take your time!
                  </p>
                </div>
              )}

              {/* Navigation Controls */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={previousStep}
                  disabled={currentStep === 0}
                  data-testid="previous-step-button"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Previous
                </Button>
                
                <Button
                  onClick={nextStep}
                  disabled={currentStep === learningSteps.length - 1}
                  data-testid="next-step-button"
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Session Stats (Premium Feature) */}
      {tier !== 'free' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Session Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-blue-500">{sessionData.interactions}</p>
                <p className="text-xs text-gray-600">Interactions</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-500">{sessionData.correctAnswers}</p>
                <p className="text-xs text-gray-600">Good Answers</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-purple-500">
                  {Math.round((new Date().getTime() - sessionData.startTime.getTime()) / 1000 / 60)}
                </p>
                <p className="text-xs text-gray-600">Minutes</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}