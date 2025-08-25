
interface TTSRequest {
  text: string;
  language: string;
  voice?: string;
  rate?: number;
  pitch?: number;
}

export class TTSProxy {
  private apiKey: string;
  private endpoint: string;

  constructor() {
    this.apiKey = process.env.SPEECH_API_KEY || '';
    this.endpoint = process.env.SPEECH_TTS_ENDPOINT || '';
  }

  async synthesizeSpeech(request: TTSRequest): Promise<Buffer> {
    if (!this.apiKey || !this.endpoint) {
      throw new Error('TTS API not configured');
    }

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          text: request.text,
          language: request.language,
          voice: request.voice || 'default',
          rate: request.rate || 1.0,
          pitch: request.pitch || 1.0,
          format: 'mp3'
        })
      });

      if (!response.ok) {
        throw new Error(`TTS API error: ${response.status}`);
      }

      const audioBuffer = await response.arrayBuffer();
      return Buffer.from(audioBuffer);
    } catch (error) {
      console.error('TTS synthesis failed:', error);
      throw error;
    }
  }

  async getAvailableVoices(language?: string): Promise<any[]> {
    if (!this.apiKey || !this.endpoint) {
      return [];
    }

    try {
      const url = new URL(`${this.endpoint}/voices`);
      if (language) {
        url.searchParams.append('language', language);
      }

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        }
      });

      if (!response.ok) {
        throw new Error(`Voices API error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to get voices:', error);
      return [];
    }
  }
}

export const ttsProxy = new TTSProxy();
