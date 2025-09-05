
import { Router } from 'express';
import multer from 'multer';
import { sttProxy } from '../modules/voice/sttProxy';
import { ttsProxy } from '../modules/voice/ttsProxy';

const router = Router();
const upload = multer({ 
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  storage: multer.memoryStorage() 
});

// Speech-to-Text endpoint with child optimization
router.post('/stt', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    const { language, ageGroup, expectedWords, context, country } = req.body;
    
    const options = {
      language: language || 'en-US',
      ageGroup,
      expectedWords: expectedWords ? JSON.parse(expectedWords) : undefined,
      context,
      country
    };
    
    const result = await sttProxy.processAudio(req.file.buffer, options);
    
    res.json({
      transcript: result.transcript,
      confidence: result.confidence,
      language: result.language
    });
  } catch (error) {
    console.error('STT error:', error);
    res.status(500).json({ error: 'Speech recognition failed' });
  }
});

// Text-to-Speech endpoint with child optimization
router.post('/tts', async (req, res) => {
  try {
    const { text, language, voice, rate, pitch, ageGroup, personality, gender, style } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const audioBuffer = await ttsProxy.synthesizeSpeech({
      text,
      language: language || 'en-US',
      voice,
      rate,
      pitch,
      ageGroup,
      personality,
      gender,
      style
    });

    // If audioBuffer is null, signal browser fallback
    if (audioBuffer === null) {
      return res.status(206).json({ 
        fallback: 'browser',
        message: 'Using browser speech synthesis',
        text: text,
        voice: voice || 'default',
        rate: rate || 1.0,
        ageGroup
      });
    }

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length.toString(),
      'Cache-Control': 'public, max-age=3600' // Cache for 1 hour
    });

    res.send(audioBuffer);
  } catch (error) {
    console.error('TTS error:', error);
    // Return browser fallback instead of hard error
    return res.status(206).json({ 
      fallback: 'browser',
      message: 'OpenAI TTS unavailable, using browser speech',
      text: req.body.text || 'Speech synthesis unavailable',
      voice: req.body.voice || 'default',
      rate: req.body.rate || 1.0,
      ageGroup: req.body.ageGroup
    });
  }
});

// Get available voices with tier-based filtering
router.get('/voices', async (req, res) => {
  try {
    const ageGroup = req.query.ageGroup as string;
    const tier = req.query.tier as 'free' | 'explorer' | 'global_citizen' || 'free';
    const voices = await ttsProxy.getAvailableVoices(ageGroup, tier);
    res.json({ voices });
  } catch (error) {
    console.error('Voices error:', error);
    res.status(500).json({ error: 'Failed to get voices' });
  }
});

// Voice analytics endpoint (Premium feature)
router.post('/analytics', async (req, res) => {
  try {
    const { type, data, timestamp, tier } = req.body;
    
    // Only track analytics for premium tiers
    if (tier === 'free') {
      return res.status(403).json({ error: 'Analytics only available for premium tiers' });
    }
    
    // In a real implementation, this would save to database
    // For now, we'll just log and return success
    console.log('Voice Analytics:', {
      type,
      data,
      timestamp,
      tier
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to log analytics' });
  }
});

// Voice conversation insights (Global Citizen feature)
router.get('/insights/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    const { tier } = req.query;
    
    if (tier !== 'global_citizen') {
      return res.status(403).json({ error: 'Voice insights only available for Global Citizen tier' });
    }
    
    // Generate mock insights - in real implementation, query from analytics database
    const insights = {
      totalInteractions: 156,
      averageSessionLength: 8.5, // minutes
      favoriteVoices: ['Nova (Energetic)', 'Shimmer (Playful)', 'Echo (Calm)'],
      topicsDiscussed: ['Math', 'Science', 'Stories', 'Geography'],
      progressMetrics: {
        speechClarity: 92,
        vocabularyGrowth: 15, // new words per week
        conversationLength: 23 // average words per interaction
      },
      recommendations: [
        'Encourage longer conversations to build confidence',
        'Introduce new vocabulary in science topics',
        'Practice with different voice personalities'
      ]
    };
    
    res.json(insights);
  } catch (error) {
    console.error('Insights error:', error);
    res.status(500).json({ error: 'Failed to get insights' });
  }
});

// Voice interaction history (Explorer+ feature)
router.get('/history/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    const { tier, limit = 50 } = req.query;
    
    if (tier === 'free') {
      return res.status(403).json({ error: 'Voice history only available for premium tiers' });
    }
    
    // Generate mock history - in real implementation, query from database
    const history = Array.from({ length: parseInt(limit as string) }, (_, i) => ({
      id: `interaction-${i + 1}`,
      timestamp: new Date(Date.now() - i * 3600000).toISOString(),
      type: Math.random() > 0.5 ? 'stt' : 'tts',
      content: Math.random() > 0.5 ? 'What is the capital of France?' : 'The capital of France is Paris!',
      voice: ['alloy', 'nova', 'shimmer'][Math.floor(Math.random() * 3)],
      duration: Math.floor(Math.random() * 30) + 5, // 5-35 seconds
      subject: ['Math', 'Science', 'Geography', 'Reading'][Math.floor(Math.random() * 4)]
    }));
    
    res.json({ history });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Failed to get history' });
  }
});

export { router as voiceRoutes };
