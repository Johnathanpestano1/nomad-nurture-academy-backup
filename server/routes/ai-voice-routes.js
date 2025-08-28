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

// Test voice settings endpoint for AI preferences
router.post('/test-voice', async (req, res) => {
  try {
    const { settings, text } = req.body;
    
    // Default test text if none provided
    const testText = text || "Hello! I'm excited to learn with you today. Let's have fun exploring new things together!";
    
    // Map voice settings to OpenAI voice
    const voiceMapping = {
      male: { warm: 'onyx', friendly: 'echo', cheerful: 'fable' },
      female: { warm: 'nova', friendly: 'alloy', cheerful: 'shimmer' },
      neutral: { warm: 'nova', friendly: 'alloy', cheerful: 'echo' }
    };
    
    const gender = settings?.gender || 'female';
    const style = settings?.style || 'friendly';
    const voice = voiceMapping[gender]?.[style] || 'alloy';
    
    // Generate speech using OpenAI TTS
    const speechResponse = await openai.audio.speech.create({
      model: 'tts-1',
      voice: voice,
      input: testText,
      speed: settings?.speed || 1.0,
      response_format: 'mp3'
    });

    // Convert to buffer and send as audio file
    const buffer = Buffer.from(await speechResponse.arrayBuffer());
    
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': buffer.length
    });
    
    res.send(buffer);

  } catch (error) {
    console.error('Error generating test voice:', error);
    // Return a success response for demo mode if OpenAI key is not set
    if (!process.env.OPENAI_API_KEY) {
      console.log('Demo mode: No OpenAI API key, returning mock success');
      return res.status(200).json({ 
        success: true,
        message: 'Demo mode: Voice test would play here with API key' 
      });
    }
    res.status(500).json({ 
      error: 'Failed to generate test voice',
      details: error.message 
    });
  }
});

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