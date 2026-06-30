import dotenv from 'dotenv';
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// Load .env file variables into process.env
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Read Telegram credentials from environment variables
  const TELEGRAM_BOT_TOKEN = process.env.VITE_TELEGRAM_BOT_TOKEN;
  const TELEGRAM_CHAT_ID = process.env.VITE_TELEGRAM_CHAT_ID;

  // Startup check to ensure environment variables are loaded.
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.error("FATAL ERROR: Telegram environment variables (VITE_TELEGRAM_BOT_TOKEN, VITE_TELEGRAM_CHAT_ID) are not loaded. Please check your .env file.");
    process.exit(1); // Exit the process with an error code
  }

  // In-memory store for messages, keyed by session ID (which will be the Telegram message_thread_id)
  const sessionQueues = new Map<string, any[]>();


  // Enable JSON request body parsing
  app.use(express.json());

  // --- API ROUTES ---

  // API route for proxying Telegram sendMessage requests
  app.post("/api/telegram-sendMessage", async (req, res) => {
    try {
      const { text, parseMode, sessionId } = req.body;
      
      if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
        return res.status(400).json({ 
          ok: false, 
          description: "Telegram Bot Token or Chat ID are not configured on the server." 
        });
      }

      let response;
      let responseData;

      // If there is no sessionId, it's a new chat. We create a new topic.
      if (!sessionId) {
        // The first message becomes the topic title. Let's create a concise title.
        const topicTitle = text.substring(text.indexOf("💬 *Message*:") + 13, 100).trim();
        const createTopicUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/createForumTopic`;
        const topicResponse = await fetch(createTopicUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, name: `Fan: ${topicTitle}` }),
        });
        const topicData = await topicResponse.json();

        if (!topicResponse.ok) {
            console.error("[Topic Creation Error]", topicData);
            return res.status(topicResponse.status).json(topicData);
        }

        const newThreadId = topicData.result.message_thread_id;

        // Now send the actual first message into that new topic
        const sendMessageUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
        response = await fetch(sendMessageUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text, parse_mode: parseMode || "Markdown", message_thread_id: newThreadId }),
        });
        responseData = await response.json();
        // Crucially, return the new session ID (thread ID) to the client
        responseData.result.message_thread_id = newThreadId;

      } else {
        // If a sessionId (message_thread_id) exists, just send a message to that topic.
        const sendMessageUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
        response = await fetch(sendMessageUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text, parse_mode: parseMode || "Markdown", message_thread_id: sessionId }),
        });
        responseData = await response.json();
      }
      
      if (response.ok) {
        return res.json(responseData);
      } else {
        console.error("[Send Message Error]", responseData);
        return res.status(response.status).json(responseData);
      }
    } catch (err: any) {
      console.error("[Proxy Error] failed to forward message to Telegram:", err);
      return res.status(500).json({ 
        ok: false, 
        description: err.message || "Failed to make outbound request to Telegram servers from the application host." 
      });
    }
  });

  // API route for the client to poll for new messages from the agent
  app.get("/api/get-updates", (req, res) => {
    const sessionId = req.query.sessionId as string;

    if (!sessionId) {
        return res.status(400).json({ error: "sessionId is required" });
    }

    const queue = sessionQueues.get(sessionId);

    if (queue && queue.length > 0) {
      console.log(`[Polling] Sending ${queue.length} message(s) to client for session ${sessionId}.`);
      // Send all queued messages for this session and clear the queue for this session
      return res.json(queue.splice(0, queue.length));
    }
    return res.json([]);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
    // Start polling for Telegram updates once the server is running
    pollForTelegramUpdates();
  });

  // --- LONG POLLING IMPLEMENTATION ---
  let lastUpdateId = 0;

  async function pollForTelegramUpdates() {
    console.log("[Polling Telegram] Checking for new messages...");
    try {
      const pollUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates?offset=${lastUpdateId + 1}&timeout=30`;
      const response = await fetch(pollUrl);
      const data = await response.json();

      if (response.ok && data.result && data.result.length > 0) {
        for (const update of data.result) {
          processTelegramUpdate(update);
          lastUpdateId = update.update_id; // Keep track of the last processed update
        }
      }
    } catch (error) {
      console.error("[Polling Telegram] Error fetching updates:", error);
    } finally {
      // Schedule the next poll immediately after the current one finishes
      setTimeout(pollForTelegramUpdates, 1000); // 1-second delay between polls
    }
  }

  function processTelegramUpdate(update: any) {
    console.log("[Polling Telegram] Processing update:", JSON.stringify(update, null, 2));
    const message = update.message || update.edited_message || update.channel_post;

    if (message && message.chat && message.chat.id && message.text && message.message_thread_id) {
      const incomingChatId = String(message.chat.id);
      const messageText = message.text;
      const threadId = String(message.message_thread_id);

      if (TELEGRAM_CHAT_ID && incomingChatId === TELEGRAM_CHAT_ID) {
        if (!sessionQueues.has(threadId)) {
          sessionQueues.set(threadId, []);
        }

        console.log(`[Polling Telegram] Queueing message for session ${threadId}:`, messageText);
        sessionQueues.get(threadId)?.push({
          id: `agent-${message.message_id}`,
          sender: 'agent',
          text: messageText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      } else {
        console.log("[Polling Telegram] Chat ID does not match. Ignoring.");
      }
    } else {
      console.log("[Polling Telegram] Update is not a standard text message. Ignoring.");
    }
  }
}

startServer();
