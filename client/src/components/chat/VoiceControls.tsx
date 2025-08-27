import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mic, MicOff, Square, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { VoiceState } from '@/types/chat';

interface VoiceControlsProps {
  onVoiceMessage: (audioBlob: Blob) => Promise<void>;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showVolumeMeter?: boolean;
  maxRecordingTime?: number; // seconds
  className?: string;
}

const sizeConfig = {
  sm: {
    button: 'h-8 w-8 sm:h-9 sm:w-9',
    icon: 'w-3 h-3 sm:w-4 sm:h-4',
    text: 'text-xs'
  },
  md: {
    button: 'h-9 w-9 sm:h-10 sm:w-10', 
    icon: 'w-4 h-4 sm:w-5 sm:h-5',
    text: 'text-xs sm:text-sm'
  },
  lg: {
    button: 'h-10 w-10 sm:h-12 sm:w-12',
    icon: 'w-4 h-4 sm:w-5 sm:h-5', 
    text: 'text-sm sm:text-base'
  }
};

export const VoiceControls: React.FC<VoiceControlsProps> = ({
  onVoiceMessage,
  disabled = false,
  size = 'md',
  showVolumeMeter = true,
  maxRecordingTime = 60,
  className
}) => {
  const [voiceState, setVoiceState] = useState<VoiceState>({
    isRecording: false,
    isProcessing: false,
    volume: 0,
    isSupported: false
  });

  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number>();
  const timerRef = useRef<NodeJS.Timeout>();
  const audioContextRef = useRef<AudioContext>();
  const analyserRef = useRef<AnalyserNode>();
  
  const sizes = sizeConfig[size];

  // Check browser support on mount
  useEffect(() => {
    const isSupported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    setVoiceState(prev => ({ ...prev, isSupported }));
    
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Volume monitoring
  const monitorVolume = useCallback(() => {
    if (!analyserRef.current) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyserRef.current.getByteFrequencyData(dataArray);

    // Calculate volume (RMS)
    const sum = dataArray.reduce((acc, value) => acc + value * value, 0);
    const rms = Math.sqrt(sum / bufferLength);
    const volume = Math.min(100, (rms / 128) * 100);

    setVoiceState(prev => ({ ...prev, volume }));

    if (voiceState.isRecording) {
      animationFrameRef.current = requestAnimationFrame(monitorVolume);
    }
  }, [voiceState.isRecording]);

  const startRecording = async () => {
    if (!voiceState.isSupported || disabled) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      streamRef.current = stream;
      audioChunksRef.current = [];

      // Set up audio context for volume monitoring
      if (showVolumeMeter) {
        audioContextRef.current = new AudioContext();
        analyserRef.current = audioContextRef.current.createAnalyser();
        const source = audioContextRef.current.createMediaStreamSource(stream);
        source.connect(analyserRef.current);
        analyserRef.current.fftSize = 256;
        monitorVolume();
      }

      // Set up media recorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      mediaRecorderRef.current = mediaRecorder;
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        // Clean up
        stream.getTracks().forEach(track => track.stop());
        if (timerRef.current) clearInterval(timerRef.current);
        
        setVoiceState(prev => ({ 
          ...prev, 
          isRecording: false, 
          isProcessing: true,
          volume: 0 
        }));

        try {
          await onVoiceMessage(audioBlob);
        } catch (error) {
          console.error('Voice message error:', error);
          setVoiceState(prev => ({ 
            ...prev, 
            error: error instanceof Error ? error.message : 'Voice message failed'
          }));
        } finally {
          setVoiceState(prev => ({ ...prev, isProcessing: false }));
          setRecordingTime(0);
        }
      };

      mediaRecorder.start();
      
      setVoiceState(prev => ({ 
        ...prev, 
        isRecording: true, 
        error: undefined 
      }));

      // Start timer
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= maxRecordingTime) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (error) {
      console.error('Failed to start recording:', error);
      setVoiceState(prev => ({ 
        ...prev, 
        error: 'Microphone access denied' 
      }));
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && voiceState.isRecording) {
      mediaRecorderRef.current.stop();
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!voiceState.isSupported) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Button variant="outline" size={size === 'md' ? 'default' : size} disabled className={sizes.button}>
          <MicOff className={sizes.icon} />
        </Button>
        <span className={`${sizes.text} text-gray-500`}>Not supported</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-1 sm:gap-2 ${className}`}>
      {/* Recording Button */}
      <motion.div
        whileTap={{ scale: 0.95 }}
        className="relative"
      >
        <Button
          onClick={voiceState.isRecording ? stopRecording : startRecording}
          disabled={disabled || voiceState.isProcessing}
          variant={voiceState.isRecording ? "default" : "outline"}
          size={size === 'md' ? 'default' : size}
          className={`
            ${sizes.button} 
            ${voiceState.isRecording 
              ? 'bg-red-500 hover:bg-red-600 border-red-500' 
              : 'hover:border-blue-500'
            }
            transition-colors
          `}
        >
          <AnimatePresence mode="wait">
            {voiceState.isProcessing ? (
              <motion.div
                key="processing"
                initial={{ opacity: 0, rotate: -90 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 90 }}
              >
                <Loader2 className={`${sizes.icon} animate-spin`} />
              </motion.div>
            ) : voiceState.isRecording ? (
              <motion.div
                key="recording"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
              >
                <Square className={`${sizes.icon} fill-current`} />
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
              >
                <Mic className={sizes.icon} />
              </motion.div>
            )}
          </AnimatePresence>
        </Button>

        {/* Recording pulse animation */}
        {voiceState.isRecording && (
          <motion.div
            className="absolute inset-0 rounded-md border-2 border-red-400"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.7, 0, 0.7]
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        )}
      </motion.div>

      {/* Status Display */}
      <AnimatePresence>
        {voiceState.isRecording && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="flex items-center gap-2"
          >
            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
              <div className="flex items-center gap-1">
                <motion.div
                  className="w-2 h-2 bg-red-500 rounded-full"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity
                  }}
                />
                <span className={sizes.text}>{formatTime(recordingTime)}</span>
              </div>
            </Badge>

            {/* Volume Meter */}
            {showVolumeMeter && (
              <div className="flex items-center gap-1">
                {voiceState.volume > 10 ? (
                  <Volume2 className={`${sizes.icon} text-green-500`} />
                ) : (
                  <VolumeX className={`${sizes.icon} text-gray-400`} />
                )}
                <div className="w-8 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-green-500 rounded-full"
                    style={{
                      width: `${Math.min(100, voiceState.volume)}%`
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                </div>
              </div>
            )}
          </motion.div>
        )}

        {voiceState.isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              <span className={sizes.text}>Processing...</span>
            </Badge>
          </motion.div>
        )}

        {voiceState.error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
              <span className={sizes.text}>Error</span>
            </Badge>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Max time warning */}
      {voiceState.isRecording && recordingTime >= maxRecordingTime - 10 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-amber-600"
        >
          <span className={`${sizes.text} font-medium`}>
            {maxRecordingTime - recordingTime}s left
          </span>
        </motion.div>
      )}
    </div>
  );
};