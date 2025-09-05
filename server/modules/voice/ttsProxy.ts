
interface TTSRequest {
  text: string;
  language: string;
  voice?: string;
  rate?: number;
  pitch?: number;
  ageGroup?: '2-4' | '5-7' | '8-12' | 'adult';
  personality?: 'friendly' | 'encouraging' | 'playful' | 'calm' | 'energetic';
  gender?: 'male' | 'female' | 'neutral';
  style?: 'story' | 'lesson' | 'conversation' | 'game';
}

export class TTSProxy {
  private apiKey: string;
  private endpoint: string;

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY || '';
    this.endpoint = 'https://api.openai.com/v1/audio/speech';
  }

  async synthesizeSpeech(request: TTSRequest): Promise<Buffer | null> {
    // If no API key or quota exceeded, return null to signal browser fallback
    if (!this.apiKey) {
      console.log('OpenAI API key not configured, using browser fallback');
      return null;
    }

    try {
      // Select optimal voice based on age group and preferences
      const selectedVoice = this.selectVoiceForChild(request);
      
      // Process text to slow down foreign language words for better pronunciation learning
      const processedText = this.processTextForChildPronunciation(request.text, request.ageGroup);
      
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'tts-1-hd', // High quality model for better child experience
          input: processedText,
          voice: selectedVoice,
          speed: this.adjustSpeedForAge(request.rate || 1.0, request.ageGroup),
          response_format: 'mp3'
        })
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.log(`OpenAI TTS API error (${response.status}), falling back to browser speech`);
        
        // Check if it's a quota/rate limit error (429) or payment issue
        if (response.status === 429 || response.status === 401 || response.status === 402) {
          console.log('Quota/billing issue detected, using browser fallback');
          return null; // Signal browser fallback
        }
        
        throw new Error(`OpenAI TTS API error: ${response.status} - ${errorData}`);
      }

      const audioBuffer = await response.arrayBuffer();
      return Buffer.from(audioBuffer);
    } catch (error) {
      console.error('TTS synthesis failed:', error);
      
      // Check if error message indicates quota/billing issues
      const errorMsg = error instanceof Error ? error.message : '';
      if (errorMsg.includes('quota') || errorMsg.includes('billing') || errorMsg.includes('429')) {
        console.log('Quota exceeded, using browser fallback');
        return null; // Signal browser fallback
      }
      
      throw error;
    }
  }

  async getAvailableVoices(ageGroup?: string, tier?: 'free' | 'explorer' | 'global_citizen'): Promise<any[]> {
    // Return child-optimized voice options based on tier
    const baseVoices = [
      { id: 'alloy', name: 'Alex (Friendly)', gender: 'neutral', style: 'friendly', ageOptimized: ['2-4', '5-7', '8-12'] },
      { id: 'echo', name: 'Echo (Calm)', gender: 'neutral', style: 'calm', ageOptimized: ['5-7', '8-12'] },
      { id: 'fable', name: 'Fable (Story)', gender: 'neutral', style: 'story', ageOptimized: ['2-4', '5-7'] }
    ];

    const premiumVoices = [
      { id: 'nova', name: 'Nova (Energetic)', gender: 'female', style: 'energetic', ageOptimized: ['5-7', '8-12'] },
      { id: 'onyx', name: 'Onyx (Encouraging)', gender: 'male', style: 'encouraging', ageOptimized: ['8-12'] },
      { id: 'shimmer', name: 'Shimmer (Playful)', gender: 'female', style: 'playful', ageOptimized: ['2-4', '5-7'] }
    ];

    const globalCitizenVoices = [
      { id: 'atlas', name: 'Atlas (Adventure)', gender: 'male', style: 'adventure', ageOptimized: ['8-12'] },
      { id: 'luna', name: 'Luna (Gentle)', gender: 'female', style: 'gentle', ageOptimized: ['2-4'] },
      { id: 'sage', name: 'Sage (Wise)', gender: 'neutral', style: 'wise', ageOptimized: ['8-12'] },
      { id: 'spark', name: 'Spark (Creative)', gender: 'neutral', style: 'creative', ageOptimized: ['5-7', '8-12'] },
      { id: 'river', name: 'River (Soothing)', gender: 'neutral', style: 'soothing', ageOptimized: ['2-4', '5-7'] },
      { id: 'phoenix', name: 'Phoenix (Confident)', gender: 'female', style: 'confident', ageOptimized: ['8-12'] },
      { id: 'cedar', name: 'Cedar (Nature)', gender: 'male', style: 'nature', ageOptimized: ['5-7', '8-12'] },
      { id: 'melody', name: 'Melody (Musical)', gender: 'female', style: 'musical', ageOptimized: ['2-4', '5-7'] },
      { id: 'quest', name: 'Quest (Explorer)', gender: 'male', style: 'explorer', ageOptimized: ['8-12'] },
      { id: 'harmony', name: 'Harmony (Balanced)', gender: 'neutral', style: 'balanced', ageOptimized: ['5-7', '8-12'] }
    ];

    let availableVoices = [...baseVoices];
    
    if (tier === 'explorer' || tier === 'global_citizen') {
      availableVoices.push(...premiumVoices);
    }
    
    if (tier === 'global_citizen') {
      availableVoices.push(...globalCitizenVoices);
    }

    // Filter by age group if specified
    if (ageGroup) {
      availableVoices = availableVoices.filter(voice => 
        voice.ageOptimized.includes(ageGroup)
      );
    }

    return availableVoices;
  }

  private selectVoiceForChild(request: TTSRequest): string {
    // Smart voice selection based on age, personality, and style
    const { ageGroup, personality, gender, style } = request;
    
    // Default fallback
    let selectedVoice = request.voice || 'alloy';
    
    // Age-based voice selection
    if (ageGroup === '2-4') {
      if (personality === 'playful') selectedVoice = 'shimmer';
      else if (style === 'story') selectedVoice = 'fable';
      else selectedVoice = 'alloy';
    } else if (ageGroup === '5-7') {
      if (personality === 'energetic') selectedVoice = 'nova';
      else if (personality === 'playful') selectedVoice = 'shimmer';
      else if (style === 'story') selectedVoice = 'fable';
      else selectedVoice = 'alloy';
    } else if (ageGroup === '8-12') {
      if (personality === 'encouraging') selectedVoice = 'onyx';
      else if (personality === 'energetic') selectedVoice = 'nova';
      else if (personality === 'calm') selectedVoice = 'echo';
      else selectedVoice = 'alloy';
    }
    
    return selectedVoice;
  }
  
  private adjustSpeedForAge(baseSpeed: number, ageGroup?: string): number {
    // Adjust speech speed for better comprehension by age group
    if (!ageGroup) return baseSpeed;
    
    switch (ageGroup) {
      case '2-4':
        return Math.max(0.7, baseSpeed * 0.85); // Much slower for toddlers
      case '5-7':
        return Math.max(0.75, baseSpeed * 0.9); // Slower for young children
      case '8-12':
        return Math.max(0.8, baseSpeed * 0.95); // Slightly slower for tweens
      default:
        return baseSpeed;
    }
  }

  private processTextForChildPronunciation(text: string, ageGroup?: string): string {
    // Add pauses and slower pronunciation for foreign language words
    const foreignGreetings = [
      'Sawadee', 'Bonjour', 'Hola', 'Ni hao', 'Marhaba', 'Olá', 
      'Konnichiwa', 'Jambo', 'Guten Tag', 'Ciao', 'Namaste', 'Shalom'
    ];
    
    let processedText = text;
    
    // Add extra pauses and slower pronunciation cues for foreign words
    foreignGreetings.forEach(greeting => {
      const regex = new RegExp(`\\b${greeting}\\b`, 'gi');
      // Add SSML-like pauses and emphasis for foreign words
      processedText = processedText.replace(regex, (match) => {
        switch (ageGroup) {
          case '2-4':
            return `... ${match.toLowerCase()} ...`; // Clear pause and slower pronunciation for toddlers
          case '5-7':
            return `... ${match.toLowerCase()} ...`; // Clear pause and slower pronunciation 
          case '8-12':
            return `... ${match.toLowerCase()}`; // Just pause before
          default:
            return `... ${match.toLowerCase()}`;
        }
      });
    });
    
    return processedText;
  }
}

export const ttsProxy = new TTSProxy();
