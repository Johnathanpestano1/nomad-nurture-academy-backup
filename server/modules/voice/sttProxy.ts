
import { createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

interface STTResult {
  transcript: string;
  confidence: number;
  language: string;
}

interface STTOptions {
  language?: string;
  ageGroup?: string;
  expectedWords?: string[];
  context?: string;
  country?: string;
}

export class STTProxy {
  private apiKey: string;
  private endpoint: string;
  private tempDir: string;

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY || '';
    this.endpoint = 'https://api.openai.com/v1/audio/transcriptions';
    this.tempDir = path.join(process.cwd(), 'temp');
  }

  async processAudio(audioBuffer: Buffer, options: STTOptions = {}): Promise<STTResult> {
    const { language = 'en-US', ageGroup, expectedWords, context, country } = options;
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      // Create form data for OpenAI Whisper API
      const formData = new FormData();
      
      // Convert buffer to blob for multipart upload
      const audioBlob = new Blob([audioBuffer], { type: 'audio/wav' });
      formData.append('file', audioBlob, 'audio.wav');
      formData.append('model', 'whisper-1');
      
      // Convert language code to Whisper format
      const whisperLanguage = this.convertLanguageToWhisperFormat(language);
      if (whisperLanguage) {
        formData.append('language', whisperLanguage);
      }
      
      // Add enhanced prompt with language context and expected words
      const prompt = this.generateEnhancedPrompt(ageGroup, expectedWords, context, country);
      if (prompt) {
        formData.append('prompt', prompt);
      }

      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`OpenAI Whisper API error: ${response.status} - ${errorData}`);
      }

      const result = await response.json();

      return {
        transcript: result.text || '',
        confidence: 0.95, // Whisper doesn't provide confidence, use high default
        language: language
      };
    } catch (error) {
      console.error('STT processing failed:', error);
      throw error;
    }
  }

  private async ensureTempDir(): Promise<void> {
    const fs = await import('fs');
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  private async writeAudioFile(filePath: string, buffer: Buffer): Promise<void> {
    const fs = await import('fs');
    return new Promise((resolve, reject) => {
      fs.writeFile(filePath, buffer, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  private async cleanupTempFile(filePath: string): Promise<void> {
    try {
      const fs = await import('fs');
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.warn('Failed to cleanup temp file:', error);
    }
  }

  private convertLanguageToWhisperFormat(language: string): string | null {
    // Convert language codes to Whisper-supported formats
    const languageMap: Record<string, string> = {
      'en-US': 'en',
      'en-UK': 'en',
      'en-GB': 'en',
      'es-ES': 'es',
      'es-MX': 'es',
      'fr-FR': 'fr',
      'th-TH': 'th',
      'zh-CN': 'zh',
      'ja-JP': 'ja',
      'ko-KR': 'ko',
      'de-DE': 'de',
      'it-IT': 'it',
      'pt-BR': 'pt',
      'ru-RU': 'ru',
      'ar-SA': 'ar'
    };
    
    return languageMap[language] || language.split('-')[0];
  }

  private generateEnhancedPrompt(ageGroup?: string, expectedWords?: string[], context?: string, country?: string): string | null {
    let prompt = '';
    
    // Add age-specific context
    if (ageGroup) {
      const agePrompts: Record<string, string> = {
        '2-4': 'This is a young child speaking.',
        '5-7': 'This is a school-age child speaking.',
        '8-12': 'This is a tween speaking.'
      };
      prompt += agePrompts[ageGroup] || '';
    }
    
    // Add language/country-specific context for better foreign word recognition
    if (country && expectedWords && expectedWords.length > 0) {
      const countryContexts: Record<string, string> = {
        'Thailand': 'The speaker is learning Thai greetings. Listen for Thai words like "Sawadee" (hello).',
        'France': 'The speaker is learning French greetings. Listen for French words like "Bonjour" (hello).',
        'Mexico': 'The speaker is learning Spanish greetings. Listen for Spanish words like "Hola" (hello).',
        'China': 'The speaker is learning Chinese greetings. Listen for Chinese words like "Ni hao" (hello).',
        'Egypt': 'The speaker is learning Arabic greetings. Listen for Arabic words like "Marhaba" (hello).',
        'Brazil': 'The speaker is learning Portuguese greetings. Listen for Portuguese words like "Olá" (hello).',
        'Japan': 'The speaker is learning Japanese greetings. Listen for Japanese words like "Konnichiwa" (hello).',
        'Kenya': 'The speaker is learning Swahili greetings. Listen for Swahili words like "Jambo" (hello).',
        'Germany': 'The speaker is learning German greetings. Listen for German words like "Guten Tag" (hello).',
        'Italy': 'The speaker is learning Italian greetings. Listen for Italian words like "Ciao" (hello).'
      };
      
      const countryContext = countryContexts[country];
      if (countryContext) {
        prompt += ' ' + countryContext;
      }
      
      prompt += ` Expected words: ${expectedWords.join(', ')}.`;
    }
    
    // Add custom context if provided
    if (context) {
      prompt += ' ' + context;
    }
    
    return prompt.trim() || null;
  }
}

export const sttProxy = new STTProxy();
