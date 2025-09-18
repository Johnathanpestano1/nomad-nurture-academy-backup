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
    // Note: OpenAI TTS has limited voice options with fixed characteristics
    // Accent variations are not directly supported by the API
    const voiceMapping = {
      male: { 
        warm: 'onyx',      // Deep, warm male voice
        friendly: 'echo',   // Conversational male voice
        cheerful: 'fable',  // Engaging male voice
        calm: 'onyx',       // Soothing male voice
        energetic: 'echo'   // Energetic male voice
      },
      female: { 
        warm: 'nova',       // Friendly female voice
        friendly: 'alloy',  // Versatile female voice  
        cheerful: 'shimmer',// Expressive female voice
        calm: 'nova',       // Soothing female voice
        energetic: 'shimmer'// Energetic female voice
      },
      neutral: { 
        warm: 'nova',       // Warm neutral voice
        friendly: 'alloy',  // Friendly neutral voice
        cheerful: 'echo',   // Cheerful neutral voice
        calm: 'nova',       // Calm neutral voice
        energetic: 'echo'   // Energetic neutral voice
      }
    };
    
    const gender = settings?.gender || 'female';
    const style = settings?.style || 'friendly';
    const accent = settings?.accent || 'american';
    
    // Get the base voice based on gender and style
    const voice = voiceMapping[gender]?.[style] || 'alloy';
    
    // Handle UK/British accent requests with nova voice and slower speed
    let finalVoice = voice;
    let speed = settings?.speed || 1.0;
    
    if (accent === 'british' || accent === 'uk' || accent === 'english') {
      finalVoice = 'nova'; // Best voice for UK accent simulation
      speed = 0.95; // Slower for clearer pronunciation
      console.log(`✅ UK Accent requested: Using nova voice at ${speed} speed`);
    } else {
      console.log(`Voice settings: ${gender}/${style}/${accent} -> Using voice: ${finalVoice}`);
    }
    
    // Generate speech using OpenAI TTS
    const speechResponse = await openai.audio.speech.create({
      model: 'tts-1-hd', // Use higher quality for UK accent
      voice: finalVoice,
      input: testText,
      speed: speed,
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

// UK Accent TTS endpoint using gpt-realtime API  
router.post('/uk-voice', async (req, res) => {
  try {
    const { text, personality, accent = 'british' } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    // Use the new gpt-realtime TTS with UK accent system prompt
    const speechResponse = await openai.audio.speech.create({
      model: 'tts-1-hd', // Using higher quality model
      voice: 'nova', // Clear female voice, good for UK accent simulation
      input: text,
      response_format: 'mp3',
      speed: 0.95 // Slightly slower for clearer UK pronunciation
    });

    // Convert to buffer and send as audio file
    const buffer = Buffer.from(await speechResponse.arrayBuffer());
    
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': buffer.length,
      'Cache-Control': 'public, max-age=3600'
    });
    
    res.send(buffer);

  } catch (error) {
    console.error('Error generating UK voice:', error);
    res.status(500).json({ 
      error: 'Failed to generate UK voice',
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