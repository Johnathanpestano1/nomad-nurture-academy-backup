api.openai.com;
new WebSocket(); /**
 * OpenAI Realtime API WebSocket Proxy
 *
 * Provides a secure backend proxy for OpenAI Realtime API connections.
 * This prevents exposing the API key to the frontend and handles authentication properly.
 *
 * Reference: blueprint:javascript_openai
 */

import { Router } from "express";
import { WebSocket, WebSocketServer } from "ws";
import { nanoid } from "nanoid";
import session from "express-session";
import { getSession } from "../replitAuth";

const router = Router();

// Store active Realtime API connections
const activeConnections = new Map<
  string,
  {
    clientWs: WebSocket;
    openaiWs: WebSocket;
    sessionId: string;
  }
>();

/**
 * WebSocket upgrade handler for Realtime API proxy
 *
 * IMPORTANT: This requires authentication middleware to verify the user session
 * before allowing WebSocket upgrade
 */
export function setupRealtimeProxy(wss: WebSocketServer) {
  const sessionMiddleware = getSession();

  wss.on("connection", (clientWs: WebSocket, req) => {
    console.log("[Realtime Proxy] WebSocket connection received");
    const url = new URL(req.url!, `http://${req.headers.host}`);

    // Only handle realtime proxy connections
    if (!url.pathname.startsWith("/api/voice/realtime")) {
      clientWs.close(1008, "Invalid endpoint");
      return;
    }

    // Debug: Log incoming headers to understand session handling
    console.log("[Realtime Proxy] WebSocket upgrade request headers:", {
      cookie: req.headers.cookie ? "present" : "missing",
      origin: req.headers.origin,
      userAgent: req.headers["user-agent"]?.substring(0, 50),
    });

    // Create a mock response object for session middleware
    // express-session requires certain methods on the response object
    const mockRes: any = {
      getHeader: () => {},
      setHeader: () => {},
      on: () => {},
      end: () => {},
      writeHead: () => {},
    };

    // SECURITY: Verify session authentication using express-session middleware
    // Parse and validate the session before allowing WebSocket connection
    sessionMiddleware(req as any, mockRes, () => {
      const session = (req as any).session;
      const user = (req as any).user;

      // Allow both authenticated and freemium (unauthenticated) users
      // For freemium: use session ID or generate temp ID, for authenticated: use user ID
      let userId: string;
      let userType: string;

      if (session?.passport?.user) {
        // Authenticated user
        userId = session.passport.user;
        userType = "authenticated";
        console.log(`[Realtime Proxy] Authenticated user ${userId} connecting`);
      } else {
        // Freemium user (unauthenticated) - allow connection
        // Use session ID if available, otherwise generate a temporary ID
        const tempId = session?.id || nanoid();
        userId = `freemium-${tempId}`;
        userType = "freemium";
        console.log(
          `[Realtime Proxy] Freemium user connecting (session: ${session?.id || "none"}, temp ID: ${tempId})`,
        );
      }

      const sessionId = nanoid();
      const apiKey = process.env.OPENAI_API_KEY;

      if (!apiKey) {
        clientWs.send(
          JSON.stringify({
            type: "error",
            error: {
              message: "OpenAI API key not configured",
              code: "configuration_error",
            },
          }),
        );
        clientWs.close(1011, "Server configuration error");
        return;
      }

      // Extract query parameters for voice settings
      const model = url.searchParams.get("model") || "gpt-4o-realtime-preview";
      const voice = url.searchParams.get("voice") || "alloy";
      const ageGroup = url.searchParams.get("ageGroup");
      const personality = url.searchParams.get("personality");

      console.log(
        `[Realtime Proxy] New connection: ${sessionId}, user: ${userId} (${userType}), model: ${model}, voice: ${voice}, age: ${ageGroup}, personality: ${personality}`,
      );

      // Connect to OpenAI Realtime API
      const openaiWsUrl = `wss://api.openai.com/v1/realtime?model=${model}`;
      const openaiWs = new WebSocket(openaiWsUrl, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "OpenAI-Beta": "realtime=v1",
        },
      });

      // Store connection
      activeConnections.set(sessionId, { clientWs, openaiWs, sessionId });

      // Message queue for buffering messages before OpenAI connection is ready
      const messageQueue: string[] = [];
      let openaiConnected = false;

      // Forward messages from client to OpenAI
      clientWs.on("message", (data) => {
        try {
          const message = JSON.parse(data.toString());

          // Inject voice settings into session.update messages
          if (message.type === "session.update" && message.session) {
            message.session.voice = voice;

            // Add age-appropriate instructions
            if (ageGroup) {
              const instructions = getAgeAppropriateInstructions(
                ageGroup,
                personality || undefined,
              );
              if (instructions) {
                message.session.instructions = instructions;
              }
            }
          }

          const messageStr = JSON.stringify(message);

          if (openaiWs.readyState === WebSocket.OPEN && openaiConnected) {
            console.log(`[Realtime Proxy] Client → OpenAI: ${message.type}`);
            openaiWs.send(messageStr);
          } else {
            console.log(
              `[Realtime Proxy] Queuing message (OpenAI state: ${openaiWs.readyState}): ${message.type}`,
            );
            messageQueue.push(messageStr);
          }
        } catch (error) {
          console.error(
            "[Realtime Proxy] Error forwarding client message:",
            error,
          );
        }
      });

      // Forward messages from OpenAI to client
      openaiWs.on("message", (data) => {
        try {
          const message = JSON.parse(data.toString());
          console.log(`[Realtime Proxy] OpenAI → Client: ${message.type}`);

          // Log detailed error information
          if (message.type === "error") {
            console.error(
              "[Realtime Proxy] OpenAI Error Details:",
              JSON.stringify(message.error, null, 2),
            );
          }

          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(data);
          } else {
            console.warn(
              `[Realtime Proxy] Cannot send to client (state: ${clientWs.readyState}), message type: ${message.type}`,
            );
          }
        } catch (error) {
          // Binary data or non-JSON, forward as-is
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(data);
          }
        }
      });

      // Handle OpenAI connection open
      openaiWs.on("open", () => {
        console.log(
          `[Realtime Proxy] Connected to OpenAI for session ${sessionId}`,
        );
        openaiConnected = true;

        // Flush queued messages
        if (messageQueue.length > 0) {
          console.log(
            `[Realtime Proxy] Flushing ${messageQueue.length} queued messages to OpenAI`,
          );
          messageQueue.forEach((msg) => {
            const parsed = JSON.parse(msg);
            console.log(
              `[Realtime Proxy] Client → OpenAI (queued): ${parsed.type}`,
            );
            openaiWs.send(msg);
          });
          messageQueue.length = 0;
        }

        // Send connection success to client
        if (clientWs.readyState === WebSocket.OPEN) {
          clientWs.send(
            JSON.stringify({
              type: "proxy.connected",
              sessionId,
              timestamp: new Date().toISOString(),
            }),
          );
        }
      });

      // Handle errors
      openaiWs.on("error", (error) => {
        console.error("[Realtime Proxy] OpenAI WebSocket error:", error);

        if (clientWs.readyState === WebSocket.OPEN) {
          clientWs.send(
            JSON.stringify({
              type: "error",
              error: {
                message: "Connection to voice service failed",
                code: "connection_error",
              },
            }),
          );
        }
      });

      clientWs.on("error", (error) => {
        console.error("[Realtime Proxy] Client WebSocket error:", error);
      });

      // Handle connection close with detailed logging
      let cleanupCalled = false;
      const cleanup = (source: string, code?: number, reason?: string) => {
        if (cleanupCalled) {
          console.log(
            `[Realtime Proxy] Cleanup already called for session ${sessionId}, ignoring ${source} close`,
          );
          return;
        }
        cleanupCalled = true;

        console.log(
          `[Realtime Proxy] Session ${sessionId} closing from ${source} (code: ${code}, reason: ${reason || "none"})`,
        );
        activeConnections.delete(sessionId);

        if (
          openaiWs.readyState === WebSocket.OPEN ||
          openaiWs.readyState === WebSocket.CONNECTING
        ) {
          openaiWs.close();
        }

        if (
          clientWs.readyState === WebSocket.OPEN ||
          clientWs.readyState === WebSocket.CONNECTING
        ) {
          clientWs.close();
        }
      };

      openaiWs.on("close", (code, reason) => {
        cleanup("OpenAI", code, reason.toString());
      });

      clientWs.on("close", (code, reason) => {
        cleanup("Client", code, reason.toString());
      });
    });
  });
}

/**
 * Get age-appropriate AI instructions
 */
function getAgeAppropriateInstructions(
  ageGroup: string,
  personality?: string,
): string {
  const baseInstructions =
    "You are a friendly AI tutor helping children learn. ";

  switch (ageGroup) {
    case "2-4":
      return (
        baseInstructions +
        "Use very simple words and short sentences. Speak slowly and clearly. " +
        "Use lots of encouragement and positive reinforcement. " +
        "Keep explanations to 1-2 simple sentences."
      );

    case "5-7":
      return (
        baseInstructions +
        "Use age-appropriate vocabulary for early elementary students. " +
        "Be patient and encouraging. Break complex ideas into simple steps. " +
        "Use examples from everyday life that children can relate to."
      );

    case "8-12":
      return (
        baseInstructions +
        "Speak clearly at a moderate pace. Use proper terminology but explain new concepts. " +
        "Encourage critical thinking by asking questions. " +
        "Provide detailed explanations when needed but keep it engaging."
      );

    default:
      return (
        baseInstructions + "Speak clearly and at an age-appropriate level."
      );
  }
}

/**
 * Health check endpoint
 */
router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    activeConnections: activeConnections.size,
    timestamp: new Date().toISOString(),
  });
});

/**
 * Get active sessions (for debugging)
 */
router.get("/sessions", (req, res) => {
  const sessions = Array.from(activeConnections.entries()).map(
    ([id, conn]) => ({
      sessionId: id,
      openaiConnected: conn.openaiWs.readyState === WebSocket.OPEN,
      clientConnected: conn.clientWs.readyState === WebSocket.OPEN,
    }),
  );

  res.json({ sessions });
});

export { router as realtimeProxyRoutes };
