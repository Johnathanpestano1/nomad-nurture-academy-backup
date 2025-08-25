
interface NLUResponse {
  intent: string;
  entities: Record<string, any>;
  confidence: number;
  responseText?: string;
}

export class NLUClient {
  private apiKey: string;
  private endpoint: string;

  constructor() {
    this.apiKey = process.env.SERVER_NLU_KEY || '';
    this.endpoint = process.env.NLU_ENDPOINT || '';
  }

  async processIntent(text: string, locale: string = 'en'): Promise<NLUResponse> {
    if (!this.apiKey || !this.endpoint) {
      return this.fallbackIntent(text);
    }

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          text,
          locale,
          sessionId: `session_${Date.now()}`
        })
      });

      if (!response.ok) {
        throw new Error(`NLU API error: ${response.status}`);
      }

      const data = await response.json();
      return this.formatResponse(data);
    } catch (error) {
      console.error('NLU processing failed:', error);
      return this.fallbackIntent(text);
    }
  }

  private formatResponse(data: any): NLUResponse {
    return {
      intent: data.intent || 'unknown',
      entities: data.entities || {},
      confidence: data.confidence || 0,
      responseText: data.responseText
    };
  }

  private fallbackIntent(text: string): NLUResponse {
    const lowerText = text.toLowerCase();
    
    // Simple keyword matching as fallback
    if (lowerText.includes('math') || lowerText.includes('number') || lowerText.includes('count')) {
      return {
        intent: 'show_math_activities',
        entities: { subject: 'math' },
        confidence: 0.7,
        responseText: 'Let me show you some fun math activities!'
      };
    }
    
    if (lowerText.includes('story') || lowerText.includes('read') || lowerText.includes('book')) {
      return {
        intent: 'show_reading_activities',
        entities: { subject: 'reading' },
        confidence: 0.7,
        responseText: 'Here are some great reading activities for you!'
      };
    }
    
    if (lowerText.includes('art') || lowerText.includes('draw') || lowerText.includes('paint')) {
      return {
        intent: 'show_creative_activities',
        entities: { subject: 'art' },
        confidence: 0.7,
        responseText: 'Let\'s explore some creative activities!'
      };
    }

    return {
      intent: 'tutoring_query',
      entities: { query: text },
      confidence: 0.3,
      responseText: 'That\'s a great question! Let me think about that...'
    };
  }

  async generateTutoringResponse(query: string, context?: any): Promise<string> {
    // In a real implementation, this would use an LLM API
    // For now, return a helpful fallback response
    
    const responses = [
      `That's a wonderful question about "${query}". Let's explore this together!`,
      `I love your curiosity about "${query}". Here's what I think...`,
      `Great question! "${query}" is something we can learn about through activities.`,
      `Let me help you understand "${query}" better. Would you like to try an activity?`
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
  }
}

export const nluClient = new NLUClient();
