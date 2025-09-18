/**
 * Centralized Audio Cleanup Utility
 * 
 * This utility provides consistent audio cleanup functionality across all activities
 * to prevent memory leaks and ensure proper audio management.
 * 
 * Usage:
 * - Call cleanupAudio() when skipping questions, providing correct answers, navigating away, or unmounting
 * - Store the returned cleanup function and call it during component cleanup
 */

interface AudioCleanupState {
  currentAudio: HTMLAudioElement | null;
  isSpeaking: boolean;
  setSpeaking: (speaking: boolean) => void;
  setCurrentAudio: (audio: HTMLAudioElement | null) => void;
}

/**
 * Immediately cleans up all active audio and speech synthesis
 */
export const cleanupAudio = (state: AudioCleanupState): void => {
  try {
    // Stop any OpenAI TTS audio
    if (state.currentAudio) {
      state.currentAudio.pause();
      state.currentAudio.currentTime = 0;
      // Clean up blob URL to prevent memory leaks
      if (state.currentAudio.src.startsWith('blob:')) {
        URL.revokeObjectURL(state.currentAudio.src);
      }
      state.setCurrentAudio(null);
    }

    // Stop any browser speech synthesis
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }

    // Update speaking state
    if (state.isSpeaking) {
      state.setSpeaking(false);
    }
  } catch (error) {
    console.warn('Audio cleanup warning:', error);
    // Ensure state is cleaned up even if errors occur
    state.setSpeaking(false);
    state.setCurrentAudio(null);
  }
};

/**
 * Creates a cleanup function that can be called during component unmount
 */
export const createAudioCleanupFunction = (state: AudioCleanupState) => {
  return () => cleanupAudio(state);
};

/**
 * Enhanced speakText function with built-in cleanup and verification
 */
export const speakTextWithCleanup = async (
  text: string,
  state: AudioCleanupState,
  options: {
    soundEnabled?: boolean;
    personality?: string;
    accent?: string;
    fallbackToast?: (message: string) => void;
  } = {}
): Promise<void> => {
  const { soundEnabled = true, personality = 'playful', accent = 'british', fallbackToast } = options;
  
  if (!soundEnabled || state.isSpeaking) return;

  try {
    state.setSpeaking(true);
    
    // Show visual feedback immediately
    if (fallbackToast) {
      fallbackToast(text);
    }
    
    // Try OpenAI TTS first with verification
    try {
      const response = await fetch('/api/voice/uk-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          personality,
          accent
        })
      });
      
      // Verify response is OK and has audio content
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        
        // Verify we got audio data, not JSON fallback
        if (contentType?.includes('audio/')) {
          const audioBuffer = await response.arrayBuffer();
          if (audioBuffer.byteLength > 0) {
            const audio = new Audio();
            audio.src = URL.createObjectURL(new Blob([audioBuffer], { type: 'audio/mpeg' }));
            
            // Store reference for cleanup
            state.setCurrentAudio(audio);
            
            audio.onended = () => {
              state.setSpeaking(false);
              state.setCurrentAudio(null);
              // Clean up blob URL
              URL.revokeObjectURL(audio.src);
            };
            
            audio.onerror = () => {
              state.setSpeaking(false);
              state.setCurrentAudio(null);
              URL.revokeObjectURL(audio.src);
            };
            
            await audio.play();
            return; // Successfully used OpenAI TTS
          }
        }
      }
      
      // Check for status 206 (server fallback indicator)
      if (response.status === 206) {
        console.log('OpenAI TTS unavailable, using browser voice');
      }
    } catch (apiError) {
      console.log('OpenAI TTS unavailable, using browser voice');
    }
    
    // Fallback to browser-based speech with verification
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
        state.setSpeaking(false);
      };
      
      utterance.onerror = () => {
        state.setSpeaking(false);
      };
      
      speechSynthesis.speak(utterance);
    } else {
      // No speech synthesis available
      state.setSpeaking(false);
      console.warn('Speech synthesis not available');
    }
    
  } catch (error) {
    console.error('Speech error:', error);
    state.setSpeaking(false);
  }
};

/**
 * Hook for managing audio state in React components
 */
export const useAudioCleanup = (
  isSpeaking: boolean,
  setSpeaking: (speaking: boolean) => void,
  currentAudio: HTMLAudioElement | null,
  setCurrentAudio: (audio: HTMLAudioElement | null) => void
) => {
  const state: AudioCleanupState = {
    currentAudio,
    isSpeaking,
    setSpeaking,
    setCurrentAudio
  };

  const cleanup = () => cleanupAudio(state);
  const speakText = (text: string, options?: Parameters<typeof speakTextWithCleanup>[2]) => 
    speakTextWithCleanup(text, state, options);

  return { cleanup, speakText, state };
};