
import { Intent, IntentResult } from '../../shared/types';
import { INTENTS } from '../../shared/constants';

export class IntentRouter {
  private nluUrl: string;

  constructor() {
    this.nluUrl = import.meta.env.VITE_NLU_URL || '';
  }

  async routeIntent(transcript: string, locale: string = 'en'): Promise<IntentResult> {
    // Try local parsing first for simple navigation intents
    const localResult = this.parseLocalIntent(transcript, locale);
    if (localResult) {
      return localResult;
    }

    // Fall back to cloud NLU for complex tutoring queries
    if (this.nluUrl) {
      return await this.parseCloudIntent(transcript, locale);
    }

    // Default fallback
    return {
      action: 'unknown',
      params: {},
      responseText: "I didn't understand that. Can you try again?"
    };
  }

  private parseLocalIntent(transcript: string, locale: string): IntentResult | null {
    const lowerTranscript = transcript.toLowerCase();

    // Navigation intents
    if (lowerTranscript.includes('home') || lowerTranscript.includes('dashboard')) {
      return {
        action: INTENTS.NAVIGATE,
        params: { route: '/dashboard' },
        responseText: 'Going to your dashboard'
      };
    }

    if (lowerTranscript.includes('activities') || lowerTranscript.includes('learn')) {
      return {
        action: INTENTS.NAVIGATE,
        params: { route: '/activities' },
        responseText: 'Let\'s explore some activities!'
      };
    }

    if (lowerTranscript.includes('math')) {
      return {
        action: INTENTS.NAVIGATE,
        params: { route: '/activities', filter: 'math' },
        responseText: 'Showing math activities'
      };
    }

    if (lowerTranscript.includes('pause') || lowerTranscript.includes('stop')) {
      return {
        action: INTENTS.PAUSE,
        params: {},
        responseText: 'Paused'
      };
    }

    // Language switching
    if (lowerTranscript.includes('spanish') || lowerTranscript.includes('español')) {
      return {
        action: INTENTS.CHANGE_LANG,
        params: { language: 'es' },
        responseText: 'Switching to Spanish'
      };
    }

    if (lowerTranscript.includes('english')) {
      return {
        action: INTENTS.CHANGE_LANG,
        params: { language: 'en' },
        responseText: 'Switching to English'
      };
    }

    return null;
  }

  private async parseCloudIntent(transcript: string, locale: string): Promise<IntentResult> {
    try {
      const response = await fetch('/api/nlu/intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: transcript,
          locale
        })
      });

      if (!response.ok) {
        throw new Error('NLU request failed');
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Cloud NLU failed:', error);
      return {
        action: INTENTS.TUTORING_QUERY,
        params: { query: transcript },
        responseText: 'Let me think about that...',
        requireTTS: true
      };
    }
  }
}
