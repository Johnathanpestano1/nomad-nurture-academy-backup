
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
    this.apiKey = process.env.SPEECH_API_KEY || '';
    this.endpoint = process.env.SPEECH_STT_ENDPOINT || '';
    this.tempDir = path.join(process.cwd(), 'temp');
  }

  async processAudio(audioBuffer: Buffer, language: string = 'en-US'): Promise<STTResult> {
    if (!this.apiKey || !this.endpoint) {
      throw new Error('Speech API not configured');
    }

    try {
      // Save audio to temp file
      const tempFilename = `${uuidv4()}.wav`;
      const tempPath = path.join(this.tempDir, tempFilename);
      
      await this.ensureTempDir();
      await this.writeAudioFile(tempPath, audioBuffer);

      // Send to speech API
      const formData = new FormData();
      formData.append('audio', new Blob([audioBuffer], { type: 'audio/wav' }));
      formData.append('language', language);
      formData.append('format', 'wav');

      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`STT API error: ${response.status}`);
      }

      const result = await response.json();
      
      // Cleanup temp file
      await this.cleanupTempFile(tempPath);

      return {
        transcript: result.transcript || '',
        confidence: result.confidence || 0,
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
}

export const sttProxy = new STTProxy();
