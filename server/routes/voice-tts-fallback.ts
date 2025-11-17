import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

router.post("/", async (req, res) => {
  console.log("[TTS] Request received");

  try {
    const { text, voice = "alloy" } = req.body;

    if (!text) {
      console.error("[TTS] No text provided");
      return res.status(400).json({ error: "Text required" });
    }

    console.log("[TTS] Text length:", text.length);
    console.log("[TTS] Voice:", voice);

    if (!process.env.OPENAI_API_KEY) {
      console.error("[TTS] API key not set!");
      return res.status(500).json({ error: "API key not configured" });
    }

    console.log("[TTS] Calling OpenAI TTS API...");
    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: voice,
      input: text,
    });

    console.log("[TTS] API call successful");
    const buffer = Buffer.from(await mp3.arrayBuffer());
    console.log("[TTS] Buffer size:", buffer.length);

    res.set({ "Content-Type": "audio/mpeg" });
    res.send(buffer);
    console.log("[TTS] Audio sent");
  } catch (error: any) {
    console.error("[TTS] Error:", error.message);
    res.status(500).json({ error: "TTS failed", details: error.message });
  }
});

export { router as voiceTTSRoutes };
