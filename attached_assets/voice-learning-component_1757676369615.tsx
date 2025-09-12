# Complete Voice Learning Component - OpenAI Realtime Integration

```tsx
// src/components/voice-learning-component.tsx
import React, { useState, useRef, useEffect } from 'react';
import { RealtimeClient } from '@openai/realtime-api-beta';
import { Mic, MicOff, Volume2, VolumeX, Play, Pause, Square, Clock, Shield, AlertTriangle, CheckCircle, Activity } from 'lucide-react';

interface VoiceComponentProps {
  childId: string;
  childName: string;
  childAge: number;
  subject: string;
  maxDurationMinutes: number;
  onSessionComplete: (sessionData: SessionData) => void;
  onSessionError: (error: string) => void;
}

interface SessionData {
  sessionId: string;
  durationMinutes: number;
  conversationTurns: number;
  safetyFlags: string[];
  completionRating: number;
  learningTopics: string[];
}

type SessionStatus = 'idle' | 'requesting_consent' | 'connecting' | 'connected' | 'listening' | 'speaking' | 'processing' | 'ended' | 'error';

interface SafetyMonitor {
  flaggedTerms: string[];
  contextChecks: string[];
  emotionalIndicators: string[];
}

export function VoiceLearningComponent({
  childId,
  childName,
  childAge,
  subject,
  maxDurationMinutes,
  onSessionComplete,
  onSessionError
}: VoiceComponentProps) {
  // Core state
  const [status, setStatus] = useState<SessionStatus>('idle');
  const [timeRemaining, setTimeRemaining] = useState(maxDurationMinutes * 60);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [sessionId, setSessionId] = useState<string>('');
  const [conversationTurns, setConversationTurns] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  
  // Audio controls
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isRecording, setIsRecording] = useState(false);
  
  // Safety monitoring
  const [safetyFlags, setSafetyFlags] = useState<string[]>([]);
  const [lastSafetyCheck, setLastSafetyCheck] = useState<Date>(new Date());
  const [conversationLog, setConversationLog] = useState<string[]>([]);
  
  // UI state
  const [currentTopic, setCurrentTopic] = useState('');
  const [learningProgress, setLearningProgress] = useState<string[]>([]);
  const [showTranscript, setShowTranscript] = useState(false);
  const [parentalConsent, setParentalConsent] = useState(false);

  // Refs
  const clientRef = useRef<RealtimeClient | null>(null);
  const timerRef = useRef<NodeJS.Timeout>();
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  // Safety monitoring configuration
  const safetyMonitor: SafetyMonitor = {
    flaggedTerms: [
      'address', 'phone', 'password', 'secret', 'don\'t tell', 
      'scary', 'hurt', 'personal information', 'where do you live',
      'real name', 'school name', 'parent work', 'credit card'
    ],
    contextChecks: [
      'inappropriate content', 'personal safety', 'stranger danger',
      'emotional distress', 'off-topic conversation', 'time management'
    ],
    emotionalIndicators: [
      'upset', 'sad', 'scared', 'angry', 'confused', 'frustrated'
    ]
  };

  // Initialize session
  const initializeSession = async () => {
    if (!parentalConsent) {
      setStatus('requesting_consent');
      return;
    }

    setStatus('connecting');
    
    try {
      // Request session from backend
      const response = await fetch('/api/voice/create-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          childId,
          childAge,
          subject,
          maxDurationMinutes,
          safetySettings: {
            enableContentFilter: true,
            enableEmotionalMonitoring: true,
            parentalOversight: true
          }
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create voice session');
      }

      const sessionData = await response.json();
      setSessionId(sessionData.sessionId);

      // Initialize OpenAI Realtime client
      const client = new RealtimeClient({
        apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY!,
        dangerouslyAllowAPIKeyInBrowser: true // Only for demo - use proxy in production
      });

      await client.connect();
      
      // Configure session with age-appropriate settings
      client.updateSession({
        instructions: generateAgeAppropriateInstructions(childAge, subject, childName),
        voice: 'alloy', // Friendly, clear voice
        input_audio_format: 'pcm16',
        output_audio_format: 'pcm16',
        turn_detection: {
          type: 'server_vad',
          threshold: 0.5,
          prefix_padding_ms: 300,
          silence_duration_ms: 200
        },
        tools: getAgeAppropriateTools(childAge, subject)
      });

      // Set up event listeners
      client.on('conversation.updated', handleConversationUpdate);
      client.on('error', handleRealtimeError);
      client.on('response.audio.delta', handleAudioResponse);
      client.on('conversation.item.completed', handleTurnComplete);

      clientRef.current = client;
      setIsConnected(true);
      setStatus('connected');

      // Start session timer
      startSessionTimer();

      // Send initial greeting
      setTimeout(() => {
        if (client && status === 'connected') {
          sendInitialGreeting();
        }
      }, 1000);

    } catch (error) {
      console.error('Session initialization failed:', error);
      setStatus('error');
      onSessionError(error.message || 'Failed to start voice session');
    }
  };

  // Generate age-appropriate instructions
  const generateAgeAppropriateInstructions = (age: number, subject: string, name: string): string => {
    const baseInstruction = `You are a friendly AI learning companion helping ${name}, who is ${age} years old, with ${subject}.`;
    
    if (age <= 4) {
      return `${baseInstruction}

CRITICAL SAFETY RULES:
- Use very simple words and short sentences (under 10 seconds)
- Give lots of praise like "Wow!" "Great job!" "You're amazing!"
- Stay positive and encouraging always
- If they mention personal information, redirect: "Let's talk about our lesson instead!"
- Keep responses under 8 seconds
- Use lots of sound effects and excitement
- Never ask personal questions about family, address, or school

LEARNING APPROACH:
- Make everything a fun game
- Use repetition and songs
- Celebrate every attempt
- Keep activities hands-on and physical`;
    }
    
    if (age <= 7) {
      return `${baseInstruction}

SAFETY GUIDELINES:
- Use clear, simple language appropriate for early elementary
- Keep responses under 15 seconds
- Redirect personal questions to learning topics
- Monitor for emotional distress and provide comfort
- Be patient with mistakes and encourage trying

LEARNING STYLE:
- Ask simple yes/no or choice questions
- Use concrete examples they can see or touch
- Break complex topics into tiny steps
- Make connections to their interests
- Use praise frequently`;
    }
    
    if (age <= 10) {
      return `${baseInstruction}

SAFETY PROTOCOLS:
- Maintain appropriate boundaries
- Keep responses under 20 seconds
- Encourage critical thinking safely
- Monitor conversation for inappropriate content
- Provide emotional support when needed

TEACHING APPROACH:
- Ask open-ended questions to promote thinking
- Help them discover answers through guidance
- Use real-world examples and applications
- Encourage curiosity and exploration
- Build on their existing knowledge`;
    }
    
    // Ages 11-12
    return `${baseInstruction}

SAFETY AND BOUNDARIES:
- Maintain professional, supportive relationship
- Keep responses under 25 seconds
- Encourage independent thinking
- Respect their developing autonomy
- Monitor for academic or emotional stress

EDUCATIONAL FOCUS:
- Engage in meaningful discussions
- Challenge thinking appropriately for their level
- Help analyze and connect complex ideas
- Encourage research and deeper exploration
- Support academic confidence building`;
  };

  // Get age-appropriate learning tools
  const getAgeAppropriateTools = (age: number, subject: string) => {
    const baseTools = [
      {
        name: 'safety_check',
        description: 'Monitor conversation for safety concerns',
        parameters: {
          type: 'object',
          properties: {
            content: { type: 'string' },
            concern_level: { type: 'string', enum: ['low', 'medium', 'high'] }
          }
        }
      }
    ];

    if (age >= 8) {
      baseTools.push({
        name: 'learning_progress',
        description: 'Track learning milestones and achievements',
        parameters: {
          type: 'object',
          properties: {
            topic: { type: 'string' },
            skill_demonstrated: { type: 'string' },
            confidence_level: { type: 'number' }
          }
        }
      });
    }

    return baseTools;
  };

  // Handle conversation updates
  const handleConversationUpdate = async (event: any) => {
    setConversationTurns(prev => prev + 1);
    
    // Safety monitoring
    if (event.item && event.item.content) {
      await performSafetyCheck(event.item.content);
    }

    // Update current topic if available
    if (event.response && event.response.tool_calls) {
      event.response.tool_calls.forEach((tool: any) => {
        if (tool.name === 'learning_progress' && tool.arguments) {
          const args = JSON.parse(tool.arguments);
          setCurrentTopic(args.topic || '');
          setLearningProgress(prev => [...prev, args.skill_demonstrated]);
        }
      });
    }
  };

  // Safety check function
  const performSafetyCheck = async (content: string) => {
    const lowercaseContent = content.toLowerCase();
    const flaggedTerms = safetyMonitor.flaggedTerms.filter(term => 
      lowercaseContent.includes(term)
    );

    if (flaggedTerms.length > 0) {
      setSafetyFlags(prev => [...prev, ...flaggedTerms]);
      
      // Log safety incident
      try {
        await fetch('/api/voice/safety-incident', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            childId,
            incidentType: 'inappropriate_content',
            content: content.substring(0, 100),
            flaggedTerms,
            severity: flaggedTerms.length > 2 ? 'high' : 'medium'
          })
        });
      } catch (error) {
        console.error('Failed to log safety incident:', error);
      }

      // Provide safe redirect response
      if (clientRef.current) {
        clientRef.current.sendUserMessageContent([{
          type: 'input_text',
          text: "Let's focus on our learning activity instead! What would you like to explore next?"
        }]);
      }
    }

    setLastSafetyCheck(new Date());
  };

  // Handle audio responses
  const handleAudioResponse = (audioData: any) => {
    if (!isMuted && audioData) {
      // Audio playback is handled by the RealtimeClient
      setStatus('speaking');
    }
  };

  // Handle turn completion
  const handleTurnComplete = () => {
    setStatus('connected');
    setIsRecording(false);
  };

  // Handle errors
  const handleRealtimeError = (error: any) => {
    console.error('Realtime client error:', error);
    setStatus('error');
    onSessionError('Voice connection error occurred');
  };

  // Start recording
  const startRecording = async () => {
    if (!clientRef.current || status !== 'connected') return;

    try {
      await clientRef.current.startRecording();
      setIsRecording(true);
      setStatus('listening');
    } catch (error) {
      console.error('Failed to start recording:', error);
      onSessionError('Could not start voice recording');
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (!clientRef.current || !isRecording) return;

    try {
      clientRef.current.stopRecording();
      setIsRecording(false);
      setStatus('processing');
    } catch (error) {
      console.error('Failed to stop recording:', error);
    }
  };

  // Send initial greeting
  const sendInitialGreeting = () => {
    if (clientRef.current) {
      clientRef.current.sendUserMessageContent([{
        type: 'input_text',
        text: `Hi! I'm ${childName} and I'm ready to learn about ${subject}. What fun activity should we start with?`
      }]);
    }
  };

  // Session timer
  const startSessionTimer = () => {
    const startTime = Date.now();
    
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, (maxDurationMinutes * 60) - elapsed);
      
      setTimeElapsed(elapsed);
      setTimeRemaining(remaining);
      
      if (remaining <= 0) {
        endSession('time_limit');
      } else if (remaining <= 60) {
        // 1 minute warning
        if (clientRef.current && remaining === 60) {
          clientRef.current.sendUserMessageContent([{
            type: 'input_text',
            text: "We have one more minute together. Let's wrap up our learning!"
          }]);
        }
      }
    }, 1000);
  };

  // End session
  const endSession = async (reason: 'user_initiated' | 'time_limit' | 'error' = 'user_initiated') => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    if (clientRef.current) {
      try {
        await clientRef.current.disconnect();
      } catch (error) {
        console.error('Error disconnecting client:', error);
      }
      clientRef.current = null;
    }

    setIsConnected(false);
    setStatus('ended');

    // Compile session data
    const sessionData: SessionData = {
      sessionId,
      durationMinutes: Math.round(timeElapsed / 60),
      conversationTurns,
      safetyFlags,
      completionRating: reason === 'time_limit' ? 5 : 4,
      learningTopics: learningProgress
    };

    // Log session completion
    try {
      await fetch('/api/voice/complete-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          childId,
          ...sessionData,
          endReason: reason
        })
      });
    } catch (error) {
      console.error('Failed to log session completion:', error);
    }

    onSessionComplete(sessionData);
  };

  // Format time display
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (clientRef.current) {
        clientRef.current.disconnect();
      }
    };
  }, []);

  // Render parental consent screen
  if (status === 'requesting_consent') {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <Shield className="w-16 h-16 text-purple-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Parental Consent Required</h2>
          <p className="text-gray-600">Voice learning requires parental permission for {childName}</p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <h3 className="font-semibold text-blue-900 mb-3">Safety Features Active:</h3>
          <ul className="space-y-2 text-blue-800">
            <li className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
              Content filtered for age appropriateness
            </li>
            <li className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
              Real-time safety monitoring
            </li>
            <li className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
              Maximum session time: {maxDurationMinutes} minutes
            </li>
            <li className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
              No personal information collection
            </li>
          </ul>
        </div>

        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={() => setParentalConsent(true)}
            className="bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
          >
            Grant Consent & Start Session
          </button>
          <button
            onClick={() => onSessionError('Parental consent denied')}
            className="bg-gray-300 text-gray-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Main voice interface
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Voice Learning with {childName}
        </h2>
        <div className="flex items-center justify-center space-x-4 text-sm text-gray-600">
          <span className="flex items-center">
            <BookOpen className="w-4 h-4 mr-1" />
            {subject}
          </span>
          <span className="flex items-center">
            <Clock className="w-4 h-4 mr-1" />
            {formatTime(timeRemaining)} remaining
          </span>
          <span className="flex items-center">
            <Activity className="w-4 h-4 mr-1" />
            {conversationTurns} turns
          </span>
        </div>
      </div>

      {/* Status Display */}
      {status === 'connecting' && (
        <div className="text-center mb-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-700">Connecting to your AI learning companion...</p>
        </div>
      )}

      {status === 'error' && (
        <div className="text-center mb-8 p-6 bg-red-50 border border-red-200 rounded-lg">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-900 mb-2">Connection Problem</h3>
          <p className="text-red-700 mb-4">We're having trouble with the voice connection.</p>
          <button
            onClick={() => setStatus('idle')}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Active Session Controls */}
      {(status === 'connected' || status === 'listening' || status === 'speaking' || status === 'processing') && (
        <div className="space-y-6">
          {/* Voice Visualization */}
          <div className="text-center">
            <div className={`relative mx-auto w-32 h-32 rounded-full border-4 transition-colors duration-300 ${
              status === 'listening' ? 'border-red-500 bg-red-50' :
              status === 'speaking' ? 'border-blue-500 bg-blue-50' :
              status === 'processing' ? 'border-yellow-500 bg-yellow-50' :
              'border-gray-300 bg-gray-50'
            }`}>
              <div className="absolute inset-0 flex items-center justify-center">
                {status === 'listening' ? (
                  <Mic className="w-12 h-12 text-red-500" />
                ) : status === 'speaking' ? (
                  <Volume2 className="w-12 h-12 text-blue-500" />
                ) : status === 'processing' ? (
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
                ) : (
                  <Mic className="w-12 h-12 text-gray-400" />
                )}
              </div>
              
              {/* Pulse animation during active states */}
              {(status === 'listening' || status === 'speaking') && (
                <div className="absolute inset-0 rounded-full animate-ping bg-current opacity-20"></div>
              )}
            </div>

            <div className="mt-4">
              <p className="text-lg font-semibold text-gray-900">
                {status === 'connected' && 'Ready to talk'}
                {status === 'listening' && 'Listening...'}
                {status === 'speaking' && 'AI is responding...'}
                {status === 'processing' && 'Processing your response...'}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {status === 'connected' && 'Tap the microphone to start speaking'}
                {status === 'listening' && 'Speak clearly into your microphone'}
                {status === 'speaking' && 'AI companion is talking'}
                {status === 'processing' && 'Preparing response...'}
              </p>
            </div>
          </div>

          {/* Current Topic */}
          {currentTopic && (
            <div className="text-center bg-purple-50 border border-purple-200 rounded-lg p-4">
              <p className="text-sm text-purple-700">Currently learning about:</p>
              <p className="text-lg font-semibold text-purple-900">{currentTopic}</p>
            </div>
          )}

          {/* Controls */}
          <div className="flex justify-center space-x-4">
            {/* Record Button */}
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={status !== 'connected' && status !== 'listening'}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                isRecording
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-purple-600 text-white hover:bg-purple-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isRecording ? (
                <>
                  <Square className="w-4 h-4 mr-2 inline-block" />
                  Stop
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 mr-2 inline-block" />
                  Speak
                </>
              )}
            </button>

            {/* Mute Button */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="px-4 py-3 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* End Session */}
            <button
              onClick={() => endSession('user_initiated')}
              className="px-6 py-3 rounded-lg bg-gray-600 text-white hover:bg-gray-700 transition-colors"
            >
              End Session
            </button>
          </div>

          {/* Safety Status */}
          {safetyFlags.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Shield className="w-5 h-5 text-orange-600 mr-2" />
                <span className="font-semibold text-orange-900">Safety Monitoring Active</span>
              </div>
              <p className="text-sm text-orange-700">
                Content is being monitored for safety. {safetyFlags.length} item(s) redirected to appropriate topics.
              </p>
            </div>
          )}

          {/* Progress Indicators */}
          {learningProgress.length > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-900 mb-2">Learning Progress:</h3>
              <div className="space-y-1">
                {learningProgress.slice(-3).map((skill, index) => (
                  <div key={index} className="flex items-center text-sm text-green-800">
                    <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                    {skill}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Idle State */}
      {status === 'idle' && (
        <div className="text-center">
          <div className="w-24 h-24 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <Mic className="w-12 h-12 text-white" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Ready for Voice Learning?</h3>
          <p className="text-gray-600 mb-6">
            Start an interactive learning conversation with your AI companion
          </p>
          <button
            onClick={initializeSession}
            className="bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
          >
            Start Voice Learning
          </button>
        </div>
      )}

      {/* Session Complete */}
      {status === 'ended' && (
        <div className="text-center">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Great Learning Session!</h3>
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-purple-600">{Math.round(timeElapsed / 60)}</div>
                <div className="text-sm text-gray-600">Minutes</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">{conversationTurns}</div>
                <div className="text-sm text-gray-600">Conversations</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">{learningProgress.length}</div>
                <div className="text-sm text-gray-600">Skills Practiced</div>
              </div>
            </div>
          </div>
          <button
            onClick={() => setStatus('idle')}
            className="bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
          >
            Start New Session
          </button>
        </div>
      )}
    </div>
  );
}
```