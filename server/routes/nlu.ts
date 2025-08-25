
import { Router } from 'express';
import { nluClient } from '../modules/voice/nluClient';

const router = Router();

// Process natural language intent
router.post('/intent', async (req, res) => {
  try {
    const { text, locale } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const result = await nluClient.processIntent(text, locale || 'en');
    
    // Convert to IntentResult format
    const intentResult = {
      action: result.intent,
      params: result.entities,
      responseText: result.responseText,
      requireTTS: !!result.responseText
    };

    res.json(intentResult);
  } catch (error) {
    console.error('NLU error:', error);
    res.status(500).json({ error: 'Intent processing failed' });
  }
});

// Generate tutoring response
router.post('/tutoring', async (req, res) => {
  try {
    const { query, context } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const response = await nluClient.generateTutoringResponse(query, context);
    
    res.json({
      action: 'tutoring_response',
      params: { query },
      responseText: response,
      requireTTS: true
    });
  } catch (error) {
    console.error('Tutoring error:', error);
    res.status(500).json({ error: 'Tutoring response failed' });
  }
});

export { router as nluRoutes };
