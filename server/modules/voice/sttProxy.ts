
import { createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

interface STTResult {
  transcript: string;
  confidence: number;
  language: string;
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

  async processAudio(audioBuffer: Buffer, language: string = 'en-US', ageGroup?: string): Promise<STTResult> {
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
      
      // Add child-friendly prompt to improve accuracy for young voices
      const prompt = this.generateChildFriendlyPrompt(ageGroup);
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

  private generateChildFriendlyPrompt(ageGroup?: string): string | null {
    if (!ageGroup) return null;
    
    // Age-specific prompts to improve transcription accuracy
    const prompts: Record<string, string> = {
      '2-4': 'This is a young child speaking. They might say simple words, colors, animals, family words like mama, papa, toys, games, snacks, or basic emotions like happy, sad.',
      '5-7': 'This is a school-age child speaking. They might discuss learning topics like math, reading, science, friends at school, favorite activities, homework, or adventures.',
      '8-12': 'This is a tween speaking. They might discuss complex topics like projects, research, opinions, hobbies, technology, world events, or academic subjects.'
    };
    
    return prompts[ageGroup] || null;
  }
}

export const sttProxy = new STTProxy();
