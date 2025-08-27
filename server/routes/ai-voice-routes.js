import express from 'express';
import OpenAI from 'openai';
const router = express.Router();

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// OpenAI voice options mapping for different personalities
const personalityVoiceMapping = {
  friendly_tutor: 'nova',      // Warm, friendly female voice
  wise_mentor: 'onyx',         // Deep, thoughtful male voice  
  playful_companion: 'alloy',  // Energetic, versatile voice
  curious_explorer: 'echo',    // Curious, engaging voice
  creative_artist: 'shimmer',  // Creative, expressive voice
  science_detective: 'fable',  // Clear, analytical voice
  cultural_ambassador: 'nova', // Welcoming, multicultural voice
  nature_guide: 'onyx',        // Calm, nature-loving voice
  default: 'alloy'             // Default voice for standard AI
};

// Voice demo endpoint
router.post('/voice-demo', async (req, res) => {
  try {
    const { text, personality } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    // Select appropriate voice based on personality
    const voice = personalityVoiceMapping[personality] || personalityVoiceMapping.default;
    
    // Generate speech using OpenAI TTS
    const speechResponse = await openai.audio.speech.create({
      model: 'tts-1', // Use tts-1 for faster generation, tts-1-hd for higher quality
      voice: voice,
      input: text,
      response_format: 'mp3'
    });

    // Convert to buffer and send as audio file
    const buffer = Buffer.from(await speechResponse.arrayBuffer());
    
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': buffer.length,
      'Cache-Control': 'public, max-age=3600' // Cache for 1 hour
    });
    
    res.send(buffer);

  } catch (error) {
    console.error('Error generating voice demo:', error);
    res.status(500).json({ 
      error: 'Failed to generate voice demo',
      details: error.message 
    });
  }
});

export default router;