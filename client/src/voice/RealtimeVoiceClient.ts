/**
 * OpenAI Realtime API Voice Client
 *
 * Provides WebSocket-based real-time voice streaming with OpenAI's Realtime API.
 * Replaces legacy TTS API with natural, streaming voice interactions.
 *
 * Key Features:
 * - Real-time audio streaming via WebSocket
 * - Voice activity detection
 * - Child-optimized voice selection (ages 2-12)
 * - Session management and reconnection
 */

export interface RealtimeVoiceOptions {
  apiKey?: string; // Optional - not used when connecting through proxy
  model?: string;
  voice?: "alloy" | "echo" | "shimmer" | "nova" | "fable" | "onyx";
  ageGroup?: "2-4" | "5-7" | "8-12" | "adult";
  personality?: "friendly" | "encouraging" | "playful" | "calm" | "energetic";
  language?: string;
}

export interface VoiceActivityEvent {
  type: "start" | "end";
  timestamp: number;
}

export interface AudioChunk {
  data: ArrayBuffer;
  timestamp: number;
}

export class RealtimeVoiceClient {
  private ws: WebSocket | null = null;
  private apiKey: string;
  private model: string;
  private voice: string;
  private language: string;
  private ageGroup?: string;
  private personality?: string;
  private sessionId: string | null = null;
  private eventHandlers: Map<string, Function[]> = new Map();
  private audioContext: AudioContext | null = null;
  private audioQueue: AudioBuffer[] = [];
  private isPlaying = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;

  constructor(options: RealtimeVoiceOptions) {
    this.apiKey = ""; // Not used - backend proxy handles authentication
    this.model = options.model || "gpt-4o-realtime-preview";
    this.voice = this.selectVoiceForChild(options);
    this.language = options.language || "en-US";
    this.ageGroup = options.ageGroup;
    this.personality = options.personality;
  }

  /**
   * Select optimal voice based on child's age and personality preferences
   */
  private selectVoiceForChild(options: RealtimeVoiceOptions): string {
    const { ageGroup, personality, voice } = options;

    // If voice explicitly provided, use it
    if (voice) return voice;

    // Age-based voice selection optimized for children
    if (ageGroup === "2-4") {
      // Youngest children: warm, gentle voices
      return personality === "playful" || personality === "energetic"
        ? "shimmer"
        : "nova";
    } else if (ageGroup === "5-7") {
      // Elementary: friendly, encouraging voices
      return personality === "calm"
        ? "echo"
        : personality === "playful"
          ? "shimmer"
          : "alloy";
    } else if (ageGroup === "8-12") {
      // Older children: more mature, clear voices
      return personality === "energetic"
        ? "nova"
        : personality === "calm"
          ? "echo"
          : "fable";
    }

    // Default fallback
    return "alloy";
  }

  /**
   * Connect to OpenAI Realtime API via secure backend proxy
   */
  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Connect to our secure backend proxy instead of directly to OpenAI
        // The proxy handles authentication and API key management
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const host = window.location.host;

        // Build URL with all parameters including age/personality for proper voice personalization
        const params = new URLSearchParams({
          model: this.model,
          voice: this.voice,
        });

        if (this.ageGroup) params.append("ageGroup", this.ageGroup);
        if (this.personality) params.append("personality", this.personality);

        const wsUrl = `${protocol}//${host}/api/voice/realtime?${params.toString()}`;

        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          console.log("[RealtimeVoiceClient] WebSocket opened");
          this.reconnectAttempts = 0;
          this.emit("connected");

          // WebSocket is guaranteed to be OPEN in onopen handler
          // Send session configuration immediately
          // this.sendSessionUpdate();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onerror = (error) => {
          console.error("WebSocket error:", error);
          this.emit("error", error);
          reject(error);
        };

        this.ws.onclose = () => {
          this.emit("disconnected");
          this.handleDisconnect();
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Configure session with voice and language settings
   */
  private sendSessionUpdate(): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn("Cannot send session update: WebSocket not in OPEN state");
      return;
    }

    const config = {
      type: "session.update",
      session: {
        modalities: ["text", "audio"],
        instructions: this.getInstructionsForAge(),
        voice: this.voice,
        input_audio_format: "pcm16",
        output_audio_format: "pcm16",
        input_audio_transcription: {
          model: "whisper-1",
        },
        turn_detection: {
          type: "server_vad",
          threshold: 0.5,
          prefix_padding_ms: 300,
          silence_duration_ms: 500,
        },
      },
    };

    this.ws.send(JSON.stringify(config));
  }

  /**
   * Get age-appropriate instructions for the AI
   */
  private getInstructionsForAge(): string {
    // Instructions will be passed through conversation context
    return "You are a friendly AI tutor helping children learn. Speak clearly and at an age-appropriate level.";
  }

  /**
   * Handle incoming WebSocket messages
   * Handles both JSON control messages (text) and binary audio frames
   */
  private handleMessage(data: string | Blob | ArrayBuffer): void {
    // Handle binary audio frames
    if (data instanceof Blob || data instanceof ArrayBuffer) {
      // Binary audio frames are not used in the current implementation
      // Audio comes as base64 in JSON response.audio.delta messages
      console.debug("[Realtime] Received binary frame (not used)");
      return;
    }

    // Handle JSON control messages
    try {
      const message = JSON.parse(data as string);

      switch (message.type) {
        case "session.created":
          this.sessionId = message.session.id;
          this.emit("session_created", message.session);
          // Now that session is created, send configuration
          this.sendSessionUpdate();
          break;

        case "session.updated":
          this.emit("session_updated", message.session);
          break;

        case "input_audio_buffer.speech_started":
          this.emit("speech_started", message);
          break;

        case "input_audio_buffer.speech_stopped":
          this.emit("speech_stopped", message);
          break;

        case "conversation.item.created":
          this.emit("item_created", message.item);
          break;

        case "response.audio.delta":
          this.handleAudioDelta(message.audio);
          break;

        case "response.audio.done":
          this.emit("audio_done");
          break;

        case "response.text.delta":
          this.emit("text_delta", message.text);
          break;

        case "response.text.done":
          this.emit("text_done", message.text);
          break;

        case "response.done":
          this.emit("response_done", message.response);
          break;

        case "error":
          console.error("Realtime API error:", message.error);
          this.emit("error", message.error);
          break;

        default:
          // Handle other message types as needed
          break;
      }
    } catch (error) {
      console.error("Failed to parse message:", error);
    }
  }

  /**
   * Handle incoming audio delta and queue for playback
   */
  private async handleAudioDelta(delta: string): Promise<void> {
    try {
      // Decode base64 audio data
      const audioData = atob(delta);
      const audioArray = new Uint8Array(audioData.length);
      for (let i = 0; i < audioData.length; i++) {
        audioArray[i] = audioData.charCodeAt(i);
      }

      // Convert PCM16 to AudioBuffer
      if (!this.audioContext) {
        this.audioContext = new AudioContext();
      }

      const audioBuffer = await this.pcm16ToAudioBuffer(audioArray.buffer);
      this.audioQueue.push(audioBuffer);
      this.emit("audio_chunk", { buffer: audioBuffer });

      // Start playback if not already playing
      if (!this.isPlaying) {
        this.playAudioQueue();
      }
    } catch (error) {
      console.error("Failed to process audio delta:", error);
    }
  }

  /**
   * Convert PCM16 audio data to Web Audio API AudioBuffer
   */
  private async pcm16ToAudioBuffer(pcmData: ArrayBuffer): Promise<AudioBuffer> {
    const pcm16 = new Int16Array(pcmData);
    const float32 = new Float32Array(pcm16.length);

    // Convert PCM16 to Float32 (-1.0 to 1.0)
    for (let i = 0; i < pcm16.length; i++) {
      float32[i] = pcm16[i] / 32768.0;
    }

    // Create AudioBuffer (24kHz mono for Realtime API)
    const audioBuffer = this.audioContext!.createBuffer(
      1,
      float32.length,
      24000,
    );
    audioBuffer.getChannelData(0).set(float32);

    return audioBuffer;
  }

  /**
   * Play queued audio buffers sequentially
   */
  private async playAudioQueue(): Promise<void> {
    if (this.audioQueue.length === 0 || !this.audioContext) {
      this.isPlaying = false;
      return;
    }

    this.isPlaying = true;
    this.emit("playback_started");

    const buffer = this.audioQueue.shift()!;
    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(this.audioContext.destination);

    source.onended = () => {
      if (this.audioQueue.length > 0) {
        this.playAudioQueue();
      } else {
        this.isPlaying = false;
        this.emit("playback_ended");
      }
    };

    source.start();
  }

  /**
   * Send audio input to the API
   */
  sendAudio(audioData: ArrayBuffer): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn("WebSocket not connected");
      return;
    }

    // Convert audio to base64 PCM16
    const base64Audio = this.arrayBufferToBase64(audioData);

    this.ws.send(
      JSON.stringify({
        type: "input_audio_buffer.append",
        audio: base64Audio,
      }),
    );
  }

  /**
   * Commit audio buffer and trigger response
   */
  commitAudio(): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    this.ws.send(
      JSON.stringify({
        type: "input_audio_buffer.commit",
      }),
    );

    this.ws.send(
      JSON.stringify({
        type: "response.create",
        response: {
          modalities: ["text", "audio"],
          voice: this.voice,
        },
      }),
    );
  }

  /**
   * Send text input for voice response
   */
  sendText(text: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn(
        "[RealtimeVoiceClient] WebSocket not connected, readyState:",
        this.ws?.readyState,
      );
      return;
    }

    console.log(
      "[RealtimeVoiceClient] Sending text to OpenAI:",
      text.substring(0, 50) + "...",
    );

    this.ws.send(
      JSON.stringify({
        type: "conversation.item.create",
        item: {
          type: "message",
          role: "user",
          content: [
            {
              type: "input_text",
              text,
            },
          ],
        },
      }),
    );

    this.ws.send(
      JSON.stringify({
        type: "response.create",
        response: {
          modalities: ["text", "audio"],
          voice: this.voice,
        },
      }),
    );

    console.log("[RealtimeVoiceClient] Text and response.create sent");
  }

  /**
   * Cancel current response
   */
  cancelResponse(): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    this.ws.send(
      JSON.stringify({
        type: "response.cancel",
      }),
    );

    // Clear audio queue
    this.audioQueue = [];
    this.isPlaying = false;
  }

  /**
   * Handle disconnection and attempt reconnection
   */
  private async handleDisconnect(): Promise<void> {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000);

      console.log(
        `Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`,
      );

      setTimeout(() => {
        this.connect().catch((error) => {
          console.error("Reconnection failed:", error);
        });
      }, delay);
    } else {
      this.emit("connection_failed", "Max reconnection attempts reached");
    }
  }

  /**
   * Disconnect from the API
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    this.audioQueue = [];
    this.isPlaying = false;
    this.sessionId = null;
  }

  /**
   * Event handling
   */
  on(event: string, handler: Function): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
  }

  off(event: string, handler: Function): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  private emit(event: string, data?: any): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach((handler) => handler(data));
    }
  }

  /**
   * Utility: Convert ArrayBuffer to base64
   */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  /**
   * Get current session ID
   */
  getSessionId(): string | null {
    return this.sessionId;
  }
}
