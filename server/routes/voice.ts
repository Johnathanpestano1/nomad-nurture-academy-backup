
import { Router } from 'express';
import multer from 'multer';
import { sttProxy } from '../modules/voice/sttProxy';
import { ttsProxy } from '../modules/voice/ttsProxy';

const router = Router();
const upload = multer({ 
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  storage: multer.memoryStorage() 
});

// Speech-to-Text endpoint
router.post('/stt', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    const language = req.body.language || 'en-US';
    const result = await sttProxy.processAudio(req.file.buffer, language);
    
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

// Text-to-Speech endpoint
router.post('/tts', async (req, res) => {
  try {
    const { text, language, voice, rate, pitch } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const audioBuffer = await ttsProxy.synthesizeSpeech({
      text,
      language: language || 'en-US',
      voice,
      rate,
      pitch
    });

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length.toString(),
      'Cache-Control': 'public, max-age=3600' // Cache for 1 hour
    });

    res.send(audioBuffer);
  } catch (error) {
    console.error('TTS error:', error);
    res.status(500).json({ error: 'Speech synthesis failed' });
  }
});

// Get available voices
router.get('/voices', async (req, res) => {
  try {
    const language = req.query.language as string;
    const voices = await ttsProxy.getAvailableVoices(language);
    res.json({ voices });
  } catch (error) {
    console.error('Voices error:', error);
    res.status(500).json({ error: 'Failed to get voices' });
  }
});

export { router as voiceRoutes };
